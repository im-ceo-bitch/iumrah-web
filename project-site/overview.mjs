import {escape} from './components.mjs';
import {content} from './content.mjs';
import {designCopy} from './design-v2-copy.mjs';
import {packageModel} from './package-model.mjs';
import {financeModel} from './finance-model.mjs';

// A single fixed example above the editable scenario. Avoid copying any rates
// or fees from the estimator into a separate set of presentation constants.
export function sampleIncome(locale) {
  const t=content[locale], q=financeModel.calculate(), m=v=>financeModel.money(locale,v);
  return `<div class="income-preview">
    <p>${escape(t.sample)}</p>
    <div class="income-pair">
      <div><strong dir="ltr">${m(q.feePerBooking)}</strong><span>${escape(t.fee)}</span></div>
      <div><strong dir="ltr">${m(q.input.subscription)}</strong><span>${escape(t.subscription)}</span></div>
    </div>
  </div>`;
}

export function overview(locale) {
  const t=content[locale], d=designCopy[locale], trip=packageModel.calculate(), q=financeModel.calculate();
  const m=v=>financeModel.money(locale,v);
  const costs=trip.costs, amounts=[costs.flight,costs.hotel,costs.transfers,costs.guide+costs.ziyarat];
  const row=(label,value,cls='',formula='')=>`<div class="example-line ${cls}"><dt>${escape(label)}${formula?`<small dir="ltr">${escape(formula)}</small>`:''}</dt><dd dir="ltr">${escape(value)}</dd></div>`;
  return `<section class="product-preview hero-showcase" id="overview" aria-labelledby="overview-title">
    <div class="showcase-stage">
      <div class="showcase-scenic">
        <img src="/project-assets/kaaba.jpeg" width="736" height="1308" alt="${escape(d.heroImageAlt)}" fetchpriority="high">
        <div class="showcase-caption"><span>${escape(t.route)}</span><strong>${escape(d.heroCaption)}</strong></div>
      </div>
      <div class="showcase-product">
        <div class="showcase-device" dir="${t.direction}">
          <div class="showcase-screen">
            <div class="example-trip">
              <img src="/project-assets/ziyarat.jpeg" width="600" height="600" alt="">
              <div><span>${escape(t.previewNote)}</span><strong>${escape(t.route)}</strong></div>
            </div>
            <p>${escape(d.nights)}</p>
            <dl>${t.components.map((name,i)=>row(name,m(amounts[i]))).join('')}
              ${row(t.commission,m(q.feePerBooking))}${row(t.total,m(q.bookingPrice),'example-total')}</dl>
          </div>
        </div>
        <a class="showcase-label" href="#package-demo">${escape(t.demo)} <span aria-hidden="true" class="arrow">→</span></a>
      </div>
      <div class="showcase-route">
        <h2 id="overview-title">${escape(t.preview)}</h2>
        <div class="example-calculation">
          <dl>
            ${row(t.feeLabel,m(q.feePerBooking),'',q.input.fee+'% × '+m(q.input.componentCost))}
            ${row(t.payment,m(-q.paymentPerBooking),'',q.input.paymentBps/100+'% × '+m(q.bookingPrice))}
            ${row(t.service,m(-q.input.orderCost))}
            ${row(t.margin,m(q.contributionPerBooking),'example-total')}
          </dl>
          <dl>
            ${row(t.monthly,m(q.input.subscription)+' − '+m(q.input.agencyCost))}
            ${row(t.recurring,m(q.contributionPerAgency),'example-total')}
          </dl>
        </div>
        <p>${escape(t.funding)}</p>
      </div>
    </div>
  </section>`;
}
