// Deploy the current frontend on the already working .uz account only.
// No Cloudflare zone discovery, cross-account D1 IDs, provisioning or migrations.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync, execFileSync } = require('node:child_process');
const HOST = 'iumrah.uz';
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
  assert.deepEqual(config.routes, [{pattern:HOST,custom_domain:true}]);
  assert(!config.d1_databases && !config.secrets && !config.vars, 'This frontend must not provision DBs or secrets');
}
async function verifyRelease(commit, fetcher = fetch, attempts = 10, delay = 5000) {
  let reason = 'not checked';
  for (let n=0; n<attempts; n++) {
    try {
      const response=await fetcher(`https://${HOST}/?iumrah-release=${commit}&verify=${Date.now()}`, {cache:'no-store',headers:{'cache-control':'no-cache'},signal:AbortSignal.timeout(20000),redirect:'error'});
      const actual=response.headers.get('x-iumrah-release');
      const html=await response.text();
      if (response.ok && actual===commit && /<html[\s>]/i.test(html)) {
        const marker=await fetcher(`https://${HOST}/${releaseAsset(commit)}?verify=${Date.now()}`, {cache:'no-store',headers:{'cache-control':'no-cache'},signal:AbortSignal.timeout(20000),redirect:'error'});
        const metadata=await marker.json();
        if(marker.ok && metadata.commit===commit && metadata.target===HOST) {
          console.log(`[iumrah] VERIFIED ${HOST} homepage and build asset: ${commit}`); return;
        }
      }
      reason=`HTTP ${response.status}; homepage release ${actual || 'missing'}`;
    } catch (error) { reason=error.message; }
    if(n+1<attempts) await new Promise(r=>setTimeout(r,delay));
  }
  throw new Error(`Published homepage was not verified on ${HOST}: ${reason}`);
}
async function main() {
  const root=path.resolve(__dirname,'..'); process.chdir(root);
  assert(process.env.CLOUDFLARE_API_TOKEN,'CLOUDFLARE_API_TOKEN is missing');
  const config=JSON.parse(fs.readFileSync(CONFIG,'utf8'));
  validateTarget(config,process.env.CLOUDFLARE_ACCOUNT_ID);
  assert.deepEqual(JSON.parse(fs.readFileSync('wrangler.jsonc','utf8')),config,'Default Wrangler config must also target .uz');
  const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
  assert(/^[a-f0-9]{40}$/.test(commit),'Invalid commit');
  const env={...process.env,CLOUDFLARE_ACCOUNT_ID:ACCOUNT};
  const run=(bin,args)=>{
    const result=spawnSync(path.join(root,'node_modules','.bin',bin),args,{cwd:root,env,stdio:'inherit'});
    if(result.error) throw result.error;
    assert.equal(result.status,0,`${bin} ${args[0]} failed`);
  };
  console.log(`[iumrah] Building local frontend for ${HOST}, commit ${commit}; API stays on existing .app backend`);
  for(const dir of ['.next','.open-next','.wrangler']) fs.rmSync(dir,{recursive:true,force:true});
  run('opennextjs-cloudflare',['build','--config',CONFIG]);
  assert(fs.statSync('.open-next/worker.js').size>0,'Missing OpenNext Worker');
  assert(fs.existsSync('.open-next/assets/_next/static'),'Missing Next.js static assets');
  fs.writeFileSync(path.join('.open-next/assets',releaseAsset(commit)),JSON.stringify({commit,target:HOST})+'\n',{flag:'wx'});
  // Default OpenNext config has no incremental-cache resource to populate.
  // Use the same Wrangler account/domain that successfully deployed the old proxy.
  run('wrangler',['deploy','--config',CONFIG,'--var',`IUMRAH_WEB_RELEASE:${commit}`]);
  await verifyRelease(commit);
}
if(require.main===module) main().catch(error=>{console.error('[iumrah] '+error.message);process.exitCode=1;});
module.exports={main,validateTarget,verifyRelease,HOST,ACCOUNT,WORKER};
