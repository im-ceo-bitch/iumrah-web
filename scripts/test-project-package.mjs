import assert from 'node:assert/strict';
import { packageConfig, packageModel, createPackageModel } from '../project-site/package-model.mjs';
import { packageCopy } from '../project-site/package-copy.mjs';
import { packageDemoJS } from '../project-site/package-client.mjs';
import { renderProject } from '../project-site/render.mjs';

const baseline=packageModel.calculate();
assert.deepEqual(baseline.costs,{flight:60000,hotel:50000,transfers:15000,guide:10000,ziyarat:15000});
assert.equal(baseline.subtotal,150000);
assert.equal(baseline.revenue,10500);
assert.equal(baseline.total,160500);
assert.equal(packageModel.calculate({...packageConfig.defaults,fee:5}).total,157500);
assert.equal(packageModel.calculate({...packageConfig.defaults,fee:9}).total,163500);
assert.deepEqual(packageModel.calculate({...packageConfig.defaults,arrival:'MED'}).cities,['madinah','makkah']);
const only=packageModel.calculate({...packageConfig.defaults,route:'makkah',arrival:'MED',ziyarat:false});
assert.deepEqual(only.cities,['makkah']);
assert.equal(only.input.arrival,'JED');
assert.equal(only.exit,'JED');
assert.equal(only.input.madinahNights,0);
assert.deepEqual(only.costs,{flight:60000,hotel:30000,transfers:7000,guide:10000,ziyarat:0});
assert.equal(only.subtotal,107000);
assert.equal(only.revenue,7490);
assert.equal(only.total,114490);
assert(!only.itinerary.some(item=>item.city==='madinah'||item.kind==='intercity'||item.kind==='ziyarat'));
assert.deepEqual(packageModel.normalize(null),packageConfig.defaults);
assert.deepEqual(packageModel.normalize({route:'fake',arrival:'bad',guests:-3,flight:'__proto__',hotel:'constructor',makkahNights:1000,madinahNights:NaN,ziyarat:'false',fee:8.5}),packageConfig.defaults);
assert.deepEqual(packageModel.normalize({guests:'2',fee:100}),packageConfig.defaults);
const party=packageModel.calculate({...packageConfig.defaults,guests:3,hotel:'economy',flight:'extended'});
assert.equal(party.rooms,2);
assert.deepEqual(party.costs,{flight:240000,hotel:75000,transfers:15000,guide:10000,ziyarat:15000});
assert.equal(party.total,379850);

let matrix=0;
for(const route of packageConfig.routes)
for(const arrival of packageConfig.arrivals)
for(const guests of packageConfig.guests)
for(const flight of Object.keys(packageConfig.flightRates))
for(const hotel of Object.keys(packageConfig.hotelRates))
for(const makkahNights of packageConfig.nightsMakkah)
for(const madinahNights of packageConfig.nightsMadinah)
for(const ziyarat of [false,true])
for(const fee of packageConfig.feeRates){
  const q=packageModel.calculate({route,arrival,guests,flight,hotel,makkahNights,madinahNights,ziyarat,fee});
  const both=route==='both';
  const expectedCities=both?(arrival==='JED'?['makkah','madinah']:['madinah','makkah']):['makkah'];
  assert.deepEqual(q.cities,expectedCities);
  const expectedNights=makkahNights+(both?madinahNights:0);
  const expectedRooms=Math.ceil(guests/2);
  const expectedFlight=packageConfig.flightRates[flight]*guests;
  const expectedHotel=packageConfig.hotelRates[hotel]*expectedNights*expectedRooms;
  const expectedTransfers=both?15000:7000;
  const expectedVisits=ziyarat?(both?15000:7500):0;
  const expected=expectedFlight+expectedHotel+expectedTransfers+10000+expectedVisits;
  assert.equal(q.nights,expectedNights);
  assert.equal(q.rooms,expectedRooms);
  assert.deepEqual(q.costs,{flight:expectedFlight,hotel:expectedHotel,transfers:expectedTransfers,guide:10000,ziyarat:expectedVisits});
  assert.equal(q.subtotal,expected);
  assert.equal(q.revenue,Math.round(expected*fee/100));
  assert.equal(q.total,q.subtotal+q.revenue);
  assert(q.total>q.subtotal&&Number.isSafeInteger(q.total));
  assert.equal(q.itinerary[0].kind,'flightOut');
  assert.equal(q.itinerary[0].from,'TAS');
  assert.equal(q.itinerary[0].to,both?arrival:'JED');
  assert.equal(q.itinerary.at(-1).kind,'flightBack');
  assert.equal(q.itinerary.at(-1).from,both?(arrival==='JED'?'MED':'JED'):'JED');
  assert.equal(q.itinerary.at(-1).to,'TAS');
  assert.deepEqual(q.itinerary.filter(s=>s.kind==='stay').map(s=>s.city),expectedCities);
  assert.equal(q.itinerary.filter(s=>s.kind==='guide'&&s.city==='makkah').length,1);
  assert.equal(q.itinerary.filter(s=>s.kind==='airportTransfer').length,2);
  assert.equal(q.itinerary.filter(s=>s.kind==='intercity').length,both?1:0);
  assert.equal(q.itinerary.filter(s=>s.kind==='ziyarat').length,ziyarat?expectedCities.length:0);
  if(both){
    const intercity=q.itinerary.find(s=>s.kind==='intercity');
    assert.deepEqual([intercity.from,intercity.to],expectedCities);
  }
  matrix++;
}

