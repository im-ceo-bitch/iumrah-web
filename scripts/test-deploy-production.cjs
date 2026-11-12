const assert=require('node:assert/strict');
const fs=require('node:fs');
const {validateTarget,existingDatabase,inspectDomains,resolveBindings,verifyRelease,HOSTS,ACCOUNT}=require('./deploy-production.cjs');
const config=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'../wrangler.jsonc'),'utf8'));
const id='12345678-1234-1234-1234-123456789abc', oauth='abcd1234-1234-1234-1234-123456789abc';
const db=[{name:'iumrah-web-db',uuid:id}];
const commit='b'.repeat(40);
async function main(){
 validateTarget(config,ACCOUNT);
 assert.throws(()=>validateTarget(config,'wrong'));
 assert.throws(()=>validateTarget({...config,routes:config.routes.slice(1)},ACCOUNT));
 assert.throws(()=>validateTarget({...config,d1_databases:[{}]},ACCOUNT));
 assert.deepEqual(existingDatabase(db,'iumrah-web-db','DB',id),{binding:'DB',database_name:'iumrah-web-db',database_id:id});
 assert.throws(()=>existingDatabase([],'iumrah-web-db','DB'));
 assert.throws(()=>existingDatabase(db,'iumrah-web-db','DB',oauth));
 assert.throws(()=>existingDatabase([...db,...db],'iumrah-web-db','DB'));
 const seen=[];
 const fake=async (url,init)=>{seen.push(url);assert.equal(init.headers.authorization,'Bearer test'); const u=new URL(url);let result;
  if(u.pathname.endsWith('/workers/domains'))result=HOSTS.map(hostname=>({hostname,service:'iumrah-web',enabled:true}));
  else if(u.pathname.endsWith('/iumrah-backend/settings'))result={bindings:[]};
  else if(u.pathname.endsWith('/iumrah-web/settings'))result={bindings:[{type:'d1',name:'DB',id},{type:'r2_bucket',name:'PASSPORTS',bucket_name:'existing-bucket'},{type:'secret_text',name:'SECRET'}]};
  else if(u.searchParams.get('name')==='iumrah-web-db')result=db;
  else if(u.searchParams.get('name')==='iumrah-mcp-oauth')result=[{name:'iumrah-mcp-oauth',uuid:oauth}];
  else throw Error('Unexpected resource lookup');return Response.json({success:true,result});};
 const resolved=await resolveBindings(config,'test',fake);
 assert.equal(resolved.d1_databases.length,2);assert.equal(resolved.d1_databases[0].database_id,id);assert.equal(resolved.r2_buckets[0].bucket_name,'existing-bucket');assert.equal(seen.length,6);assert.equal(resolved.routes,undefined);
 // Reproduce the reported failure: the dashboard has both hosts, but the
 // old API omits .app. Never block the intended existing Worker on this alone.
 const wrap=(domainRows,workerResult)=>async(url,init)=>{
   const u=new URL(url);
   if(u.pathname.endsWith('/workers/domains'))return domainRows(u);
   if(u.pathname.endsWith('/workers/workers/iumrah-web'))return workerResult();
   return fake(url,init);
 };
 const partial=u=>Response.json({success:true,result:u.searchParams.get('hostname')==='iumrah.uz'?[{hostname:'iumrah.uz',service:'iumrah-web',enabled:true}]:[]});
 const references=()=>Response.json({success:true,result:{name:'iumrah-web',references:{domains:HOSTS.map(hostname=>({hostname}))}}});
 const empty=()=>Response.json({success:true,result:[]});
 const forbidden=()=>Response.json({success:false,errors:[{code:10000,message:'not visible'}]},{status:403});
 for (const [label,rows,refs] of [
   ['app absent in legacy list',partial,references],
   ['both absent, Worker references available',empty,references],
   ['metadata unavailable entirely',empty,forbidden],
   ['metadata API denied',forbidden,forbidden]
 ]) {
   const next=await resolveBindings(config,'test',wrap(rows,refs));
   assert.deepEqual(next,resolved,label);
   console.log('PASS: '+label);
 }
 // Critical resource checks must still fail closed before any deployment.
 await assert.rejects(()=>resolveBindings(config,'test',async(url,init)=>new URL(url).pathname.endsWith('/iumrah-backend/settings')?forbidden():fake(url,init)),/Cloudflare read/);
 await assert.rejects(()=>resolveBindings(config,'test',async(url,init)=>new URL(url).searchParams.get('name')==='iumrah-web-db'?empty():fake(url,init)),/Existing DB ID/);
 const publicFetch=async url=>{const u=new URL(url);assert(HOSTS.includes(u.hostname));const headers={'x-iumrah-release':commit};if(u.pathname==='/')return new Response('<html>old interface</html>',{headers});if(u.pathname.includes('iumrah-release'))return Response.json({commit,hosts:HOSTS});if(u.pathname==='/api/package/health')return Response.json({ok:true},{headers});if(u.pathname==='/api/catalog/hotels')return Response.json({hotels:[]},{headers});throw Error('Unexpected smoke check');};
 await verifyRelease(commit,publicFetch,1,0);
 const visited=new Set();
 await assert.rejects(()=>verifyRelease(commit,async url=>{const host=new URL(url).hostname;visited.add(host);return host==='iumrah.app'?new Response('<html>stale</html>'):publicFetch(url);},1,0),/Production verification failed/);
 assert.deepEqual([...visited],HOSTS);
 await assert.rejects(()=>verifyRelease(commit,async url=>new URL(url).pathname==='/api/package/health'?Response.json({ok:false},{status:503}):publicFetch(url),1,0),/Production verification failed/);
 console.log('PASS: exact target, D1 lookup (no provisioning), existing resources, both-domain release verification and failed-backend detection');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
