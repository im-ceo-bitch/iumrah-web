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
const fake=async r=>{calls.push(r);const p=new URL(r.url).pathname;assert.equal(new URL(r.url).hostname,'iumrah-backend.internal');if(p==='/api/flight-hub/v1/public/flights')return Response.json({ok:true,flights:[],has_more:false});if(p.endsWith('/recommendations'))return Response.json({ok:true,recommendations:[published]});if(p.endsWith('/storefront/flights'))return Response.json({ok:true,options:[{...published,currency:'USD',perTravelerFare:200},returning,paired,{id:'other',outbound:leg('SKD','JED')}]});if(p.endsWith('/rates'))return Response.json({ok:true,rates:[{roomId:'r1',price:450,currency:'USD'}]});if(p.endsWith('/hotel'))return Response.json({ok:true,hotel});if(p.endsWith('/flights/data'))return Response.json({ok:true,offers:[]});return Response.json({ok:true,hotels:[hotel],sandbox:false});};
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
// The current Business D1 contains Flight Hub records, not curated publications.
const now=Date.now();const future=new Date(now+5*86400000);const day=future.toISOString().slice(0,10);const next=new Date(now+6*86400000).toISOString().slice(0,10);
const hubRow=(origin,destination,number,d=day)=>({flight_key:`HY|${number}|${origin}|${destination}|${d}`,airline_code:'HY',flight_number:number,origin,destination,departure_date:d,departure_at:d+'T20:30:00Z',arrival_at:new Date(Date.parse(d+'T20:30:00Z')+4*3600000).toISOString(),offers:[]});
const row=hubRow('TAS','JED','HY333');row.offers=[{provider:'ignav',currency:'USD',amount_minor:24500,adults:1,children:0,infants:0,fresh:true,price_scope:'api_observed_not_bookable',checked_at:new Date(now).toISOString()}, {provider:'ignav',currency:'USD',amount_minor:100,adults:2,children:0,infants:0,fresh:true,price_scope:'api_observed_not_bookable',checked_at:new Date(now).toISOString()}];
const back=hubRow('MED','TAS','HY334');const cancelled={...row,flight_number:'HY335',flight_key:'cancelled',operational_status:'Canceled'};
const hub=load('lib/flights/hub-catalog');assert.equal(hub.localTimestamp(day+'T20:30:00Z','TAS'),next+'T01:30:00+05:00');assert.equal(hub.mapHubFlight(row,'TAS',day,next,now).oneWayPriceUSD,245);assert.equal(hub.mapHubFlight(cancelled,'TAS',day,next,now),null);
assert.equal(hub.mapHubFlight({...row,offers:[{...row.offers[0],checked_at:new Date(now-5*3600000).toISOString()}]},'TAS',day,next,now).oneWayPriceUSD,undefined);
assert.equal(hub.mapHubFlight({...row,arrival_at:null},'TAS',day,next,now).outbound.arrival_at,'');
assert.equal(hub.mapHubFlight({...row,departure_at:null},'TAS',day,next,now),null);
assert.equal(hub.mapHubFlight({...row,destination:'DOH'},'TAS',day,next,now),null);
env={IUMRAH_BACKEND:{fetch:async r=>{const u=new URL(r.url);if(u.pathname.endsWith('/recommendations'))return Response.json({ok:true,recommendations:[]});if(u.pathname.endsWith('/storefront/flights'))return Response.json({ok:true,options:[]});if(u.pathname.endsWith('/v1/public/flights'))return Response.json({ok:true,flights:u.searchParams.has('origin')?(u.searchParams.get('page')==='0'?[row]:[cancelled]):[back],has_more:u.searchParams.has('origin')&&u.searchParams.get('page')==='0'});throw Error(u.pathname)}}};
const result=await hub.discoveryCatalog('TAS',day,next);assert.equal(result.recommendations.length,2);assert.deepEqual(result.sourceCounts,{curated:0,flightHub:2,flightHubRaw:3});assert(result.recommendations.every(r=>r.catalogSource==='flight_hub'&&r.id.startsWith('hub:')));assert.equal(result.recommendations.find(r=>r.journeyRole==='outbound').outbound.departure_at,next+'T01:30:00+05:00');
// Staff publication wins over the same physical flight in the monitoring D1.
const same={id:'staff-333',outbound:result.recommendations.find(r=>r.journeyRole==='outbound').outbound,outboundDate:next,nonstop:true};
const hubFetch=env.IUMRAH_BACKEND.fetch;env.IUMRAH_BACKEND.fetch=async r=>new URL(r.url).pathname.endsWith('/recommendations')?Response.json({ok:true,recommendations:[same]}):hubFetch(r);
const dedup=await hub.discoveryCatalog('TAS',day,next);assert.equal(dedup.recommendations.length,2);assert.equal(dedup.sourceCounts.curated,1);assert.equal(dedup.sourceCounts.flightHub,1);assert(dedup.recommendations.some(r=>r.id==='staff-333'));env.IUMRAH_BACKEND.fetch=hubFetch;
// Curated APIs remain isolated: monitor identities must never be passed off as staff-published products.
const recOnly=await load('lib/flights/published-catalog').publishedCatalog('TAS',day,next);assert.equal(recOnly.recommendations.length,0);
assert(!fs.readFileSync(path.join(root,'components/hotels/HotelsPage.tsx'),'utf8').includes('api<{offers:FlightOffer[]}>'));
console.log('PASS: Nuitee catalogue/detail/rate binding, dual D1 projections, deduplication, valid one-way prices, error states, no supplier feed in Hotels tab');
})().catch(e=>{console.error(e);process.exit(1)});
