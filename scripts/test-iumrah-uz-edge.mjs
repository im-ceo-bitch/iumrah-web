import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { handleRequest } from './iumrah-uz-edge.mjs';
const config = JSON.parse(readFileSync(new URL('../wrangler.uz.jsonc', import.meta.url), 'utf8'));
assert.equal(config.name, 'iumrah-web');
assert.equal(config.routes[0].pattern, 'iumrah.uz');
assert.ok(!config.d1_databases && !config.vars && !config.secrets);
const req = (path, init) => new Request('https://iumrah.uz' + path, init);
let calls = 0;
const upstream = async (r) => {
  calls++;
  assert.equal(new URL(r.url).origin, 'https://iumrah.app');
  assert.equal(r.redirect, 'manual');
  return new Response('real site', { headers: { 'content-type': 'text/html' } });
};
assert.equal(await (await handleRequest(req('/'), upstream)).text(), 'real site');
for (const path of ['/api/mcp', '/api/mcp-secure/oauth-check', '/oauth/token', '/.well-known/oauth-authorization-server', '/integrations/chatgpt']) assert.equal((await handleRequest(req(path), upstream)).status, 503);
assert.equal(calls, 1);
assert.equal((await handleRequest(new Request('https://iumrah.app/'), upstream)).status, 421);
assert.equal((await handleRequest(req('//evil.example'), upstream)).status, 400);
assert.equal((await handleRequest(req('/api/bookings', { method: 'POST', headers: { origin: 'https://evil.example' }, body: '{}' }), upstream)).status, 403);
const booking = await handleRequest(req('/api/bookings?x=1', { method: 'POST', headers: { origin: 'https://iumrah.uz', cookie: 'session=abc', authorization: 'Bearer example', 'content-type': 'application/json', 'x-forwarded-host': 'evil.example' }, body: '{"id":1}' }), async r => {
  assert.equal(r.url, 'https://iumrah.app/api/bookings?x=1');
  assert.equal(r.headers.get('cookie'), 'session=abc');
  assert.equal(r.headers.get('authorization'), 'Bearer example');
  assert.equal(r.headers.get('origin'), 'https://iumrah.uz');
  assert.equal(r.headers.has('x-forwarded-host'), false);
  assert.equal(await r.text(), '{"id":1}');
  return new Response('{}', { status: 201, headers: { 'content-type': 'application/json', 'set-cookie': 'session=abc; Domain=iumrah.app; Path=/; Secure; HttpOnly; SameSite=Lax' } });
});
assert.equal(booking.status, 201);
assert.equal(booking.headers.get('cache-control'), 'private, no-store');
assert.equal(booking.headers.get('set-cookie'), 'session=abc; Path=/; Secure; HttpOnly; SameSite=Lax');
const redirect = await handleRequest(req('/a'), async () => new Response(null, { status: 302, headers: { location: 'https://iumrah.app/account' } }));
assert.equal(redirect.headers.get('location'), 'https://iumrah.uz/account');
const external = await handleRequest(req('/a'), async () => new Response(null, { status: 302, headers: { location: 'https://external.example/' } }));
assert.equal(external.headers.get('location'), 'https://external.example/');
assert.equal((await handleRequest(req('/'), async () => { throw new Error('network'); })).status, 502);
console.log('iumrah.uz edge routing, auth forwarding, redirect safety, MCP and zero-binding config: PASS');

const { routeUz } = await import('./iumrah-uz-routing.mjs');
const commit='1'.repeat(40);let localCalls=0,backendCalls=0;
const env={IUMRAH_WEB_RELEASE:commit,IUMRAH_BACKEND:{fetch:async r=>{backendCalls++;assert.match(new URL(r.url).pathname,/^\/(api\/(package|offers|bookings|catalog\/hotels)|\.well-known)/);return Response.json({ok:true});}}};
const ctx={};const local=async(r,e,c)=>{assert.equal(e,env);assert.equal(c,ctx);localCalls++;return new Response('LOCAL '+new URL(r.url).pathname)};
for(const host of ['iumrah.uz','iumrah.app','iumrah.us']){
 const request=(p,init)=>new Request('https://'+host+p,init);
 for(const p of ['/','/hotels','/booking','/account','/support','/discovery-data/hotels','/api/airports','/api/flights/data','/api/storefront/flight-recommendations','/api/account/session']){
  const r=await routeUz(request(p),env,ctx,local);assert.equal(r.headers.get('x-iumrah-release'),commit);assert.match(await r.text(),/^LOCAL /);
 }
 for(const p of ['/api/package/health','/api/package/nuitee/hotels','/api/catalog/hotels','/api/offers','/api/bookings/offers/'+('a'.repeat(64))])assert.equal((await routeUz(request(p),env,ctx,local)).status,200);
 for(const p of ['/api/mcp','/oauth/token','/integrations/chatgpt'])assert.equal((await routeUz(request(p),env,ctx,local)).status,503);
 assert.equal((await routeUz(request('/api/package/quote',{method:'POST',headers:{origin:'https://evil.example'},body:'{}'}),env,ctx,local)).status,403);
 assert.equal((await routeUz(request('/%252fapi/bookings'),env,ctx,local)).status,400);
}
assert.equal(localCalls,30);assert.equal(backendCalls,15);
assert.equal((await routeUz(req('/api/package/health'),{},ctx,local)).status,503);
assert.equal((await routeUz(new Request('https://evil.example/'),env,ctx,local)).status,421);
console.log('PASS: both domains, direct backend binding, local discovery and API routes, no public-domain proxy');
