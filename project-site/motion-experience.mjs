// Investor homepage only. No third party assets, telemetry or booking calls.
import { escape, button, productPreview } from './components.mjs';
import { designCopy } from './design-v2-copy.mjs';
import { founderWhatsApp } from './founder-copy.mjs';

const copy = {
  en:{ pause:'Pause animation', resume:'Resume animation', network:'One connected journey', product:'See the platform', detail:'The journey, from planning to arrival.', scroll:'Explore the infrastructure', makkah:'Makkah', madinah:'Madinah' },
  ru:{ pause:'Приостановить анимацию', resume:'Возобновить анимацию', network:'Единая экосистема поездки', product:'Посмотреть платформу', detail:'Путешествие от планирования до прибытия.', scroll:'Изучить инфраструктуру', makkah:'Мекка', madinah:'Медина' },
  ar:{ pause:'إيقاف الحركة مؤقتًا', resume:'استئناف الحركة', network:'رحلة واحدة مترابطة', product:'شاهد المنصة', detail:'الرحلة من التخطيط إلى الوصول.', scroll:'استكشف البنية التحتية', makkah:'مكة', madinah:'المدينة' }
};

export function motionHero(t,locale) {
  const m=copy[locale],d=designCopy[locale];
  return `<div class="motion-hero-frame">
      <section class="motion-hero" aria-labelledby="motion-title">
        <div class="motion-hero-copy">
          <p class="motion-eyebrow">${escape(t.footer)}</p>
          <h1 id="motion-title">${t.hero.map(line=>`<span>${escape(line)}</span>`).join('')}</h1>
          <p class="motion-intro">${escape(t.intro)}</p>
          <div class="motion-actions">${button(t.explore,'#overview')}${button(d.talk,founderWhatsApp(locale),'secondary')}</div>
        </div>
        <div class="motion-orbit" data-motion-orbit>
          <div class="motion-orbit-fallback" aria-hidden="true"><i></i><i></i><i></i></div>
          <canvas class="motion-canvas" aria-hidden="true"></canvas>
          <div class="motion-orbit-center" aria-hidden="true"><span></span><i></i><i></i><i></i></div>
          <div class="motion-orbit-label motion-orbit-label--first" aria-hidden="true"><span></span><bdi>${escape(m.makkah)}</bdi></div>
          <div class="motion-orbit-label motion-orbit-label--second" aria-hidden="true"><span></span><bdi>${escape(m.madinah)}</bdi></div>
          <button type="button" class="motion-control" data-motion-control data-pause="${escape(m.pause)}" data-resume="${escape(m.resume)}" aria-label="${escape(m.pause)}" aria-pressed="false" hidden><span aria-hidden="true"></span></button>
          <div class="motion-orbit-caption">${escape(m.network)}</div>
        </div>
        <div class="motion-services"><ul>${t.components.map(item=>`<li><i aria-hidden="true"></i>${escape(item)}</li>`).join('')}</ul><a href="#overview" class="motion-scroll" aria-label="${escape(m.scroll)}"><span aria-hidden="true">↓</span></a></div>
      </section>
    </div>
    <div class="wrap motion-showcase" id="product-showcase">
      <div class="motion-showcase-heading"><h2>${escape(m.detail)}</h2><a class="text-link" href="https://iumrah.app/">${escape(m.product)} <span class="arrow" aria-hidden="true">→</span></a></div>
      ${productPreview(t,locale)}
    </div>`;
}
