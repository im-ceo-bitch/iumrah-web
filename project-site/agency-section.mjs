import { escape, sectionHeading } from './components.mjs';
import { agencyConfig, agencyModel } from './agency-model.mjs';
import { agencyCopy } from './agency-copy.mjs';

// Original, simple explanatory line art; the text (not icon) carries meaning.
const paths=[
  '<path d="M3 13v-2a9 9 0 0 1 18 0v4m-4 1v2a3 3 0 0 1-3 3h-3"/><rect x="3" y="11" width="4" height="7" rx="2"/><rect x="17" y="11" width="4" height="7" rx="2"/>',
  '<rect x="6.5" y="2.5" width="11" height="19" rx="2.8"/><path d="M10 17.7h4"/>',
  '<circle cx="12" cy="7" r="3.2"/><path d="M5 20v-2.5a7 7 0 0 1 14 0V20M3 9l2-3m16 3-2-3"/>',
  '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 10h1m4 0h1m-6 4h1m4 0h1M10 21v-3h4v3"/>',
];
function icon(index){return `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[index]}</svg>`;}
const down='<span class="package-connector" aria-hidden="true"></span>';
function diagram(t){
  return `<div class="agency-workflow">
    <h3 class="agency-workflow-title">${escape(t.workflowTitle)}</h3>
    <div class="agency-flow-grid">
      <div class="agency-traditional agency-card">
        <h4>${escape(t.traditional)}</h4><p>${escape(t.traditionalBody)}</p>
        <div class="agency-traditional-manager">${icon(0)}<strong>${escape(t.manager)}</strong></div>
        ${down}
        <ul class="agency-traditional-tasks">${t.traditionalSteps.map(label=>`<li>${escape(label)}</li>`).join('')}</ul>
      </div>
      <div class="agency-connected agency-card">
        <h4>${escape(t.connected)}</h4><p>${escape(t.connectedBody)}</p>
        <div class="agency-manager">${icon(0)}<strong>${escape(t.manager)}</strong><span>${escape(t.managerText)}</span></div>
        ${down}
        <div class="agency-engine"><h5 dir="ltr">${escape(t.engine)}</h5><ul>${t.tasks.map(label=>`<li><span aria-hidden="true" class="agency-tick">✓</span><span>${escape(label)}</span></li>`).join('')}</ul></div>
        ${down}
        <div class="agency-recipients">${t.recipients.map(([label,detail],i)=>`<div>${icon(i+1)}<strong>${escape(label)}</strong><p>${escape(detail)}</p></div>`).join('')}</div>
      </div>
    </div>
    <div class="agency-workflow-note"><p>${escape(t.approval)}</p><p>${escape(t.notification)}</p></div>
  </div>`;
}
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
      ${['clientStaff','operationsStaff','releasedStaff','staffCost','subscription','extraCost'].map(k=>field(k,q,v,t)+(k==='releasedStaff'?`<p id="agency-released-note" class="agency-small">${escape(t.releasedHint)}</p>`:'' )).join('')}
      <p class="agency-small">${escape(t.otherHint)}</p>
    </fieldset><button class="package-reset" type="button" data-agency-reset disabled>${escape(t.reset)}</button>
    <noscript><p class="agency-small">${escape(t.noScript)}</p></noscript>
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
    <label for="agency-accounts">${escape(t.fields.accounts)}</label><select id="agency-accounts" data-agency-field="accounts">
    ${agencyConfig.accountChoices.map(n=>`<option value="${n}"${n===q.input.accounts?' selected':''}>${escape(agencyModel.number(locale,n))}</option>`).join('')}
    </select></fieldset>
    <p class="agency-equation" data-agency-value="accountEquation">${escape(v.accountEquation)}</p></div>
    <div class="agency-scale-results"><div><p>${escape(t.scale.monthly)}</p>${value('monthlyRevenue',v)}</div><div><p>${escape(t.scale.annual)}</p>${value('annualRevenue',v)}</div></div>
    <p class="agency-small agency-scale-note">${escape(t.scale.note)}</p></div>`;
}
export function agencySection(locale){
  const t=agencyCopy[locale],q=agencyModel.calculate(agencyConfig.defaults),v=agencyModel.display(q,locale,t);
  return `<section class="section" id="agencies">
    ${sectionHeading(t.title,t.intro)}
    ${diagram(t)}
    <div class="agency-demo" id="agency-demo" data-agency-demo data-locale="${locale}">
      ${sectionHeading(t.calculatorTitle,t.calculatorIntro)}
      <p class="package-scenario">${escape(t.scenario)}</p>
      <div class="agency-workspace">${controls(q,v,t)}${results(q,v,t)}</div>
      <p class="package-disclaimer">${escape(t.notes)}</p>
      ${scale(q,v,t,locale)}
    </div>
  </section>`;
}
