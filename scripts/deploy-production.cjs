// The .uz Worker is a reverse proxy. Always publish the canonical Next.js app,
// never the proxy, from the normal production deployment command.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync, execFileSync } = require('node:child_process');
const HOST = 'iumrah.app';
const WORKER = 'iumrah-web';
const EDGE_ACCOUNT = 'c773a3908d44d06095342849b9ef61f8';
const OAUTH_ID = 'f3c66b45-09a6-477a-97e7-04223c27e0ca';
const uuid = s => typeof s === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(s) && !/^0{8}-0{4}-0{4}-0{4}-0{12}$/.test(s);
const accountId = s => typeof s === 'string' && /^[a-f0-9]{32}$/i.test(s);

async function resolveProduction(config, api) {
  assert.equal(config.name, WORKER);
  assert.equal(config.main, '.open-next/worker.js');
  assert.equal(config.assets?.directory, '.open-next/assets');
  const zones = await api('/zones?name=' + HOST + '&status=active');
  const candidates = zones.filter(z => z.name === HOST && z.status === 'active' && accountId(z.id) && accountId(z.account?.id));
  assert.equal(candidates.length, 1, 'Cannot identify the active iumrah.app zone. GitHub CLOUDFLARE_API_TOKEN must have access to the .app account and Zone Read; do not deploy to the .uz proxy.');
  const zone = candidates[0];
  const account = zone.account.id;
  const prefix = `/accounts/${account}`;
  const [routes, domains, settings] = await Promise.all([
    api(`/zones/${zone.id}/workers/routes`),
    api(`${prefix}/workers/domains`),
    api(`${prefix}/workers/scripts/${WORKER}/settings`),
  ]);
  const ownsRoot = routes.some(r => [HOST+'/*', 'https://'+HOST+'/*', HOST+'*', 'https://'+HOST+'*'].includes(r.pattern) && r.script === WORKER);
  const direct = domains.some(d => d.hostname === HOST && d.service === WORKER && d.enabled !== false);
  assert(ownsRoot || direct, 'iumrah.app is not routed to the expected iumrah-web Worker. Refusing to overwrite a different service.');
  const bindings = settings.bindings;
  assert(Array.isArray(bindings), 'Cannot read live Worker bindings');
  const liveD1 = new Map(bindings.filter(b => b.type === 'd1').map(b => [b.name, b.database_id ?? b.id]));
  assert(uuid(liveD1.get('DB')), 'Canonical Worker has no existing DB binding. Refusing to deploy over the .uz proxy or an unverified Worker.');
  assert(!(account === EDGE_ACCOUNT && domains.some(d => d.hostname === 'iumrah.uz' && d.service === WORKER)), 'Canonical Worker and .uz proxy have the same account/name. Refusing to replace the active .uz proxy until routing is verified.');
  // Preserve all existing D1s, never create or migrate any database.
  const wanted = new Map([['DB', 'iumrah-web-db'], ['IUMRAH_MCP_OAUTH_DB', 'iumrah-mcp-oauth']]);
  const repaired = [];
  for (const [binding, name] of wanted) {
    const result = await api(`${prefix}/d1/database?name=${encodeURIComponent(name)}&per_page=100`);
    const matches = result.filter(d => d.name === name && uuid(d.uuid));
    assert.equal(matches.length, 1, `Expected exactly one existing D1 named ${name}; no database will be created`);
    const id = matches[0].uuid;
    if (liveD1.has(binding)) assert.equal(id.toLowerCase(), liveD1.get(binding).toLowerCase(), `Live ${binding} points to another database`);
    if (binding === 'IUMRAH_MCP_OAUTH_DB') assert.equal(id.toLowerCase(), OAUTH_ID, 'OAuth database differs from verified repository config');
    repaired.push({binding, database_name:name, database_id:id});
  }
  for (const [binding, id] of liveD1) {
    if (wanted.has(binding)) continue;
    assert(uuid(id), `Invalid live D1 binding ${binding}`);
    const db = await api(`${prefix}/d1/database/${id}`);
    assert(db.name && db.uuid?.toLowerCase() === id.toLowerCase(), `Cannot verify existing D1 ${binding}`);
    repaired.push({binding, database_name:db.name, database_id:id});
  }
  // Avoid dropping other live resource bindings that aren't represented in this repository.
  const unexpected = bindings.filter(b => !['d1','plain_text','secret_text','secret_key','json','assets'].includes(b.type));
  assert(!unexpected.length, `Unrepresented live bindings: ${unexpected.map(b=>`${b.name}:${b.type}`).join(', ')}. Refusing destructive deployment.`);
  // Wrangler documents this as dashboard-managed routing: do not reconcile or remove routes.
  const resolved = {...config, account_id:account, keep_vars:true, workers_dev:false, d1_databases:repaired};
  delete resolved.routes;
  delete resolved.route;
  return resolved;
}

