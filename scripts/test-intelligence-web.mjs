// Run with Node 22: node --experimental-strip-types --test scripts/test-intelligence-web.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {createAnalytics,getConsent,setConsent,screenForPath} from '../lib/analytics/client.ts';
function storage(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}
test('consent, persistent installation ID, 30-minute session and no raw route data', async()=>{
 const oldFetch=globalThis.fetch, oldNow=Date.now;
 globalThis.localStorage=storage();globalThis.sessionStorage=storage();
 globalThis.window={setInterval:()=>1,clearInterval:()=>{}};
 globalThis.document={visibilityState:'visible',addEventListener:()=>{},removeEventListener:()=>{}};
 const sent=[];globalThis.fetch=async (_url,options)=>{sent.push(JSON.parse(options.body));return new Response('{}',{status:202});};
 let now=Date.now();Date.now=()=>now;
 try {
  assert.equal(createAnalytics(),null);assert.equal(localStorage.getItem('iumrah.analytics.visitor'),null);
  setConsent('yes');assert.equal(getConsent(),'yes');
  const a=createAnalytics();a.screen(screenForPath('/'));await Promise.resolve();await Promise.resolve();a.stop();
  now+=1000;const b=createAnalytics();b.screen(screenForPath('/flights/ticket/private-id'));await Promise.resolve();await Promise.resolve();b.stop();
  assert.equal(sent.length,2);assert.equal(sent[0].visitorId,sent[1].visitorId);assert.equal(sent[0].sessionId,sent[1].sessionId);
  assert.equal(sent[0].events.filter(x=>x.name==='app_first_open').length,1);
  assert.equal(sent[1].events.filter(x=>x.name==='app_open').length,0);
  assert.ok(!JSON.stringify(sent).includes('private-id'));
  now+=31*60*1000;const c=createAnalytics();c.screen('home');await Promise.resolve();await Promise.resolve();c.stop();
  assert.notEqual(sent[2].sessionId,sent[1].sessionId);assert.equal(sent[2].visitorId,sent[0].visitorId);
  setConsent('no');assert.equal(createAnalytics(),null);assert.equal(localStorage.getItem('iumrah.analytics.visitor'),null);
  assert.equal(screenForPath('/id/secret'),'');assert.equal(screenForPath('/hotels/detail'),'hotels');
 }finally{globalThis.fetch=oldFetch;Date.now=oldNow;delete globalThis.localStorage;delete globalThis.sessionStorage;delete globalThis.window;delete globalThis.document;}
});
