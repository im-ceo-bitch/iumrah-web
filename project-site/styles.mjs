import { overviewCSS } from './overview-view.mjs';
import { financeCSS } from './finance-view.mjs';
import { marketCSS } from './market-view.mjs';
import { demosCSS } from './demos-view.mjs';
import { designV2 } from './design-v2.mjs';
// Standalone design tokens. Never import the booking application CSS.
export const projectCSS = `
:root{
  color-scheme:light;
  --ink:#111111;--body:#5e6163;--muted:#6b6e70;
  --surface:#f7f7f7;--canvas:#ffffff;--line:#dedfe0;--accent:#087045;
  --radius-card:28px;--radius-inner:18px;--radius-pill:999px;
  --max:1080px;--gutter:clamp(20px,4.5vw,48px);
  --section-space:clamp(72px,10vw,136px);--shadow:0 14px 44px rgba(0,0,0,.06);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",Arial,sans-serif;
  color:var(--ink);background:var(--canvas);font-synthesis:none;text-rendering:optimizeLegibility;
  -webkit-font-smoothing:antialiased
}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:28px}
body{margin:0;min-width:0}
h1,h2,h3,p,figure{margin:0}
a{color:inherit;text-decoration:none}
button,summary{font:inherit;color:inherit}
button,a,summary{-webkit-tap-highlight-color:transparent}
a:focus-visible,button:focus-visible,summary:focus-visible,[tabindex]:focus-visible{outline:3px solid var(--accent);outline-offset:4px}
button:disabled{opacity:.35;cursor:default}
[hidden]{display:none!important}
img{display:block;max-width:100%;height:auto}
p{line-height:1.55;color:var(--body)}
h1,h2,h3{font-weight:750;line-height:1.11;letter-spacing:-.045em;overflow-wrap:break-word}
.wrap{max-width:var(--max);margin-inline:auto;padding-inline:var(--gutter)}
.skip{position:absolute;z-index:10;inset-inline-start:16px;top:8px;transform:translateY(-150%);background:var(--ink);color:white;padding:12px 18px;border-radius:12px}
.skip:focus{transform:none}
.brand{display:block;flex:none;width:112px}
.brand img{width:100%;height:auto}
.site-header{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:24px;min-height:88px;padding-block:20px}
.desktop-nav{display:flex;align-items:center;gap:clamp(15px,2.7vw,28px);font-size:14px;color:var(--body);font-weight:550}
.desktop-nav a,.footer-column a,.footer-bottom a{transition:color .16s ease}
.desktop-nav a:hover,.footer-column a:hover,.footer-bottom a:hover{color:var(--ink);text-decoration:underline;text-underline-offset:4px}
.header-actions{display:flex;align-items:center;gap:12px;flex-shrink:0}
.pill{border:1px solid transparent;display:inline-flex;justify-content:center;align-items:center;gap:10px;min-height:48px;border-radius:var(--radius-pill);padding:12px 22px;font-size:15px;line-height:1.25;font-weight:650;text-align:center;max-width:100%;transition:background .18s ease,border-color .18s ease}
.pill--primary{background:var(--ink);color:#fff}
.pill--primary:hover{background:#333}
.pill--secondary{background:white;border-color:var(--line);color:var(--ink)}
.pill--secondary:hover{background:var(--surface);border-color:#b8b8b8}
.header-actions>.pill{min-height:42px;padding:10px 17px;font-size:13px}
.arrow{display:inline-block;flex:none;font-size:1.12em;line-height:1}
.disclosure{position:relative}
.disclosure summary{display:flex;list-style:none;align-items:center;justify-content:center;gap:6px;cursor:pointer;min-height:44px;min-width:44px;border-radius:var(--radius-pill)}
.disclosure summary::-webkit-details-marker{display:none}
.disclosure summary:hover,.disclosure[open] summary{background:var(--surface)}
.locale-code{font-size:13px;font-weight:650}
.chevron{width:6px;height:6px;border-bottom:1.5px solid;border-right:1.5px solid;transform:rotate(45deg);margin-top:-3px}
.dropdown{position:absolute;inset-inline-end:0;top:calc(100% + 8px);min-width:164px;padding:7px;border:1px solid var(--line);border-radius:16px;box-shadow:var(--shadow);background:white;display:grid;gap:3px;z-index:3}
.dropdown a{display:block;font-size:15px;line-height:1.4;padding:11px 13px;border-radius:10px}
.dropdown a:hover,.dropdown a[aria-current=page]{background:var(--surface)}
.dropdown a[aria-current=page]{font-weight:700}
.dropdown .pill{margin-top:4px;display:flex}
.mobile-nav{display:none}
.hamburger{position:relative;width:18px;height:10px;border-top:2px solid;border-bottom:2px solid;border-radius:1px}
.hero{padding-top:clamp(52px,8.5vw,104px)}
.hero-copy{max-width:850px;margin-inline:auto;text-align:center}
.hero h1{font-size:clamp(42px,6.45vw,74px);font-weight:770;line-height:1.035;letter-spacing:-.052em}
.hero h1 span{display:block}
.hero-copy>p{font-size:clamp(18px,2.2vw,23px);max-width:650px;margin:20px auto 26px;line-height:1.48}
.hero-actions{display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap}
.product-preview{max-width:860px;margin:clamp(34px,6.5vw,76px) auto 0}
.preview-layout{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);min-height:400px;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-card);padding:12px;gap:12px;box-shadow:var(--shadow)}
.preview-photo{position:relative;isolation:isolate;border-radius:calc(var(--radius-card) - 8px);overflow:hidden;min-height:100%;background:#242424}
.preview-photo img{width:100%;height:100%;position:absolute;object-fit:cover;object-position:48% 54%}
.preview-photo:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,rgba(0,0,0,.78) 100%);z-index:0}
.photo-caption{position:absolute;inset-inline:20px;bottom:22px;z-index:1;color:#fff;display:flex;flex-direction:column;gap:4px}
.photo-caption strong{font-size:clamp(22px,3vw,34px);letter-spacing:-.035em}
.photo-caption span{font-size:14px}
.preview-panel{background:white;border:1px solid var(--line);border-radius:calc(var(--radius-card) - 8px);padding:clamp(17px,3vw,28px);min-width:0;display:flex;flex-direction:column;justify-content:center}
.preview-panel h2{font-size:clamp(21px,2.7vw,28px);margin-bottom:13px}
.preview-list{list-style:none;margin:0;padding:0;display:grid}
.preview-list li{display:flex;align-items:center;gap:11px;border-bottom:1px solid var(--line);font-size:15px;min-height:40px;line-height:1.4;padding-block:8px}
.component-dot{flex:none;width:9px;height:9px;background:#b8b9bb;border-radius:50%}
.engine-small,.engine-node,.feature-engine{background:var(--ink);color:white;font-weight:700;text-align:center;border-radius:var(--radius-inner)}
.engine-small{padding:14px 10px;margin-top:17px;font-size:17px}
.preview-result{display:flex;align-items:center;justify-content:center;gap:9px;margin-top:13px;font-size:14px;text-align:center}
.checkmark{flex:none;display:grid;place-items:center;border:1.8px solid var(--accent);color:var(--accent);width:22px;height:22px;border-radius:100%;font-weight:700}
figcaption{color:var(--muted);font-size:12px;text-align:center;padding-top:13px;line-height:1.5}
.section{margin-block-start:var(--section-space)}
.section-heading{max-width:760px;margin:0 auto clamp(24px,4vw,44px);text-align:center}
.section-heading h2,.feature-copy h2{font-size:clamp(32px,4.8vw,52px);line-height:1.12}
.section-heading p,.feature-copy p{margin-top:14px;font-size:clamp(16px,1.9vw,20px);line-height:1.55}
.panel{border:1px solid var(--line);border-radius:var(--radius-card);background:#fafafa;padding:clamp(19px,4vw,40px);min-width:0}
.architecture{max-width:860px;margin-inline:auto}
.architecture-brand{text-align:center;margin-bottom:28px}
.architecture-brand img{width:clamp(125px,18vw,180px);margin-inline:auto}
.architecture-brand p{font-size:15px;margin-top:10px}
.engine-node{width:min(100%,330px);margin-inline:auto;padding:20px 14px;font-size:clamp(20px,3vw,28px)}
.branch-line{height:40px;margin-inline:25%;position:relative;border-bottom:2px solid #a6a6a6}
.branch-line:before{content:"";position:absolute;height:100%;width:2px;background:#a6a6a6;inset-inline-start:calc(50% - 1px);top:0}
.branch-line:after{content:"";position:absolute;inset-inline:0;bottom:-14px;height:14px;border-inline:2px solid #a6a6a6}
.business-grid{margin-top:14px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.business-card{display:flex;align-items:flex-start;flex-direction:column;min-width:0;padding:clamp(16px,2.8vw,26px);background:white;border:1px solid var(--line);border-radius:var(--radius-inner)}
.business-type{display:block;width:100%;text-align:center;font-size:19px;font-weight:750;line-height:1.25;padding:12px 8px;border:1px solid var(--line);border-radius:12px;background:#f2f2f2;margin-bottom:21px}
.business-card h3{font-size:clamp(21px,2.8vw,30px);margin-bottom:12px;letter-spacing:-.035em}
.business-card>p{font-size:16px;line-height:1.52;margin-bottom:24px}
.metric{border-top:1px solid var(--line);padding-top:20px;width:100%;margin-top:auto}
.metric strong{font-size:clamp(38px,5vw,57px);font-weight:700;letter-spacing:-.045em;line-height:1.05;display:block}
.metric p{font-size:14px;margin-top:8px}
.text-link{display:inline-flex;align-items:center;gap:9px;font-size:14px;font-weight:650;margin-top:21px}
.text-link:hover{text-decoration:underline;text-underline-offset:4px}
@supports(grid-template-rows:subgrid){
  .business-card{display:grid;grid-row:span 5;grid-template-rows:subgrid;row-gap:0;align-items:start}
  .business-card>p{align-self:start}
  .metric{align-self:start;margin-top:0}
  .text-link{align-self:end}
}
.feature{display:grid;grid-template-columns:minmax(0,.88fr) minmax(0,1.12fr);gap:clamp(26px,7vw,76px);align-items:center}
.feature#agencies .feature-copy{order:2}
.feature-panel{padding:clamp(15px,3vw,28px)}
.feature-engine{font-size:clamp(17px,2.3vw,23px);padding:24px 12px;overflow-wrap:break-word}
.feature-steps{list-style:none;margin:16px 0 0;padding:0;display:grid;gap:8px}
.feature-steps li{background:white;border:1px solid var(--line);padding:14px;border-radius:14px;display:flex;align-items:center;gap:12px;font-size:15px;line-height:1.45}
.step-mark{font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums;flex:none}

/* B2C package demonstration: standalone, responsive and local-only. */
.package-diagram{max-width:860px;margin-inline:auto;padding:clamp(14px,3.5vw,34px)}
.package-components{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.package-component{display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:15px;min-width:0;min-height:108px;border:1px solid var(--line);border-radius:var(--radius-inner);background:#fff;padding:clamp(13px,2vw,19px)}
.package-component svg{flex:none;display:block}
.package-component strong{font-size:clamp(14px,1.8vw,18px);font-weight:650;line-height:1.35;overflow-wrap:anywhere}
.package-connector{display:block;width:2px;height:24px;background:#9c9c9c;position:relative;margin:13px auto}
.package-connector::after{content:"";position:absolute;bottom:0;left:-4px;width:10px;height:10px;border-bottom:2px solid #9c9c9c;border-right:2px solid #9c9c9c;transform:rotate(45deg)}
.package-engine{background:var(--ink);color:white;border-radius:var(--radius-card);padding:clamp(20px,4vw,32px);text-align:center}
.package-engine h3{font-size:clamp(21px,3.4vw,35px);line-height:1.2;overflow-wrap:anywhere}
.package-engine p{margin:12px auto 0;color:#ddd;max-width:640px;font-size:clamp(14px,1.8vw,18px)}
.package-outcome{display:flex;align-items:center;justify-content:center;gap:13px;text-align:start;padding:clamp(18px,3vw,24px);border:1px solid var(--line);border-radius:var(--radius-inner);background:white}
.package-outcome .checkmark{width:29px;height:29px;font-size:19px}
.package-outcome h3{font-size:clamp(21px,3vw,28px);line-height:1.2}
.package-outcome p{font-size:15px;margin:6px 0 0}
.package-demo{margin-block-start:clamp(50px,8vw,100px)}
.package-demo .section-heading{margin-bottom:20px}
.package-scenario{font-size:14px;color:var(--body);text-align:center;margin:0 auto 18px}
.package-workspace{display:grid;grid-template-columns:minmax(0,.91fr) minmax(0,1.09fr);gap:16px;align-items:stretch}
.package-card{background:#fff;border:1px solid var(--line);border-radius:var(--radius-card);min-width:0;padding:clamp(18px,3vw,30px)}
.package-card h3,.package-config legend{font-weight:750;font-size:clamp(23px,3vw,29px);letter-spacing:-.035em;line-height:1.2;margin:0 0 9px}
.package-config{background:var(--surface);display:flex;flex-direction:column}
.package-config fieldset,.package-fee-controls{border:0;min-width:0;padding:0;margin:0}
.package-config fieldset{display:flex;flex-direction:column;flex:1}
.package-config legend{padding:0;float:none;max-width:100%;margin-bottom:11px}
.package-departure{font-size:14px;margin:0 0 22px}
.package-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px 12px}
.package-field{min-width:0;display:flex;flex-direction:column;gap:6px}
.package-field--wide{grid-column:1/-1}
.package-field label{font-size:14px;line-height:1.4;font-weight:600}
.package-field select{display:block;font:inherit;font-size:15px;font-weight:600;color:var(--ink);min-width:0;width:100%;min-height:48px;padding:9px 12px;background:white;border:1px solid #cfcfcf;border-radius:13px}
.package-field select:disabled{color:var(--body);background:#efefef}
.package-field select:focus-visible,.package-switch input:focus-visible,.package-fee-controls input:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.package-route-note{grid-column:1/-1;font-size:13px;margin-top:-5px}
.package-switch{display:flex;align-items:center;gap:10px;border:1px solid #d6d6d6;background:white;border-radius:14px;padding:12px;min-height:48px;font-size:15px;font-weight:650;cursor:pointer;line-height:1.35}
.package-switch input{width:21px;height:21px;flex:none;margin:0;accent-color:var(--ink)}
.package-small{font-size:13px;line-height:1.6;margin-top:18px;color:var(--muted)}
.package-reset{cursor:pointer;align-self:flex-start;background:white;color:var(--ink);border:1px solid var(--line);border-radius:var(--radius-pill);padding:11px 18px;min-height:44px;font-size:14px;font-weight:650;margin-top:22px}
.package-reset:hover:not(:disabled){background:#eeeeee}
.package-cost-intro{font-size:15px;margin:0 0 19px}
.package-cost-list{display:grid;gap:17px;padding:0;margin:0 0 20px}
.package-cost-list>div{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;min-width:0}
.package-cost-list dt{font-size:16px;line-height:1.4;color:var(--ink);min-width:0;overflow-wrap:break-word}
.package-cost-list dt small{display:block;color:var(--muted);font-weight:400;font-size:12px;line-height:1.4;margin-top:3px}
.package-cost-list dd{margin:0;flex:none;text-align:end}
.package-cost-list dd strong,.package-subtotal strong{font-size:18px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.package-subtotal{border-top:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:10px;padding:20px 0;font-size:15px;font-weight:700}
.package-fee-controls{min-inline-size:0}
.package-fee-header{display:flex;align-items:center;justify-content:space-between;gap:12px;line-height:1.35;font-size:16px;font-weight:650}
.package-fee-header output{font-size:25px;font-weight:750;font-variant-numeric:tabular-nums}
.package-fee-controls input[type=range]{width:100%;min-height:36px;display:block;accent-color:var(--ink);cursor:pointer;margin:5px 0 0;direction:ltr}
.package-fee-controls input[type=range]:disabled{cursor:default}
.package-fee-ticks{display:flex;justify-content:space-between;direction:ltr;padding-inline:5px;color:var(--muted);font-size:12px}
.package-revenue{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:23px 0 13px}
.package-revenue>span{font-size:14px;color:var(--body)}
.package-revenue strong{font-size:clamp(24px,3.8vw,31px);font-weight:750;color:var(--accent);white-space:nowrap;font-variant-numeric:tabular-nums}
.package-payment-meter{appearance:none;-webkit-appearance:none;display:block;width:100%;height:12px;border:0;border-radius:var(--radius-pill);background:#16834e;overflow:hidden}
.package-payment-meter::-webkit-meter-bar{height:12px;background:#16834e;border:0;border-radius:var(--radius-pill)}
.package-payment-meter::-webkit-meter-optimum-value{background:#687785;border-radius:0}
.package-payment-meter::-moz-meter-bar{background:#687785;border-radius:0}
.package-payment-legend{display:flex;gap:9px 14px;justify-content:space-between;flex-wrap:wrap;padding-top:10px;font-size:12px;color:var(--muted)}
.package-payment-legend span{display:flex;align-items:baseline;gap:6px}
.package-payment-legend i{width:9px;height:9px;display:inline-block;flex:none;background:#687785;border-radius:50%}
.package-payment-legend span+span i{background:#16834e}
.package-total{margin-top:22px;padding-top:20px;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:7px}
.package-total>span{font-size:15px;color:var(--body);line-height:1.35}
.package-total>strong{font-size:clamp(32px,5vw,49px);letter-spacing:-.05em;line-height:1.1;font-variant-numeric:tabular-nums;align-self:flex-start;max-width:100%;overflow-wrap:anywhere}
.package-per-guest{display:flex;gap:8px 12px;align-items:baseline;justify-content:space-between;font-size:13px;color:var(--body);margin-top:7px}
.package-per-guest strong{white-space:nowrap;color:var(--ink)}
.package-itinerary{grid-column:1/-1;background:var(--surface)}
.package-itinerary>p{font-size:15px;margin-bottom:19px}
.package-itinerary ol{list-style:none;counter-reset:package-step;padding:0;margin:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.package-itinerary li{counter-increment:package-step;display:flex;align-items:flex-start;gap:12px;background:white;border:1px solid var(--line);padding:14px;border-radius:14px;min-width:0;line-height:1.35}
.package-itinerary-marker{margin-top:2px;background:#f2f2f2;border-radius:50%;height:26px;width:26px;flex:none;display:grid;place-items:center}
.package-itinerary-marker::before{content:counter(package-step);font-variant-numeric:tabular-nums;font-size:12px;font-weight:650;color:var(--body)}
.package-itinerary li>div:last-child{display:grid;gap:4px;min-width:0}
.package-itinerary li strong{font-size:15px;line-height:1.4;overflow-wrap:break-word}
.package-itinerary li span{color:var(--body);font-size:13px;line-height:1.5;overflow-wrap:break-word}
.package-docs{padding-top:19px;margin-top:18px;border-top:1px solid var(--line)}
.package-docs h4{font-size:15px;font-weight:700;margin:0 0 6px}
.package-docs p{font-size:13px}
.package-disclaimer{font-size:13px;color:var(--muted);line-height:1.65;margin:17px 0 0}
.package-action{text-align:center;margin-top:22px}
.package-visually-hidden{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;border:0;clip:rect(0,0,0,0);overflow:hidden;white-space:nowrap}
:root[dir=rtl] .package-card h3,:root[dir=rtl] .package-config legend,:root[dir=rtl] .package-engine h3,:root[dir=rtl] .package-outcome h3{letter-spacing:normal;line-height:1.4}
@media(max-width:800px){
  .package-components{grid-template-columns:repeat(2,minmax(0,1fr))}
  .package-workspace{grid-template-columns:1fr;gap:12px}
  .package-card{padding:clamp(17px,4vw,28px)}
}
@media(max-width:540px){
  .package-component{min-height:88px;padding:12px}
  .package-components{gap:8px}
  .package-outcome{flex-direction:column;text-align:center;gap:8px}
  .package-itinerary ol{grid-template-columns:1fr}
  .package-cost-list dt{font-size:15px}
  .package-cost-list dd strong,.package-subtotal strong{font-size:17px}
  .package-fields{gap:12px 8px}
}
@media(max-width:360px){
  .package-component strong{font-size:14px}
  .package-fields{grid-template-columns:1fr}
  .package-revenue{align-items:flex-start;flex-direction:column;gap:7px}
  .package-payment-legend{gap:8px}
}

/* B2B operations and scenario calculator. Uses the same presentation tokens. */
.agency-workflow-title{font-size:clamp(23px,3.2vw,32px);margin:0 0 18px;text-align:center}
.agency-flow-grid{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:16px}
.agency-card{border:1px solid var(--line);border-radius:var(--radius-card);background:white;min-width:0;padding:clamp(18px,3vw,28px)}
.agency-flow-grid .agency-card{background:var(--surface);display:flex;flex-direction:column}
.agency-card h3,.agency-config legend{font-size:clamp(23px,3vw,29px);font-weight:750;line-height:1.2;letter-spacing:-.035em;margin:0 0 10px}
.agency-card h4{font-size:clamp(20px,2.6vw,26px);font-weight:750;margin:0 0 9px;line-height:1.25;letter-spacing:-.025em;overflow-wrap:anywhere}
.agency-flow-grid .agency-card>p{font-size:15px;margin-bottom:20px}
.agency-manager,.agency-traditional-manager{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;padding:18px 12px;border:1px solid var(--line);border-radius:var(--radius-inner);background:white}
.agency-manager strong,.agency-traditional-manager strong{font-size:clamp(17px,2vw,22px);line-height:1.35;overflow-wrap:anywhere}
.agency-manager>span{font-size:14px;color:var(--body)}
.agency-traditional-tasks{display:grid;grid-template-rows:repeat(5,minmax(52px,1fr));gap:8px;list-style:none;margin:0;padding:0;flex:1}
.agency-traditional-tasks li{background:white;border:1px solid var(--line);border-radius:14px;padding:14px;display:flex;align-items:center;line-height:1.4;font-size:15px;min-width:0;overflow-wrap:anywhere}
.agency-engine{background:var(--ink);color:white;border-radius:var(--radius-card);padding:clamp(18px,3vw,26px)}
.agency-engine h5{font-size:clamp(20px,2.8vw,29px);font-weight:750;line-height:1.2;text-align:center;letter-spacing:-.03em;margin:0 0 20px;overflow-wrap:anywhere}
.agency-engine ul{list-style:none;margin:0;padding:0;display:grid;gap:14px}
.agency-engine li{display:flex;align-items:flex-start;gap:11px;font-size:clamp(15px,1.7vw,18px);line-height:1.45;min-width:0}
.agency-tick{border:1px solid #a6d7bb;color:#a6d7bb;display:grid;place-items:center;width:18px;height:18px;border-radius:50%;line-height:1;flex:none;font-size:12px;font-weight:750;margin-top:3px}
.agency-recipients{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.agency-recipients>div{background:white;border:1px solid var(--line);border-radius:var(--radius-inner);display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:15px 10px;min-width:0}
.agency-recipients strong{font-size:15px;line-height:1.35;overflow-wrap:anywhere}
.agency-recipients p{font-size:12px;line-height:1.45;overflow-wrap:anywhere}
.agency-workflow-note{display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:16px 4px 0}
.agency-workflow-note p{font-size:13px;line-height:1.55}
.agency-demo{margin-block-start:clamp(50px,8vw,100px)}
.agency-demo .section-heading{margin-bottom:20px}
.agency-workspace{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:16px;align-items:stretch}
.agency-config{display:flex;flex-direction:column;background:var(--surface)}
.agency-config fieldset,.agency-scale fieldset{border:0;min-width:0;padding:0;margin:0}
.agency-config legend{padding:0;margin-bottom:15px}
.agency-input{display:grid;gap:7px;margin-bottom:17px}
.agency-input-label{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.agency-input-label label{font-weight:600;font-size:15px;line-height:1.4;min-width:0}
.agency-input output{font-size:18px;font-weight:750;font-variant-numeric:tabular-nums;white-space:nowrap;flex:none}
.agency-input input[type=range]{display:block;width:100%;direction:ltr;accent-color:var(--ink);height:32px;margin:0;cursor:pointer}
.agency-input input:disabled{cursor:default;opacity:.45}
.agency-input input:focus-visible,.agency-scale select:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.agency-small{font-size:13px;line-height:1.55;color:var(--muted)}
#agency-released-note{margin:-9px 0 20px}
.agency-config .package-reset{align-self:flex-start;margin-top:20px}
.agency-config noscript{margin-top:10px}
.agency-staff{width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;font-size:14px;line-height:1.4;margin:15px 0 23px}
.agency-staff thead th{font-weight:650;font-size:13px;color:var(--body);text-align:center;padding:8px 4px;overflow-wrap:anywhere}
.agency-staff thead td{width:47%}
.agency-staff tbody th{font-weight:500;text-align:start;padding:11px 6px 11px 0;overflow-wrap:anywhere}
.agency-staff tbody th,.agency-staff tbody td{border-top:1px solid var(--line)}
.agency-staff tbody td{text-align:center;padding:10px 4px}
.agency-staff tbody td strong{font-size:19px;font-variant-numeric:tabular-nums}
.agency-staff tbody tr:last-child th,.agency-staff tbody tr:last-child td{font-weight:750;border-bottom:1px solid var(--line)}
.agency-staff tbody td:last-child{background:var(--surface)}
.agency-cost-chart{display:grid;gap:15px;margin-bottom:21px}
.agency-cost-bar>div{display:flex;align-items:baseline;justify-content:space-between;gap:9px;font-size:14px;line-height:1.35;margin-bottom:6px}
.agency-cost-bar>div>span{color:var(--body)}
.agency-cost-bar strong,.agency-breakdown strong{font-variant-numeric:tabular-nums;white-space:nowrap;flex:none}
.agency-cost-bar meter{appearance:none;-webkit-appearance:none;display:block;width:100%;height:12px;border:0;border-radius:var(--radius-pill);background:#ededed;overflow:hidden}
.agency-cost-bar meter::-webkit-meter-bar{height:12px;background:#ededed;border:0;border-radius:var(--radius-pill)}
.agency-cost-bar meter::-webkit-meter-optimum-value{background:#737c87;border-radius:var(--radius-pill)}
.agency-cost-bar meter::-moz-meter-bar{background:#737c87;border-radius:var(--radius-pill)}
.agency-cost-bar [data-agency-meter=costAfter]::-webkit-meter-optimum-value{background:var(--ink)}
.agency-cost-bar [data-agency-meter=costAfter]::-moz-meter-bar{background:var(--ink)}
.agency-breakdown{display:grid;gap:10px;margin:0;padding:16px 0 19px;border-block:1px solid var(--line)}
.agency-breakdown>div{display:flex;justify-content:space-between;align-items:baseline;gap:12px;line-height:1.4}
.agency-breakdown dt{font-size:14px;color:var(--body);min-width:0}
.agency-breakdown dd{margin:0;font-size:15px;white-space:nowrap}
.agency-breakdown>div:last-child dt,.agency-breakdown>div:last-child dd{font-weight:750;color:var(--ink)}
.agency-net{margin:21px 0 16px}
.agency-net p{font-size:15px;margin-bottom:4px}
.agency-net>strong{display:block;font-size:clamp(38px,5vw,57px);font-weight:750;letter-spacing:-.045em;line-height:1.15;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;color:var(--accent)}
.agency-results[data-agency-outcome=loss] .agency-net>strong{color:#a33a35}
.agency-results[data-agency-outcome=neutral] .agency-net>strong{color:var(--ink)}
.agency-secondary-results{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.agency-secondary-results>div{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:13px;min-width:0;display:flex;flex-direction:column;justify-content:space-between;gap:6px}
.agency-secondary-results p{font-size:13px;line-height:1.4;overflow-wrap:anywhere}
.agency-secondary-results strong{font-size:clamp(20px,2.5vw,28px);font-variant-numeric:tabular-nums;letter-spacing:-.025em;overflow-wrap:anywhere}
.agency-break-even{border-top:1px solid var(--line);margin-top:17px;padding-top:14px;font-size:13px;line-height:1.5}
.agency-scale{margin-top:24px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:22px;background:var(--surface)}
.agency-scale-config{min-width:0}
.agency-scale-config>p{font-size:15px;margin-bottom:18px}
.agency-scale label{display:block;font-size:14px;font-weight:650;margin-bottom:7px}
.agency-scale select{display:block;width:100%;min-height:48px;border:1px solid #ccc;border-radius:13px;background:white;color:var(--ink);padding:9px 12px;font:inherit;font-size:16px}
.agency-scale-config .agency-equation{font-size:14px;color:var(--body);margin:9px 0 0;overflow-wrap:anywhere}
.agency-scale-results{display:grid;gap:10px}
.agency-scale-results>div{border:1px solid var(--line);background:white;border-radius:var(--radius-inner);padding:16px;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:5px}
.agency-scale-results p{font-size:14px;line-height:1.4}
.agency-scale-results strong{font-size:clamp(26px,4vw,40px);font-variant-numeric:tabular-nums;letter-spacing:-.04em;overflow-wrap:anywhere}
.agency-scale-note{grid-column:1/-1;border-top:1px solid var(--line);padding-top:15px;margin:0}
:root[dir=rtl] .agency-card h3,:root[dir=rtl] .agency-card h4,:root[dir=rtl] .agency-config legend{letter-spacing:normal;line-height:1.4}
:root[dir=rtl] .agency-net>strong,:root[dir=rtl] .agency-scale-results strong{letter-spacing:normal}
@media(max-width:800px){
  .agency-flow-grid,.agency-workspace{grid-template-columns:1fr;gap:12px}
  .agency-workflow-note{grid-template-columns:1fr;gap:10px}
  .agency-traditional-tasks{grid-template-rows:none}
}
@media(max-width:540px){
  .agency-card{padding:17px}
  .agency-scale{grid-template-columns:1fr;gap:16px}
  .agency-input-label label{font-size:14px}
  .agency-recipients>div{padding:11px 5px}
  .agency-recipients strong{font-size:13px}
  .agency-recipients p{font-size:12px}
  .agency-secondary-results>div{padding:10px}
}
@media(max-width:360px){
  .agency-recipients{grid-template-columns:1fr}
  .agency-recipients>div{padding:14px;gap:6px}
  .agency-recipients strong{font-size:15px}
  .agency-recipients p{font-size:13px}
  .agency-secondary-results{grid-template-columns:1fr}
  .agency-net>strong{font-size:37px}
  .agency-input-label{align-items:flex-start}
}

/* Combined economics and technology, based on the original project tokens. */
.finance-section .section-heading{margin-bottom:20px}
.finance-presets{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:18px auto 8px}
.finance-presets button{border:1px solid var(--line);border-radius:var(--radius-pill);background:white;min-height:44px;padding:9px clamp(13px,2.8vw,22px);font-weight:650;font-size:15px;cursor:pointer;max-width:100%}
.finance-presets button[aria-pressed=true]{background:var(--ink);color:white;border-color:var(--ink)}
.finance-presets button:disabled{opacity:.65;cursor:default}
.finance-preset-hint{font-size:13px;text-align:center;color:var(--body);margin:0 auto 18px}
.finance-preset-hint [data-finance-custom]{display:inline-block;font-weight:700;color:var(--ink);margin-inline-start:6px}
.finance-workspace{display:grid;grid-template-columns:minmax(0,.89fr) minmax(0,1.11fr);grid-template-areas:"controls results" "units results";grid-template-rows:auto 1fr;gap:16px;align-items:start}
.finance-card{border:1px solid var(--line);border-radius:var(--radius-card);background:white;padding:clamp(18px,3vw,30px);min-width:0}
.finance-card h3{font-size:clamp(23px,3vw,29px);font-weight:750;line-height:1.2;letter-spacing:-.035em;margin:0 0 10px}
.finance-card>p{font-size:15px}
.finance-controls{grid-area:controls;background:var(--surface);display:flex;flex-direction:column}
.finance-controls fieldset{padding:0;margin:0;min-width:0;border:0}
.finance-input{display:grid;gap:6px;margin:17px 0 0}
.finance-input-label{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.finance-input-label label{font-size:15px;font-weight:600;line-height:1.4;min-width:0;overflow-wrap:anywhere}
.finance-input output{font-size:18px;font-weight:750;white-space:nowrap;flex:none;font-variant-numeric:tabular-nums}
.finance-input input[type=range]{display:block;width:100%;direction:ltr;accent-color:var(--ink);height:32px;margin:0;cursor:pointer}
.finance-input input[type=range]:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.finance-cost-controls{margin-top:19px;border:1px solid var(--line);border-radius:var(--radius-inner);background:white;padding:0 15px}
.finance-cost-controls summary{cursor:pointer;font-weight:650;font-size:15px;padding:15px 0;line-height:1.4}
.finance-cost-controls[open]{padding-bottom:15px}
.finance-cost-controls p{font-size:13px;line-height:1.5}
.finance-small{font-size:13px!important;line-height:1.55;color:var(--muted)}
.finance-controls>.finance-small{margin-top:18px}
.finance-controls .package-reset{align-self:flex-start;margin-top:18px}
.finance-controls noscript{margin-top:10px}
.finance-results{grid-area:results}
.finance-gmv{border:1px solid var(--line);border-radius:var(--radius-inner);padding:16px;margin-top:15px;background:var(--surface)}
.finance-gmv>p:first-child,.finance-revenue>p,.finance-operating>p{font-size:15px;line-height:1.4}
.finance-gmv>strong{display:block;font-size:clamp(27px,4vw,44px);line-height:1.15;letter-spacing:-.035em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;margin:6px 0 12px}
.finance-gmv>div{display:flex;justify-content:space-between;gap:9px;align-items:baseline;border-top:1px solid var(--line);padding-top:10px;font-size:14px;line-height:1.4}
.finance-gmv>div>span{color:var(--body)}
.finance-gmv>div>strong{white-space:nowrap;flex:none}
.finance-gmv .finance-small{margin:10px 0 0}
.finance-revenue{margin-top:21px}
.finance-revenue>strong,.finance-operating>strong{font-size:clamp(36px,5vw,57px);font-weight:750;letter-spacing:-.045em;line-height:1.16;display:block;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;margin:4px 0 11px}
.finance-revenue-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;min-width:0;margin:14px 0 10px}
.finance-revenue-grid>div{display:flex;flex-direction:column;gap:5px;min-width:0}
.finance-revenue-grid>div>span{display:flex;align-items:center;gap:7px;font-size:13px;color:var(--body);line-height:1.4}
.finance-revenue-grid i{display:block;flex:none;width:10px;height:10px;border-radius:50%;background:#687b8c}
.finance-revenue-grid>div:last-child i{background:#16834c}
.finance-revenue-grid strong{font-size:clamp(19px,2.7vw,27px);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.finance-meter{appearance:none;-webkit-appearance:none;border:0;width:100%;height:12px;background:#16834c;border-radius:var(--radius-pill);overflow:hidden;display:block}
.finance-meter::-webkit-meter-bar{height:12px;border:0;background:#16834c;border-radius:var(--radius-pill)}
.finance-meter::-webkit-meter-optimum-value{background:#687b8c}
.finance-meter::-moz-meter-bar{background:#687b8c}
.finance-meter[data-empty=true],.finance-meter[data-empty=true]::-webkit-meter-bar{background:#e5e5e5}
.finance-costs{display:grid;gap:10px;margin:20px 0 0;padding:16px 0;border-block:1px solid var(--line)}
.finance-costs>div{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:14px;line-height:1.4;min-width:0}
.finance-costs dt{color:var(--body);min-width:0}
.finance-costs dd{margin:0;font-variant-numeric:tabular-nums;white-space:nowrap}
.finance-costs>div:last-child dt{color:var(--ink);font-weight:750}
.finance-operating{margin:20px 0 12px}
.finance-operating>strong{color:var(--accent)}
.finance-results[data-finance-result=loss] .finance-operating>strong{color:#a33a35}
.finance-results[data-finance-result=neutral] .finance-operating>strong{color:var(--ink)}
.finance-annual{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:15px}
.finance-annual>div{background:var(--surface);border:1px solid var(--line);border-radius:14px;min-width:0;display:flex;flex-direction:column;justify-content:space-between;gap:7px;padding:12px}
.finance-annual p{font-size:13px;line-height:1.4}
.finance-annual strong{font-size:clamp(19px,2.5vw,28px);font-variant-numeric:tabular-nums;letter-spacing:-.025em;overflow-wrap:anywhere}
.finance-units{grid-area:units;display:grid;grid-template-columns:1fr;gap:16px;background:var(--surface)}
.finance-units>div{min-width:0}
.finance-units h3{font-size:clamp(18px,2.2vw,22px);font-weight:650;letter-spacing:-.02em}
.finance-units strong{font-size:clamp(27px,3.5vw,39px);font-variant-numeric:tabular-nums;letter-spacing:-.035em;display:block;overflow-wrap:anywhere}
.finance-units p{font-size:14px;margin-top:6px}
.finance-break-even{grid-column:1/-1;border-top:1px solid var(--line);padding-top:16px;color:var(--ink);font-weight:650}
.finance-compare{margin-top:16px}
.finance-compare>p{margin-top:8px}
.finance-compare-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:20px}
.finance-compare-grid>article{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-inner);padding:17px;min-width:0}
.finance-compare-grid h4{margin:0 0 16px;font-size:21px;font-weight:750}
.finance-compare-grid dl{margin:0;display:grid;gap:11px}
.finance-compare-grid dl>div{display:grid;gap:4px;min-width:0}
.finance-compare-grid dt{font-size:13px;line-height:1.4;color:var(--body)}
.finance-compare-grid dd{margin:0;font-size:clamp(20px,2.5vw,28px);font-weight:750;line-height:1.2;overflow-wrap:anywhere;font-variant-numeric:tabular-nums;letter-spacing:-.03em}
.finance-compare-grid dl>div:last-child{padding-top:11px;border-top:1px solid var(--line)}
.finance-compare-grid dd[data-sign=positive]{color:var(--accent)}
.finance-compare-grid dd[data-sign=loss]{color:#a33a35}
.tech-architecture{max-width:900px;margin-inline:auto}
.tech-architecture>h3{font-size:clamp(23px,3vw,31px);margin-bottom:18px;text-align:center}
.tech-channels{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.tech-node{padding:clamp(13px,2.3vw,21px);background:white;border:1px solid var(--line);border-radius:var(--radius-inner);min-width:0;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
.tech-node strong{font-size:clamp(17px,2.1vw,22px);font-weight:750;line-height:1.28;overflow-wrap:anywhere}
.tech-node>span{font-size:13px;color:var(--body);font-weight:600}
.tech-node p{font-size:14px;line-height:1.45;overflow-wrap:anywhere}
.tech-note{font-size:13px!important;line-height:1.55;color:var(--muted)}
.tech-architecture>.tech-note{margin-top:17px;text-align:center}
.tech-stack-grid,.tech-env-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:16px}
.tech-stack-grid>article,.tech-env-grid>article{display:flex;flex-direction:column;align-items:flex-start}
.tech-stack-grid p,.tech-env-grid p{font-size:15px;line-height:1.55}
.tech-source{display:inline-block;color:var(--ink);font-size:14px;text-decoration:underline;text-decoration-color:#999;text-underline-offset:3px;padding-top:13px;line-height:1.45;overflow-wrap:anywhere}
.tech-source:hover{color:var(--accent)}
.tech-stack-grid .tech-source{margin-top:auto}
.tech-research{margin-top:16px;background:var(--surface);display:grid;gap:17px}
.tech-research-stats{display:grid;grid-template-columns:1.12fr .88fr;gap:12px}
.tech-research-stats>div{background:white;border:1px solid var(--line);border-radius:var(--radius-inner);padding:clamp(15px,3vw,25px);min-width:0}
.tech-research-stats strong{font-size:clamp(31px,5vw,57px);line-height:1.1;font-weight:750;letter-spacing:-.05em;display:block;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.tech-research-stats p{font-size:15px;line-height:1.45;margin-top:9px}
.tech-research .tech-source{padding-top:0}
.tech-readiness{margin-top:clamp(50px,8vw,100px)}
.tech-env-grid{margin:0}
.tech-sandbox{background:var(--surface)}
.tech-env-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start;margin:17px 0;flex:1}
.tech-env-actions .pill{font-size:14px;padding:10px 16px;min-height:44px}
.tech-env-grid .tech-note{border-top:1px solid var(--line);padding-top:15px}
.tech-evidence{margin-top:16px}
.tech-evidence dl{margin:14px 0 18px;display:grid;gap:13px}
.tech-evidence dl>div{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);gap:16px;border-top:1px solid var(--line);padding:14px 0 0;min-width:0}
.tech-evidence dt{font-weight:750;font-size:15px;line-height:1.45}
.tech-evidence dd{margin:0;font-size:14px;color:var(--body);line-height:1.55}
.tech-evidence>.tech-note{border-top:1px solid var(--line);padding-top:14px}
:root[dir=rtl] .finance-card h3,:root[dir=rtl] .finance-compare-grid h4,:root[dir=rtl] .tech-architecture h3{letter-spacing:normal;line-height:1.4}
@media(max-width:800px){
  .finance-workspace{grid-template-columns:1fr;grid-template-areas:"controls" "results" "units";grid-template-rows:auto;gap:12px}
  .finance-units{grid-template-columns:1fr 1fr}
  .tech-stack-grid,.tech-env-grid{grid-template-columns:1fr;gap:12px}
  .finance-compare-grid{grid-template-columns:1fr}
  .finance-compare-grid dl{grid-template-columns:1fr 1fr;gap:14px}
  .finance-compare-grid dl>div:last-child{border:0;padding:0}
  .finance-compare-grid h4{margin-bottom:12px}
}
@media(max-width:540px){
  .finance-card{padding:17px}
  .finance-input-label label{font-size:14px}
  .finance-units,.tech-research-stats{grid-template-columns:1fr;gap:14px}
  .finance-annual>div{padding:10px}
  .tech-channels{grid-template-columns:1fr;gap:8px}
  .tech-node{align-items:flex-start;text-align:start;padding:15px;gap:5px}
  .tech-evidence dl>div{grid-template-columns:1fr;gap:5px}
  .finance-presets button{font-size:14px}
}
@media(max-width:360px){
  .finance-input-label{align-items:flex-start}
  .finance-gmv>div,.finance-costs>div{gap:6px}
  .finance-annual{grid-template-columns:1fr}
  .finance-revenue-grid{gap:7px}
  .finance-compare-grid>article{padding:13px}
}

/* Market narrative: common card and editorial heading tokens; no remote assets. */
.challenge-grid,.position-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.narrative-card,.position-card{min-width:0;border:1px solid var(--line);border-radius:var(--radius-card);background:var(--surface);padding:clamp(20px,3vw,29px);display:flex;flex-direction:column}
.narrative-card h3,.position-card h3{font-size:clamp(21px,2.5vw,28px);line-height:1.2;margin-bottom:12px}
.narrative-card>p,.position-card>p{font-size:16px;line-height:1.55;margin-bottom:24px}
.narrative-response{margin-top:auto;border-top:1px solid var(--line);padding-top:18px}
.narrative-response>span{font-size:13px;font-weight:700;color:var(--accent)}
.narrative-response p{font-size:16px;color:var(--ink);margin-top:8px}
.market-grid{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.9fr);gap:16px;align-items:stretch}
.market-chart{padding:clamp(21px,3.3vw,36px);display:flex;flex-direction:column}
.market-chart-header h3,.local-market h3{font-size:clamp(24px,3vw,32px);line-height:1.15;letter-spacing:-.04em}
.market-chart-header p{font-size:15px;margin-top:8px}
.chart-legend{display:flex;flex-wrap:wrap;gap:8px 16px;margin:22px 0 16px;font-size:12px;color:var(--body)}
.chart-legend>span{display:flex;align-items:center;gap:7px;line-height:1.35}
.chart-legend i{display:block;width:15px;height:10px;border-radius:3px;flex:none}
.legend-actual{background:var(--ink)}
.legend-target{background:#d8e3dc;border:1px solid #718e7d}
.market-chart-rows{display:grid;gap:22px;margin:8px 0 24px}
.market-chart-row{min-width:0}
.market-row-label{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:8px;font-size:16px;font-weight:650}
.market-row-label strong{font-size:clamp(21px,3vw,36px);line-height:1;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.market-meter{appearance:none;-webkit-appearance:none;display:block;width:100%;height:13px;border:0;border-radius:var(--radius-pill);background:#e6e6e6;overflow:hidden}
.market-meter::-webkit-meter-bar{height:13px;background:#e6e6e6;border:0;border-radius:var(--radius-pill)}
.market-meter::-webkit-meter-optimum-value{background:var(--ink);border-radius:var(--radius-pill)}
.market-meter::-moz-meter-bar{background:var(--ink);border-radius:var(--radius-pill)}
.market-target .market-meter::-webkit-meter-optimum-value{background:#d8e3dc;border:1px solid #718e7d}
.market-target .market-meter::-moz-meter-bar{background:#d8e3dc;border:1px solid #718e7d}
.market-target .market-row-label{color:#42674f}
.market-chart figcaption{text-align:start;padding-top:0;font-size:13px;line-height:1.55;margin-top:auto}
.market-source-list{display:grid;gap:8px;margin-top:14px}
.market-source{display:inline-flex;align-items:baseline;gap:6px;font-size:12px;line-height:1.5;color:#555c57;text-decoration:underline;text-decoration-color:#a9b1aa;text-underline-offset:3px;overflow-wrap:anywhere;max-width:100%;width:fit-content;min-height:24px}
.market-source:hover{color:var(--ink)}
.local-market{display:flex;flex-direction:column;gap:14px;min-width:0}
.local-market h3{padding:8px 3px 0}
.local-market-card{border:1px solid var(--line);border-radius:var(--radius-card);padding:clamp(18px,3vw,27px);min-width:0;background:#fff;flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:9px}
.market-number{display:block;font-variant-numeric:tabular-nums;font-size:clamp(35px,4.6vw,54px);line-height:1;letter-spacing:-.045em;max-width:100%;overflow-wrap:anywhere}
.local-market-card h4{font-size:clamp(16px,2vw,20px);margin:0;line-height:1.35;font-weight:700}
.local-market-card p{font-size:14px}
.local-market-card .market-source{margin-top:auto}
.market-context{border:1px solid var(--line);border-radius:var(--radius-inner);margin-top:16px;background:white;padding:0 18px}
.market-context summary{font-size:15px;font-weight:650;cursor:pointer;padding:15px 0;line-height:1.5}
.market-context p{font-size:14px;padding-bottom:12px}
.market-context[open]{padding-bottom:16px}
.position-card{background:#fff}
.position-card .market-source{margin-top:auto}
.position-card--iumrah{background:var(--ink);color:white;border-color:var(--ink)}
.position-card--iumrah p{color:#e0e0e0}
.market-compliance{border-top:1px solid var(--line);margin-top:22px;padding-top:18px;display:flex;align-items:flex-start;flex-direction:column;gap:8px}
.market-compliance p{font-size:14px}
.rollout{padding:clamp(25px,5vw,50px)}
.rollout-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:0;gap:20px;list-style:none;margin:35px 0 0}
.rollout-steps>li{position:relative;min-width:0;padding-top:25px;border-top:2px solid #c5c5c5}
.rollout-dot{position:absolute;top:-8px;inset-inline-start:0;width:14px;height:14px;border-radius:100%;background:var(--ink);border:2px solid var(--surface)}
.rollout-steps>li:not(:first-child) .rollout-dot{background:#fafafa;border:2px solid #777}
.rollout-steps h3{font-size:clamp(20px,2.4vw,27px);margin-bottom:11px}
.rollout-steps p{font-size:15px;line-height:1.55}
.rollout-note{text-align:center;color:var(--muted);font-size:13px;margin-top:26px}
:root[dir=rtl] .market-chart-header h3,:root[dir=rtl] .local-market h3{letter-spacing:normal}
@media(max-width:900px){
  .desktop-nav{gap:15px;font-size:13px}
  .market-grid{grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr)}
}
@media(max-width:720px){
  .challenge-grid,.position-grid,.market-grid{grid-template-columns:1fr;gap:12px}
  .local-market{margin-top:12px}
  .local-market-card{padding:22px}
  .rollout-steps{grid-template-columns:1fr;gap:24px;margin-inline-start:8px}
  .rollout-steps>li{border-top:0;border-inline-start:2px solid #c5c5c5;padding:0 0 4px;padding-inline-start:20px}
  .rollout-dot{top:2px;inset-inline-start:-8px}
  .rollout-note{text-align:start}
}

.platforms-section{margin-top:var(--section-space);padding-bottom:clamp(42px,6vw,70px)}
.platforms-heading{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:24px}
.platforms-heading .section-heading{margin:0;text-align:start}
.platforms-heading h2{font-size:clamp(28px,4vw,42px)}
.platforms-heading p{font-size:16px}
.carousel-controls{display:flex;gap:8px;flex-shrink:0}
.carousel-controls button{border:1px solid var(--line);background:white;display:grid;place-items:center;width:44px;height:44px;font-size:22px;border-radius:50%;cursor:pointer}
.carousel-controls button:not(:disabled):hover{background:var(--surface)}
.platform-carousel{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(232px,calc((100% - 36px)/3));gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;overscroll-behavior-inline:contain;padding:3px 2px 13px;scrollbar-width:thin;scrollbar-color:#bbb transparent}
.platform-card{scroll-snap-align:start;display:flex;align-items:center;gap:12px;min-width:0;border:1px solid var(--line);background:white;border-radius:20px;padding:18px;min-height:96px}
.platform-card:hover{background:var(--surface)}
.platform-card img{width:43px;height:43px;object-fit:contain;flex:none}
.platform-card div{display:flex;flex:1;min-width:0;flex-direction:column;gap:5px}
.platform-card span:not(.arrow){font-size:12px;line-height:1.4;color:var(--body)}
.platform-card strong{font-size:17px;align-self:flex-start;white-space:nowrap}
.platform-card .arrow{font-size:17px}
.site-footer{margin-top:0}
.footer-main{padding-block:44px 24px;border-top:1px solid var(--line)}
.footer-grid{display:grid;grid-template-columns:1.35fr 1fr 1fr .8fr;gap:clamp(15px,4vw,40px)}
.footer-brand .brand{width:132px}
.footer-brand p{font-size:14px;margin-top:13px;max-width:205px}
.footer-column{display:flex;flex-direction:column;align-items:flex-start;gap:12px;min-width:0}
.footer-column h2{font-size:14px;font-weight:700;letter-spacing:normal;margin-bottom:2px}
.footer-column a{color:var(--body);font-size:14px;line-height:1.35;overflow-wrap:anywhere}
.footer-column a[aria-current=page]{color:var(--ink);font-weight:700}
.footer-bottom{border-top:1px solid var(--line);margin-top:36px;padding-top:22px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--muted)}
.status{padding-block:clamp(70px,10vw,140px);min-height:52vh}
.status h1{font-size:clamp(28px,5vw,48px);max-width:700px;margin-bottom:24px}
:root[dir=rtl]{font-family:-apple-system,"Segoe UI",Tahoma,Arial,sans-serif}
:root[dir=rtl] h1,:root[dir=rtl] h2,:root[dir=rtl] h3,:root[dir=rtl] .photo-caption strong{letter-spacing:normal;line-height:1.36}
:root[dir=rtl] .arrow,:root[dir=rtl] .carousel-controls button span{transform:scaleX(-1)}
@media(max-width:850px){
  .site-header{gap:16px;min-height:76px}
  .desktop-nav{display:none}
  .mobile-nav{display:block}
  .mobile-nav .dropdown{min-width:min(260px,calc(100vw - 40px))}
  .footer-grid{grid-template-columns:1fr 1fr;row-gap:30px}
}
@media(max-width:620px){
  .hero{padding-top:42px}
  .hero h1{font-size:clamp(37px,9.8vw,52px)}
  .hero-copy>p{margin-top:17px;margin-bottom:22px}
  .hero-actions .pill{font-size:14px;padding:12px 16px}
  .preview-layout{grid-template-columns:1fr;min-height:0;border-radius:24px;padding:8px;gap:8px}
  .preview-photo{width:100%;min-width:0;min-height:194px;aspect-ratio:1.5}
  .preview-photo img{object-position:50% 51%}
  .preview-panel{padding:18px}
  .preview-list li{min-height:36px}
  .architecture{padding:16px}
  .branch-line{height:30px}
  .business-grid{gap:9px}
  .business-card{padding:13px 11px}
  .business-type{font-size:17px;padding:9px 5px;margin-bottom:15px}
  .business-card h3{font-size:clamp(17px,4.6vw,24px);letter-spacing:-.025em}
  .business-card>p{font-size:14px;margin-bottom:19px}
  .metric strong{font-size:clamp(28px,8vw,36px)}
  .metric p{font-size:12px}
  .text-link{font-size:13px;gap:5px}
  .feature{grid-template-columns:1fr;gap:23px}
  .feature#agencies .feature-copy{order:0}
  .platforms-heading{align-items:flex-start}
  .platforms-heading h2{font-size:29px}
  .carousel-controls{gap:5px}
  .carousel-controls button{width:40px;height:40px}
  .platform-carousel{grid-auto-columns:minmax(224px,82%)}
  .footer-brand .brand{width:115px}
}
@media(max-width:420px){
  .header-actions{gap:6px}
  .header-actions>.pill{display:none}
  .site-header{min-height:68px;padding-block:15px}
  .brand{width:104px}
  .hero-actions{gap:8px}
  .platforms-heading{display:block}
  .carousel-controls{margin-top:13px;justify-content:flex-end}
}
@media(max-width:359px){
  .business-grid{grid-template-columns:1fr;margin-top:0;gap:12px}
  .branch-line{display:none}
  .engine-node{margin-bottom:18px}
  .business-card{padding:17px}
  .business-card>p{font-size:15px}
}

.finance-contact-link{margin-top:20px}
.finance-contact-link .pill{white-space:normal;text-align:center}
/* Founder and investor conversion: original editorial composition, shared project tokens. */
.founder-grid{display:grid;grid-template-columns:minmax(0, .85fr) minmax(0,1.15fr);gap:16px;align-items:stretch}
.founder-photo{position:relative;overflow:hidden;min-height:360px;border-radius:var(--radius-card);background:#222}
.founder-photo img{position:absolute;width:100%;height:100%;object-fit:cover;object-position:50% 47%}
.founder-photo figcaption{position:absolute;inset-inline:16px;bottom:16px;padding:12px 16px;border-radius:16px;background:#111e;color:#fff;font-size:14px}
.founder-profile{padding:clamp(22px,4vw,40px);display:flex;flex-direction:column;justify-content:center;gap:16px}
.founder-role{font-size:14px;font-weight:650}
.founder-profile h3{font-size:clamp(32px,4.6vw,52px)}
.founder-facts{display:grid;gap:0;margin-top:4px}
.founder-facts>div{display:flex;align-items:center;gap:18px;padding-block:17px;border-top:1px solid var(--line)}
.founder-facts strong{flex:0 0 35%;font-size:clamp(23px,3.3vw,35px);line-height:1.1;letter-spacing:-.035em;overflow-wrap:anywhere}
.founder-facts span{color:var(--body);font-size:15px;line-height:1.45}
.founder-mission{margin-top:16px;padding:clamp(22px,4vw,36px);display:grid;grid-template-columns:1fr 1.65fr;gap:24px}
.founder-mission h3,.founder-readiness h3,.replacement-context h3{font-size:clamp(24px,3vw,32px)}
.founder-readiness{margin-top:16px;border-radius:var(--radius-card);padding:clamp(24px,4vw,40px);background:#161616;color:white;display:grid;grid-template-columns:1.6fr 1fr;align-items:center;gap:28px}
.founder-readiness p{color:#ddd;margin-top:12px}
.founder-readiness .founder-readiness-note{font-size:13px;color:#bfc0c0}
.founder-readiness .text-link{color:white;margin-top:20px;display:inline-flex}
.readiness-figure strong{display:block;font-size:clamp(44px,8vw,86px);font-weight:750;letter-spacing:-.07em;line-height:1}
.readiness-meter{height:9px;background:#535353;border-radius:99px;overflow:hidden;margin-top:20px}
.readiness-meter span{display:block;width:95%;height:100%;border-radius:99px;background:#8ed6b3}
.replacement-grid,.replacement-context{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.replacement-controls{display:flex;flex-direction:column;gap:18px;justify-content:space-between}
.replacement-controls fieldset{display:grid;gap:22px;padding:0;border:none;margin:0;min-width:0}
.replacement-controls .finance-presets{margin:0}
.replacement-controls .package-reset{align-self:flex-start;margin:0}
.replacement-result>strong{display:block;font-size:clamp(36px,5.2vw,62px);font-weight:750;letter-spacing:-.055em;line-height:1.15;margin:12px 0 22px;overflow-wrap:anywhere}
.replacement-scenarios>div{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:15px 0;border-top:1px solid var(--line);font-size:15px}
.replacement-scenarios span{color:var(--body)}
.replacement-context{margin-top:16px}
.replacement-context>.panel{padding:clamp(20px,3vw,30px)}
.replacement-context h3{font-size:23px;margin-bottom:16px}
.replacement-context ul{margin:0;padding-inline-start:20px;color:var(--body);line-height:1.6}
.replacement-context li+li,.replacement-context p+p{margin-top:9px}
.replacement-context a{text-decoration:underline;text-underline-offset:3px}
.contact-panel{padding:clamp(24px,5vw,52px);border:1px solid var(--line);border-radius:var(--radius-card);background:var(--surface);display:grid;grid-template-columns:1.2fr 1fr;align-items:center;gap:clamp(24px,5vw,52px)}
.contact-panel h2{font-size:clamp(30px,4.8vw,50px);margin-bottom:18px}
.contact-person{display:grid;gap:4px;margin-top:24px}
.contact-person span{font-size:14px;color:var(--body)}
.contact-person a{justify-self:start;text-align:start;font-weight:650;margin-top:8px;text-decoration:underline;text-underline-offset:3px}
.contact-actions{display:grid;gap:12px;min-width:0}
.contact-actions .pill{white-space:normal;text-align:center;justify-content:center;min-height:52px;gap:10px}
.contact-actions .pill--primary{background:var(--ink);color:#fff}
.contact-actions p{font-size:13px;line-height:1.5}
@media(max-width:700px){
 .founder-grid,.founder-mission,.founder-readiness,.replacement-grid,.replacement-context,.contact-panel{grid-template-columns:1fr;gap:14px}
 .founder-photo{width:100%;min-width:0;min-height:220px;aspect-ratio:1.4}
 .founder-photo img{object-position:50% 45%}
 .founder-readiness{gap:25px}
 .readiness-figure{max-width:350px;width:100%}
 .contact-panel{gap:25px}
 .founder-mission{gap:12px}
}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*::before,*::after{transition:none!important;animation:none!important}}
` + designV2 + marketCSS + demosCSS + financeCSS + overviewCSS;
