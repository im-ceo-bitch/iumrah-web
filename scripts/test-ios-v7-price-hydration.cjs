const assert=require('node:assert/strict');const fs=require('node:fs');const ts=require('typescript');
function compile(src){return ts.transpileModule(fs.readFileSync(src,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText}
const moduleObj={exports:{}};new Function('module','exports','fetch',compile('lib/hotels/price-hydration.ts'))(moduleObj,moduleObj.exports,(...args)=>global.fetch(...args));
const h=moduleObj.exports;
assert.equal(h.NUITEE_BULK_SIZE,40);assert.equal(h.NUITEE_BULK_CONCURRENCY,2);assert.equal(h.NUITEE_RECOVERY_CONCURRENCY,3);assert.equal(h.NUITEE_PRICE_CACHE_TTL,900000);
assert.deepEqual(h.missingRates(['a','b'],[{id:'a',minimumRate:{price:10,currency:'USD'}}]),['b']);
assert.equal(h.validUsdRate({price:0,currency:'USD'}),false);
assert.equal(h.validUsdRate({price:30,currency:'EUR'}),false);
assert.equal(h.validUsdRate({price:30,currency:'USD'}),true);
let calls=[],active=0,max=0;
const old=global.fetch;
global.fetch=async url=>{
  const u=new URL(url,'http://local');const ids=(u.searchParams.get('hotelIds')||'').split(',').filter(Boolean);
  if(u.pathname.includes('hotel-prices')){
   calls.push({kind:'bulk',ids});active++;max=Math.max(max,active);
   await new Promise(ok=>setTimeout(ok,2));active--;
   return {ok:true,json:async()=>({ok:true,hotels:ids.map((id,i)=>i%13?{id,minimumRate:{price:100+i,currency:'USD'}}:{id,rateStatus:'provider_error'})})};
  }
  calls.push({kind:'individual',id:u.searchParams.get('hotelId')});
  return {ok:true,json:async()=>({ok:true,rates:[{price:115,currency:'USD',roomId:'a',offerId:'r'}],availabilityConfirmed:true})};
};
(async()=>{
 const count=85,ids=Array.from({length:count},(_,i)=>'hotel'+i);
 let updates=[];
 await h.hydrateHotelPrices({city:'makkah',checkin:'2027-01-10',checkout:'2027-01-17',adults:2,childrenAges:[8]},ids,new AbortController().signal,(rows)=>updates.push(...rows),()=>{});
 assert.equal(calls.filter(x=>x.kind==='bulk').length,3);
 assert.deepEqual(calls.filter(x=>x.kind==='bulk').map(x=>x.ids.length),[40,40,5]);
 assert.ok(max<=2);
 assert.equal(updates.filter(x=>x.minimumRate).length>=count,true);
 assert.ok(calls.filter(x=>x.kind==='individual').length>0);
 const allCalls=calls.length;
 const controller=new AbortController();controller.abort();
 await h.hydrateHotelPrices({city:'makkah',checkin:'2027-01-10',checkout:'2027-01-17',adults:2,childrenAges:[]},ids,controller.signal,()=>{},()=>{});
 assert.equal(calls.length,allCalls);
 let limited=0,limitError='';
 global.fetch=async()=>{limited++;return {ok:false,status:429,json:async()=>({ok:false,error:'NUITEE_RATE_LIMIT'})}};
 await h.hydrateHotelPrices({city:'makkah',checkin:'2027-01-10',checkout:'2027-01-17',adults:2,childrenAges:[]},['hotel0'],new AbortController().signal,()=>{},code=>{limitError=code});
 assert.equal(limitError,'NUITEE_RATE_LIMIT');
 assert.equal(limited,1,'429 must not cause unbounded detail recovery');
 console.log('PASS: Nuitee batch 40x2, 3-way fallback, USD pricing, cancellation, 429 cooldown');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{global.fetch=old});
