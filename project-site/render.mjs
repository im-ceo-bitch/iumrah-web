import { content, localePath, projectOrigin } from './content.mjs';
import { escape, button, header, footer, platform, productPreview, overview } from './components.mjs';
import { challengesSection, marketSection, positioningSection, rolloutSection } from './market.mjs';
import { packageSection } from './package-section.mjs';
import { agencySection } from './agency-section.mjs';
import { financeSection } from './finance-section.mjs';
import { founderSection, replacementSection, contactSection } from './founder-section.mjs';
import { technologySection } from './technology.mjs';

function layout(locale, main, status=200) {
  const t=content[locale];
  const canonical=projectOrigin+localePath(locale);
  const alternate=Object.keys(content).map(key=>`<link rel="alternate" hreflang="${key}" href="${projectOrigin+localePath(key)}">`).join('');
  const metadata=status===200?`<link rel="canonical" href="${canonical}">${alternate}<link rel="alternate" hreflang="x-default" href="${projectOrigin}/"><meta property="og:type" content="website"><meta property="og:site_name" content="iumrah"><meta property="og:title" content="${escape(t.title)}"><meta property="og:description" content="${escape(t.description)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${projectOrigin}/project-assets/kaaba.jpeg"><meta property="og:image:alt" content="${escape(t.heroAlt)}"><meta property="og:locale" content="${({en:'en_US',ru:'ru_RU',ar:'ar_SA'})[locale]}"><meta name="twitter:card" content="summary_large_image">`:'<meta name="robots" content="noindex">';
  return `<!doctype html><html lang="${locale}" dir="${t.direction}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#ffffff"><meta name="description" content="${escape(t.description)}"><title>iumrah — ${escape(t.title)}</title>${metadata}<link rel="icon" href="/project-assets/app-icon.png" type="image/png"><link rel="stylesheet" href="/project-assets/site.css"><script defer src="/project-assets/site.js"></script></head><body>${header(locale)}${main}${footer(locale,status===200)}</body></html>`;
}
export function renderProject(locale='en') {
  const t=content[locale];
  return layout(locale,`<main class="wrap" id="main" data-iumrah-site="project">
    <section class="hero">
      <div class="hero-copy"><h1>${t.hero.map(line=>`<span>${escape(line)}</span>`).join('')}</h1><p>${escape(t.intro)}</p><div class="hero-actions">${button(t.explore,'#overview')}${button(t.platform,platform,'secondary')}</div></div>
      ${productPreview(t)}
    </section>
    ${challengesSection(locale)}
    ${overview(t)}
    ${packageSection(locale)}
    ${agencySection(locale)}
    ${marketSection(locale)}
    ${positioningSection(locale)}
    ${rolloutSection(locale)}
    ${financeSection(locale)}
    ${technologySection(locale)}
    ${founderSection(locale)}
    ${replacementSection(locale)}
    ${contactSection(locale)}
  </main>`);
}
export function renderProjectError(status, locale='en') {
  const t=content[locale];
  return layout(locale,`<main class="wrap status" id="main"><h1>${escape(status===410?t.removed:t.missing)}</h1>${button(t.home,localePath(locale))}</main>`,status);
}
