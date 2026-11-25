"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),vm=require("node:vm");
const ts=require("typescript");
const root=path.resolve(__dirname,"..");
function load(rel){
 const source=fs.readFileSync(path.join(root,rel),"utf8");
 const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
 const result={exports:{}};vm.runInNewContext(`(function(exports,require,module){ ${js}\n})`,{}, {filename:rel})(result.exports,()=>{throw Error("No external imports")},result);
 return result.exports;
}
function store(){const data=new Map();return {data,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}}
const date="2026-11-21",now=Date.parse("2026-11-21T12:00:00Z");
const smart=load("lib/smart/resume-draft.ts");const manual=load("lib/manual/catalog-intent.ts");
const d={step:"party",origin:"TAS",month:"2026-12",duration:7,scope:"both",firstCity:"MED",tier:"comfort",party:{adults:2,childAges:[5]}};
const s=store();
assert.equal(smart.writeSmartDraft(s,{...d,quoteProof:"secret",accountToken:"secret"},date,now),true);
assert.deepEqual(JSON.parse(s.getItem(smart.SMART_DRAFT_KEY)).draft.party.childAges,[5]);
assert.equal(JSON.stringify(s.data).includes("secret"),false);
assert.equal(smart.readSmartDraft(s,date,now).step,"party");
assert.equal(smart.readSmartDraft(s,date,now+31*86400000),null);
assert.equal(smart.writeSmartDraft(s,{...d,party:{adults:6,childAges:[5]}},date,now),false);
assert.equal(smart.writeSmartDraft(s,{...d,month:"2024-02"},date,now),false);
smart.clearSmartDraft(s);assert.equal(smart.readSmartDraft(s,date,now),null);
const f=store();f.setItem(manual.MANUAL_FLIGHT_INTENT_KEY,JSON.stringify({offer:{id:"of-1",origin:"TAS",destination:"JED",departureAt:"2026-12-03T05:00:00+05:00",returnAt:"2026-12-10T12:00:00+03:00",airlineCode:"HY",flightNumber:"HY501"},adults:2,children:0,infants:0,addedAt:new Date(now-1000).toISOString()}));
const fi=manual.readManualFlightIntent(f,date,now);assert.equal(fi.origin,"TAS");assert.equal(fi.destination,"JED");
assert.equal(manual.matchesPublishedFlight(fi,{outbound:{origin:"TAS",destination:"JED",airline_code:"HY",flight_number:"HY501"},outboundDate:"2026-12-03T05:00"}),true);
assert.equal(manual.matchesPublishedFlight(fi,{outbound:{origin:"TAS",destination:"JED",airline_code:"HY",flight_number:"HY599"},outboundDate:"2026-12-03T05:00"}),false);
assert.equal(manual.readManualFlightIntent(f,date,now+25*3600000),null);
const h=store();h.setItem(manual.MANUAL_HOTEL_INTENT_KEY,JSON.stringify({makkah:{provider:"nuitee",city:"makkah",hotelId:"h1",hotelName:"Hotel",offerId:"offer1",roomId:"r1",roomName:"Double",checkin:"2026-12-03",checkout:"2026-12-07",adults:2,selectedAt:new Date(now-1000).toISOString()}}));
const hi=manual.readManualRoomIntent(h,"makkah",date,now);assert.equal(hi.hotelId,"h1");
assert.equal(manual.matchesLiveRoom(hi,{offerId:"offer1",roomId:"r1"},"h1","2026-12-03","2026-12-07",2),true);
assert.equal(manual.matchesLiveRoom(hi,{offerId:"expired",roomId:"r1"},"h1","2026-12-03","2026-12-07",2),false);
assert.equal(manual.readManualRoomIntent(h,"makkah",date,now+9*60000),null);
console.log("iOS V7 draft and cross-catalog contracts: 17 assertions passed");
