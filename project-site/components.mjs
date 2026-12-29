import { content, localePath } from './content.mjs';
import { marketCopy } from './market-copy.mjs';
import { financeCopy } from './finance-copy.mjs';
import { designCopy } from './design-v2-copy.mjs';
import { founderCopy, founderWhatsApp } from './founder-copy.mjs';

export const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const platform = 'https://iumrah.app/';
const links = [
  { name: 'iumrah.app', label: 'web', url: platform, image: 'app-icon.png' },
  { name: 'App Store', label: 'ios', url: 'https://apps.apple.com/uz/app/id6759577859', image: 'apple.png' },
  { name: 'Google Play', label: 'android', url: 'https://play.google.com/store/apps/details?id=com.iumrah.app&pcampaignid=web_share', image: 'google-play.png' },
  { name: 'iumrah.uz', label: 'web', url: 'https://iumrah.uz/', image: 'app-icon.png' },
];
const localizedURL = (link,locale) => {
  const url=new URL(link.url);
  if(link.label==='ios')url.searchParams.set('l',locale);
  if(link.label==='android')url.searchParams.set('hl',locale);
  return escape(url.href);
};
const sections = ['overview', 'economics', 'pilgrims', 'agencies', 'market', 'founder', 'rollout', 'readiness', 'contact', 'platforms'];
const arrow = '<span class="arrow" aria-hidden="true">→</span>';
const brand = (locale, light=false) => `<a class="brand" href="${localePath(locale)}" aria-label="iumrah"><img src="/project-assets/wordmark${light?'-white':''}.png" alt="iumrah" width="856" height="334"></a>`;
const linksForSections = (locale,ids) => {
  const labels={overview:content[locale].nav[0],pilgrims:content[locale].nav[1],agencies:content[locale].nav[2],market:marketCopy[locale].nav,economics:financeCopy[locale].nav,rollout:content[locale].launchNav,readiness:content[locale].questions,founder:founderCopy[locale].nav,contact:founderCopy[locale].contactShort,platforms:content[locale].nav[3]};
  return ids.map(id=>`<a href="${localePath(locale)}#${id}">${escape(labels[id])}</a>`).join('');
};
const pageLinks = (locale,compact=false) => linksForSections(locale,compact?sections.filter(id=>['overview','economics','market','rollout'].includes(id)):sections);
export const languageLinks = locale => Object.entries(content).map(([key,t])=>`<a href="${localePath(key)}" lang="${key}" hreflang="${key}"${key===locale?' aria-current="page"':''}>${escape(t.language)}</a>`).join('');
export const button = (label,href,variant='primary',withArrow=true) => `<a class="pill pill--${variant}" href="${escape(href)}">${escape(label)}${withArrow?arrow:''}</a>`;
export function header(locale) {
  const t=content[locale];
  return `<a class="skip" href="#main">${escape(t.skip)}</a>
  <header class="site-header wrap" id="site-navigation">
    ${brand(locale)}
    <nav class="desktop-nav" aria-label="${escape(t.navigation)}">${pageLinks(locale,true)}</nav>
    <div class="header-actions">
      <details class="language-menu disclosure"><summary aria-label="${escape(t.languageLabel)}"><span class="locale-code" dir="ltr">${locale.toUpperCase()}</span><span class="chevron" aria-hidden="true"></span></summary><nav class="dropdown" aria-label="${escape(t.languageLabel)}">${languageLinks(locale)}</nav></details>
      ${button(founderCopy[locale].contactShort,localePath(locale)+'#contact','primary',false)}
      <details class="mobile-nav disclosure"><summary aria-label="${escape(t.menu)}"><span class="hamburger" aria-hidden="true"></span></summary><nav class="dropdown" aria-label="${escape(t.navigation)}">${pageLinks(locale)}${button(designCopy[locale].talk,founderWhatsApp(locale))}${button(t.platform,platform,'secondary')}</nav></details>
    </div>
  </header>`;
}
export const sectionHeading = (title,body='')=>`<div class="section-heading"><h2>${escape(title)}</h2>${body?`<p>${escape(body)}</p>`:''}</div>`;
// Footer-specific localization keeps all existing project copy and header links unchanged.
const footerCopy = {
  en:{title:'Explore iumrah',subtitle:'Choose your platform',investors:'For investors',web:'Web'},
  ru:{title:'Продукты iumrah',subtitle:'Выберите свою платформу',investors:'Инвесторам',web:'Веб'},
  ar:{title:'استكشف iumrah',subtitle:'اختر منصتك',investors:'للمستثمرين',web:'الويب'}
};
const footerLanguageLinks = locale => Object.entries(content).map(([key,t]) =>
  `<a class="footer-language-pill" href="${localePath(key)}" lang="${key}" hreflang="${key}" aria-label="${escape(t.language)}"${key===locale?' aria-current="page"':''}>${key==='ar'?escape(t.language):key.toUpperCase()}</a>`
).join('');
export function platforms(t,locale) {
  const copy=footerCopy[locale],ordered=[links[1],links[2],links[0],links[3]];
  return `<section id="platforms" class="section platforms-section" aria-labelledby="footer-platform-title">
      <div class="platforms-heading">
        <div class="section-heading"><h2 id="footer-platform-title">${escape(copy.title)}</h2><p>${escape(copy.subtitle)}</p></div>
        <div class="carousel-controls" data-carousel-controls hidden><button type="button" data-carousel-step="-1" aria-label="${escape(t.previous)}"><span aria-hidden="true">←</span></button><button type="button" data-carousel-step="1" aria-label="${escape(t.next)}"><span aria-hidden="true">→</span></button></div>
      </div>
      <div class="platform-carousel" data-carousel tabindex="0" role="region" aria-label="${escape(copy.title)}">${ordered.map(link=>`<a class="platform-card" href="${localizedURL(link,locale)}" aria-label="${escape(link.name+' · '+t[link.label])}"><span class="platform-card-top"><span class="platform-icon${link.label==='web'?'':' platform-icon--store'}"><img src="/project-assets/${link.image}" width="64" height="64" alt="" loading="lazy"></span><span class="platform-external" aria-hidden="true"></span></span><div class="platform-card-copy"><strong dir="ltr">${escape(link.name)}</strong><span>${escape(link.label==='web'?copy.web:link.label==='ios'?'iPhone':'Android')}</span></div></a>`).join('')}</div>
    </section>`;
}
export function footer(locale,includePlatforms) {
  const t=content[locale],copy=footerCopy[locale],year=new Date().getUTCFullYear();
  return `<footer class="site-footer">
    <div class="footer-dark"><div class="footer-main wrap">
      ${includePlatforms?platforms(t,locale):''}
      <div class="footer-grid">
        <nav class="footer-column" aria-label="${escape(t.footerProject)}"><h2>${escape(t.footerProject)}</h2>${linksForSections(locale,['overview','pilgrims','agencies','market'])}</nav>
        <nav class="footer-column" aria-label="${escape(copy.investors)}"><h2>${escape(copy.investors)}</h2>${linksForSections(locale,['economics','founder','rollout','readiness','contact'])}</nav>
        ${includePlatforms?'':`<nav class="footer-column" aria-label="${escape(t.footerProduct)}"><h2>${escape(t.footerProduct)}</h2>${links.map(link=>`<a href="${localizedURL(link,locale)}" dir="ltr">${escape(link.name)}</a>`).join('')}</nav>`}
      </div>
      <div class="footer-controls">
        <nav class="footer-languages" aria-label="${escape(t.footerLanguage)}">${footerLanguageLinks(locale)}</nav>
        <a class="footer-back-top" href="#main" aria-label="${escape(designCopy[locale].backTop)}"><span aria-hidden="true">↑</span></a>
      </div>
      <div class="footer-signature">
        <div class="footer-brand">${brand(locale,true)}<p>${escape(t.footer)}</p></div>
        <div class="footer-bottom"><span dir="ltr">© ${year} ${escape(t.copyright)}</span></div>
      </div>
    </div></div>
  </footer>`;
}
