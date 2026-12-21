import assert from 'node:assert/strict';
import { agencyModel, agencyConfig, createAgencyModel } from '../project-site/agency-model.mjs';
import { agencyCopy } from '../project-site/agency-copy.mjs';
import { agencyDemoJS } from '../project-site/agency-client.mjs';
import { renderProject } from '../project-site/render.mjs';

const d=agencyConfig.defaults,base=agencyModel.calculate();
assert.equal(base.staffBefore,50);
assert.equal(base.staffAfter,30);
assert.equal(base.retainedStaff,24);
assert.equal(base.payrollBefore,2200000);
assert.equal(base.payrollAfter,1200000);
assert.equal(base.grossSavings,1000000);
assert.equal(base.costAfter,1250000);
assert.equal(base.netSavings,950000);
assert.equal(base.annualSavings,11400000);
assert.equal(base.netPercent,43);
assert.equal(base.breakEvenStaff,1);
assert.equal(base.breakEvenPossible,true);
assert.equal(base.monthlyRevenue,500000);
assert.equal(base.annualRevenue,6000000);

const loss=agencyModel.calculate({...d,releasedStaff:0,extraCost:20000});
assert.equal(loss.netSavings,-70000);
assert.equal(loss.annualSavings,-840000);
assert.equal(loss.breakEvenStaff,2);
const equal=agencyModel.calculate({...d,releasedStaff:1});
assert.equal(equal.netSavings,0);
const smallest=agencyModel.calculate({...d,operationsStaff:1,releasedStaff:59});
assert.equal(smallest.input.releasedStaff,0);
assert.equal(smallest.retainedStaff,1);
assert.equal(smallest.breakEvenPossible,false);
const lean=agencyModel.calculate({...d,releasedStaff:43});
assert.equal(lean.retainedStaff,1);
assert.equal(lean.staffAfter,7);
assert.equal(lean.netSavings,2100000);
assert.deepEqual(agencyModel.normalize(null),d);
assert.deepEqual(agencyModel.normalize({clientStaff:'6',operationsStaff:NaN,releasedStaff:3.1,staffCost:Infinity,subscription:{},extraCost:undefined,accounts:'10'}),d);
assert.deepEqual(agencyModel.normalize({clientStaff:-100,operationsStaff:1000,releasedStaff:1000,staffCost:-1,subscription:123456,extraCost:-1,accounts:999}),{clientStaff:1,operationsStaff:60,releasedStaff:59,staffCost:10000,subscription:120000,extraCost:0,accounts:10});
const clients=agencyModel.calculate({...d,clientStaff:20});
assert.equal(clients.netSavings,base.netSavings);
assert.equal(clients.staffAfter,44);
const accounts=agencyModel.calculate({...d,accounts:500});
assert.equal(accounts.netSavings,base.netSavings);
assert.equal(accounts.monthlyRevenue,25000000);
assert.equal(accounts.annualRevenue,300000000);

let matrix=0;
for(let operationsStaff=1;operationsStaff<=60;operationsStaff++)
for(let releasedStaff=0;releasedStaff<operationsStaff;releasedStaff++)
for(const staffCost of [10000,15000,50000,100000,200000])
for(const subscription of [10000,50000,100000,200000])
for(const extraCost of [0,10000,50000,200000])
for(const clientStaff of [1,6,20]){
  const accounts=agencyConfig.accountChoices[matrix%agencyConfig.accountChoices.length];
  const q=agencyModel.calculate({operationsStaff,releasedStaff,staffCost,subscription,extraCost,clientStaff,accounts});
  assert.equal(q.input.releasedStaff,releasedStaff);
  assert.equal(q.staffBefore,clientStaff+operationsStaff);
  assert.equal(q.retainedStaff,operationsStaff-releasedStaff);
  assert(q.retainedStaff>=1);
  assert.equal(q.staffBefore-q.staffAfter,releasedStaff);
  assert.equal(q.payrollBefore,operationsStaff*staffCost);
  assert.equal(q.payrollAfter,(operationsStaff-releasedStaff)*staffCost);
  assert.equal(q.grossSavings,releasedStaff*staffCost);
  assert.equal(q.netSavings,releasedStaff*staffCost-subscription-extraCost);
  assert.equal(q.costAfter,q.payrollAfter+subscription+extraCost);
  assert.equal(q.payrollBefore-q.costAfter,q.netSavings);
  assert.equal(q.annualSavings,q.netSavings*12);
  assert.equal(q.netPercent,Math.round(q.netSavings/q.payrollBefore*100));
  assert.equal(q.breakEvenStaff,Math.ceil((subscription+extraCost)/staffCost));
  assert.equal(q.breakEvenPossible,q.breakEvenStaff<=operationsStaff-1);
  assert.equal(q.monthlyRevenue,accounts*subscription);
  assert.equal(q.annualRevenue,q.monthlyRevenue*12);
  for(const sum of [q.netSavings,q.annualSavings,q.monthlyRevenue,q.annualRevenue])assert(Number.isSafeInteger(sum));
  matrix++;
}
const reconstructed=new Function('config','return ('+createAgencyModel.toString()+')(config)')(agencyConfig);
assert.deepEqual(reconstructed.calculate(d),base);
assert.deepEqual(reconstructed.calculate(loss.input),loss);
new Function(agencyDemoJS);
assert(!/\bfetch\s*\(|\bXMLHttpRequest\b|\blocalStorage\b|\bsessionStorage\b|\bsendBeacon\b/.test(agencyDemoJS));
for(const locale of ['en','ru','ar']){
  const t=agencyCopy[locale];
  assert.deepEqual(Object.keys(t),Object.keys(agencyCopy.en));
  for(const key of ['fields','result','scale'])assert.deepEqual(Object.keys(t[key]),Object.keys(agencyCopy.en[key]));
  assert.equal(t.tasks.length,6);
  assert.equal(t.recipients.length,3);
  assert.equal(t.traditionalSteps.length,5);
  const v=agencyModel.display(base,locale,t);
  for(const sample of [base,loss,equal,smallest,lean,accounts]){
    const display=agencyModel.display(sample,locale,t);
    for(const val of Object.values(display))assert(!/\{|undefined|NaN/.test(val),val);
  }
  assert.equal(agencyModel.display(loss,locale,t).netLabel,t.result.increase);
  assert.equal(agencyModel.display(loss,locale,t).netSavings,agencyModel.money(locale,70000));
  const html=renderProject(locale);
  assert(html.includes('id="agencies"'));
  assert(html.includes('id="agency-demo" data-agency-demo'));
  assert(html.includes('data-agency-controls'));
  assert(html.includes('data-agency-scale-controls'));
  assert(html.includes('data-agency-outcome="saving"'));
  assert.equal((html.match(/data-agency-field="/g)||[]).length,7);
  assert.equal((html.match(/data-agency-meter="/g)||[]).length,2);
  for(const key of ['netSavings','grossSavings','annualSavings','monthlyRevenue','annualRevenue'])assert(html.includes(`data-agency-value="${key}">${v[key]}</strong>`));
  assert(html.includes('max="2200000" value="1250000"'));
  assert(html.includes(t.approval));assert(html.includes(t.notes));assert(html.includes(t.scale.note));
  assert(!/<form\b|on(?:click|input|change)=|\/api\/booking/i.test(html));
}
console.log(`PASS: B2B agency economics ${matrix.toLocaleString('en')} scenario combinations; headcount, payroll, break-even, negative/zero savings, account scaling, localization and SSR parity`);
