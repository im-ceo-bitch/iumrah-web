const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {retireLegacyProjectRoutes}=require('./retire-project-legacy-routes.cjs');
const {validateTarget,verifyRelease,verifyDiscovery,verifyProjectIsolation,ACCOUNT,HOST,HOSTS,PROJECT_HOST,CUSTOM_DOMAINS}=require('./deploy-production.cjs');
const read=name=>JSON.parse(fs.readFileSync(path.join(__dirname,'..',name),'utf8'));
(async()=>{
  const config=read('wrangler.uz.jsonc');
  assert.deepEqual(HOSTS,['iumrah.uz','iumrah.app'],'Booking discovery must remain limited to the working platform');
  assert.deepEqual(CUSTOM_DOMAINS,[...HOSTS,'iumrahproject.com']);
  assert.deepEqual(config,read('wrangler.jsonc'));
  validateTarget(config,ACCOUNT);
  for(const invalid of [
    {...config,account_id:'a'.repeat(32)},
    {...config,name:'other'},
    {...config,main:'scripts/iumrah-uz-edge.mjs'},
    {...config,routes:[{pattern:'iumrah.app/*',zone_name:'iumrah.app'}]},
    {...config,routes:config.routes.filter(x=>x.pattern!==PROJECT_HOST)},
    {...config,d1_databases:[{binding:'DB'}]},
    {...config,assets:{...config.assets,run_worker_first:[]}},
  ]) assert.throws(()=>validateTarget(invalid,ACCOUNT));
  assert.throws(()=>validateTarget(config,'wrong'));
  const commit='a'.repeat(40);
  await verifyRelease(commit,async url=>{
    assert.equal(new URL(url).hostname,HOST);
    if(new URL(url).pathname===`/iumrah-release-${commit}.json`) return Response.json({commit,target:HOST});
    assert.equal(new URL(url).pathname,'/');
    return new Response('<html><body>old design</body></html>',{headers:{'x-iumrah-release':commit}});
  },1,0);
  await assert.rejects(verifyRelease(commit,async()=>new Response('<html>old cache</html>'),1,0),/not verified/);
  await assert.rejects(verifyRelease(commit,async()=>new Response('{}',{headers:{'x-iumrah-release':commit}}),1,0),/not verified/);
  await assert.rejects(verifyRelease(commit,async url=>new URL(url).pathname==='/'?new Response('<html>cached</html>',{headers:{'x-iumrah-release':commit}}):Response.json({commit:'old'}),1,0),/not verified/);
  await assert.rejects(verifyRelease(commit,async()=>new Response('<html>legacy page</html>',{headers:{'x-iumrah-release':commit}}),1,0,PROJECT_HOST),/not verified/);
  const projectHeaders={'x-iumrah-release':commit,'x-iumrah-site':'project','content-type':'text/html; charset=utf-8'};
  await assert.rejects(verifyRelease(commit,async()=>new Response('<html><main data-iumrah-site="project"></main></html>',{headers:projectHeaders}),1,0,HOST),/not verified/);
  await verifyRelease(commit,async url=>{const u=new URL(url);assert.equal(u.hostname,PROJECT_HOST);return u.pathname==='/'?new Response('<html><main data-iumrah-site="project"></main></html>',{headers:projectHeaders}):Response.json({commit,target:HOST});},1,0,PROJECT_HOST);
  await verifyProjectIsolation(commit,async url=>{
    const u=new URL(url);
    if(HOSTS.includes(u.hostname))return u.pathname==='/iumrah-logo-brand-black.png'?new Response('static image',{headers:{'content-type':'image/png'}}):new Response('blocked',{status:404});
    assert.equal(u.hostname,PROJECT_HOST);
    const retired=['/booking','/api/package/health','/package-engine-system-demo.html'];
    const missing=['/iumrah-logo-brand-black.png','/investor-model.html','/private-investor/model.mjs'];
    const status=retired.includes(u.pathname)?410:missing.includes(u.pathname)?404:200;
    const types={css:'text/css',js:'text/javascript',png:'image/png',jpeg:'image/jpeg',txt:'text/plain',xml:'application/xml'};
    return new Response('nonempty',{status,headers:{...projectHeaders,'content-type':status===200?(types[u.pathname.split('.').pop()]||'text/html'):'text/html'}});
  });
  await assert.rejects(verifyProjectIsolation(commit,async()=>new Response('legacy',{status:200})),/wrong site/);
  const zone='a'.repeat(32),old={id:'b'.repeat(32),pattern:'iumrahproject.com/*',script:'legacy-web'},other={id:'c'.repeat(32),pattern:'*.iumrahproject.com/*',script:'legacy-web'},different={id:'d'.repeat(32),pattern:'iumrah.app/*',script:'legacy-web'},newWorker={id:'e'.repeat(32),pattern:'https://iumrahproject.com/*',script:'iumrah-web'};
  const domain={hostname:PROJECT_HOST,service:'iumrah-web',zone_name:PROJECT_HOST,zone_id:zone,enabled:true};const deletes=[];
  const mockRouteAPI=async(url,init)=>{const u=new URL(url);assert.equal(u.origin,'https://api.cloudflare.com');if(u.pathname.endsWith('/workers/domains')){assert.equal(u.searchParams.get('hostname'),PROJECT_HOST);return Response.json({success:true,result:[domain]});}assert(u.pathname.startsWith(`/client/v4/zones/${zone}/workers/routes`));if(init.method==='DELETE'){deletes.push(u.pathname);return Response.json({success:true,result:{id:old.id}});}return Response.json({success:true,result:u.pathname.endsWith(old.id)?old:[old,other,different,newWorker]});};
  assert.deepEqual(await retireLegacyProjectRoutes('mock',mockRouteAPI),[{pattern:old.pattern,script:old.script}]);assert.deepEqual(deletes,[`/client/v4/zones/${zone}/workers/routes/${old.id}`]);
  await assert.rejects(retireLegacyProjectRoutes('mock',async()=>Response.json({success:true,result:[{...domain,service:'legacy-web'}]})),/not assigned/);
  await assert.rejects(retireLegacyProjectRoutes('mock',async(url,init)=>{if(init.method==='DELETE')throw Error('Must not delete a changed route');if(new URL(url).pathname.endsWith(old.id))return Response.json({success:true,result:{...old,pattern:'*.iumrahproject.com/*'}});return mockRouteAPI(url,init);}),/changed during inspection/);
  const checked=[];await verifyDiscovery(async url=>{const u=new URL(url);checked.push(u.hostname);return Response.json(u.pathname.endsWith('/hotels')?{ok:true,hotels:[{id:'lp1'}]}:{ok:true,recommendations:[{id:"published"}],sourceCounts:{curated:1,flightHub:0,flightHubRaw:0},partial:false});});
  assert.deepEqual([...new Set(checked)],HOSTS);assert.equal(checked.length,HOSTS.length*3);
  await assert.rejects(verifyDiscovery(async()=>Response.json({ok:false,error:'FAIL'},{status:503})),/Discovery API failed/);
  console.log('PASS: .uz target validation and real homepage release checks (mocked network)');
})().catch(e=>{console.error(e);process.exitCode=1});
