import { escape, sectionHeading } from './components.mjs';
import { marketCopy } from './market-copy.mjs';
import { marketEvidence, marketSources, formatNumber } from './market-data.mjs';

const sourceLink=(id,label)=>`<a class="market-source" href="${escape(marketSources[id].url)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`;

function internationalChart(locale,t) {
  const {actual,target,report,targetSource}=marketEvidence.international;
  const rows=[...actual.map(item=>({...item,kind:'actual'})),{...target,kind:'target'}];
  const n=value=>formatNumber(locale,value,{maximumFractionDigits:2});
  return `<figure class="panel market-chart" aria-labelledby="market-chart-title">
    <div class="market-chart-header"><h3 id="market-chart-title">${escape(t.chartTitle)}</h3><p>${escape(t.chartUnit)}</p></div>
    <div class="chart-legend"><span><i class="legend-actual" aria-hidden="true"></i>${escape(t.actual)}</span><span><i class="legend-target" aria-hidden="true"></i>${escape(t.target)}</span></div>
    <div class="market-chart-rows">${rows.map(({year,value,kind})=>`<div class="market-chart-row ${kind==='target'?'market-target':''}" data-market-kind="${kind}"><div class="market-row-label"><span dir="ltr">${year}</span><strong dir="ltr">${escape(n(value))}</strong></div><meter class="market-meter" min="0" max="${target.value}" value="${value}" aria-label="${escape(`${year} · ${n(value)} · ${t.chartUnit} · ${t[kind]}`)}">${escape(n(value))} / ${target.value}</meter></div>`).join('')}</div>
    <figcaption>${escape(t.chartNote)}</figcaption>
    <div class="market-source-list">${sourceLink(report,t.sourceReport)}${sourceLink(targetSource,t.sourceTarget)}</div>
  </figure>`;
}

function marketHighlights(locale,t) {
  const {pilgrims,licensedOrganizers}=marketEvidence.uzbekistan;
  const year2025=marketEvidence.international.actual.find(row=>row.year===2025);
  const stats=[
    ['uz-pilgrims','>'+formatNumber(locale,pilgrims.lowerBound),t.pilgrimsLabel],
    ['uz-agencies',formatNumber(locale,licensedOrganizers.count),t.organizersLabel],
    ['international',formatNumber(locale,year2025.value),t.internationalLabel],
  ];
  return `<ul class="market-highlights" role="list">${stats.map(([id,value,label])=>
    `<li><strong class="market-number" dir="ltr" data-market-stat="${id}">${escape(value)}</strong><span>${escape(label)}</span></li>`
  ).join('')}</ul>`;
}

function marketSourcesPanel(locale,t) {
  const {pilgrims,licensedOrganizers,tourismTravel}=marketEvidence.uzbekistan;
  const context=t.context.replace('{tourism}',formatNumber(locale,tourismTravel.count));
  return `<details class="market-context" id="market-sources">
    <summary>${escape(t.contextTitle)}</summary>
    <div class="market-grid">
      ${internationalChart(locale,t)}
      <div class="market-methods">
        <h3>${escape(t.localTitle)}</h3>
        <p>${escape(context)}</p>
        <p>${escape(t.compliance)}</p>
        <div class="market-source-list">
          ${sourceLink(pilgrims.source,t.sourcePresident)}
          ${sourceLink(tourismTravel.source,t.sourceStat)}
          ${sourceLink(licensedOrganizers.source,t.sourceLicensed)}
          ${sourceLink('uz-registry',t.sourceRegistry)}
          ${sourceLink(marketEvidence.directUmrah.source,t.sourceNusuk)}
        </div>
      </div>
    </div>
  </details>`;
}

export function marketSection(locale) {
  const t=marketCopy[locale];
  return `<section class="section" id="market">
    ${sectionHeading(t.marketTitle,t.marketIntro)}
    ${marketHighlights(locale,t)}
    <p class="market-model-note">${escape(t.modelNote)}</p>
    ${marketSourcesPanel(locale,t)}
  </section>`;
}

export function positioningSection(locale) {
  const t=marketCopy[locale];
  return `<section class="section market-fit" id="positioning">
    <div class="market-question"><h2>${escape(t.positionTitle)}</h2><p>${escape(t.positionText)}</p></div>
    <div class="market-tests">${t.hypotheses.map(item=>
      `<article><h3>${escape(item.title)}</h3><p>${escape(item.text)}</p></article>`
    ).join('')}</div>
  </section>`;
}

export function rolloutSection(locale) {
  const t=marketCopy[locale];
  return `<section class="section rollout panel" id="rollout">
    ${sectionHeading(t.rolloutTitle,t.rolloutText)}
    <ol class="rollout-steps" role="list">${t.stages.map(item=>
      `<li><span class="rollout-dot" aria-hidden="true"></span><span class="rollout-period">${escape(item.period)}</span><h3>${escape(item.title)}</h3><p>${escape(item.text)}</p></li>`
    ).join('')}</ol>
    <p class="rollout-note">${escape(t.rolloutNote)}</p>
  </section>`;
}
