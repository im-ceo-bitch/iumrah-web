#!/usr/bin/env node
/* Supplier and review-edit behavior: executable source-level tests without an API key. */
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const script = fs.readFileSync(path.join(root, 'lib/smart/transactional-edits.ts'), 'utf8');
const compiled = ts.transpileModule(script, {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const oldDraft = {
  tier:'comfort', createdAt:'2026-11-20T00:00:00Z', travelers:{adults:2,children:0,infants:0,rooms:1},
  journey:{outbound:{origin:'TAS', destination:'MED'}},
  stay:{makkahNights:3,madinahNights:3},meals:{makkahLunch:false,makkahDinner:false,madinahDinner:false},
  transferVehicle:'carnival',haramainEnabled:false,haramainFareClass:'economy',haramainTicketCount:2,
  makkahHotel:{id:'m'},madinahHotel:{id:'d'},makkahRoomId:'m1',madinahRoomId:'d1',
  nuiteeRooms:[{city:'makkah',roomId:'m1'},{city:'madinah',roomId:'d1'}],
  quote:{quoteId:'server-old',quoteProof:'old',bookingAllowed:true,totalPackagePrice:1200,currency:'USD'}
};
let quoteResponse;
let quoteArgs;
let assemblyResponse;
const moduleHolder = {exports:{}};
const fakeRequire = (name) => {
  if(name.includes('web-package'))return{requestPackageQuote:async(args)=>{quoteArgs=args; if(quoteResponse instanceof Error)throw quoteResponse; return quoteResponse}};
  if(name.includes('web-quote-contract'))return{validateSupplierRooms:()=>true};
  if(name.includes('assemble-ios-v7'))return{assembleSmartPublished:async()=>{if(assemblyResponse instanceof Error)throw assemblyResponse;return assemblyResponse},assembleSmartDataPair:async()=>{if(assemblyResponse instanceof Error)throw assemblyResponse;return assemblyResponse}};
  throw Error('Unexpected dependency '+name);
};
vm.runInNewContext(compiled,{module:moduleHolder,exports:moduleHolder.exports,require:fakeRequire,DOMException,Date,Error,Number}, {filename:'transactional-edits.js'});
const {repriceSmartSelection,replaceSmartFlight,replaceSmartDataFlight,SMART_VEHICLE_CAPACITY}=moduleHolder.exports;
assert.deepEqual(JSON.parse(JSON.stringify(SMART_VEHICLE_CAPACITY)),{malibu:3,carnival:7,yukon:6});
(async()=>{
  const snap=JSON.stringify(oldDraft);
  await assert.rejects(repriceSmartSelection({...oldDraft,travelers:{...oldDraft.travelers,adults:4}},{transferVehicle:'malibu'},()=>{}),/SMART_TRANSFER_CAPACITY_UNAVAILABLE/);
  quoteResponse=Error('supplier offline');
  await assert.rejects(repriceSmartSelection(oldDraft,{transferVehicle:'yukon'},()=>{}),/supplier offline/);
  assert.equal(JSON.stringify(oldDraft),snap,'old confirmed package must not be mutated on failure');
  quoteResponse={quoteId:'local-invented',quoteProof:'!',bookingAllowed:true,totalPackagePrice:2000};
  await assert.rejects(repriceSmartSelection(oldDraft,{transferVehicle:'yukon'},()=>{}),/SMART_QUOTE_UNAVAILABLE/);
  quoteResponse={quoteId:'server-fresh',quoteProof:'signed',bookingAllowed:true,totalPackagePrice:2000};
  const updated=await repriceSmartSelection(oldDraft,{transferVehicle:'yukon'},()=>{});
  assert.equal(updated.transferVehicle,'yukon');
  assert.equal(updated.quote.quoteId,'server-fresh');
  assert.equal(quoteArgs.transferVehicle,'yukon');
  assert.equal(JSON.stringify(oldDraft),snap);
  assemblyResponse=Error('hotel pricing unavailable');
  await assert.rejects(replaceSmartFlight(oldDraft,{}, {},()=>{}),/hotel pricing unavailable/);
  assert.equal(JSON.stringify(oldDraft),snap);
  assemblyResponse={...oldDraft,transferVehicle:'carnival',quote:{...oldDraft.quote,quoteId:'server-new'}};
  const next=await replaceSmartFlight(oldDraft,{}, {},()=>{});
  assert.equal(next.quote.quoteId,'server-new');
  assert.equal(JSON.stringify(oldDraft),snap);
  await assert.rejects(replaceSmartDataFlight(oldDraft,{}, {party:{adults:1,childAges:[6]}},()=>{}),/SMART_AVIASALES_PARTY_FARE_UNAVAILABLE/);
  const dataReplacement=await replaceSmartDataFlight(oldDraft,{}, {party:{adults:2,childAges:[]}},()=>{});
  assert.equal(dataReplacement.quote.quoteId,'server-new');
  console.log('PASS: iOS Smart V7 edit parity — capacity, verified requote, failed supplier rollback, flight replacement, immutability');
})().catch(e=>{console.error(e);process.exit(1)});
