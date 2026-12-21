import {escape,button,sectionHeading} from './components.mjs';
import {founderCopy,founderWhatsApp} from './founder-copy.mjs';
import {replacementConfig,replacementModel} from './replacement-model.mjs';

export function founderSection(locale){
  const t=founderCopy[locale];
  return `<section class="section founder-section" id="founder">${sectionHeading(t.title,t.intro)}
    <div class="founder-grid"><figure class="founder-photo"><img src="/project-assets/founder-makkah.jpeg" alt="${escape(t.photoAlt)}" width="736" height="1308" loading="lazy"><figcaption>${escape(t.location)}</figcaption></figure><article class="panel founder-profile"><p class="founder-role">${escape(t.role)}</p><h3>${escape(t.name)}</h3><p>${escape(t.bio)}</p><div class="founder-facts">${t.facts.map(([number,description])=>`<div><strong>${escape(number)}</strong><span>${escape(description)}</span></div>`).join('')}</div></article></div>
    <article class="panel founder-mission"><h3>${escape(t.missionTitle)}</h3><p>${escape(t.mission)}</p></article>
    <article class="founder-readiness"><div><h3>${escape(t.readiness)}</h3><p>${escape(t.readinessText)}</p><p class="founder-readiness-note">${escape(t.readinessNote)}</p><a class="text-link" href="#pilgrims">${escape(t.demo)} <span aria-hidden="true" class="arrow">→</span></a></div><div class="readiness-figure"><strong dir="ltr">~95%</strong><div class="readiness-meter" aria-hidden="true"><span></span></div></div></article>
  </section>`;
}

export function replacementSection(locale){
  const t=founderCopy[locale],q=replacementModel.calculate(),m=(v,money)=>replacementModel.format(locale,v,money);
  const field=key=>{const [min,max,step]=replacementConfig.ranges[key],id='replacement-'+key;return `<div class="finance-input"><div class="finance-input-label"><label for="${id}">${escape(t[key])}</label><output dir="ltr" for="${id}" data-replacement-value="${key}">${escape(m(q.input[key],key==='rate'))}</output></div><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${q.input[key]}" data-replacement-field="${key}" aria-valuetext="${escape(m(q.input[key],key==='rate'))}"></div>`;};
  return `<section class="section replacement-section" id="development-value" data-replacement-demo data-locale="${locale}">${sectionHeading(t.valueTitle,t.valueIntro)}<p class="package-scenario">${escape(t.scenario)}</p>
    <div class="replacement-grid"><div class="finance-card replacement-controls"><fieldset disabled data-replacement-controls><legend class="package-visually-hidden">${escape(t.scenario)}</legend>${field('hours')}${field('rate')}</fieldset><div class="finance-presets" role="group" aria-label="${escape(t.presetLabel)}">${replacementConfig.rates.map((rate,i)=>`<button type="button" disabled data-replacement-rate="${rate}" aria-pressed="${q.input.rate===rate}"><span dir="ltr">${escape(t.rates[i])}</span></button>`).join('')}</div><button type="button" class="package-reset" disabled data-replacement-reset>${escape(t.reset)}</button><noscript><p>${escape(t.noScript)}</p></noscript></div>
    <div class="finance-card replacement-result"><p>${escape(t.total)}</p><strong data-replacement-value="total" dir="ltr" aria-live="polite">${escape(m(q.total,true))}</strong><div class="replacement-scenarios">${q.scenarios.map((s,i)=>`<div><span dir="ltr">${escape(t.rates[i])}</span><b data-replacement-scenario="${s.rate}" dir="ltr">${escape(m(s.total,true))}</b></div>`).join('')}</div></div></div>
    <div class="replacement-context"><div class="panel"><h3>${escape(t.scope)}</h3><ul>${t.items.map(item=>`<li>${escape(item)}</li>`).join('')}</ul></div><div class="panel"><h3>${escape(t.sources)}</h3><p><a href="https://clutch.co/developers/pricing">${escape(t.source1)}</a></p><p><a href="https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm">${escape(t.source2)}</a></p></div></div>
    <p class="package-disclaimer">${escape(t.method)}</p>
  </section>`;
}

export function contactSection(locale){
  const t=founderCopy[locale];
  return `<section class="section contact-section" id="contact"><div class="contact-panel"><div><h2>${escape(t.contactTitle)}</h2><p>${escape(t.contactIntro)}</p><div class="contact-person"><strong>${escape(t.name)}</strong><span>${escape(t.role)}</span><a href="${escape(founderWhatsApp(locale))}" dir="ltr">+998 50 889 88 56</a></div></div><div class="contact-actions">${button(t.contactMain,founderWhatsApp(locale),'primary')}${button(t.contactModel,founderWhatsApp(locale,'model'),'secondary')}<p>${escape(t.contactNote)}</p></div></div></section>`;
}
