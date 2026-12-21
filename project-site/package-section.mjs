import { escape, sectionHeading, button, platform } from './components.mjs';
import { content } from './content.mjs';
import { packageConfig, packageModel } from './package-model.mjs';
import { packageCopy } from './package-copy.mjs';

// Decorative, compact line-art for the component diagram. Labels carry meaning.
const iconPaths=[
  '<path d="M3 11.5 21 3l-8.5 18-2-7.5L3 11.5Z"/><path d="m10.5 13.5 5-5"/>',
  '<path d="M3 12h18v7H3zM5 12V7h14v5M3 19v2m18-2v2M12 7v5"/>',
  '<path d="M3 12h18v7H3zM5 12V7h14v5M3 19v2m18-2v2M12 7v5"/>',
  '<path d="m6 7 2-3h8l2 3 3 4v6H3v-6l3-4ZM3 12h18M5 17v3m14-3v3M7 14h2m6 0h2"/>',
  '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  '<path d="M12 22s8-7 8-13a8 8 0 0 0-16 0c0 6 8 13 8 13Z"/><circle cx="12" cy="9" r="2.5"/>',
  '<circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="6" r="2.5"/><path d="M7.5 18H14a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6.5"/>',
  '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 9h6m-6 4h6m-6 4h3"/>',
];
const icon=index=>`<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${iconPaths[index]}</svg>`;
const arrowDown='<span class="package-connector" aria-hidden="true"></span>';

function diagram(t){
  return `<div class="package-diagram panel">
    <div class="package-components">${t.components.map((label,i)=>`<div class="package-component">${icon(i)}<strong>${escape(label)}</strong></div>`).join('')}</div>
    ${arrowDown}<div class="package-engine"><h3><bdi dir="ltr">${escape(t.engine)}</bdi></h3><p>${escape(t.engineText)}</p></div>
    ${arrowDown}<div class="package-outcome"><span class="checkmark" aria-hidden="true">✓</span><div><h3>${escape(t.outcome)}</h3><p>${escape(t.outcomeText)}</p></div></div>
  </div>`;
}

