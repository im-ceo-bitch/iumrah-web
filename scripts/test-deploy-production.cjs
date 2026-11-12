const assert=require('node:assert/strict');
const {resolveProduction,EDGE_ACCOUNT,OAUTH_ID}=require('./deploy-production.cjs');
const config=require('node:fs').readFileSync(require('node:path').join(__dirname,'../wrangler.jsonc'),'utf8');
const appAccount='a'.repeat(32),zoneId='b'.repeat(32),dbId='11111111-2222-3333-4444-555555555555',extraId='aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
function fixture(opts={}) {
  const calls=[]; const account=opts.account??appAccount;
  const bindings=[{type:'d1',name:'DB',database_id:dbId},{type:'d1',name:'IUMRAH_MCP_OAUTH_DB',database_id:OAUTH_ID},{type:'secret_text',name:'SECRET'},{type:'assets',name:'ASSETS'}];
  if(opts.noDB) bindings.shift();
  if(opts.extra) bindings.push({type:'d1',name:'EXTRA',id:extraId});
  if(opts.unknown) bindings.push({type:'kv_namespace',name:'KV'});
  const api=async p=>{
    calls.push(p);
    if(p.startsWith('/zones?')) return opts.noZone?[]:[{name:'iumrah.app',status:'active',id:zoneId,account:{id:account}}];
    if(p.endsWith('/workers/routes')) return opts.wrongRoute?[]:[{pattern:'iumrah.app/*',script:'iumrah-web'}];
    if(p.endsWith('/workers/domains')) return opts.edgeConflict?[{hostname:'iumrah.uz',service:'iumrah-web',enabled:true}]:opts.direct?[{hostname:'iumrah.app',service:'iumrah-web',enabled:true}]:[];
    if(p.endsWith('/settings')) return {bindings};
    if(p.includes('name=iumrah-web-db')) return opts.missingDB?[]:[{name:'iumrah-web-db',uuid:opts.wrongDB?extraId:dbId}];
    if(p.includes('name=iumrah-mcp-oauth')) return [{name:'iumrah-mcp-oauth',uuid:opts.wrongOAuth?extraId:OAUTH_ID}];
    if(p.endsWith(extraId)) return {uuid:extraId,name:'extra-existing'};
    throw Error('Unexpected GET '+p);
  };return {api,calls};
}
(async()=>{
  const test=async opts=>resolveProduction(JSON.parse(config),fixture(opts).api);
  const c=await test({extra:true});
  assert.equal(c.account_id,appAccount);assert(c.keep_vars);assert.equal(c.workers_dev,false);assert(!('routes'in c));assert.equal(c.d1_databases.length,3);assert.equal(c.d1_databases[0].database_id,dbId);
  assert.equal((await test({wrongRoute:true,direct:true})).account_id,appAccount);
  for(const [opts,err] of [[{noZone:true},/active iumrah.app zone/],[{wrongRoute:true},/not routed/],[{noDB:true},/no existing DB/],[{missingDB:true},/exactly one existing D1/],[{wrongDB:true},/another database/],[{wrongOAuth:true},/another database|OAuth database/],[{unknown:true},/Unrepresented live bindings/],[{account:EDGE_ACCOUNT,edgeConflict:true},/same account/]]) await assert.rejects(test(opts),err);
  console.log('PASS: 10 production routing/D1 safety scenarios');
})().catch(e=>{console.error(e);process.exitCode=1});