function cloudflareApi(token) {
  return async endpoint => {
    const res = await fetch('https://api.cloudflare.com/client/v4'+endpoint, {
      headers:{Authorization:'Bearer '+token,Accept:'application/json'}, signal:AbortSignal.timeout(30000),
    });
    const body = await res.json().catch(()=>null);
    if (!res.ok || !body?.success) throw new Error(`Cloudflare GET ${endpoint.split('?')[0]} failed (HTTP ${res.status}). Verify .app account access and token permissions; no proxy fallback.`);
    return body.result;
  };
}

async function verifyRelease(commit, marker) {
  for (const host of [HOST,'iumrah.uz']) {
    let reason = 'not checked';
    for (let n=0;n<8;n++) {
      try {
        const response=await fetch(`https://${host}/${marker}?verify=${Date.now()}`, {cache:'no-store',headers:{'cache-control':'no-cache'},signal:AbortSignal.timeout(15000),redirect:'error'});
        const body=await response.json();
        if (response.ok && body.commit===commit && body.target===HOST) {
          console.log(`[iumrah] VERIFIED ${host}: ${commit}`); reason=''; break;
        }
        reason=`HTTP ${response.status}; unexpected release`;
      } catch (err) { reason=err.message; }
      if(n<7) await new Promise(r=>setTimeout(r,5000));
    }
    assert(!reason, `Published commit not verified on ${host}: ${reason}`);
  }
}

async function main() {
  const root=path.resolve(__dirname,'..'); process.chdir(root);
  const token=process.env.CLOUDFLARE_API_TOKEN;
  assert(token, 'CLOUDFLARE_API_TOKEN is missing');
  const original=fs.readFileSync('wrangler.jsonc');
  const config=JSON.parse(original.toString('utf8'));
  const resolved=await resolveProduction(config,cloudflareApi(token));
  const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
  assert(/^[a-f0-9]{40}$/.test(commit),'Invalid commit');
  const marker=`iumrah-release-${commit}.json`;
  const file=path.join(root,'public',marker);
  const cli=path.join(root,'node_modules','.bin','opennextjs-cloudflare');
  const env={...process.env,CLOUDFLARE_ACCOUNT_ID:resolved.account_id};
  const run=command=>{
    const result=spawnSync(cli,[command,'--config','wrangler.jsonc'],{cwd:root,env,stdio:'inherit'});
    if(result.error) throw result.error;
    assert.equal(result.status,0,`OpenNext ${command} failed`);
  };
  console.log(`[iumrah] Canonical target verified: ${HOST}, Worker ${WORKER}. Existing D1 IDs resolved. Commit ${commit}`);
  assert(!fs.existsSync(file),'Release marker unexpectedly exists');
  try {
    fs.writeFileSync('wrangler.jsonc',JSON.stringify(resolved,null,2)+'\n');
    fs.writeFileSync(file,JSON.stringify({commit,target:HOST})+'\n');
    // Never accidentally upload a stale output from a previous build.
    for (const dir of ['.next','.open-next','.wrangler']) fs.rmSync(dir,{recursive:true,force:true});
    run('build');
    assert(fs.existsSync('.open-next/worker.js') && fs.existsSync('.open-next/assets/'+marker),'OpenNext build did not contain the current release');
    run('deploy');
    await verifyRelease(commit,marker);
  } finally {
    fs.writeFileSync('wrangler.jsonc',original);
    fs.rmSync(file,{force:true});
  }
}
if(require.main===module) main().catch(error=>{console.error('[iumrah] '+error.message);process.exitCode=1;});
module.exports={resolveProduction,verifyRelease,HOST,WORKER,EDGE_ACCOUNT,OAUTH_ID};
