import { escape, sectionHeading } from './components.mjs';
import { agencyConfig, agencyModel } from './agency-model.mjs';
import { agencyCopy } from './agency-copy.mjs';
import { exampleStrip, demoSummary, transferAction } from './demos-view.mjs';

function value(key,v,tag='strong',cls=''){return `<${tag} dir="ltr" data-agency-value="${key}"${cls?` class="${cls}"`:''}>${escape(v[key])}</${tag}>`;}
function localized(key,v){return `<span data-agency-value="${key}">${escape(v[key])}</span>`;}
function field(key,q,v,t){
  const [min,max,step]=agencyConfig.ranges[key];
  const money=key==='staffCost'||key==='subscription'||key==='extraCost';
  const unit=money?100:1;
  const inputId='agency-'+key;
  const actualMax=key==='releasedStaff'?q.input.operationsStaff-1:max;
  return `<div class="agency-input">
    <div class="agency-input-label"><label for="${inputId}">${escape(t.fields[key])}</label><output for="${inputId}" dir="ltr" data-agency-value="${key}">${escape(v[key])}</output></div>
    <input id="${inputId}" type="range" min="${min/unit}" max="${actualMax/unit}" step="${step/unit}" value="${q.input[key]/unit}" data-agency-field="${key}" aria-valuetext="${escape(v[key])}"${key==='releasedStaff'?' aria-describedby="agency-released-note"':''}>
  </div>`;
}
function controls(q,v,t){
  return `<div class="agency-card agency-config">
    <fieldset disabled data-agency-controls><legend>${escape(t.controlsTitle)}</legend>
      ${['clientStaff','operationsStaff','releasedStaff','staffCost','extraCost'].map(k=>field(k,q,v,t)+(k==='releasedStaff'?`<p id="agency-released-note" class="agency-small">${escape(t.releasedHint)}</p>`:'' )).join('')}
      <p class="agency-small">${escape(t.otherHint)}</p>
    </fieldset>
  </div>`;
}
function staffing(v,t){
  const row=(label,before,after)=>`<tr><th scope="row">${escape(label)}</th><td>${value(before,v)}</td><td>${value(after,v)}</td></tr>`;
  return `<table class="agency-staff"><thead><tr><td></td><th scope="col">${escape(t.result.before)}</th><th scope="col">${escape(t.result.after)}</th></tr></thead><tbody>${row(t.result.clientStaff,'clientStaff','clientStaff')}${row(t.result.operationsStaff,'operationsStaff','retainedStaff')}${row(t.result.totalStaff,'staffBefore','staffAfter')}</tbody></table>`;
}
function results(q,v,t){
  const r=t.result;
  const row=(label,key)=>`<div><dt>${escape(label)}</dt><dd>${value(key,v)}</dd></div>`;
  const chartMax=Math.max(q.payrollBefore,q.costAfter);
  const meter=(key,amount,label)=>`<div class="agency-cost-bar"><div><span>${escape(label)}</span>${value(key,v)}</div><meter min="0" max="${chartMax}" value="${amount}" data-agency-meter="${key}" aria-label="${escape(label)}" aria-valuetext="${escape(v[key])}"></meter></div>`;
  return `<div class="agency-card agency-results" data-agency-outcome="${q.netSavings<0?'loss':q.netSavings===0?'neutral':'saving'}">
    <h3>${escape(r.title)}</h3>
    ${staffing(v,t)}
    <div class="agency-cost-chart" role="group" aria-label="${escape(r.chart)}">
      ${meter('payrollBefore',q.payrollBefore,r.costBefore)}
      ${meter('costAfter',q.costAfter,r.costAfter)}
    </div>
    <dl class="agency-breakdown">${row(r.payroll,'payrollAfter')}${row(r.gross,'grossSavings')}${row(r.subscription,'subscription')}${row(r.extra,'extraCost')}${row(r.totalAfter,'costAfter')}</dl>
    <div class="agency-net"><p>${localized('netLabel',v)}</p>${value('netSavings',v)}</div>
    <div class="agency-secondary-results"><div><p>${localized('annualLabel',v)}</p>${value('annualSavings',v)}</div><div><p>${localized('percentLabel',v)}</p>${value('netPercent',v)}</div></div>
    <p class="agency-break-even" data-agency-value="breakEven">${escape(v.breakEven)}</p>
    <p role="status" class="package-visually-hidden" data-agency-announcement></p>
  </div>`;
}
function scale(q,v,t,locale){
  return `<div class="agency-card agency-scale"><div class="agency-scale-config"><h3>${escape(t.scale.title)}</h3><p>${escape(t.scale.intro)}</p>
    <fieldset disabled data-agency-scale-controls><legend class="package-visually-hidden">${escape(t.fields.accounts)}</legend>
    ${field('subscription',q,v,t)}
    <label for="agency-accounts">${escape(t.fields.accounts)}</label><select id="agency-accounts" data-agency-field="accounts">
    ${agencyConfig.accountChoices.map(n=>`<option value="${n}"${n===q.input.accounts?' selected':''}>${escape(agencyModel.number(locale,n))}</option>`).join('')}
    </select></fieldset>
    <p class="agency-equation" data-agency-value="accountEquation">${escape(v.accountEquation)}</p>
    <button class="package-reset" type="button" data-agency-reset disabled>${escape(t.reset)}</button>
    <noscript><p class="agency-small">${escape(t.noScript)}</p></noscript></div>
    <div class="agency-scale-results"><div><p>${escape(t.scale.monthly)}</p>${value('monthlyRevenue',v)}</div><div><p>${escape(t.scale.annual)}</p>${value('annualRevenue',v)}</div></div>
    <p class="agency-small agency-scale-note">${escape(t.scale.note)}</p></div>`;
}
export function agencySection(locale){
  const t=agencyCopy[locale],q=agencyModel.calculate(),v=agencyModel.display(q,locale,t);
  const items=[[t.ready,'18'],[t.pending,'2'],[t.monthlyFee,v.subscription,'subscription']];
  return `<section class="section investor-example" id="agencies">
    ${sectionHeading(t.title,t.intro)}
    ${exampleStrip(t.scenario,items)}
    <p class="example-approval">${escape(t.approval)}</p>
    <details class="agency-demo" id="agency-demo" data-agency-demo data-locale="${escape(locale)}">
      ${demoSummary(t.calculatorTitle)}
      ${scale(q,v,t,locale)}
      ${transferAction('agency',t)}
      <div class="agency-workspace">${controls(q,v,t)}${results(q,v,t)}</div>
      <p class="package-disclaimer">${escape(t.notes)}</p>
    </details>
  </section>`;
}
