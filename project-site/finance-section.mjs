import {escape,sectionHeading,button} from './components.mjs';
import {financeConfig,financeModel} from './finance-model.mjs';
import {financeCopy} from './finance-copy.mjs';
import {founderCopy,founderWhatsApp} from './founder-copy.mjs';

const value=(key,v)=>`<strong dir="ltr" data-finance-value="${key}">${escape(v[key])}</strong>`;
const sign=amount=>amount<0?'loss':amount===0?'neutral':'positive';

function field(key,q,v,t){
  const factor=financeModel.factor(key);
  const [min,max,step]=financeConfig.ranges[key],id='finance-'+key;
  const limits=`min="${min/factor}" max="${max/factor}" step="${step/factor}"`;
  const attr=`id="${id}" value="${q.input[key]/factor}" data-finance-field="${key}"`;
  const label=`<label for="${id}">${escape(t.fields[key])}</label>`;
  if(Object.hasOwn(t.errors,key)){
    // Text input allows both localized decimal separators and Arabic digits.
    const attrs=key==='acquisitionCost'?'type="text" inputmode="decimal"':`type="number" inputmode="numeric" ${limits}`;
    return `<div class="finance-exact">
      ${label}<input ${attrs} ${attr} dir="ltr" autocomplete="off" aria-describedby="${id}-error">
      <p id="${id}-error" class="finance-error" role="alert" hidden>${escape(t.errors[key])}</p>
    </div>`;
  }
  return `<div class="finance-input">
    <div class="finance-input-label">${label}<output for="${id}" dir="ltr" data-finance-value="${key}">${escape(v[key])}</output></div>
    <input type="range" ${attr} ${limits} aria-valuetext="${escape(v[key])}">
  </div>`;
}
function controls(q,v,t){
  return `<div class="finance-card finance-controls">
    <h3>${escape(t.controls)}</h3>
    <fieldset disabled data-finance-controls>
      <legend class="package-visually-hidden">${escape(t.controls)}</legend>
      ${['bookings','agencies','acquisitionCost'].map(key=>field(key,q,v,t)).join('')}
      <p class="finance-small finance-tip" data-finance-tip>${escape(t.zeroCost)}</p>
      <p class="finance-small finance-tip" data-finance-value="acquisitionLimit">${escape(v.acquisitionLimit)}</p>
      <details class="finance-cost-controls"><summary>${escape(t.costControls)}</summary>
        ${['componentCost','fee','subscription','paymentBps','orderCost','agencyCost','fixedCost'].map(key=>field(key,q,v,t)).join('')}
      </details>
    </fieldset>
    <button class="package-reset" type="button" disabled data-finance-reset>${escape(t.reset)}</button>
    <noscript><p class="finance-small">${escape(t.noScript)}</p></noscript>
  </div>`;
}
function results(q,v,t){
  const r=t.model;
  const line=key=>`<div><dt>${escape(r[key])}</dt><dd>${value(key,v)}</dd></div>`;
  return `<div class="finance-card finance-results" data-finance-result="${sign(q.operatingResult)}">
    <h3>${escape(r.title)}</h3>
    <div class="finance-totals">
      <div class="finance-revenue"><p>${escape(r.revenue)}</p>${value('revenue',v)}</div>
      <div class="finance-expenses"><p>${escape(r.totalCosts)}</p>${value('totalCosts',v)}</div>
    </div>
    <div class="finance-operating"><p>${escape(r.operatingResult)}</p>${value('operatingResult',v)}</div>
    <div class="finance-threshold">
      <p class="finance-break-even" data-finance-value="breakEven">${escape(v.breakEven)}</p>
      <button type="button" class="package-reset" hidden data-finance-break-even>${escape(r.apply)}</button>
    </div>
    <details class="finance-cost-controls"><summary>${escape(t.details)}</summary>
      <div class="finance-revenue-grid">
        ${['b2cRevenue','b2bRevenue'].map(key=>`<div><span><i aria-hidden="true"></i>${escape(r[key])}</span>${value(key,v)}</div>`).join('')}
      </div>
      <meter class="finance-meter" data-finance-meter min="0" max="${q.revenueMixMax}" value="${q.b2cRevenue}" aria-label="${escape(r.mix)}" aria-valuetext="${escape(r.b2cRevenue+' '+v.b2cRevenue+', '+r.b2bRevenue+' '+v.b2bRevenue)}"${q.revenue===0?' data-empty="true"':''}></meter>
      <dl class="finance-costs">${['paymentCost','orderCosts','acquisitionCosts','agencyCosts','fixedCost','totalCosts'].map(line).join('')}</dl>
      <div class="finance-gmv"><p>${escape(r.grossVolume)}</p>${value('grossVolume',v)}<div><span>${escape(r.supplierVolume)}</span>${value('supplierVolume',v)}</div><p class="finance-small">${escape(r.grossNote)}</p></div>
      <div class="finance-annual">
        ${['annualRevenue','annualResult'].map(key=>`<div><p>${escape(r[key])}</p>${value(key,v)}</div>`).join('')}
      </div>
      <p class="finance-small">${escape(r.profitNote)}</p>
    </details>
    <p role="status" class="package-visually-hidden" data-finance-announcement></p>
  </div>`;
}
function comparison(q,locale,t){
  const items=Object.keys(financeConfig.presets).map(preset=>{
    const quote=financeModel.scenario(q.input,preset),v=financeModel.display(quote,locale,t);
    const row=(key,label)=>`<div><dt>${escape(label)}</dt><dd dir="ltr" data-finance-compare="${preset}:${key}"${key==='operatingResult'?` data-sign="${sign(quote.operatingResult)}"`:''}>${escape(v[key])}</dd></div>`;
    return `<article><h4>${escape(t.presets[preset])}</h4><dl>${row('bookings',t.compare.bookings)}${row('agencies',t.compare.agencies)}${row('revenue',t.compare.revenue)}${row('operatingResult',t.compare.result)}</dl></article>`;
  }).join('');
  return `<details class="finance-card finance-compare"><summary>${escape(t.compare.title)}</summary><p>${escape(t.compare.intro)}</p><div class="finance-compare-grid">${items}</div></details>`;
}
export function financeSection(locale){
  const t=financeCopy[locale],q=financeModel.calculate(),v=financeModel.display(q,locale,t);
  return `<section class="section finance-section" id="economics" data-finance-demo data-locale="${locale}" tabindex="-1">
    ${sectionHeading(t.title,t.intro)}<p class="package-scenario">${escape(t.scenario)} <a href="#rollout" class="visit-platform">${escape(t.pilotLink)}</a></p>
    <div class="finance-transfer" hidden data-finance-transfer>
      <p role="status" data-finance-import-message></p>
      <button class="package-reset" type="button" data-finance-transfer-reset>${escape(t.reset)}</button>
    </div>
    <div class="finance-presets" role="group" aria-label="${escape(t.presetLabel)}">${Object.keys(financeConfig.presets).map(key=>`<button type="button" data-finance-preset="${key}" aria-pressed="${key===financeModel.currentPreset(q.input)}" disabled>${escape(t.presets[key])}</button>`).join('')}</div>
    <p class="finance-preset-hint">${escape(t.presetHint)} <span data-finance-custom hidden>${escape(t.custom)}</span></p>
    <div class="finance-workspace">${controls(q,v,t)}${results(q,v,t)}</div>
    <div class="finance-unit-row">
      <p>${escape(t.model.unitIntro)}</p>
      <div><span>${escape(t.model.unit)}</span>${value('contributionPerBooking',v)}</div>
      <div><span>${escape(t.model.agencyUnit)}</span>${value('contributionPerAgency',v)}</div>
    </div>
    ${comparison(q,locale,t)}
    <p class="package-disclaimer">${escape(t.note)}</p>
    <div class="finance-contact-link">${button(founderCopy[locale].contactModel,founderWhatsApp(locale,'model'),'secondary')}</div>
  </section>`;
}
