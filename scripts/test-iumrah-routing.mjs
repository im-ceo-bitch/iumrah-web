import assert from 'node:assert/strict';
import { routeRequest, HOSTS, BACKEND } from './iumrah-routing.mjs';
const release='a'.repeat(40);
let locals=0, forwards=0;
const local=async req=>{locals++;return new Response(`<html>${new URL(req.url).pathname}</html>`,{headers:{'content-type':'text/html'}});};
const backend=async req=>{forwards++; assert.equal(new URL(req.url).origin,BACKEND); assert.equal(req.redirect,'manual'); return Response.json({ok:true,path:new URL(req.url).pathname});};
const env={IUMRAH_WEB_RELEASE:release,IUMRAH_BACKEND:{fetch:backend},ASSETS:{fetch:async()=>Response.json({commit:release,hosts:HOSTS})}};
const req=(host,p,init)=>new Request(`https://${host}${p}`,init);
for(const host of HOSTS){
  for(const p of ['/','/hotels','/flights','/booking','/account','/api/account/session','/api/bookings','/api/mcp']){
    const r=await routeRequest(req(host,p),env,{},local);assert.equal(r.status,200);assert.equal(r.headers.get('x-iumrah-release'),release);assert.equal(await r.text(),`<html>${p}</html>`);
  }
  for(const p of ['/api/package/health','/api/package/nuitee/hotels','/api/catalog/hotels','/api/catalog/hotels/client/account/session','/api/admin/package/bookings','/.well-known/apple-app-site-association','/hotel/abc','/h/abc']){
    const r=await routeRequest(req(host,p),env,{},local);assert.equal(r.status,200);assert.equal(r.headers.get('x-iumrah-release'),release);assert.equal((await r.json()).path,p);
  }
  const marker=await routeRequest(req(host,`/iumrah-release-${release}.json`),env,{},local);assert.deepEqual(await marker.json(),{commit:release,hosts:HOSTS});
  const post=await routeRequest(req(host,'/api/package/quote',{method:'POST',body:'{"x":1}',headers:{origin:`https://${host}`,authorization:'Bearer test','x-booking-token':'test','x-forwarded-host':'bad.example',cookie:'session=abc'}}),{...env,IUMRAH_BACKEND:{fetch:async r=>{assert.equal(new URL(r.url).origin,BACKEND);assert.equal(r.headers.get('authorization'),'Bearer test');assert.equal(r.headers.get('x-booking-token'),'test');assert.equal(r.headers.get('cookie'),'session=abc');assert.equal(r.headers.has('x-forwarded-host'),false);assert.equal(await r.text(),'{"x":1}');return new Response('{}',{status:201,headers:{'set-cookie':'session=abc; Domain=iumrah.app; Secure; HttpOnly; Path=/'}});}}},{},local);
  assert.equal(post.status,201);assert.equal(post.headers.get('set-cookie'),'session=abc; Secure; HttpOnly; Path=/');assert.equal(post.headers.get('cache-control'),'private, no-store');
  const redir=await routeRequest(req(host,'/api/package/foo'),{...env,IUMRAH_BACKEND:{fetch:async()=>new Response(null,{status:302,headers:{location:BACKEND+'/account'}})}},{},local);assert.equal(redir.headers.get('location'),`https://${host}/account`);
  assert.equal((await routeRequest(req(host,'/api/package/quote',{method:'POST',headers:{origin:'https://evil.example'}}),env,{},local)).status,403);
  assert.equal((await routeRequest(req(host,'/api/package/health'),{}, {},local)).status,503);
  assert.equal((await routeRequest(req(host,'/api/package/health'),{...env,IUMRAH_BACKEND:{fetch:async()=>{throw Error('offline');}}},{},local)).status,502);
  assert.equal((await routeRequest(req(host,'/api/package%252fhealth'),env,{},local)).status,400);
}
assert.equal(locals,24);assert.equal(forwards,24);
assert.equal((await routeRequest(req('unknown.example','/'),env,{},local)).status,421);
console.log('PASS: both domains share local pages and Web APIs; native backend binding, auth, cookies, release asset, redirects, and failure safety');