// The client receives the identical model factory, not a second formula.
const reconstructed=new Function('config','return ('+createPackageModel.toString()+')(config)')(packageConfig);
assert.deepEqual(reconstructed.calculate(packageConfig.defaults),baseline);
new Function(packageDemoJS); // Parse the generated external JS; no eval in production.
assert(!/\bfetch\s*\(|\bXMLHttpRequest\b|\blocalStorage\b|\bsessionStorage\b|\bsendBeacon\b/.test(packageDemoJS));
for(const locale of ['en','ru','ar']){
  const t=packageCopy[locale];
  assert.deepEqual(Object.keys(t),Object.keys(packageCopy.en));
  assert.deepEqual(Object.keys(t.labels),Object.keys(packageCopy.en.labels));
  assert.deepEqual(Object.keys(t.units),['guests','nights','rooms','visits']);
  for(const [unit,counts] of Object.entries({guests:packageConfig.guests,nights:[1,2,3,4,5,7,10,11,17],rooms:[1,2],visits:[1,2]})){
    for(const count of counts){
      const text=packageModel.quantity(locale,t,unit,count);
      assert(!/\{|undefined/.test(text));
      assert.equal(reconstructed.quantity(locale,t,unit,count),text);
    }
  }
  const simple=packageModel.breakdown(baseline,locale,t);
  if(locale==='en'){
    assert.equal(simple[0].note,'$600 × 1 round-trip ticket');
    assert.equal(simple[1].note,'$100 × 5 nights × 1 room');
    assert.equal(packageModel.breakdown(party,locale,t)[1].note,'$75 × 5 nights × 2 rooms');
  } else if(locale==='ru'){
    assert.equal(simple[1].note,'$100 × 5 ночей × 1 номер');
    assert.equal(packageModel.quantity(locale,t,'nights',3),'3 ночи');
  } else {
    assert(simple[1].note.includes('5 ليالٍ × غرفة واحدة'));
    assert.equal(packageModel.quantity(locale,t,'nights',2),'ليلتان');
    assert.equal(packageModel.quantity(locale,t,'nights',11),'11 ليلة');
  }
  assert.equal(packageModel.breakdown(baseline,locale,t).length,5);
  for(const row of packageModel.breakdown(baseline,locale,t)) assert(!/\{|undefined/.test(row.label+row.note));
  for(const segment of baseline.itinerary) assert(!/\{|undefined/.test(Object.values(packageModel.describe(segment,locale,t)).join(' ')));
  const html=renderProject(locale);
  assert(html.includes('id="pilgrims"'));
  assert(html.includes('id="package-demo" data-package-demo'));
  const section=html.match(/<section [^>]*id="pilgrims"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert(section.includes(t.intro));
  assert(section.includes(packageModel.scenario(baseline,locale,t)));
  assert(!packageModel.scenario(only,locale,t).includes(t.places.madinah));
  assert(packageModel.scenario(party,locale,t).includes(packageModel.quantity(locale,t,'nights',3)));
  assert.match(section,/<details class="package-demo" id="package-demo" data-package-demo data-locale="[a-z]{2}">\s*<summary/);
  assert(!/Package Engine|B2C|API|backend/i.test(section));
  assert(section.includes(t.demoTitle)&&section.includes(t.transfer));
  assert(section.includes('data-package-transfer hidden'));
  assert(packageDemoJS.includes("new CustomEvent('iumrah:example'"));
  for(const k of ['subtotal','revenue','total'])assert(section.includes(`data-example-value="${k}">${packageModel.money(locale,baseline[k])}</dd>`));
  assert.equal((html.match(/data-package-field="/g)||[]).length,9);
  assert(html.includes('data-package-controls disabled'));
  assert(html.includes('data-package-fee-controls disabled'));
  assert(html.includes('min="5" max="9" step="1" value="7"'));
  assert(html.includes('max="160500" value="150000"'));
  for(const k of ['subtotal','revenue','total']){
    assert(html.includes(`data-package-value="${k}">${packageModel.money(locale,baseline[k])}</strong>`));
  }
  assert(html.includes(t.disclaimer));
  assert(html.includes(t.docsText));
  assert(!/<form\b|on(?:click|input|change)=|\/api\/booking/i.test(html));
}
console.log(`PASS: B2C package model ${matrix.toLocaleString('en')} parameter combinations; exact reference, fee boundaries, itinerary, SSR/locale parity, no external side effects`);
