/** Smart mode cannot include connecting flights or expired departures. */
const ts = require('typescript');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const source = fs.readFileSync('lib/smart-plan.ts', 'utf8');
const code = ts.transpileModule(source, {compilerOptions:{module: ts.ModuleKind.CommonJS,target: ts.ScriptTarget.ES2022}}).outputText;
const fakeGroup = (xs, origin, destination, back) => ({
  complete: xs.filter(x=>x.inbound && x.outbound.origin===origin && x.outbound.destination===destination && x.inbound.origin===back),
  outbound: xs.filter(x=>!x.inbound && x.outbound.origin===origin && x.outbound.destination===destination),
  returns: xs.filter(x=>!x.inbound && x.outbound.origin===back && x.outbound.destination===origin),
});
const mod = {exports:{}};
new Function('require','module','exports',code)(()=>({publishedFlightGroups:fakeGroup}),mod,mod.exports);
const {planPublishedSmartFlights} = mod.exports;
const leg = (from,to,stops) => ({airline:'Air',flight_number:'AB123',origin:from,destination:to,stops});
const rec = (id,date,from,to,nonstop=true,stops=0,inbound=null,returnDate=null) => ({id,outboundDate:date,inboundDate:returnDate,outbound:leg(from,to,stops),inbound,nonstop});
const sourceRows = [
 rec('a','2027-02-10','TAS','MED'),
 rec('b','2027-02-17','JED','TAS'),
 rec('connecting','2027-02-10','TAS','MED',false,1),
 rec('mislabelled','2027-02-11','TAS','MED',true,1),
 rec('return-connected','2027-02-18','JED','TAS',true,2),
 rec('expired','2026-01-10','TAS','MED'),
 rec('paired-connected','2027-02-12','TAS','MED',true,0,leg('JED','TAS',2),'2027-02-19'),
];
const result=planPublishedSmartFlights(sourceRows, {origin:'TAS',month:'2027-02',durationDays:7,scope:'both',firstCity:'MED'}, '2026-11-20');
assert.equal(result.length,1);
assert.equal(result[0].selection.outboundID,'a');
assert.equal(result[0].selection.returnID,'b');
assert.equal(result[0].departureDay,'2027-02-10');
assert.equal(result[0].returnDay,'2027-02-17');
assert.deepEqual(planPublishedSmartFlights(sourceRows, {origin:'TAS',month:'2026-01',durationDays:7,scope:'both',firstCity:'MED'}, '2026-11-20'),[]);
console.log('PASS: Smart only recommends published non-stop future flights with appropriate return airport');
