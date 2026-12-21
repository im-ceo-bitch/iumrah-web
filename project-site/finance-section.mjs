import {escape,sectionHeading,button} from './components.mjs';
import {financeConfig,financeModel} from './finance-model.mjs';
import {financeCopy} from './finance-copy.mjs';
import {founderCopy,founderWhatsApp} from './founder-copy.mjs';

const currencyKeys=['componentCost','subscription','orderCost','agencyCost','fixedCost'];
const value=(key,v,tag='strong')=>`<${tag} dir="ltr" data-finance-value="${key}">${escape(v[key])}</${tag}>`;
function field(key,q,v,t){
  const factor=currencyKeys.includes(key)?100:key==='paymentBps'?100:1;
  const [min,max,step]=financeConfig.ranges[key],id='finance-'+key;
  return `<div class="finance-input">
    <div class="finance-input-label"><label for="${id}">${escape(t.fields[key])}</label><output for="${id}" dir="ltr" data-finance-value="${key}">${escape(v[key])}</output></div>
    <input type="range" id="${id}" min="${min/factor}" max="${max/factor}" step="${step/factor}" value="${q.input[key]/factor}" data-finance-field="${key}" aria-valuetext="${escape(v[key])}">
  </div>`;
}
function controls(q,v,t){
  return `<div class="finance-card finance-controls">
    <h3>${escape(t.controls)}</h3>
    <fieldset disabled data-finance-controls>
      <legend class="package-visually-hidden">${escape(t.controls)}</legend>
      ${['bookings','componentCost','fee','agencies','subscription'].map(key=>field(key,q,v,t)).join('')}
      <details class="finance-cost-controls"><summary>${escape(t.costControls)}</summary>
        <p>${escape(t.costIntro)}</p>
        ${['paymentBps','orderCost','agencyCost','fixedCost'].map(key=>field(key,q,v,t)).join('')}
      </details>
    </fieldset>
    <p class="finance-small">${escape(t.independent)}</p>
    <button class="package-reset" type="button" disabled data-finance-reset>${escape(t.reset)}</button>
    <noscript><p class="finance-small">${escape(t.noScript)}</p></noscript>
  </div>`;
}
function results(q,v,t){
  const r=t.model;
  const line=(label,key)=>`<div><dt>${escape(label)}</dt><dd>${value(key,v)}</dd></div>`;
  return `<div class="finance-card finance-results" data-finance-result="${q.operatingResult<0?'loss':q.operatingResult===0?'neutral':'positive'}">
    <h3>${escape(r.title)}</h3>
    <div class="finance-gmv"><p>${escape(r.grossVolume)}</p>${value('grossVolume',v)}<div><span>${escape(r.supplierVolume)}</span>${value('supplierVolume',v)}</div><p class="finance-small">${escape(r.grossNote)}</p></div>
    <div class="finance-revenue"><p>${escape(r.revenue)}</p>${value('revenue',v)}
      <div class="finance-revenue-grid"><div><span><i aria-hidden="true"></i>${escape(r.b2cRevenue)}</span>${value('b2cRevenue',v)}</div><div><span><i aria-hidden="true"></i>${escape(r.b2bRevenue)}</span>${value('b2bRevenue',v)}</div></div>
      <meter class="finance-meter" data-finance-meter min="0" max="${q.revenueMixMax}" value="${q.b2cRevenue}" aria-label="${escape(r.mix)}" aria-valuetext="${escape(r.b2cRevenue+': '+v.b2cRevenue+'; '+r.b2bRevenue+': '+v.b2bRevenue)}"${q.revenue===0?' data-empty="true"':''}></meter>
    </div>
    <dl class="finance-costs">${line(r.paymentCost,'paymentCost')}${line(r.orderCosts,'orderCosts')}${line(r.agencyCosts,'agencyCosts')}${line(r.fixedCost,'fixedCost')}${line(r.totalCosts,'totalCosts')}</dl>
    <div class="finance-operating"><p>${escape(r.operatingResult)}</p>${value('operatingResult',v)}</div>
    <div class="finance-annual"><div><p>${escape(r.annualRevenue)}</p>${value('annualRevenue',v)}</div><div><p>${escape(r.annualResult)}</p>${value('annualResult',v)}</div></div>
    <p class="finance-small">${escape(r.profitNote)}</p>
    <p role="status" class="package-visually-hidden" data-finance-announcement></p>
  </div>`;
}
function unitEconomics(q,v,t){
  const r=t.model;
  return `<div class="finance-card finance-units">
    <div><h3>${escape(r.unit)}</h3>${value('contributionPerBooking',v)}<p>${escape(r.unitNote)}</p></div>
    <div><h3>${escape(r.agencyUnit)}</h3>${value('contributionPerAgency',v)}<p>${escape(r.agencyUnitNote)}</p></div>
    <p class="finance-break-even" data-finance-value="breakEven">${escape(v.breakEven)}</p>
  </div>`;
}
function comparison(q,locale,t){
  const keys=Object.keys(financeConfig.presets);
  const items=keys.map(preset=>{
    const quote=financeModel.scenario(q.input,preset),v=financeModel.display(quote,locale,t);
    const row=(key,label)=>`<div><dt>${escape(label)}</dt><dd dir="ltr" data-finance-compare="${preset}:${key}"${key==='operatingResult'?` data-sign="${quote.operatingResult<0?'loss':quote.operatingResult===0?'neutral':'positive'}"`:''}>${escape(v[key])}</dd></div>`;
    return `<article><h4>${escape(t.presets[preset])}</h4><dl>${row('bookings',t.compare.bookings)}${row('agencies',t.compare.agencies)}${row('revenue',t.compare.revenue)}${row('operatingResult',t.compare.result)}</dl></article>`;
  }).join('');
  return `<div class="finance-card finance-compare"><h3>${escape(t.compare.title)}</h3><p>${escape(t.compare.intro)}</p><div class="finance-compare-grid">${items}</div></div>`;
}
export function financeSection(locale){
  const t=financeCopy[locale],q=financeModel.calculate(financeConfig.defaults),v=financeModel.display(q,locale,t);
  return `<section class="section finance-section" id="economics" data-finance-demo data-locale="${locale}">
    ${sectionHeading(t.title,t.intro)}<p class="package-scenario">${escape(t.scenario)}</p>
    <div class="finance-presets" role="group" aria-label="${escape(t.presetLabel)}">${Object.keys(financeConfig.presets).map(key=>`<button type="button" data-finance-preset="${key}" aria-pressed="${key===financeModel.currentPreset(q.input)}" disabled>${escape(t.presets[key])}</button>`).join('')}</div>
    <p class="finance-preset-hint">${escape(t.presetHint)} <span data-finance-custom hidden>${escape(t.custom)}</span></p>
    <div class="finance-workspace">${controls(q,v,t)}${results(q,v,t)}${unitEconomics(q,v,t)}</div>
    ${comparison(q,locale,t)}
    <p class="package-disclaimer">${escape(t.note)}</p>
    <div class="finance-contact-link">${button(founderCopy[locale].contactModel,founderWhatsApp(locale,'model'),'secondary')}</div>
  </section>`;
}
