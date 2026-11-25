/** Server-owned Smart ranking, published IDs and non-stop eligibility. */
const assert=require('node:assert/strict');const fs=require('node:fs');const ts=require('typescript');
function load(file,req){const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const m={exports:{}};new Function('module','exports','require',code)(m,m.exports,req);return m.exports}
const contract=load('lib/smart/ios-v7-contract.ts',()=>({}));
const smart=load('lib/smart-plan.ts',name=>name.includes('ios-v7-contract')?contract:{publishedFlightGroups:()=>({complete:[],outbound:[],returns:[]})});
const p={origin:'TAS',month:'2027-02',durationDays:7,scope:'both',firstCity:'MED',party:{adults:2,childAges:[]}};
const leg=(from,to)=>({origin:from,destination:to,stops:0,airline:'Demo',flight_number:'ZZ01'});
const row=(id,from,to,day,extra={})=>({id,outbound:leg(from,to),outboundDate:day,nonstop:true,inbound:null,inboundDate:null,...extra});
const source=[row('out','TAS','MED','2027-02-10'),row('ret','JED','TAS','2027-02-16'),row('wrong-return','MED','TAS','2027-02-16'),row('connecting','TAS','MED','2027-02-10',{outbound:{...leg('TAS','MED'),stops:1}}),row('paired','TAS','MED','2027-02-10',{inbound:leg('JED','TAS'),inboundDate:'2027-02-16'})];
const approved=[{outboundID:'out',returnID:'ret',departureDay:'2027-02-10',returnDay:'2027-02-16'},{completeID:'paired',departureDay:'2027-02-10',returnDay:'2027-02-16'},{outboundID:'connecting',returnID:'ret',departureDay:'2027-02-10',returnDay:'2027-02-16'},{outboundID:'out',returnID:'wrong-return',departureDay:'2027-02-10',returnDay:'2027-02-16'}];
const selected=smart.planServerPublishedSmartFlights(source,approved,p,'2026-11-21');
assert.equal(selected.length,1,'deduplicated server rank');assert.equal(selected[0].selection.outboundID,'out');assert.equal(selected[0].selection.returnID,'ret');assert.equal(selected[0].nights,6);assert.equal(selected[0].deviation,0);
assert.deepEqual(smart.planServerPublishedSmartFlights(source,[{outboundID:'connecting',returnID:'ret',departureDay:'2027-02-10',returnDay:'2027-02-16'}],p,'2026-11-21'),[]);
console.log('PASS: Smart server-owned published order, exact IATA directions, direct segments and date deviation');
