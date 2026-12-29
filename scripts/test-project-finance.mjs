import assert from 'node:assert/strict';
import {financeModel,financeConfig,createFinanceModel} from '../project-site/finance-model.mjs';
import {financeCopy} from '../project-site/finance-copy.mjs';
import {financeDemoJS} from '../project-site/finance-client.mjs';
import {packageModel} from '../project-site/package-model.mjs';
import {agencyConfig} from '../project-site/agency-model.mjs';
import {founderWhatsApp} from '../project-site/founder-copy.mjs';
import {financeSection} from '../project-site/finance-section.mjs';
import {renderProject} from '../project-site/render.mjs';

const d=financeConfig.defaults,q=financeModel.calculate();
assert.equal(d.componentCost,packageModel.calculate().subtotal);
assert.equal(d.fee,packageModel.calculate().input.fee);
assert.equal(d.subscription,agencyConfig.defaults.subscription);
assert.equal(q.feePerBooking,10500);
assert.equal(q.bookingPrice,160500);
assert.equal(q.paymentPerBooking,3210);
assert.equal(q.contributionPerBooking,6790);
assert.equal(q.contributionPerAgency,45000);
assert.equal(q.supplierVolume,75000000);
assert.equal(q.grossVolume,80250000);
assert.equal(q.b2cRevenue,5250000);
assert.equal(q.b2bRevenue,500000);
assert.equal(q.revenue,5750000);
assert.equal(q.paymentCost,1605000);
assert.equal(q.orderCosts,250000);
assert.equal(q.agencyCosts,50000);
assert.equal(q.totalCosts,3405000);
assert.equal(q.operatingResult,2345000);
assert.equal(q.annualRevenue,69000000);
assert.equal(q.annualResult,28140000);
assert.equal(q.breakEven,155);
assert.equal(q.input.acquisitionCost,0);
assert.equal(q.acquisitionLimit,4690);
assert.equal(financeModel.calculate({bookings:154}).operatingResult,-4340);
assert.equal(financeModel.calculate({bookings:155}).operatingResult,2450);
assert.equal(financeModel.calculate({acquisitionCost:4690}).operatingResult,0);
const stressed=financeModel.calculate({acquisitionCost:5000});
assert.equal(stressed.acquisitionLimit,4690);
assert.equal(stressed.operatingResult,-155000);
assert.equal(stressed.acquisitionCosts,2500000);
assert.equal(stressed.contributionPerBooking,1790);
assert.equal(stressed.breakEven,587);
assert.equal(financeModel.calculate({acquisitionCost:6790}).breakEven,null);
assert.equal(financeModel.calculate({bookings:0,agencies:100}).acquisitionLimit,null);
assert.equal(financeModel.scenario(stressed.input,'pilot').acquisitionLimit,null);
assert.equal(financeModel.scenario(stressed.input,'pilot').input.acquisitionCost,5000);
for(const raw of ['46.90','46,90','٤٦٫٩٠','۴۶٫۹۰','46.9'])assert.equal(financeModel.parse('acquisitionCost',raw),4690);
for(const raw of ['',null,undefined,NaN,'0.001','-1','1e2','1000.01','3 2','46,9.1'])assert.equal(financeModel.parse('acquisitionCost',raw),null);
for(const raw of ['-1','1.1','10001','+1','3e3',''])assert.equal(financeModel.parse('bookings',raw),null);
assert.equal(financeModel.parse('bookings','155'),155);
assert.equal(financeModel.parse('bookings','10000'),10000);
assert.equal(financeModel.parse('paymentBps','2.25'),225);
assert.equal(financeModel.parse('paymentBps','2.27'),null);
assert.equal(financeModel.parse('agencies','501'),null);
assert.equal(financeModel.parse('acquisitionCost','0'),0);
assert.equal(financeModel.parse('acquisitionCost','1000'),100000);
const examples=[
  packageModel.calculate({route:'makkah',ziyarat:false,hotel:'economy',makkahNights:1,fee:5}),
  packageModel.calculate({route:'makkah',ziyarat:false,makkahNights:3}),
  packageModel.calculate({guests:4,hotel:'comfort',flight:'extended',makkahNights:10,madinahNights:7,fee:9})
];
assert.deepEqual(examples.map(item=>item.subtotal),[84500,107000,870000]);
for(const pkg of examples){
  const detail={source:'package',componentCost:pkg.subtotal,fee:pkg.input.fee,acquisitionCost:0};
  const updated=financeModel.applyExample(stressed.input,detail);
  assert.deepEqual(updated,{...stressed.input,componentCost:pkg.subtotal,fee:pkg.input.fee});
  assert.equal(financeModel.calculate(updated).feePerBooking,pkg.revenue);
  const agency=financeModel.applyExample(updated,{source:'agency',subscription:20000,agencies:25,fee:0});
  assert.deepEqual(agency,{...updated,subscription:20000,agencies:25});
}
for(const invalid of [null,{},{source:'other'},{source:'agency',agencies:1,subscription:2001},{source:'package',componentCost:870500,fee:7},{source:'agency',agencies:501,subscription:50000}]){
  assert.equal(financeModel.applyExample(d,invalid),null);
}
assert.equal(financeModel.scenario(d,'pilot').operatingResult,-596000);
assert.equal(financeModel.scenario(d,'expansion').operatingResult,14330000);
assert.equal(financeModel.currentPreset(d),'base');
assert.equal(financeModel.currentPreset({...d,agencies:3}),null);
assert.deepEqual(financeModel.scenario({...d,fee:9,paymentBps:500},'pilot').input,{...d,bookings:100,agencies:5,fee:9,paymentBps:500});
assert.deepEqual(financeModel.scenario(d,'invalid'),q);
assert.deepEqual(financeModel.normalize(null),d);
assert.deepEqual(financeModel.normalize({bookings:NaN,componentCost:'150000',fee:7.5,agencies:Infinity,subscription:null,paymentBps:{},orderCost:undefined,agencyCost:[],fixedCost:1.7}),d);
assert.deepEqual(financeModel.normalize({bookings:10001,componentCost:-1,fee:0,agencies:-1,subscription:105555,paymentBps:488,orderCost:-100,agencyCost:999999,fixedCost:-1}),{bookings:10000,componentCost:50000,fee:5,agencies:0,subscription:110000,paymentBps:500,orderCost:0,acquisitionCost:0,agencyCost:50000,fixedCost:0});
const zero=financeModel.calculate({...d,bookings:0,agencies:0,fixedCost:0});
assert.equal(zero.revenue,0);assert.equal(zero.operatingResult,0);assert.equal(zero.revenueMixMax,1);
const agencyOnly=financeModel.calculate({...d,bookings:0,agencies:100});
assert.equal(agencyOnly.grossVolume,0);assert.equal(agencyOnly.b2bRevenue,5000000);assert.equal(agencyOnly.breakEven,0);
const negativeUnit=financeModel.calculate({...d,componentCost:50000,fee:5,paymentBps:500,orderCost:10000});
assert(negativeUnit.contributionPerBooking<0);assert.equal(negativeUnit.breakEven,null);assert.equal(negativeUnit.zeroBookingCovered,false);
const negativeCovered=financeModel.calculate({...negativeUnit.input,agencies:100});assert.equal(negativeCovered.breakEven,null);assert.equal(negativeCovered.zeroBookingCovered,true);
const beyond=financeModel.calculate({...d,componentCost:50000,fee:5,paymentBps:450,orderCost:100,fixedCost:10000000,agencies:0});assert(beyond.breakEven>10000);
let matrix=0;
for(const bookings of [0,100,500,10000])
for(const componentCost of [50000,150000,400000])
for(const fee of [5,6,7,8,9])
for(const agencies of [0,5,10,500])
for(const subscription of [10000,50000,200000])
for(const paymentBps of [0,200,500])
for(const orderCost of [0,500,10000])
for(const agencyCost of [0,5000,50000])
for(const acquisitionCost of [0,4690,100000])
for(const fixedCost of [0,1500000,10000000]){
  const a=financeModel.calculate({bookings,componentCost,fee,agencies,subscription,paymentBps,orderCost,agencyCost,fixedCost,acquisitionCost});
  const f=Math.round(componentCost*fee/100),price=componentCost+f,pay=Math.round(price*paymentBps/10000),unit=f-pay-orderCost-acquisitionCost,agencyUnit=subscription-agencyCost;
  const revenue=bookings*f+agencies*subscription,costs=bookings*(pay+orderCost+acquisitionCost)+agencies*agencyCost+fixedCost,net=revenue-costs;
  assert.equal(a.acquisitionCosts,acquisitionCost*bookings);
  if(a.acquisitionLimit===null)assert(bookings===0||net+a.acquisitionCosts<0);
  else{
    const remaining=net+a.acquisitionCosts-bookings*a.acquisitionLimit;
    assert(remaining>=0&&remaining<bookings);
  }
  assert.equal(a.grossVolume,bookings*price);assert.equal(a.grossVolume,a.supplierVolume+a.b2cRevenue);
  assert.equal(a.b2cRevenue,bookings*f);assert.equal(a.b2bRevenue,agencies*subscription);
  assert.equal(a.revenue,revenue);assert.equal(a.paymentCost,bookings*pay);assert.equal(a.totalCosts,costs);
  assert.equal(a.operatingResult,net);assert.equal(a.operatingResult,bookings*unit+agencies*agencyUnit-fixedCost+0);
  assert.equal(a.contributionPerBooking,unit);assert.equal(a.contributionPerAgency,agencyUnit);
  assert.equal(a.annualResult,net*12);assert.equal(a.annualRevenue,revenue*12);assert.equal(a.revenueMixMax,Math.max(revenue,1));
  assert.equal(a.zeroBookingCovered,agencies*agencyUnit>=fixedCost);
  if(unit>0){
    assert(a.breakEven>=0);assert(a.breakEven*unit+agencies*agencyUnit-fixedCost>=0);
    if(a.breakEven>0)assert((a.breakEven-1)*unit+agencies*agencyUnit-fixedCost<0);
  }else assert.equal(a.breakEven,null);
  for(const val of [a.grossVolume,a.revenue,a.totalCosts,a.operatingResult,a.annualResult])assert(Number.isSafeInteger(val));
  matrix++;
}
const reconstructed=new Function('config','return ('+createFinanceModel.toString()+')(config)')(financeConfig);
assert.deepEqual(reconstructed.calculate(d),q);assert.deepEqual(reconstructed.scenario(d,'pilot'),financeModel.scenario(d,'pilot'));
new Function(financeDemoJS);
assert(!/\bfetch\s*\(|\bXMLHttpRequest\b|\blocalStorage\b|\bsessionStorage\b|\bsendBeacon\b/.test(financeDemoJS));
for(const locale of ['en','ru','ar']){
  const t=financeCopy[locale];
  assert.deepEqual(Object.keys(t),Object.keys(financeCopy.en));
  for(const k of ['presets','fields','model','compare','errors','transfer'])assert.deepEqual(Object.keys(t[k]),Object.keys(financeCopy.en[k]));
  const v=financeModel.display(q,locale,t);
  for(const sample of [q,zero,agencyOnly,negativeUnit,negativeCovered,beyond,financeModel.scenario(d,'pilot')]){
    const vals=financeModel.display(sample,locale,t);
    for(const val of Object.values(vals))assert(!/\{|undefined|NaN/.test(val),val);
  }
  assert.equal(financeModel.display(negativeUnit,locale,t).breakEven,t.model.noPositive);
  assert.equal(financeModel.display(negativeCovered,locale,t).breakEven,t.model.noPositiveCovered);
  assert.equal(financeModel.display(agencyOnly,locale,t).breakEven,t.model.covered);
  const html=renderProject(locale),section=financeSection(locale);
  assert(html.includes(section));
  assert(section.includes('id="economics" data-finance-demo'));
  assert(section.includes('type="number" inputmode="numeric" min="0" max="10000" step="1"'));
  assert(section.includes('data-finance-field="acquisitionCost"'));
  assert(section.includes('data-finance-break-even'));
  assert(section.includes('data-finance-transfer'));
  assert(section.includes(v.acquisitionLimit));
  assert(section.includes(founderWhatsApp(locale,'model')));
  assert(!/\b(?:GMV|B2C|B2B|CAC|ROI|API|Rust)\b/i.test(section.replace(/<[^>]*>/g,' ')));
  const positions=['revenue','totalCosts','operatingResult','breakEven','grossVolume'].map(key=>section.indexOf('data-finance-value="'+key+'"'));
  assert(positions.every((point,i)=>point>=0&&(!i||point>positions[i-1])));
  assert.deepEqual(Object.keys(t.fields).sort(),Object.keys(financeConfig.defaults).sort());
  assert(html.includes('data-finance-controls'));assert(html.includes('data-finance-result="positive"'));
  assert.equal((html.match(/data-finance-field="/g)||[]).length,10);
  assert.equal((html.match(/data-finance-compare="/g)||[]).length,12);
  assert.equal((html.match(/data-finance-preset="/g)||[]).length,3);
  for(const key of ['grossVolume','revenue','totalCosts','operatingResult','annualResult','contributionPerBooking','contributionPerAgency'])assert(html.includes(`data-finance-value="${key}">${v[key]}</strong>`),key);
  assert(section.includes(t.note));assert(section.includes(t.scenario));assert(section.includes(t.zeroCost));
  assert(!/<form\b|on(?:click|input|change)=|\/api\/booking/i.test(html));
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
}
console.log(`PASS: combined finance model ${matrix.toLocaleString('en')} scenarios; GMV/revenue separation, payment costs, contribution, break-even, negative/zero results, per-order acquisition spend, localized inputs, presets, demo transfers and SSR parity`);
