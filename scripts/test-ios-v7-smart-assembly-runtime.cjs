"use strict";
const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');const ts=require('typescript');
const source=fs.readFileSync(require('node:path').resolve(__dirname,'../lib/smart/assemble-ios-v7.ts'),'utf8');
const javascript=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
function factory(overrides={}){
 let quotes=0,rooms=0;const validations=[];
 const nuitee={
  listNuiteeHotels:async(city)=>[{id:city==='makkah'?'lpa1':'lpb1',name:city,city,stars:3,coverImageURL:null}],
  listNuiteeRates:async()=>{rooms++;return [{offerId:'offer-confirmed',roomId:'room-confirmed',roomName:'Real Room',mealPlan:'breakfast',price:400,currency:'USD',refundable:true}]},
  roomSelection:({city,hotelId,checkin,checkout,adults,children,rate})=>({id:`${city}:0`,city,hotelId,checkin,checkout,adults,children,offerId:rate.offerId,roomId:rate.roomId}),
  validateSupplierRooms:(found,expected)=>{validations.push({found,expected});return found.length===expected.rooms*(expected.includeMadinah?2:1)},
  ...(overrides.nuitee||{})
 };
 const web={
  resolvePublishedSelection:async()=>({providerItineraryId:'flight-verified',outbound:{origin:'TAS',destination:'MED',stops:0},inbound:{origin:'JED',destination:'TAS',stops:0}}),
  stayPlanForJourney:()=>({startDate:'2027-02-02',endDate:'2027-02-10',totalNights:8,totalDays:9,makkahNights:5,madinahNights:3,makkahCheckIn:'2027-02-05',makkahCheckOut:'2027-02-10',madinahCheckIn:'2027-02-02',madinahCheckOut:'2027-02-05'}),
  requestPackageQuote:async()=>{quotes++;return {quoteId:'server-verified',quoteProof:'proof-verified',bookingAllowed:true,totalPackagePrice:3200,pricePerPerson:1600,currency:'USD',resolvedTier:'standard'}},
  ...(overrides.web||{})
 };
 const cjsModule={exports:{}};const context={module:cjsModule,exports:cjsModule.exports,require(name){if(name.includes('nuitee'))return nuitee;if(name.includes('price-hydration'))return {fetchPricePage:async(_req,ids)=>({ok:true,hotels:ids.map(id=>({id,minimumRate:{price:280,currency:'USD'},rateStatus:'available'}))}),validUsdRate:r=>r?.currency==='USD'&&r.price>0};if(name.includes('web-package'))return web;if(name.includes('aviasales-identity'))return {smartAviasalesJourney:()=>{throw Error('DATA_FIXTURE_NOT_USED')}};if(name.includes('ios-v7-contract'))return {smartTodayKey:()=> '2027-01-01',smartPartyCounts:party=>({adults:party.adults,children:party.childAges.filter(a=>a>=2).length,infants:party.childAges.filter(a=>a<2).length,rooms:Math.max(1,Math.ceil(party.adults/5))})};throw Error('unexpected dependency '+name)},Date,Set,Map,Error,DOMException,Math,Number,Array};
 vm.runInNewContext(javascript,context,{filename:'assemble-ios-v7.js'});
 return {impl:cjsModule.exports,counts:()=>({quotes,rooms,validations})};
}
(async()=>{
 const {impl,counts}=factory();const occupancy=impl.splitSmartOccupancy(3,[0,6],2);
 assert.equal(occupancy.length,2);assert.equal(occupancy.reduce((s,r)=>s+r.adults,0),3);assert.equal(occupancy.flatMap(r=>r.children).length,2);
 const p={origin:'TAS',month:'2027-02',durationDays:9,scope:'both',firstCity:'MED',party:{adults:2,childAges:[]}};
 const phases=[];
 const draft=await impl.assembleSmartPublished({selection:{completeID:'verified',outboundID:null,returnID:null}},p,'standard',phase=>phases.push(phase));
 assert.equal(draft.quote.quoteProof,'proof-verified');assert.equal(draft.nuiteeRooms.length,2);assert.deepEqual(Array.from(phases),['flights','hotels','transfer','price','ready']);assert.equal(counts().quotes,1);
 const unpriced=factory({web:{requestPackageQuote:async()=>({quoteId:'estimate-only',quoteProof:'',bookingAllowed:false,totalPackagePrice:100})}});
 await assert.rejects(()=>unpriced.impl.assembleSmartPublished({selection:{}},p,'standard',()=>{}),/SMART_QUOTE_UNAVAILABLE/);
 const cancelled=factory();const controller=new AbortController();controller.abort();
 await assert.rejects(()=>cancelled.impl.assembleSmartPublished({selection:{}},p,'standard',()=>{},controller.signal),/AbortError|Cancelled/);
 assert.equal(cancelled.counts().quotes,0);
 const replacements=factory({nuitee:{listNuiteeHotels:async(city)=>[
  {id:city==='makkah'?'lpa1':'lpb1',name:'Old hotel',city,stars:3},
  {id:city==='makkah'?'lpa2':'lpb2',name:'New hotel',city,stars:3},
 ]}});
 const refreshed=await replacements.impl.replaceSmartHotel(draft,p,'makkah',['lpa1'],()=>{});
 assert.equal(refreshed.makkahHotel.id,'lpa2');
 assert.equal(refreshed.madinahHotel.id,draft.madinahHotel.id);
 assert.equal(refreshed.quote.quoteProof,'proof-verified');
 assert.equal(draft.makkahHotel.id,'lpa1','original package must not be mutated');
 const failure=factory({nuitee:{listNuiteeHotels:async(city)=>[
  {id:city==='makkah'?'lpa1':'lpb1',name:'Old hotel',city,stars:3},
  {id:city==='makkah'?'lpa2':'lpb2',name:'Other hotel',city,stars:3},
 ]},web:{requestPackageQuote:async()=>{throw Error('SUPPLIER_REPRICE_FAILED')}}});
 await assert.rejects(()=>failure.impl.replaceSmartHotel(draft,p,'makkah',['lpa1'],()=>{}),/SUPPLIER_REPRICE_FAILED/);
 assert.equal(draft.makkahHotel.id,'lpa1');assert.equal(draft.quote.quoteProof,'proof-verified');
 console.log('PASS: Smart assembly runtime — real hotel offers, occupancy, quote, cancellation, transactional hotel replacement and failure preservation');
})().catch(e=>{console.error(e);process.exitCode=1});
