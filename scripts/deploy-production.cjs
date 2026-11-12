// One full OpenNext deployment. Never create or migrate D1 databases here.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync, execFileSync } = require('node:child_process');
const ACCOUNT = 'c773a3908d44d06095342849b9ef61f8';
const HOSTS = ['iumrah.app','iumrah.uz'];
const WORKER = 'iumrah-web';
const BACKEND = 'iumrah-backend';
const BASE = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}`;
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const CONFIG = 'wrangler.jsonc';
const GENERATED = '.iumrah-deploy.generated.jsonc';
function validateTarget(config, account) {
  assert.equal(account,ACCOUNT,'Cloudflare account differs from the account that owns both domains');
  assert.equal(config.account_id,ACCOUNT);
  assert.equal(config.name,WORKER);
  assert.equal(config.main,'scripts/iumrah-worker.mjs');
  assert.deepEqual(config.routes,HOSTS.map(pattern=>({pattern,custom_domain:true})));
  assert.deepEqual(config.services,[{binding:'IUMRAH_BACKEND',service:BACKEND}]);
  assert.equal(config.assets?.directory,'.open-next/assets');
  assert.equal(config.assets?.binding,'ASSETS');
  assert.equal(config.assets?.run_worker_first,true);
  assert.equal(config.keep_vars,true);
  assert.equal(config.workers_dev,false);
  assert(!config.d1_databases,'Database IDs must be resolved from existing resources');
}
async function cf(pathname,token,fetcher=fetch) {
  const res = await fetcher(BASE+pathname,{headers:{authorization:`Bearer ${token}`,accept:'application/json'},signal:AbortSignal.timeout(20000)});
  const data = await res.json().catch(()=>null);
  if (!res.ok || data?.success !== true) throw new Error(`Cloudflare read ${pathname} failed: HTTP ${res.status}; ${JSON.stringify(data?.errors??[]).slice(0,500)}`);
  return data.result;
}
function existingDatabase(list,name,binding,existingId,optional=false) {
  assert(Array.isArray(list),'Invalid D1 database response');
  const named=list.filter(x=>x.name===name);
  if (existingId) {
    const match=named.find(x=>x.uuid===existingId);
    assert(match,`Existing ${binding} ID does not match an accessible database named ${name}; refusing to replace it`);
  }
  if (!named.length && optional) return null;
  assert.equal(named.length,1,`Expected exactly one existing database named ${name}; no database will be created`);
  assert(UUID.test(named[0].uuid),`Invalid database UUID for ${name}`);
  return {binding,database_name:name,database_id:named[0].uuid};
}
// Domain attachment is managed by the dashboard. The legacy list can be
// incomplete (including after a zone move). A missing row is not proof that
// the domain is detached. Query each hostname and the Worker references API;
// treat visibility failures as diagnostics, never mutate DNS or routes here.
async function inspectDomains(token,fetcher=fetch) {
  const lookup=async pathname=>{
    try { return await cf(pathname,token,fetcher); }
    catch(e) { console.warn(`[iumrah] Domain metadata unavailable: ${e.message}`); return null; }
  };
  const missing=[];
  for (const host of HOSTS) {
    const rows=await lookup(`/workers/domains?hostname=${encodeURIComponent(host)}`);
    const exact=Array.isArray(rows)?rows.filter(d=>String(d.hostname??'').toLowerCase()===host):[];
    if (exact.some(d=>d.service===WORKER && d.enabled!==false)) {
      console.log(`[iumrah] Domain metadata confirms ${host} -> ${WORKER}`);
    } else {
      missing.push(host);
      if(exact.length) console.warn(`[iumrah] Legacy domain metadata for ${host}: ${JSON.stringify(exact.map(d=>({service:d.service,environment:d.environment,enabled:d.enabled})))}`);
    }
  }
  if(!missing.length) return;
  const worker=await lookup(`/workers/workers/${WORKER}`);
  const refs=worker?.name===WORKER && Array.isArray(worker.references?.domains)?worker.references.domains:[];
  for(const host of missing) {
    if(refs.some(d=>String(d.hostname??'').toLowerCase()===host)) console.log(`[iumrah] Worker references confirm ${host} -> ${WORKER}`);
    else console.warn(`[iumrah] ${host} is not visible in domain metadata; dashboard owns routing. Continuing to the existing Worker; both public domains must pass release verification after upload.`);
  }
}
async function resolveBindings(config,token,fetcher=fetch) {
  await inspectDomains(token,fetcher);
  // Check that the backend really exists under this account, not the former account.
  const backendSettings=await cf(`/workers/scripts/${BACKEND}/settings`,token,fetcher);
  const settings=await cf(`/workers/scripts/${WORKER}/settings`,token,fetcher);
  const old=Array.isArray(settings?.bindings)?settings.bindings:[];
  const get=(name)=>old.find(x=>x.name===name);
  const list=async name=>cf(`/d1/database?name=${encodeURIComponent(name)}&per_page=100`,token,fetcher);
  const db=existingDatabase(await list('iumrah-web-db'),'iumrah-web-db','DB',get('DB')?.id);
  const oauth=existingDatabase(await list('iumrah-mcp-oauth'),'iumrah-mcp-oauth','IUMRAH_MCP_OAUTH_DB',get('IUMRAH_MCP_OAUTH_DB')?.id,!get('IUMRAH_MCP_OAUTH_DB'));
  const result={...config,d1_databases:[db,...(oauth?[oauth]:[])]};
  // Cloudflare dashboard owns the already verified Custom Domains; Wrangler must
  // not try to recreate them or remove either binding on every deployment.
  delete result.routes;
  const backendDb=backendSettings?.bindings?.find(b=>b.type==='d1' && b.name==='BOOKINGS_DB');
  if (backendDb?.id && backendDb.id!==db.database_id) console.warn('[iumrah] Legacy Web bookings DB differs from backend BOOKINGS_DB. Keeping the existing Web binding; a data migration is separate from domain deployment.');
  if (!oauth) console.warn('[iumrah] Existing OAuth D1 not found; no new database will be created. OAuth-dependent features remain unavailable.');
  // Preserve known existing Web resources, never invent a bucket or a service.
  for (const b of old) {
    if (b.type==='r2_bucket') { assert(b.bucket_name,`Missing bucket name for ${b.name}`); (result.r2_buckets??=[]).push({binding:b.name,bucket_name:b.bucket_name,...(b.jurisdiction?{jurisdiction:b.jurisdiction}:{})}); }
    else if (b.type==='service' && b.name!=='IUMRAH_BACKEND') { assert(b.service,`Missing service name for ${b.name}`); result.services=[...result.services,{binding:b.name,service:b.service,...(b.environment?{environment:b.environment}:{})}]; }
    else if (b.type==='d1' && !['DB','IUMRAH_MCP_OAUTH_DB'].includes(b.name)) throw new Error(`Unrecognized existing D1 binding ${b.name}; refusing to drop it`);
    else if (!['r2_bucket','service','d1','secret_text','plain_text','json','assets'].includes(b.type)) throw new Error(`Unrecognized existing binding ${b.name} (${b.type}); refusing to drop it`);
  }
  return result;
}
async function verifyRelease(commit,fetcher=fetch,attempts=12,delay=5000) {
  let reason='not checked';
  for (let n=0;n<attempts;n++) {
    const failures=[];
    for (const host of HOSTS) {
      try {
        const get=(p)=>fetcher(`https://${host}${p}${p.includes('?')?'&':'?'}verify=${commit}-${Date.now()}`,{cache:'no-store',headers:{'cache-control':'no-cache'},redirect:'error',signal:AbortSignal.timeout(20000)});
        const home=await get('/');
        assert(home.ok && home.headers.get('x-iumrah-release')===commit && /<html[\s>]/i.test(await home.text()),`${host}: homepage is not release ${commit} (HTTP ${home.status})`);
        const marker=await get(`/iumrah-release-${commit}.json`);
        const meta=await marker.json();
        assert(marker.ok && meta.commit===commit && JSON.stringify(meta.hosts)===JSON.stringify(HOSTS),`${host}: release asset mismatch`);
        const health=await get('/api/package/health');
        assert(health.ok && health.headers.get('x-iumrah-release')===commit && (health.headers.get('content-type')||'').includes('json'),`${host}: backend health failed (${health.status})`);
        const healthBody=await health.json();
        assert.equal(healthBody.ok,true,`${host}: backend not healthy`);
        const catalog=await get('/api/catalog/hotels?city=Makkah');
        assert(catalog.ok && catalog.headers.get('x-iumrah-release')===commit,`${host}: catalog API failed (${catalog.status})`);
        assert(Array.isArray((await catalog.json()).hotels),`${host}: catalog API contract mismatch`);
        console.log(`[iumrah] VERIFIED ${host}: homepage, assets, backend health, catalog, ${commit}`);
      } catch(e) { failures.push(`${host}: ${e.message}`); }
    }
    if(!failures.length) return;
    reason=failures.join("; ");
    console.warn(`[iumrah] Release verification attempt ${n+1}/${attempts}: ${reason}`);
    if(n+1<attempts) await new Promise(r=>setTimeout(r,delay));
  }
  throw new Error(`Production verification failed: ${reason}`);
}
async function main() {
  const root=path.resolve(__dirname,'..'); process.chdir(root);
  const token=process.env.CLOUDFLARE_API_TOKEN;
  assert(token,'CLOUDFLARE_API_TOKEN is missing');
  const config=JSON.parse(fs.readFileSync(CONFIG,'utf8'));
  validateTarget(config,process.env.CLOUDFLARE_ACCOUNT_ID);
  const resolved=await resolveBindings(config,token);
  const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
  assert(/^[a-f0-9]{40}$/.test(commit),'Invalid Git commit');
  const run=(bin,args)=>{
    const r=spawnSync(path.join(root,'node_modules','.bin',bin),args,{cwd:root,env:process.env,stdio:'inherit'});
    if(r.error) throw r.error; assert.equal(r.status,0,`${bin} ${args[0]} failed`);
  };
  try {
    fs.writeFileSync(GENERATED,JSON.stringify(resolved,null,2)+'\n',{mode:0o600});
    for(const dir of ['.next','.open-next','.wrangler']) fs.rmSync(dir,{recursive:true,force:true});
    console.log(`[iumrah] Building one Worker for ${HOSTS.join(', ')} at ${commit}; using existing D1 and backend binding`);
    run('opennextjs-cloudflare',['build','--config',GENERATED]);
    assert(fs.statSync('.open-next/worker.js').size>0,'Missing OpenNext Worker');
    assert(fs.existsSync('.open-next/assets/_next/static'),'Missing Next.js static assets');
    fs.writeFileSync(`.open-next/assets/iumrah-release-${commit}.json`,JSON.stringify({commit,hosts:HOSTS})+'\n',{flag:'wx'});
    run('wrangler',['deploy','--config',GENERATED,'--var',`IUMRAH_WEB_RELEASE:${commit}`]);
    console.log(`[iumrah] Worker upload complete: ${WORKER}, ${commit}. Checking public domains now.`);
    await verifyRelease(commit);
  } finally { fs.rmSync(GENERATED,{force:true}); }
}
if(require.main===module) main().catch(e=>{console.error('[iumrah] '+e.message);process.exitCode=1;});
module.exports={validateTarget,existingDatabase,inspectDomains,resolveBindings,verifyRelease,HOSTS,ACCOUNT};
