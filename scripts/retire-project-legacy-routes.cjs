// Used only after a new deployment has verified both booking hosts and the
// project host still serves the old site. Never delete a Worker, DNS zone,
// wildcard/subdomain route, or route attached to the new Worker.
const assert=require('node:assert/strict');
const HOST='iumrahproject.com';
const WORKER='iumrah-web';
const ACCOUNT='c773a3908d44d06095342849b9ef61f8';
const id=value=>typeof value==='string'&&/^[a-f0-9]{32}$/i.test(value);
const legacyPattern=/^(?:https?:\/\/)?iumrahproject\.com\/\*$/i;
const eligible=route=>id(route?.id)&&legacyPattern.test(route.pattern)&&typeof route.script==='string'&&route.script.length>0&&route.script!==WORKER;
async function retireLegacyProjectRoutes(token,fetcher=fetch){
  assert(token,'Cloudflare token is missing; cannot inspect the project route');
  async function api(path,method='GET'){
    const response=await fetcher(`https://api.cloudflare.com/client/v4${path}`,{method,headers:{authorization:`Bearer ${token}`,accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(20000)});
    const data=await response.json().catch(()=>null);
    assert(response.ok&&data?.success===true,`Project route inspection/cutover failed: HTTP ${response.status} ${method} ${path}`);
    return data;
  }
  const domains=await api(`/accounts/${ACCOUNT}/workers/domains?hostname=${HOST}`);
  assert(Array.isArray(domains.result)&&!(domains.result_info?.total_pages>1),'Could not verify an unambiguous project domain');
  const matches=domains.result.filter(domain=>domain.hostname===HOST);
  assert(matches.length===1,'Project custom domain must be attached before retiring the old route');
  const domain=matches[0];
  assert(domain.service===WORKER&&domain.zone_name===HOST&&domain.enabled!==false&&id(domain.zone_id),'Project custom domain is not assigned to the new Worker; leaving all routes untouched');
  const base=`/zones/${domain.zone_id}/workers/routes`;
  const routes=await api(base);
  assert(Array.isArray(routes.result)&&!(routes.result_info?.total_pages>1),'Could not inspect the complete project route list');
  const retired=[];
  for(const route of routes.result.filter(eligible)){
    const current=(await api(`${base}/${route.id}`)).result;
    assert(eligible(current)&&current.id===route.id&&current.pattern===route.pattern&&current.script===route.script,'Project route changed during inspection; no deletion attempted for this route');
    await api(`${base}/${route.id}`,'DELETE');
    retired.push({pattern:route.pattern,script:route.script});
    console.log(`[iumrah] Retired old project-only route ${route.pattern} (${route.script}); Worker retained`);
  }
  return retired;
}
module.exports={retireLegacyProjectRoutes};