function selectField({key,label,options,value,wide=false,wrapper=false}){
  const id='package-'+key;
  return `<div class="package-field${wide?' package-field--wide':''}"${wrapper?` data-package-wrap="${escape(key)}"`:''}><label for="${id}">${escape(label)}</label><select id="${id}" data-package-field="${escape(key)}">${options.map(([v,title])=>`<option value="${escape(v)}"${v===value?' selected':''}>${escape(title)}</option>`).join('')}</select></div>`;
}
function controls(locale,t,q){
  const d=q.input;
  const money=packageModel.money.bind(packageModel,locale);
  const n=packageModel.number.bind(packageModel,locale);
  const choices=Object.entries;
  return `<div class="package-card package-config">
    <fieldset data-package-controls disabled>
      <legend>${escape(t.controlsTitle)}</legend>
      <p class="package-departure">${escape(t.departure)}</p>
      <div class="package-fields">
        ${selectField({key:'route',label:t.labels.route,options:choices(t.routes),value:d.route,wide:true})}
        ${selectField({key:'arrival',label:t.labels.arrival,options:choices(t.arrivals),value:d.arrival,wide:true,wrapper:true})}
        ${selectField({key:'guests',label:t.labels.guests,options:packageConfig.guests.map(v=>[v,n(v)]),value:d.guests,wide:true})}
        ${selectField({key:'flight',label:t.labels.flight,options:choices(t.flights).map(([k,label])=>[k,label+t.rateSeparator+money(packageConfig.flightRates[k])]),value:d.flight,wide:true})}
        ${selectField({key:'hotel',label:t.labels.hotel,options:choices(t.hotels).map(([k,label])=>[k,label+t.rateSeparator+money(packageConfig.hotelRates[k])]),value:d.hotel,wide:true})}
        ${selectField({key:'makkahNights',label:t.labels.makkahNights,options:packageConfig.nightsMakkah.map(v=>[v,n(v)]),value:d.makkahNights})}
        ${selectField({key:'madinahNights',label:t.labels.madinahNights,options:packageConfig.nightsMadinah.map(v=>[v,n(v)]),value:d.madinahNights,wrapper:true})}
        <p class="package-route-note" data-package-route-note hidden>${escape(t.arrivalNote)}</p>
        <label class="package-switch package-field--wide"><input type="checkbox" data-package-field="ziyarat"${d.ziyarat?' checked':''}><span>${escape(t.labels.ziyarat)}</span></label>
      </div>
      <p class="package-small">${escape(t.roomsHint)}</p>
      <button class="package-reset" type="button" data-package-reset>${escape(t.reset)}</button>
    </fieldset>
    <noscript><p class="package-small">${escape(t.noScript)}</p></noscript>
  </div>`;
}
function itineraryItems(locale,t,q){
  return q.itinerary.map(segment=>{
    const item=packageModel.describe(segment,locale,t);
    return `<li data-kind="${escape(segment.kind)}"><div class="package-itinerary-marker" aria-hidden="true"></div><div><strong>${escape(item.title)}</strong><span>${escape(item.detail)}</span></div></li>`;
  }).join('');
}
function itinerary(locale,t,q){
  return `<div class="package-card package-itinerary">
      <h3>${escape(t.itineraryTitle)}</h3>
      <p>${escape(t.itineraryIntro)}</p>
      <ol data-package-itinerary>${itineraryItems(locale,t,q)}</ol>
      <div class="package-docs"><h4>${escape(t.docsTitle)}</h4><p>${escape(t.docsText)}</p></div>
    </div>`;
}
function costs(locale,t,q){
  const m=packageModel.money.bind(packageModel,locale);
  const val=(k,amount,extra='')=>`<strong dir="ltr" data-package-value="${k}"${extra}>${escape(m(amount))}</strong>`;
  return `<div class="package-card package-economics">
    <h3>${escape(t.costTitle)}</h3><p class="package-cost-intro">${escape(t.costIntro)}</p>
    <dl class="package-cost-list">${packageModel.breakdown(q,locale,t).map(row=>`<div><dt>${escape(row.label)}<small data-package-note="${row.key}">${escape(row.note)}</small></dt><dd>${val(row.key,row.amount)}</dd></div>`).join('')}</dl>
    <div class="package-subtotal"><span>${escape(t.subtotal)}</span>${val('subtotal',q.subtotal)}</div>
    <fieldset class="package-fee-controls" data-package-fee-controls disabled>
      <legend class="package-visually-hidden">${escape(t.labels.fee)}</legend>
      <div class="package-fee-header"><label for="package-fee">${escape(t.labels.fee)}</label><output for="package-fee" dir="ltr" data-package-fee-output>${q.input.fee}%</output></div>
      <input type="range" id="package-fee" min="${packageConfig.feeRates[0]}" max="${packageConfig.feeRates.at(-1)}" step="1" value="${q.input.fee}" aria-valuetext="${q.input.fee}%" data-package-field="fee">
      <div class="package-fee-ticks" aria-hidden="true">${packageConfig.feeRates.map(fee=>`<span dir="ltr">${fee}%</span>`).join('')}</div>
    </fieldset>
    <div class="package-revenue"><span>${escape(t.revenue)}</span>${val('revenue',q.revenue)}</div>
    <meter class="package-payment-meter" data-package-meter min="0" max="${q.total}" value="${q.subtotal}" aria-label="${escape(t.distribution)}" aria-valuetext="${escape(t.suppliers+': '+m(q.subtotal)+'; '+t.platformShare+': '+m(q.revenue))}"></meter>
    <div class="package-payment-legend"><span><i aria-hidden="true"></i>${escape(t.suppliers)}</span><span><i aria-hidden="true"></i>${escape(t.platformShare)}</span></div>
    <div class="package-total"><span>${escape(t.total)}</span>${val('total',q.total)}
      <div class="package-per-guest" data-package-per-guest${q.input.guests===1?' hidden':''}><span>${escape(t.perGuest)}</span>${val('perGuest',Math.round(q.total/q.input.guests))}</div>
    </div>
    <p class="package-small">${escape(t.feeNote)}</p>
    <p role="status" class="package-visually-hidden" data-package-announcement></p>
  </div>`;
}
export function packageSection(locale){
  const t=packageCopy[locale];
  const q=packageModel.calculate(packageConfig.defaults);
  return `<section class="section" id="pilgrims">
    ${sectionHeading(t.title,t.intro)}
    ${diagram(t)}
    <div class="package-demo" id="package-demo" data-package-demo data-locale="${escape(locale)}">
      ${sectionHeading(t.demoTitle,t.demoIntro)}
      <p class="package-scenario">${escape(t.scenario)}</p>
      <div class="package-workspace">
        ${controls(locale,t,q)}
        ${costs(locale,t,q)}
        ${itinerary(locale,t,q)}
      </div>
      <p class="package-disclaimer">${escape(t.disclaimer)}</p>
      <div class="package-action">${button(content[locale].platform,platform,'secondary')}</div>
    </div>
  </section>`;
}
