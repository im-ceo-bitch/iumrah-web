import test from 'node:test';
import assert from 'node:assert/strict';
import {createUnifiedWorker} from './router.mjs';
const r=(host,p='/',init)=>new Request('https://'+host+p,init);
const mk=()=>{
 const calls=[];const ctx={}; const env={DB:{},ADMIN_TOKEN:'private',IUMRAH_BACKEND:{fetch(){throw Error('network binding must not be used')}},IUMRAH_WEB_RELEASE:'a'.repeat(40)};
 const backend={async fetch(request,e,c){assert.equal(e,env);assert.equal(c,ctx);calls.push(['backend',request]);return Response.json({ok:true,path:new URL(request.url).pathname});}};
 const frontend={async fetch(request,e,c){assert.equal(c,ctx);assert(!('ADMIN_TOKEN' in e));assert(!('DB' in e));calls.push(['web',request]);if(new URL(request.url).pathname==='/__test_bridge')return e.IUMRAH_BACKEND.fetch(r('iumrah-backend.internal','/api/test'));return new Response('website');}};
 return {w:createUnifiedWorker({backend,frontend}),calls,ctx,env};
};
test('all public and native host paths are isolated and preserve existing routing',async()=>{
 const {w,calls,ctx,env}=mk();
 for(const host of ['iumrah.app','iumrah.uz','iumrah.us']) {
  assert.equal(await (await w.fetch(r(host),env,ctx)).text(),'website');
  assert.equal((await w.fetch(r(host,'/api/package/health'),env,ctx)).status,200);
  assert.equal((await w.fetch(r(host,'/oauth/token'),env,ctx)).status,503);
 }
 assert.equal((await w.fetch(r('iumrah-backend.helloiumrah.workers.dev','/'),env,ctx)).status,200);
 assert.equal((await w.fetch(r('example.test'),env,ctx)).status,421);
 assert.equal((await w.fetch(r('iumrah.app','/%252fapi/test'),env,ctx)).status,400);
 assert.deepEqual(calls.map(c=>c[0]),['web','backend','web','backend','web','backend','backend']);
});
test('internal frontend call goes directly to Rust module, no copied secrets or self-fetch',async()=>{
 const {w,calls,ctx,env}=mk();assert.equal((await w.fetch(r('iumrah.app','/__test_bridge'),env,ctx)).status,200);
 assert.deepEqual(calls.map(c=>c[0]),['web','backend']);
});
test('request method, auth, query, body preserved; cross-site blocked',async()=>{
 const {w,calls,ctx,env}=mk();
 const req=r('iumrah.uz','/api/bookings?x=1',{method:'POST',body:'{"id":1}',headers:{origin:'https://iumrah.uz',authorization:'Bearer test',cookie:'session=x'}});
 assert.equal((await w.fetch(req,env,ctx)).status,200);const q=calls[0][1];
 assert.equal(q.method,'POST');assert.equal(q.headers.get('authorization'),'Bearer test');assert.equal(q.headers.get('cookie'),'session=x');assert.equal(new URL(q.url).search,'?x=1');assert.equal(await q.text(),'{"id":1}');
 assert.equal((await w.fetch(r('iumrah.uz','/api/bookings',{method:'POST',body:'{}',headers:{origin:'https://bad.test'}}),env,ctx)).status,403);
 assert.equal(calls.length,1);
});
test('investor host never reaches booking backend or frontend',async()=>{
 const {w,calls,ctx,env}=mk();
 assert.equal((await w.fetch(r('iumrahproject.com','/api/bookings'),env,ctx)).status,410);
 const home=await w.fetch(r('iumrahproject.com','/'),env,ctx);assert.equal(home.status,200);assert.equal(home.headers.get('x-iumrah-site'),'project');assert.equal(calls.length,0);
});
test('review worker cannot schedule background jobs',()=>{const {w}=mk();assert.equal(w.scheduled,undefined)});
