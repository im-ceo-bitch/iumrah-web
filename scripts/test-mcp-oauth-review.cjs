const assert = require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
let ts; try { ts=require('typescript'); } catch { ts=require('/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript'); }
const codes=new Map();
const db={exec:async()=>{},prepare(sql){return {bind(...args){return {async run(){if(sql.startsWith('INSERT')){codes.set(args[0],{payload:args[1],expires:args[2],used:0});return;}throw Error('unexpected sql '+sql);},async first(){if(sql.startsWith('UPDATE')){const rec=codes.get(args[0]);if(!rec||rec.used||rec.expires<args[1])return null;rec.used=1;return {payload:rec.payload}}throw Error('unexpected sql '+sql);}}}}}};
const SECRET='A-very-long-secret-value-for-review-only-2026-ABCXYZ';
const cache=new Map();
function load(rel){ if(cache.has(rel))return cache.get(rel).exports;
 const fname=path.join(root,rel);
 const output=ts.transpileModule(fs.readFileSync(fname,'utf8'),{fileName:fname,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}});
 const errors=output.diagnostics?.filter(d=>d.category===ts.DiagnosticCategory.Error)||[];
 assert.equal(errors.length,0,rel+JSON.stringify(errors.map(e=>e.messageText)));
 const mod={exports:{}};cache.set(rel,mod);
 const mockedRequire=spec=>{
  if(spec==='next/server')return {NextResponse:Response};
  if(spec==='@opennextjs/cloudflare')return {getCloudflareContext:()=>({env:{IUMRAH_MCP_OAUTH_SECRET:SECRET,IUMRAH_MCP_OAUTH_DB:db}})};
  if(spec.startsWith('@/'))return load(spec.slice(2)+'.ts');
  throw Error('unsupported '+spec+' in '+rel);
 };
 new Function('require','module','exports',output.outputText)(mockedRequire,mod,mod.exports);return mod.exports;
}
const u='https://iumrah.app';
const auth=load('lib/iumrah-mcp-review-auth.ts');
const authRoute=load('app/iumrah-plugin-auth/authorize/route.ts');
const tokenRoute=load('app/iumrah-plugin-auth/token/route.ts');
const mcpRoute=load('app/api/mcp-secure/route.ts');
const docRoute=load('app/.well-known/oauth-authorization-server/iumrah-plugin-auth/route.ts');
const resourceRoute=load('app/api/mcp-secure/oauth-resource/route.ts');
async function run(){
 const meta=await (await docRoute.GET()).json();
 assert.equal(meta.issuer,u+'/iumrah-plugin-auth');
 assert.equal(meta.authorization_endpoint,u+'/iumrah-plugin-auth/authorize');
 assert.equal(meta.token_endpoint,u+'/iumrah-plugin-auth/token');
 assert.deepEqual(meta.scopes_supported,['routes:read']);
 assert.deepEqual(meta.token_endpoint_auth_methods_supported,['none']);
 assert.deepEqual(meta.code_challenge_methods_supported,['S256']);
 const resource=await (await resourceRoute.GET()).json();
 assert.equal(resource.authorization_servers[0],meta.issuer);
 assert.equal(resource.resource,u+'/api/mcp-secure');
 assert.equal(resource.scopes_supported[0],'routes:read');
 const missing=await mcpRoute.POST(new Request(u+'/api/mcp-secure',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'initialize'})}));
 assert.equal(missing.status,401);assert.match(missing.headers.get('www-authenticate'),/resource_metadata=/);
 const verifier='pkce_verifier_confirmed_valid_123456789012345678901234567890abc';
 const challenge=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))).toString('base64url');
 const qs=new URLSearchParams({client_id:auth.CLIENT_ID,redirect_uri:'https://chatgpt.com/connector_platform_oauth_redirect',response_type:'code',scope:auth.SCOPE,resource:auth.RESOURCE,code_challenge_method:'S256',code_challenge:challenge,state:'state123abc'});
 const bad=new URLSearchParams(qs);bad.set('scope','hotels.read');assert.equal(auth.validAuthorize(bad),false,'reject wrong scope');
 const browser=await authRoute.GET(new Request(u+'/iumrah-plugin-auth/authorize?'+qs));assert.equal(browser.status,200);assert.match(await browser.text(),/Continue with public planning/);
 const proceed=await authRoute.POST(new Request(u+'/iumrah-plugin-auth/authorize',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:qs.toString()}));
 assert.equal(proceed.status,302);const cb=new URL(proceed.headers.get('location'));assert.equal(cb.hostname,'chatgpt.com');assert.equal(cb.searchParams.get('iss'),meta.issuer);const code=cb.searchParams.get('code');assert.ok(code);
 const exchange=new URLSearchParams({grant_type:'authorization_code',code,code_verifier:verifier,client_id:auth.CLIENT_ID,redirect_uri:qs.get('redirect_uri'),resource:auth.RESOURCE});
 const token=await tokenRoute.POST(new Request(u+'/iumrah-plugin-auth/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:exchange.toString()}));assert.equal(token.status,200);const body=await token.json();assert.equal(body.scope,'routes:read');assert.ok(body.access_token);
 const reused=await tokenRoute.POST(new Request(u+'/iumrah-plugin-auth/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:exchange.toString()}));assert.equal(reused.status,400);assert.equal((await reused.json()).error,'invalid_grant');
 const rpc=(method, bearer)=>mcpRoute.POST(new Request(u+'/api/mcp-secure',{method:'POST',headers:{'content-type':'application/json','authorization':'Bearer '+bearer},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params:{}})}));
 const ok=await rpc('tools/list',body.access_token);assert.equal(ok.status,200);let result=await ok.json(); assert.equal(result.result.tools.length,4);for(const tool of result.result.tools){assert.deepEqual(tool.securitySchemes,[{type:'oauth2',scopes:['routes:read']}]);assert.deepEqual(tool._meta.securitySchemes,[{type:'oauth2',scopes:['routes:read']}]);}
 const initialized=await rpc('initialize',body.access_token);assert.equal(initialized.status,200);assert.equal((await initialized.json()).result.serverInfo.name,'iumrah');
 const invalid=await rpc('tools/list',body.access_token.slice(0,-1)+'x');assert.equal(invalid.status,401);
 const status=await (await load('app/api/mcp-secure/oauth-check/route.ts').GET()).json();assert.equal(status.configured,true);
 console.log('PASS: OAuth scoped issuer, MCP 401, PKCE, consent, token exchange, replay denial, bearer validation, 4 secured tools, mismatch scope rejection, diagnostics');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
