'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');const ts=require('typescript');
const root=path.resolve(__dirname,'..');const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const compiled=ts.transpileModule(read('lib/manual/estimate.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const holder={exports:{}};let received;let response={ok:true,estimate:{totalPackagePrice:2480,pricePerPerson:1240,currency:'USD',bookingAllowed:true,quoteProof:'not-an-authorized-quote',pairedFareIncluded:true,provisionalTier:false}};
vm.runInNewContext(compiled,{module:holder,exports:holder.exports,Number,JSON,Error,fetch:async(url,options)=>{received={url,options};return {ok:true,json:async()=>response};}});
(async()=>{
const {estimateFlights,requestManualEstimate,validEstimateRequest}=holder.exports;
const base={adults:2,includeMadinah:true,start:'2027-01-04',end:'2027-01-11',transferVehicle:null,haramain:{enabled:false,fareClass:'economy',ticketCount:2},rooms:[],flights:[{identity:'curated:test-id',origin:'TAS',destination:'JED',departureDate:'2027-01-04',cabin:'economy'}]};
assert.equal(validEstimateRequest(base),true);assert.equal(validEstimateRequest({...base,flights:[]}),false);assert.equal(validEstimateRequest({...base,adults:7}),false);
const estimate=await requestManualEstimate(base);assert.equal(received.url,'/api/package/estimate');assert.equal(received.options.method,'POST');assert.deepEqual(JSON.parse(received.options.body),base);assert.equal(estimate.bookingAllowed,false);assert.equal('quoteProof' in estimate,false);assert.equal(estimate.pricePerPerson,1240);
response={ok:true,estimate:{...response.estimate,currency:'SAR'}};await assert.rejects(requestManualEstimate(base),/UNAVAILABLE/);
const legs=estimateFlights({id:'pair',outbound:{origin:'TAS',destination:'JED'},inbound:{origin:'MED',destination:'TAS'},outboundDate:'2027-01-04',inboundDate:'2027-01-11',cabinClass:'economy'});assert.equal(legs.length,2);assert.equal(legs[0].identity,legs[1].identity);assert.equal(legs[1].origin,'MED');
for(const [page,mode] of [['generator','official'],['manual','manual'],['smart','smart']])assert.ok(read(`app/${page}/page.tsx`).includes(`active="${mode}"`));
for(const file of ['components/generator/FixedDatesGenerator.tsx','components/manual/ManualConfigurator.tsx','components/smart/SmartConfigurator.tsx'])assert.match(read(file),/<FinalPackageStep/);
assert.match(read('components/generator/FinalPackageStep.tsx'),/if \(!quoteReadyForBooking\(draft\)\)/);
console.log('PASS: distinct configurator routes, shared checkout, partial estimate wire format, no authorization leakage, paired flight identity');
})().catch(error=>{console.error(error);process.exitCode=1});
