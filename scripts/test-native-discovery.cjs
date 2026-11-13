const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const path=require('node:path');const f=path.join(__dirname,'..','app/discovery-data/[kind]/route.ts');const js=ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
class NextResponse extends Response{static json(body,options){return new NextResponse(JSON.stringify(body),options)}}
const mod={exports:{}};new Function('require','module','exports',js)(n=>n==='next/server'?{NextResponse}:n==='@/lib/airports/search'?{searchAirports:()=>[{iata:'TAS'}]}:null,mod,mod.exports);
let calls=[];global.fetch=async(url,init)=>{calls.push([url,init]);return new Response(JSON.stringify({ok:true,hotels:[]}),{headers:{'content-type':'application/json'}})};
const request=(kind,q)=>mod.exports.GET({nextUrl:new URL('https://iumrah.uz/discovery-data/'+kind+'?'+q)},{params:Promise.resolve({kind})});
(async()=>{
const stay='city=makkah&checkin=2026-12-01&checkout=2026-12-08&adults=2&catalogOnly=1';
assert.equal((await request('hotels',stay)).status,200);assert.equal(calls.at(-1)[0].hostname,'iumrah-backend.helloiumrah.workers.dev');assert.equal(calls.at(-1)[0].pathname,'/api/package/nuitee/hotels');assert.equal(calls.at(-1)[0].searchParams.get('catalogOnly'),'1');
assert.equal((await request('hotels',stay.replace('2026-12-08','2026-11-30'))).status,400);assert.equal((await request('hotels',stay.replace('2026-12-08','2026-12-32'))).status,400);
assert.equal((await request('rates','hotelId=H1&checkin=2026-12-01&checkout=2026-12-08&adults=2&language=ru')).status,200);assert.equal(calls.at(-1)[1].method,'POST');assert.deepEqual(JSON.parse(calls.at(-1)[1].body),{hotelId:'H1',checkin:'2026-12-01',checkout:'2026-12-08',adults:2,children:[],language:'ru'});
assert.equal((await request('rates','hotelId=H1&checkin=2026-12-01&checkout=2026-12-08&adults=9')).status,400);
assert.equal((await request('flights','umrah_origin=TAS&from=2026-12-01&to=2027-12-01')).status,200);assert.equal(calls.at(-1)[0].pathname,'/api/package/flights/recommendations');
assert.equal((await request('fares','origin=TAS&destination=JED&departure=2026-12')).status,200);assert.equal(calls.at(-1)[0].searchParams.get('view'),'offers');assert.equal((await request('fares','origin=TAS&destination=TAS&departure=2026-12')).status,400);
assert.equal((await request('airports','q=TAS')).status,200);assert.equal((await request('http://evil','')).status,400);
global.fetch=async()=>new Response('not json',{status:200});assert.equal((await request('hotels',stay)).status,503);console.log('PASS: local catalogue, provider POST, validation, no cross-domain proxy, airport, invalid upstream');
})().catch(e=>{console.error(e);process.exit(1)});
