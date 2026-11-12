const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {validateTarget,verifyRelease,ACCOUNT,HOST}=require('./deploy-production.cjs');
const read=name=>JSON.parse(fs.readFileSync(path.join(__dirname,'..',name),'utf8'));
(async()=>{
  const config=read('wrangler.uz.jsonc');
  assert.deepEqual(config,read('wrangler.jsonc'));
  validateTarget(config,ACCOUNT);
  for(const invalid of [
    {...config,account_id:'a'.repeat(32)},
    {...config,name:'other'},
    {...config,main:'scripts/iumrah-uz-edge.mjs'},
    {...config,routes:[{pattern:'iumrah.app/*',zone_name:'iumrah.app'}]},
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
  console.log('PASS: .uz target validation and real homepage release checks (mocked network)');
})().catch(e=>{console.error(e);process.exitCode=1});
