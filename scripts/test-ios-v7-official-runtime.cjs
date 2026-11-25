'use strict';
const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');const ts=require('typescript');
const filename=path.resolve(__dirname,'../lib/journey/official-nuitee.ts');
const js=ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const calls=[];
const mockNuitee={
 listNuiteeHotels:async(city,params)=>[{id:'lpmakkah1',name:'Test supplier hotel',city,stars:4,coverImageURL:null},{id:'internal',name:'Invalid',city,stars:4}],
 listNuiteeRates:async(id,stay)=>{calls.push({id,stay});return [{offerId:`supplier:${id}:${stay.adults}:${stay.children.join('.')}`,roomId:'rm1',price:400,currency:'USD'}];},
 roomSelection:({city,hotelId,checkin,checkout,adults,children,rate})=>({city,hotelId,checkin,checkout,adults,children,offerId:rate.offerId,roomId:rate.roomId})
};
const mockModule={exports:{}};
vm.runInNewContext(js,{module:mockModule,exports:mockModule.exports,require:(name)=>{if(name.includes('web-quote-contract'))return mockNuitee;if(name.includes('assemble-ios-v7'))return {smartStayWindows:(x)=>x};throw Error(name)},Array,Date,Error,Math,Number,Set,Map,RegExp}, {filename});
const impl=mockModule.exports;
const stay={makkahCheckIn:'2027-02-02',makkahCheckOut:'2027-02-08',madinahCheckIn:'2027-02-08',madinahCheckOut:'2027-02-10'};
(async()=>{
 const travelers={adults:3,children:1,infants:1,rooms:2};
 const allocation=impl.officialGuestDistribution(travelers,[8,1]);
 assert.equal(allocation.reduce((n,x)=>n+x.adults,0),3);assert.equal(allocation.reduce((n,x)=>n+x.children.length,0),2);
 assert.throws(()=>impl.officialGuestDistribution(travelers,[]),/AGES_REQUIRED/);
 assert.throws(()=>impl.officialGuestDistribution({...travelers,adults:6,children:0,infants:0,rooms:1},[]),/ROOM_OCCUPANCY_UNAVAILABLE/);
 const catalog=await impl.officialHotelCatalog('makkah','comfort',stay,travelers);
 assert.equal(catalog.length,1);assert.equal(catalog[0].id,'lpmakkah1');
 const details=await impl.officialRatesForHotel('makkah',catalog[0].id,stay,travelers,[8,1]);
 assert.equal(details.length,2);assert.equal(calls.length,2);
 const selected=impl.officialSelectedRooms('makkah',catalog[0].id,stay,details,[0,0]);
 assert.equal(selected.length,2);assert.equal(selected[0].city,'makkah');
 assert.deepEqual(Array.from(selected.map(r=>r.id)),['makkah:0','makkah:1']);
 assert.ok(selected.every(x=>x.offerId.startsWith('supplier:')));
 assert.throws(()=>impl.officialSelectedRooms('makkah',catalog[0].id,stay,details,[0]),/INCOMPLETE_RATE_SELECTION/);
 console.log('PASS: official Nuitee exact guest ages, adult-per-room limit, supplier room offers, unique IDs, missing tariff refusal');
})().catch(err=>{console.error(err);process.exitCode=1});
