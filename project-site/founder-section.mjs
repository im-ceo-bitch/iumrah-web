import {escape,button} from './components.mjs';
import {founderCopy,founderWhatsApp} from './founder-copy.mjs';

export function founderSection(locale){
  const t=founderCopy[locale];
  return `<section class="section founder-section" id="founder">
    <div class="founder-grid">
      <div class="founder-story">
        <p class="founder-role">${escape(t.name)} · ${escape(t.role)}</p>
        <h2>${escape(t.title)}</h2>
        <p>${escape(t.bio)}</p><p>${escape(t.mission)}</p>
      </div>
      <div class="panel founder-profile"><div class="founder-facts">
        ${t.facts.map(([number,description])=>`<div><strong>${escape(number)}</strong><span>${escape(description)}</span></div>`).join('')}
      </div></div>
    </div>
  </section>`;
}

export function contactSection(locale){
  const t=founderCopy[locale];
  return `<section class="section contact-section" id="contact">
    <div class="contact-panel"><div>
      <h2>${escape(t.contactTitle)}</h2><p>${escape(t.contactIntro)}</p>
      <div class="contact-person">
        <strong>${escape(t.name)}</strong><span>${escape(t.role)}</span>
        <a href="${escape(founderWhatsApp(locale))}" dir="ltr">+998 50 889 88 56</a>
      </div>
    </div><div class="contact-actions">
      ${button(t.contactMain,founderWhatsApp(locale))}
      ${button(t.contactModel,founderWhatsApp(locale,'model'),'secondary')}
      <p>${escape(t.contactNote)}</p>
    </div></div>
  </section>`;
}
