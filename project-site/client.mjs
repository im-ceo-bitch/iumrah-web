import { packageDemoJS } from './package-client.mjs';
import { agencyDemoJS } from './agency-client.mjs';
import { financeDemoJS } from './finance-client.mjs';

// Progressive enhancement. Navigation and native horizontal scrolling work without JS.
const baseProjectJS = `
(() => {
  'use strict';
  // Existing bookmarks survive the shorter site. Open the chosen calculator
  // even on a second click after the visitor has manually closed its details.
  const aliases = {technology:'readiness', 'development-value':'rollout', challenge:'pilgrims'};
  const reveal = hash => {
    const key=hash.slice(1);
    const to=Object.hasOwn(aliases,key)?aliases[key]:key;
    const target=document.getElementById(to);
    if(!target)return;
    if(target.matches('details'))target.open=true;
    if(to!==key)target.scrollIntoView({block:'start'});
  };
  window.addEventListener('hashchange',()=>reveal(location.hash));
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]');
    if(link && !event.ctrlKey && !event.metaKey && !event.shiftKey)reveal(link.hash);
  });
  reveal(location.hash);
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
` + packageDemoJS + agencyDemoJS + financeDemoJS;

// Mirror authoritative rendered model values into compact, sticky mobile readouts.
// This runs after the calculators' own enhancement; it never recalculates money,
// writes to model fields, transmits data or adds duplicate screen-reader announcements.
const liveSummaryJS = `
(() => {
  'use strict';
  const configs = [
    {
      root:'[data-package-demo]', controls:'.package-config fieldset',
      after:'.package-departure', rows:[
        ['.package-total > span','[data-package-value="total"]'],
        ['.package-revenue > span','[data-package-value="revenue"]']
      ]
    },
    {
      root:'[data-agency-demo]', controls:'.agency-config fieldset', after:'legend',
      rows:[['[data-agency-value="netLabel"]','[data-agency-value="netSavings"]']],
      outcome:'[data-agency-outcome]', attribute:'data-agency-outcome'
    },
    {
      root:'[data-finance-demo]', controls:'.finance-controls', after:'h3',
      rows:[['.finance-revenue > p','[data-finance-value="revenue"]'],
        ['.finance-operating > p','[data-finance-value="operatingResult"]']],
      outcome:'[data-finance-result]', attribute:'data-finance-result'
    }
  ];
  for (const config of configs) {
    const root=document.querySelector(config.root);
    const controls=root?.querySelector(config.controls);
    const anchor=controls?.querySelector(config.after);
    if(!anchor || controls.disabled) continue;
    const sources=config.rows.map(([label,value])=>[root.querySelector(label),root.querySelector(value)]);
    if(sources.some(pair=>pair.some(node=>!node))) continue;
    const summary=document.createElement('div');
    summary.className='live-summary';
    summary.setAttribute('aria-hidden','true');
    const outcome=config.outcome?root.querySelector(config.outcome):null;
    const targets=sources.map(()=>{
      const row=document.createElement('div');
      const label=document.createElement('span');
      const value=document.createElement('strong');
      value.dir='ltr';
      row.append(label,value); summary.append(row);
      return [label,value];
    });
    const update=()=>{
      for(let i=0;i<sources.length;i++)for(let j=0;j<2;j++){
        const text=sources[i][j].textContent;
        if(targets[i][j].textContent!==text)targets[i][j].textContent=text;
      }
      if(outcome) summary.dataset.outcome=outcome.getAttribute(config.attribute);
    };
    const observer=new MutationObserver(update);
    for(const pair of sources)for(const source of pair)
      observer.observe(source,{childList:true,characterData:true,subtree:true});
    if(outcome)observer.observe(outcome,{attributes:true,attributeFilter:[config.attribute]});
    update();
    anchor.after(summary);
  }
})();
`;

export const projectJS = baseProjectJS + liveSummaryJS;
