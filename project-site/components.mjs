import { content, localePath } from './content.mjs';
import { marketCopy } from './market-copy.mjs';
import { financeCopy } from './finance-copy.mjs';
import { designCopy } from './design-v2-copy.mjs';
import { founderCopy, founderWhatsApp } from './founder-copy.mjs';

export const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const platform = 'https://iumrah.app/';
const links = [
  { name: 'iumrah.app', label: 'web', url: platform, image: 'app-icon.png' },
  { name: 'App Store', label: 'ios', url: 'https://apps.apple.com/uz/app/iumrah-%D0%BF%D1%80%D0%B8%D0%B2%D0%B0%D1%82%D0%BD%D0%B0%D1%8F-%D1%83%D0%BC%D1%80%D0%B0/id6759577859?l=ru', image: 'apple.png' },
  { name: 'Google Play', label: 'android', url: 'https://play.google.com/store/apps/details?id=com.iumrah.app&pcampaignid=web_share', image: 'google-play.png' },
  { name: 'iumrah.uz', label: 'web', url: 'https://iumrah.uz/', image: 'app-icon.png' },
];
const sections = ['overview', 'pilgrims', 'agencies', 'market', 'economics', 'technology', 'founder', 'contact', 'platforms'];
const arrow = '<span class="arrow" aria-hidden="true">→</span>';
const brand = (locale, light=false) => `<a class="brand" href="${localePath(locale)}" aria-label="iumrah"><img src="/project-assets/wordmark${light?'-white':''}.png" alt="iumrah" width="856" height="334"></a>`;
const linksForSections = (locale,ids) => {
  const labels={overview:content[locale].nav[0],pilgrims:content[locale].nav[1],agencies:content[locale].nav[2],market:marketCopy[locale].nav,economics:financeCopy[locale].nav,technology:content[locale].technologyNav,founder:founderCopy[locale].nav,contact:founderCopy[locale].contactShort,platforms:content[locale].nav[3]};
  return ids.map(id=>`<a href="${localePath(locale)}#${id}">${escape(labels[id])}</a>`).join('');
};
const pageLinks = (locale,compact=false) => linksForSections(locale,compact?sections.filter(id=>['overview','market','economics','technology'].includes(id)):sections);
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
export const metric = (value,note)=>`<div class="metric"><strong dir="ltr">${escape(value)}</strong><p>${escape(note)}</p></div>`;
export function productPreview(t,locale) {
  const d=designCopy[locale];
  return `<figure class="product-preview hero-showcase">
    <div class="showcase-stage">
      <div class="showcase-scenic">
        <img src="/project-assets/kaaba.jpeg" width="736" height="1308" alt="${escape(d.heroImageAlt)}" fetchpriority="high">
        <div class="showcase-caption"><span>${escape(t.route)}</span><strong>${escape(d.heroCaption)}</strong></div>
      </div>
      <div class="showcase-product">
        <a class="showcase-device" href="${platform}" aria-label="${escape(t.platform)}">
          <div class="showcase-screen">
            <img src="/project-assets/platform-home.png" width="706" height="1536" alt="${escape(d.screenshotAlt)}" fetchpriority="high">
          </div>
        </a>
        <p class="showcase-label">${escape(d.screenshot)}</p>
      </div>
      <div class="showcase-route">
        <h2>${escape(t.preview)}</h2>
        <ul class="preview-list">${t.components.map(item=>`<li><span class="component-dot" aria-hidden="true"></span>${escape(item)}</li>`).join('')}</ul>
        <div class="preview-result"><span class="checkmark" aria-hidden="true">✓</span><strong>${escape(t.oneBooking)}</strong></div>
      </div>
    </div>
    <figcaption>${escape(t.previewNote)} · <a href="${platform}">${escape(t.platform)} <span aria-hidden="true" class="arrow">→</span></a></figcaption>
  </figure>`;
}
export function productMedia(locale) {
  const d=designCopy[locale];
  return `<div class="product-media">
    <h3>${escape(d.pilgrimage)}</h3>
    <div class="product-media-grid">${d.media.map(([title,description,asset])=>`<figure><img src="/project-assets/${asset}" alt="" width="600" height="400" loading="lazy" decoding="async"><figcaption><strong>${escape(title)}</strong><span>${escape(description)}</span></figcaption></figure>`).join('')}</div>
    <p class="media-note">${escape(d.mediaNote)}</p>
  </div>`;
}
export function overview(t) {
  return `<section class="section" id="overview">
    ${sectionHeading(t.overviewTitle,t.overviewText)}
    <div class="architecture panel">
      <div class="architecture-brand"><img src="/project-assets/wordmark.png" alt="iumrah" width="856" height="334" loading="lazy"><p>${escape(t.footer)}</p></div>
      <div class="engine-node" dir="ltr">iumrah Engine</div>
      <div class="branch-line" aria-hidden="true"></div>
      <div class="business-grid">
        <article class="business-card"><div class="business-type" dir="ltr">B2C</div><h3>${escape(t.pilgrims)}</h3><p>${escape(t.pilgrimsText)}</p>${metric(t.fee,t.feeNote)}<a class="text-link" href="#pilgrims">${escape(t.nav[1])}${arrow}</a></article>
        <article class="business-card"><div class="business-type" dir="ltr">B2B</div><h3>${escape(t.agenciesShort ?? t.agencies)}</h3><p>${escape(t.agenciesText)}</p>${metric(t.model,t.modelNote)}<a class="text-link" href="#agencies">${escape(t.nav[2])}${arrow}</a></article>
      </div>
    </div>
  </section>`;
}
export function productSection({id,title,body,items,engine}) {
  return `<section class="section feature" id="${id}"><div class="feature-copy"><h2>${escape(title)}</h2><p>${escape(body)}</p></div><div class="feature-panel panel"><div class="feature-engine" dir="ltr">${escape(engine)}</div><ol class="feature-steps">${items.map((item,i)=>`<li><span class="step-mark" dir="ltr">${String(i+1).padStart(2,'0')}</span><strong>${escape(item)}</strong></li>`).join('')}</ol></div></section>`;
}
// Footer-specific localization keeps all existing project copy and header links unchanged.
const footerCopy = {
  en:{title:'The iumrah ecosystem.',subtitle:'Choose your platform',investors:'For investors',web:'Web'},
  ru:{title:'Экосистема iumrah.',subtitle:'Выберите свою платформу',investors:'Инвесторам',web:'Веб'},
  ar:{title:'منظومة iumrah.',subtitle:'اختر منصتك',investors:'للمستثمرين',web:'الويب'}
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
      <div class="platform-carousel" data-carousel tabindex="0" role="region" aria-label="${escape(copy.title)}">${ordered.map(link=>`<a class="platform-card" href="${escape(link.url)}" aria-label="${escape(link.name+' · '+t[link.label])}"><span class="platform-card-top"><span class="platform-icon${link.label==='web'?'':' platform-icon--store'}"><img src="/project-assets/${link.image}" width="64" height="64" alt="" loading="lazy"></span><span class="platform-external" aria-hidden="true"></span></span><div class="platform-card-copy"><strong dir="ltr">${escape(link.name)}</strong><span>${escape(link.label==='web'?copy.web:link.label==='ios'?'iPhone':'Android')}</span></div></a>`).join('')}</div>
    </section>`;
}
export function footer(locale,includePlatforms) {
  const t=content[locale],copy=footerCopy[locale],year=new Date().getUTCFullYear();
  return `<footer class="site-footer">
    <div class="footer-dark"><div class="footer-main wrap">
      ${includePlatforms?platforms(t,locale):''}
      <div class="footer-grid">
        <nav class="footer-column" aria-label="${escape(t.footerProject)}"><h2>${escape(t.footerProject)}</h2>${linksForSections(locale,['overview','pilgrims','agencies','technology'])}</nav>
        <nav class="footer-column" aria-label="${escape(copy.investors)}"><h2>${escape(copy.investors)}</h2>${linksForSections(locale,['market','economics','founder','contact'])}</nav>
        ${includePlatforms?'':`<nav class="footer-column" aria-label="${escape(t.footerProduct)}"><h2>${escape(t.footerProduct)}</h2>${links.map(link=>`<a href="${escape(link.url)}" dir="ltr">${escape(link.name)}</a>`).join('')}</nav>`}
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
