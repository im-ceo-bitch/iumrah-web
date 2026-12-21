import { content, localePath, projectOrigin } from './content.mjs';
import { escape, button, header, footer, platform, productPreview, overview, productMedia } from './components.mjs';
import { challengesSection, marketSection, positioningSection, rolloutSection } from './market.mjs';
import { packageSection } from './package-section.mjs';
import { agencySection } from './agency-section.mjs';
import { financeSection } from './finance-section.mjs';
import { founderSection, replacementSection, contactSection } from './founder-section.mjs';
import { founderWhatsApp } from './founder-copy.mjs';
import { designCopy } from './design-v2-copy.mjs';
import { technologySection } from './technology.mjs';

function layout(locale, main, status=200) {
  const t=content[locale];
  const canonical=projectOrigin+localePath(locale);
  const alternate=Object.keys(content).map(key=>`<link rel="alternate" hreflang="${key}" href="${projectOrigin+localePath(key)}">`).join('');
  const metadata=status===200?`<link rel="canonical" href="${canonical}">${alternate}<link rel="alternate" hreflang="x-default" href="${projectOrigin}/"><meta property="og:type" content="website"><meta property="og:site_name" content="iumrah"><meta property="og:title" content="${escape(t.title)}"><meta property="og:description" content="${escape(t.description)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${projectOrigin}/project-assets/kaaba.jpeg"><meta property="og:image:alt" content="${escape(t.heroAlt)}"><meta property="og:locale" content="${({en:'en_US',ru:'ru_RU',ar:'ar_SA'})[locale]}"><meta name="twitter:card" content="summary_large_image">`:'<meta name="robots" content="noindex">';
  return `<!doctype html><html lang="${locale}" dir="${t.direction}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#ffffff"><meta name="description" content="${escape(t.description)}"><title>iumrah — ${escape(t.title)}</title>${metadata}<link rel="icon" href="/project-assets/app-icon.png" type="image/png"><link rel="stylesheet" href="/project-assets/site.css"><script defer src="/project-assets/site.js"></script></head><body>${header(locale)}${main}${footer(locale,status===200)}</body></html>`;
}
// Full-bleed editorial chapters; section IDs and interactive DOM contracts are preserved.
const chapter=(tone,body)=>`<div class="project-chapter project-chapter--${tone}"><div class="wrap chapter-inner">${body}</div></div>`;
export function renderProject(locale='en') {
  const t=content[locale],d=designCopy[locale];
  return layout(locale,`<main id="main" data-iumrah-site="project" data-design="2.0">
    <div class="wrap hero-wrap"><section class="hero">
      <div class="hero-copy"><h1>${t.hero.map(line=>`<span>${escape(line)}</span>`).join('')}</h1><p>${escape(t.intro)}</p><div class="hero-actions">${button(t.explore,'#overview')}${button(d.talk,founderWhatsApp(locale),'secondary')}</div></div>
      ${productPreview(t,locale)}
    </section></div>
    ${chapter('white',overview(t)+challengesSection(locale))}
    ${chapter('sand',productMedia(locale)+packageSection(locale))}
    ${chapter('white',agencySection(locale))}
    ${chapter('sage',marketSection(locale)+positioningSection(locale)+rolloutSection(locale))}
    ${chapter('white',financeSection(locale))}
    ${chapter('sand',technologySection(locale))}
    ${chapter('white',founderSection(locale)+replacementSection(locale))}
    ${chapter('ink',contactSection(locale))}
  </main>`);
}
export function renderProjectError(status, locale='en') {
  const t=content[locale];
  return layout(locale,`<main class="wrap status" id="main"><h1>${escape(status===410?t.removed:t.missing)}</h1>${button(t.home,localePath(locale))}</main>`,status);
}
