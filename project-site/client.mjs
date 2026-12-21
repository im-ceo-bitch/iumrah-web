import { packageDemoJS } from './package-client.mjs';
import { agencyDemoJS } from './agency-client.mjs';
import { financeDemoJS } from './finance-client.mjs';
import { replacementDemoJS } from './replacement-client.mjs';

// Progressive enhancement. Navigation and native horizontal scrolling work without JS.
export const projectJS = `
(() => {
  'use strict';
  const disclosures = [...document.querySelectorAll('.disclosure')];
  for (const item of disclosures) {
    item.addEventListener('toggle', () => {
      if (item.open) for (const other of disclosures) if (other !== item) other.open = false;
    });
    item.addEventListener('click', event => {
      if (event.target.closest('a')) item.open = false;
    });
  }
  document.addEventListener('click', event => {
    for (const item of disclosures) if (!item.contains(event.target)) item.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const open = disclosures.find(item => item.open);
    if (open) { open.open = false; open.querySelector('summary').focus(); }
  });
  for (const track of document.querySelectorAll('[data-carousel]')) {
    const controls = track.parentElement.querySelector('[data-carousel-controls]');
    if (!controls) continue;
    const cards = [...track.children];
    const previous = controls.querySelector('[data-carousel-step="-1"]');
    const next = controls.querySelector('[data-carousel-step="1"]');
    const rtl = getComputedStyle(track).direction === 'rtl';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const bounds = () => {
      const outer = track.getBoundingClientRect();
      const first = cards[0].getBoundingClientRect();
      const last = cards[cards.length - 1].getBoundingClientRect();
      previous.disabled = rtl ? first.right <= outer.right + 2 : first.left >= outer.left - 2;
      next.disabled = rtl ? last.left >= outer.left - 2 : last.right <= outer.right + 2;
      // Keep controls out of the focus order when the track fits.
      controls.hidden = track.scrollWidth <= track.clientWidth + 2;
    };
    for (const control of [previous, next]) control.addEventListener('click', () => {
      const step = Number(control.dataset.carouselStep);
      const distance = cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || '0');
      track.scrollBy({left: distance * step * (rtl ? -1 : 1), behavior: reduced.matches ? 'instant' : 'smooth'});
    });
    track.addEventListener('scroll', bounds, {passive:true});
    if ('ResizeObserver' in window) new ResizeObserver(bounds).observe(track);
    else window.addEventListener('resize', bounds, {passive:true});
    bounds();
  }
})();
` + packageDemoJS + agencyDemoJS + financeDemoJS + replacementDemoJS;
