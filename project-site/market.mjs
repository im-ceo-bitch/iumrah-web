import { escape, sectionHeading } from './components.mjs';
import { marketCopy } from './market-copy.mjs';
import { marketEvidence, marketSources, formatNumber } from './market-data.mjs';

const sourceLink=(id,label)=>`<a class="market-source" href="${escape(marketSources[id].url)}">${escape(label)}</a>`;

export function challengesSection(locale) {
  const t=marketCopy[locale];
  return `<section class="section" id="challenge">
    ${sectionHeading(t.challengesTitle,t.challengesText)}
    <div class="challenge-grid">${t.challenges.map(item=>`<article class="narrative-card"><h3>${escape(item.title)}</h3><p>${escape(item.problem)}</p><div class="narrative-response"><span>${escape(t.solution)}</span><p>${escape(item.solution)}</p></div></article>`).join('')}</div>
  </section>`;
}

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

function localMarket(locale,t) {
  const {pilgrims,licensedOrganizers}=marketEvidence.uzbekistan;
  return `<div class="local-market">
    <h3>${escape(t.localTitle)}</h3>
    <article class="local-market-card"><strong class="market-number" dir="ltr" data-market-stat="uz-pilgrims">&gt;${escape(formatNumber(locale,pilgrims.lowerBound))}</strong><h4>${escape(t.pilgrimsLabel)}</h4><p>${escape(t.pilgrimsNote)}</p>${sourceLink(pilgrims.source,t.sourcePresident)}</article>
    <article class="local-market-card"><strong class="market-number" dir="ltr" data-market-stat="uz-agencies">${licensedOrganizers.count}</strong><h4>${escape(t.organizersLabel)}</h4><p>${escape(t.organizersNote)}</p>${sourceLink(licensedOrganizers.source,t.sourceLicensed)}</article>
  </div>`;
}

export function marketSection(locale) {
  const t=marketCopy[locale];
  return `<section class="section" id="market">
    ${sectionHeading(t.marketTitle,t.marketIntro)}
    <div class="market-grid">${internationalChart(locale,t)}${localMarket(locale,t)}</div>
    <details class="market-context"><summary>${escape(t.contextTitle)}</summary><p>${escape(t.context.replace('{tourism}',formatNumber(locale,marketEvidence.uzbekistan.tourismTravel.count)))}</p>${sourceLink(marketEvidence.uzbekistan.tourismTravel.source,t.sourceStat)}</details>
  </section>`;
}

export function positioningSection(locale) {
  const t=marketCopy[locale];
  return `<section class="section" id="positioning">
    ${sectionHeading(t.positionTitle,t.positionText)}
    <div class="position-grid">
      ${t.channels.map((item,i)=>`<article class="position-card ${i===2?'position-card--iumrah':''}"><h3>${escape(item.name)}</h3><p>${escape(item.description)}</p>${i===0?sourceLink(marketEvidence.directUmrah.source,t.sourceNusuk):''}</article>`).join('')}
    </div>
    <aside class="market-compliance"><p>${escape(t.compliance)}</p>${sourceLink('uz-registry',t.sourceRegistry)}</aside>
  </section>`;
}

export function rolloutSection(locale) {
  const t=marketCopy[locale];
  return `<section class="section rollout panel" id="rollout">
    ${sectionHeading(t.rolloutTitle,t.rolloutText)}
    <ol class="rollout-steps">${t.stages.map(item=>`<li><div class="rollout-dot" aria-hidden="true"></div><h3>${escape(item.title)}</h3><p>${escape(item.text)}</p></li>`).join('')}</ol>
    <p class="rollout-note">${escape(t.rolloutNote)}</p>
  </section>`;
}
