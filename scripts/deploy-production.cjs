// Deploy one frontend to the configured Cloudflare custom domains on the same account.
// iumrah.us remains supported by the Worker router, but must not be published
// until its DNS zone is onboarded to this Cloudflare account.
// No Cloudflare zone discovery, cross-account D1 IDs, provisioning or migrations.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync, execFileSync } = require('node:child_process');
const HOST = 'iumrah.uz';
const HOSTS = [HOST,'iumrah.app'];
const ACCOUNT = 'c773a3908d44d06095342849b9ef61f8';
const WORKER = 'iumrah-web';
const CONFIG = 'wrangler.uz.jsonc';
const releaseAsset = commit => `iumrah-release-${commit}.json`;
function validateTarget(config, account) {
  assert.equal(account, ACCOUNT, 'CLOUDFLARE_ACCOUNT_ID does not match the existing .uz account; no deployment attempted');
  assert.equal(config.account_id, ACCOUNT);
  assert.equal(config.name, WORKER);
  assert.equal(config.main, 'scripts/iumrah-uz-worker.mjs');
  assert.equal(config.assets?.directory, '.open-next/assets');
  assert.equal(config.assets?.binding, 'ASSETS');
  assert(config.assets.run_worker_first.includes('/'));
  assert.equal(config.workers_dev, false);
  assert.equal(config.keep_vars, true);
  assert.deepEqual(config.routes, HOSTS.map(pattern=>({pattern,custom_domain:true})));
  assert.deepEqual(config.services,[{binding:"IUMRAH_BACKEND",service:"iumrah-backend"}]);
  assert(!config.d1_databases && !config.secrets && !config.vars, 'This frontend must not provision DBs or secrets');
}
async function verifyRelease(commit, fetcher = fetch, attempts = 10, delay = 5000, host = HOST) {
  let reason = 'not checked';
  for (let n=0; n<attempts; n++) {
    try {
      const response=await fetcher(`https://${host}/?iumrah-release=${commit}&verify=${Date.now()}`, {cache:'no-store',headers:{'cache-control':'no-cache'},signal:AbortSignal.timeout(20000),redirect:'error'});
      const actual=response.headers.get('x-iumrah-release');
      const html=await response.text();
      if (response.ok && actual===commit && /<html[\s>]/i.test(html)) {
        const marker=await fetcher(`https://${host}/${releaseAsset(commit)}?verify=${Date.now()}`, {cache:'no-store',headers:{'cache-control':'no-cache'},signal:AbortSignal.timeout(20000),redirect:'error'});
        const metadata=await marker.json();
        if(marker.ok && metadata.commit===commit && metadata.target===HOST) {
          console.log(`[iumrah] VERIFIED ${host} homepage and build asset: ${commit}`); return;
        }
      }
      reason=`HTTP ${response.status}; homepage release ${actual || 'missing'}`;
    } catch (error) { reason=error.message; }
    if(n+1<attempts) await new Promise(r=>setTimeout(r,delay));
  }
  throw new Error(`Published homepage was not verified on ${host}: ${reason}`);
}
// A release check and an inventory check are separate. Never confuse an
// empty, successful database query with an OpenNext publication failure.
const ORIGINS=['TAS','FEG','NMA','AZN','SKD','BHK','KSQ','TMJ','UGC'];
async function verifyDiscovery(fetcher=fetch) {
  const today=new Date();const day=n=>new Date(today.getTime()+n*86400000).toISOString().slice(0,10);
  const reports=[];
  for(const host of HOSTS){
    async function read(kind,params,field){
      const res=await fetcher(`https://${host}/discovery-data/${kind}?${new URLSearchParams(params)}`,{cache:'no-store',signal:AbortSignal.timeout(90000),redirect:'error'});
      const data=await res.json().catch(()=>null);
      if(!res.ok||data?.ok!==true||!Array.isArray(data[field]))throw Error(`Discovery API failed on ${host}: ${kind} ${params.city||params.umrah_origin} HTTP ${res.status} ${data?.error||'invalid response'}`);
      return data;
    }
    for(const city of ['makkah','madinah']){
      const data=await read('hotels',{city,checkin:day(14),checkout:day(21),adults:'2',catalogOnly:'1'},'hotels');
      if(!data.hotels.length)throw Error(`Discovery check failed on ${host}: hotels ${city}: empty`);
      console.log(`[iumrah] VERIFIED ${host} hotels ${city}: ${data.hotels.length} rows`);
    }
    let rows=0;let partial=false;const inspect=async origin=>{
      const data=await read('flights',{umrah_origin:origin,from:day(1),to:day(365)},'recommendations');
      const count=data.sourceCounts;
      if(!count||!['curated','flightHub','flightHubRaw'].every(k=>Number.isInteger(count[k])&&count[k]>=0)||count.curated+count.flightHub!==data.recommendations.length)throw Error(`Flight source counts missing or inconsistent on ${host} ${origin}`);
      console.log(`[iumrah] FLIGHTS ${host} ${origin}: curated=${count.curated}, flightHub=${count.flightHub}, flightHubRaw=${count.flightHubRaw}, partial=${data.partial}`);
      rows+=data.recommendations.length;partial ||= data.partial===true;
    };
    await inspect('TAS');
    if(!rows){for(let i=1;i<ORIGINS.length;i+=2)await Promise.all(ORIGINS.slice(i,i+2).map(inspect));}
    if(!rows)console.warn(`::warning::${host}: release is published but both flight catalogues have no eligible future inventory. Inspect FLIGHTS_DB and curated data.`);
    if(partial)console.warn(`::warning::${host}: at least one flight source is unavailable or incomplete.`);
    reports.push({host,rows,partial});
  }
  // Keep a real inventory gate: no green check if no catalogue is usable.
  if(reports.some(r=>!r.rows))throw Error('Worker published successfully; neither curated nor Flight Hub returned eligible flights on '+reports.filter(r=>!r.rows).map(r=>r.host).join(', '));
  return reports;
}
async function main() {
  const root=path.resolve(__dirname,'..'); process.chdir(root);
  assert(process.env.CLOUDFLARE_API_TOKEN,'CLOUDFLARE_API_TOKEN is missing');
  const config=JSON.parse(fs.readFileSync(CONFIG,'utf8'));
  validateTarget(config,process.env.CLOUDFLARE_ACCOUNT_ID);
  assert.deepEqual(JSON.parse(fs.readFileSync('wrangler.jsonc','utf8')),config,'Default Wrangler config must also target .uz');
  assert(fs.existsSync(config.main) && fs.statSync(config.main).isFile(), `Missing Wrangler entry point: ${config.main}`);
  assert(fs.existsSync('scripts/iumrah-uz-routing.mjs'), 'Missing shared Worker routing module');
  const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
  assert(/^[a-f0-9]{40}$/.test(commit),'Invalid commit');
  const env={...process.env,CLOUDFLARE_ACCOUNT_ID:ACCOUNT};
  const run=(bin,args)=>{
    const result=spawnSync(path.join(root,'node_modules','.bin',bin),args,{cwd:root,env,stdio:'inherit'});
    if(result.error) throw result.error;
    assert.equal(result.status,0,`${bin} ${args[0]} failed`);
  };
  console.log(`[iumrah] Building local frontend for ${HOST}, commit ${commit}; API uses internal iumrah-backend service binding`);
  for(const dir of ['.next','.open-next','.wrangler']) fs.rmSync(dir,{recursive:true,force:true});
  run('opennextjs-cloudflare',['build','--config',CONFIG]);
  assert(fs.statSync('.open-next/worker.js').size>0,'Missing OpenNext Worker');
  assert(fs.existsSync('.open-next/assets/_next/static'),'Missing Next.js static assets');
  fs.writeFileSync(path.join('.open-next/assets',releaseAsset(commit)),JSON.stringify({commit,target:HOST})+'\n',{flag:'wx'});
  // Default OpenNext config has no incremental-cache resource to populate.
  // Use the same Wrangler account/domain that successfully deployed the old proxy.
  run('wrangler',['deploy','--config',CONFIG,'--var',`IUMRAH_WEB_RELEASE:${commit}`]);
  for (const host of HOSTS) await verifyRelease(commit,fetch,10,5000,host);
  await verifyDiscovery();
}
if(require.main===module) main().catch(error=>{console.error('[iumrah] '+error.message);process.exitCode=1;});
module.exports={main,validateTarget,verifyRelease,verifyDiscovery,HOST,HOSTS,ACCOUNT,WORKER};
