import assert from 'node:assert/strict';
import vm from 'node:vm';
import {renderProject} from '../project-site/render.mjs';
import {projectJS} from '../project-site/client.mjs';
import {founderCopy,founderPhone,founderWhatsApp} from '../project-site/founder-copy.mjs';
import {replacementConfig,replacementModel} from '../project-site/replacement-model.mjs';
import {privateModel,privateConfig} from '../private-investor/model.mjs';
import {privateCopy} from '../private-investor/copy.mjs';
import {renderPrivateModel} from './generate-investor-model.mjs';

const defaults=replacementModel.calculate();
assert.equal(defaults.total,750000);
assert.deepEqual(defaults.scenarios.map(s=>s.total),[550000,750000,1000000]);
let count=0;
for(let hours=2000;hours<=15000;hours+=500)for(let rate=25;rate<=150;rate+=5){
 const q=replacementModel.calculate({hours,rate});assert.equal(q.total,hours*rate);
 assert.deepEqual(q.scenarios.map(s=>s.total),replacementConfig.rates.map(r=>r*hours));count++;
}
assert.deepEqual(replacementModel.calculate({hours:-1,rate:900}).input,{hours:2000,rate:150});
assert.deepEqual(replacementModel.calculate({hours:NaN,rate:null}).input,replacementConfig.defaults);
assert.equal(founderPhone,'998508898856');
for(const locale of ['en','ru','ar']){
 const t=founderCopy[locale],html=renderProject(locale);
 assert.deepEqual(Object.keys(t),Object.keys(founderCopy.en));
 assert.equal(t.facts.length,3);
 for(const id of ['founder','rollout','readiness','contact'])assert(html.includes('id="'+id+'"'));
 for(const [years,detail] of t.facts)assert(html.includes(years)&&html.includes(detail));
 assert(html.includes(t.name)&&html.includes(t.contactTitle)&&html.includes(t.contactIntro));
 assert(!html.includes('95%')&&!html.includes('/project-assets/founder-makkah.jpeg'));
 assert(!html.includes('id="development-value"')&&!html.includes('data-replacement-field'));
 assert(!/clutch\.co|bls\.gov|data-replacement-demo/.test(html));
 for(const [intent,msg] of [['project',t.hello],['model',t.modelHello]]){
  const url=new URL(founderWhatsApp(locale,intent));assert.equal(url.origin,'https://wa.me');assert.equal(url.pathname,'/'+founderPhone);assert.equal(url.searchParams.get('text'),msg);assert(html.includes(url.href));
 }
 assert(!html.includes('private-investor/'));assert(!html.includes('startingCash'));assert(!/<form\b/.test(html));
 const page=renderPrivateModel(locale);assert(page.includes('noindex'));assert(!/<(?:script|link)[^>]*(src|href)=/.test(page));assert(!/https?:\/\//.test(page));assert.equal(privateCopy[locale].fields.length,Object.keys(privateConfig.defaults).length);assert.equal([...page.matchAll(/data-key=/g)].length,Object.keys(privateConfig.defaults).length);
 new vm.Script(page.match(/<script>([\s\S]*?)<\/script>/)[1]);
}
new vm.Script(projectJS);
const base=privateModel.calculate();
assert.equal(base.months.length,12);
assert.equal(base.months[0].revenue,1300000);
assert.equal(base.months[0].costs,2096000);
assert.equal(base.months[0].balance,2204000);
assert.equal(base.totals.revenue,34901500);
assert.equal(base.totals.result,3424970);
assert.equal(base.endingCash,privateConfig.defaults.startingCash-privateConfig.defaults.launch+base.totals.result);
let privateCases=0;
for(const bookings of [0,1,100,10000])for(const growth of [-50,0,10,50])for(const agencies of [0,5,500])for(const churn of [0,2,100])for(const fee of [5,7,9])for(const startingCash of [0,5000000,100000000]){
 const q=privateModel.calculate({bookings,growth,agencies,churn,fee,startingCash});
 let balance=startingCash-q.i.launch,minimum=balance;
 for(const m of q.months){assert(Number.isSafeInteger(m.revenue));assert(Number.isSafeInteger(m.costs));assert(m.bookings>=0&&m.agencies>=0);assert.equal(m.result,m.revenue-m.costs);balance+=m.result;assert.equal(m.balance,balance);minimum=Math.min(minimum,balance);}
 assert.equal(q.endingCash,balance);assert.equal(q.additionalCash,Math.max(0,-minimum));
 assert.equal(q.totals.result,q.totals.revenue-q.totals.costs);
 privateCases++;
}
const zero=privateModel.calculate({bookings:0,agencies:0,newAgencies:0,fixedCost:0,startingCash:0,launch:50000});
assert.equal(zero.additionalCash,50000);assert.equal(zero.totals.revenue,0);
console.log(`PASS: founder localized copy, direct WhatsApp only, ${count} replacement-cost scenarios, ${privateCases} 12-month private scenarios, offline export and JS parsing`);
