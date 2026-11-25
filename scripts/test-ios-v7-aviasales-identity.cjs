'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const ts=require('typescript');
const filename=path.resolve(__dirname,'../lib/smart/aviasales-identity.ts');
const source=fs.readFileSync(filename,'utf8');
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const mockModule={exports:{}};
vm.runInNewContext(js,{module:mockModule,exports:mockModule.exports,Date,Error,Number,Math}, {filename});
const make=(route='open')=>({departureDay:'2027-02-02',returnDay:'2027-02-09',
  outbound:{id:'o1',origin:'TAS',destination:route==='open'?'MED':'JED',airlineCode:'HY',flightNumber:'123',departureAt:'2027-02-02T10:00:00+05:00',durationMinutes:320,transfers:0,price:210},
  inbound:{id:'r1',origin:'JED',destination:'TAS',airlineCode:'HY',flightNumber:'124',departureAt:'2027-02-09T12:30:00+03:00',durationMinutes:315,transfers:0,price:180}
});
const p={origin:'TAS',month:'2027-02',durationDays:7,scope:'both',firstCity:'MED',party:{adults:2,childAges:[]}};
const {smartAviasalesJourney}=mockModule.exports;
const round=smartAviasalesJourney(make('open'),p,'2027-01-20');
assert.equal(round.providerItineraryId,'aviasales:pair:TAS:MED:2027-02-02:2027-02-09:HY:123:HY:124:JED:TAS');
assert.equal(round.outbound.arrival_at,new Date(Date.parse('2027-02-02T10:00:00+05:00')+320*60000).toISOString());
assert.equal(round.inbound.arrival_at,new Date(Date.parse('2027-02-09T12:30:00+03:00')+315*60000).toISOString());
assert.equal(round.outbound.stops,0);
assert.throws(()=>smartAviasalesJourney(make(),{...p,party:{adults:2,childAges:[6]}},'2027-01-20'),/PARTY_FARE_UNAVAILABLE/);
assert.throws(()=>smartAviasalesJourney({...make(),departureDay:'2027-01-02'},p,'2027-01-20'),/PAIR_MISMATCH/);
assert.throws(()=>smartAviasalesJourney({...make(),outbound:{...make().outbound,airlineCode:''}},p,'2027-01-20'),/OFFER_INVALID/);
assert.throws(()=>smartAviasalesJourney({...make(),outbound:{...make().outbound,arrivalAt:'2027-02-01T20:00:00Z'}},p,'2027-01-20'),/OFFER_INVALID/);
assert.throws(()=>smartAviasalesJourney({...make(),inbound:{...make().inbound,destination:'MED'}},p,'2027-01-20'),/PAIR_MISMATCH/);
console.log('PASS: actual Business DataPair response without arrivalAt, computed arrival, 12-token open-jaw identity, child fare safety, invalid flight refusal');
