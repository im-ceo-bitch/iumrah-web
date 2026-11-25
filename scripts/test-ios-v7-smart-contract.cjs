/** iOS V7 Smart rules, Business smart/plan identity & supplier booking guard. */
const assert=require('node:assert/strict');const fs=require('node:fs');const ts=require('typescript');
function load(file,dependencies={}) {
 const compiled=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const cjsModule={exports:{}};new Function('module','exports','require','fetch',compiled)(cjsModule,cjsModule.exports,(name)=>dependencies[name]||{},global.fetch);
 return cjsModule.exports;
}
const contract=load('lib/smart/ios-v7-contract.ts');
const source=fs.readFileSync('components/smart/SmartConfigurator.tsx','utf8');
assert.deepEqual(contract.IOS_SMART_DURATIONS,[3,7,10,14,20,25]);
assert.equal(contract.IOS_SMART_MAX_TRAVELERS,6);
assert.equal(contract.validSmartParty({adults:2,childAges:[]}),true);
assert.equal(contract.validSmartParty({adults:2,childAges:[1,2,3,4]}),true);
assert.equal(contract.validSmartParty({adults:2,childAges:[0,1,2,3,4]}),false);
assert.equal(contract.validSmartParty({adults:1,childAges:[0,1]}),false);
assert.equal(contract.validSmartParty({adults:2,childAges:[-1]}),false);
assert.equal(contract.validSmartParty({adults:2,childAges:[12]}),false);
assert.deepEqual(contract.smartPartyCounts({adults:2,childAges:[0,1,2,11]}),{adults:2,children:2,infants:2,rooms:1});
const p={origin:'TAS',month:'2027-02',durationDays:7,scope:'both',firstCity:'MED',party:{adults:2,childAges:[]}};
assert.equal(contract.validSmartPreferences(p,'2026-11-21'),true);
assert.equal(contract.validSmartPreferences({...p,durationDays:12},'2026-11-21'),false);
assert.equal(contract.validSmartPreferences({...p,party:{adults:6,childAges:[3]}},'2026-11-21'),false);
assert.equal(contract.validPublishedSmartPair({outboundID:'a',returnID:'b',departureDay:'2027-02-10',returnDay:'2027-02-16'},p,'2026-11-21'),true);
assert.equal(contract.validPublishedSmartPair({outboundID:'a',returnID:'b',departureDay:'2027-02-10',returnDay:'2027-02-28'},p,'2026-11-21'),false);
assert.match(source,/fetchSmartPlan\(preferences,"published"/);
assert.match(source,/IOS_SMART_DURATIONS\.map/);
assert.match(source,/party\.childAges\.map/);
assert.match(source,/SMART_DATA_PAIR_REQUIRES_VERIFIED_PACKAGE_QUOTE/);
assert.doesNotMatch(source,/planPublishedSmartFlights\(flights/);
console.log('PASS: iOS V7 Smart constraints, child ages, PackageEngine source & unverified quote guards');
assert.equal(contract.smartTodayKey(new Date('2026-11-20T20:00:00Z')),'2026-11-21');
