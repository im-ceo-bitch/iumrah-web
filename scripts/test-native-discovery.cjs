const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),path=require('node:path');
const root=path.join(__dirname,'..');const mods=new Map();
class NextResponse extends Response{static json(body,options){return new NextResponse(JSON.stringify(body),{...options,headers:{'content-type':'application/json',...options?.headers}})}}
let calls=[];let env={};
function load(name){if(mods.has(name))return mods.get(name).exports;const m={exports:{}};mods.set(name,m);const f=path.join(root,name+'.ts');const out=ts.transpileModule(fs.readFileSync(f,'utf8'),{fileName:f,reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});assert.equal(out.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);new Function('require','module','exports',out.outputText)(n=>n==='next/server'?{NextResponse}:n==='@opennextjs/cloudflare'?{getCloudflareContext:()=>({env})}:n==='@/lib/airports/search'?{searchAirports:()=>[{iata:'TAS'}]}:n.startsWith('@/')?load(n.slice(2)):(()=>{throw Error(n)})(),m,m.exports);return m.exports;}
const leg=(origin,destination,date='2026-12-10')=>({origin,destination,departure_at:date+'T10:00:00',arrival_at:date+'T14:00:00',airline:'Uzbekistan Airways',airline_code:'HY',flight_number:'123',duration_minutes:240,stops:0,cabin_class:'economy'});
const published={id:'p1',outbound:leg('TAS','JED'),outboundDate:'2026-12-10',nonstop:true};
const returning={id:'p2',outbound:leg('MED','TAS','2026-12-17'),currency:'USD',perTravelerFare:230};
const paired={id:'p3',outbound:leg('TAS','JED','2026-12-11'),inbound:leg('MED','TAS','2026-12-18'),currency:'USD',perTravelerFare:500};
const hotel={id:'lp123',name:'Fixture Makkah Hotel',city:'makkah',minimumRate:{price:450,currency:'USD'}};
const fake=async r=>{calls.push(r);const p=new URL(r.url).pathname;assert.equal(new URL(r.url).hostname,'iumrah-backend.internal');if(p.endsWith('/recommendations'))return Response.json({ok:true,recommendations:[published]});if(p.endsWith('/storefront/flights'))return Response.json({ok:true,options:[{...published,currency:'USD',perTravelerFare:200},returning,paired,{id:'other',outbound:leg('SKD','JED')}]});if(p.endsWith('/rates'))return Response.json({ok:true,rates:[{roomId:'r1',price:450,currency:'USD'}]});if(p.endsWith('/hotel'))return Response.json({ok:true,hotel});if(p.endsWith('/flights/data'))return Response.json({ok:true,offers:[]});return Response.json({ok:true,hotels:[hotel],sandbox:false});};
env={IUMRAH_BACKEND:{fetch:fake}};
const route=load('app/discovery-data/[kind]/route');const request=(kind,q)=>route.GET({nextUrl:new URL('https://iumrah.uz/discovery-data/'+kind+'?'+q)},{params:Promise.resolve({kind})});
(async()=>{
const stay='city=makkah&checkin=2026-12-01&checkout=2026-12-08&adults=2&catalogOnly=1';
let r=await request('hotels',stay);assert.equal(r.status,200);assert.deepEqual((await r.json()).hotels,[hotel]);assert.equal(new URL(calls.at(-1).url).pathname,'/api/package/nuitee/hotels');assert.equal(new URL(calls.at(-1).url).searchParams.get('catalogOnly'),'1');
assert.equal((await request('hotels',stay.replace('2026-12-08','2026-11-30'))).status,400);assert.equal((await request('hotels',stay.replace('2026-12-08','2026-12-32'))).status,400);
assert.equal((await request('hotel','hotelId=lp123&language=ru')).status,200);
assert.equal((await request('rates','hotelId=lp123&checkin=2026-12-01&checkout=2026-12-08&adults=2&language=ru')).status,200);assert.equal(calls.at(-1).method,'POST');assert.deepEqual(await calls.at(-1).json(),{hotelId:'lp123',checkin:'2026-12-01',checkout:'2026-12-08',adults:2,children:[],language:'ru'});
assert.equal((await request('rates','hotelId=lp123&checkin=2026-12-01&checkout=2026-12-08&adults=9')).status,400);
const q='umrah_origin=TAS&from=2026-12-01&to=2027-12-01';
r=await request('flights',q);assert.equal(r.status,200);let data=await r.json();assert.equal(data.recommendations.length,3);assert.equal(data.recommendations.find(x=>x.id==='p1').oneWayPriceUSD,200);assert.equal(data.recommendations.find(x=>x.id==='p2').oneWayPriceUSD,230);assert.equal(data.recommendations.find(x=>x.id==='p3').oneWayPriceUSD,undefined);assert.equal(data.partial,false);
// A missing projection must not hide the other publication.
env.IUMRAH_BACKEND.fetch=async r=>new URL(r.url).pathname.endsWith('/recommendations')?Response.json({ok:false},{status:503}):fake(r);data=await(await request('flights',q)).json();assert.equal(data.recommendations.length,3);assert.equal(data.partial,true);
env.IUMRAH_BACKEND.fetch=fake;
const alias=load('app/api/storefront/flight-recommendations/route');assert.equal((await alias.GET({nextUrl:new URL('https://iumrah.app/api/storefront/flight-recommendations?'+q)})).status,200);
assert.equal((await request('fares','origin=TAS&destination=JED&departure=2026-12')).status,200);assert.equal((await request('fares','origin=TAS&destination=TAS&departure=2026-12')).status,400);
assert.equal((await request('airports','q=TAS')).status,200);assert.equal((await request('http://evil','')).status,400);
env.IUMRAH_BACKEND.fetch=async()=>new Response('not json',{status:200});assert.equal((await request('hotels',stay)).status,503);assert.equal((await request('flights',q)).status,503);
env={};assert.equal((await request('hotels',stay)).status,503);
assert(!fs.readFileSync(path.join(root,'components/hotels/HotelsPage.tsx'),'utf8').includes('api<{offers:FlightOffer[]}>'));
console.log('PASS: Nuitee catalogue/detail/rate binding, dual D1 projections, deduplication, valid one-way prices, error states, no supplier feed in Hotels tab');
})().catch(e=>{console.error(e);process.exit(1)});
