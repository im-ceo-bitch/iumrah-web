// Independent project-domain visual system. Imported only by project-site/styles.mjs.
export const designV2 = `
:root{
  --ink:#181a18;--body:#505650;--muted:#606761;--surface:#f3f4f0;
  --canvas:#fff;--line:#dce0d9;--accent:#176345;--forest:#174b39;--sage:#e9f1e9;
  --sand:#f6f4ee;--dark:#161b17;--radius-card:30px;--radius-inner:17px;
  --radius-hero:38px;--max:1160px;--gutter:clamp(20px,4.2vw,54px);
  --section-space:clamp(78px,10vw,138px);--chapter-space:clamp(64px,9vw,124px);
  --shadow:0 12px 42px rgba(27,39,30,.08);--header-elevation:0 8px 32px rgba(25,38,29,.09);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","Segoe UI",Arial,sans-serif;
}
html{scroll-padding-top:100px}
body{padding-block-start:14px}
h1,h2,h3{font-weight:700;letter-spacing:-.044em}
p{line-height:1.58}
.skip{z-index:20}
.site-header.wrap{
  position:sticky;top:12px;z-index:10;isolation:isolate;
  width:min(calc(100% - 28px),1080px);max-width:none;
  min-height:66px;padding:8px 15px 8px 21px;gap:22px;
  background:rgba(255,255,255,.95);border:1px solid #dfe3dc;
  border-radius:var(--radius-pill);box-shadow:var(--header-elevation);
}
@supports(backdrop-filter:blur(18px)){
  .site-header.wrap{background:rgba(255,255,255,.86);backdrop-filter:blur(22px) saturate(150%)}
}
.site-header .brand{width:111px}
.desktop-nav{font-weight:550;font-size:14px;gap:clamp(12px,2vw,24px)}
.desktop-nav a{padding-block:10px}
.header-actions{gap:9px}
.mobile-nav{display:block}
.mobile-nav .dropdown{min-width:260px}
.disclosure summary{border:1px solid transparent;transition:background .2s,border-color .2s}
.disclosure summary:hover,.disclosure[open] summary{background:#edf1eb;border-color:#dce5db}
.hamburger{width:19px;height:16px;border:0;position:relative;display:block}
.hamburger::before,.hamburger::after{content:"";position:absolute;inset-inline:0;top:7px;height:1.8px;border-radius:1px;background:currentColor;transition:transform .2s ease}
.hamburger::before{transform:translateY(-4px)}
.hamburger::after{transform:translateY(4px)}
.mobile-nav[open] .hamburger::before{transform:rotate(45deg)}
.mobile-nav[open] .hamburger::after{transform:rotate(-45deg)}
.dropdown{border-color:#dce0d9;border-radius:24px;box-shadow:var(--header-elevation);padding:10px;background:#fff}
.dropdown a{font-size:15px;padding:12px 15px;min-height:44px}
.dropdown a.pill{border-radius:var(--radius-pill)}
.mobile-nav .dropdown{max-height:calc(100vh - 110px);max-height:calc(100dvh - 110px);overflow:auto;overscroll-behavior:contain}
.pill{min-height:50px;font-weight:600;padding:13px 23px}
.pill--primary{background:var(--forest);color:#fff}
.pill--primary:hover{background:#103b2c}
.pill--secondary{border-color:#ccd3cb;background:#fff}
.text-link{color:var(--forest);font-size:15px}
.hero-wrap{max-width:1240px}
.hero{padding-block:clamp(56px,8vw,112px) clamp(48px,7vw,90px)}
.hero-copy{max-width:980px}
.hero h1{font-size:clamp(48px,6.3vw,90px);font-weight:700;letter-spacing:-.061em;line-height:1.02;text-wrap:balance}
.hero h1 span+span{color:var(--forest)}
.hero-copy>p{font-size:clamp(19px,2.1vw,25px);line-height:1.46;max-width:710px;margin:25px auto 32px;text-wrap:pretty}
.hero-actions{gap:12px}
.hero-actions .pill{font-size:16px}
.hero-showcase{max-width:none;margin:clamp(44px,6vw,76px) auto 0}
.showcase-stage{
  position:relative;isolation:isolate;display:grid;align-items:center;
  grid-template-columns:minmax(0,1.05fr) minmax(0,.96fr) minmax(0,.85fr);
  gap:clamp(14px,2vw,28px);padding:clamp(16px,3vw,32px);
  background:linear-gradient(145deg,#e8eee4,#f7f3e9 72%);border-radius:var(--radius-hero);
}
.showcase-scenic{position:relative;min-width:0;min-height:365px;align-self:stretch;overflow:hidden;border-radius:var(--radius-card);background:#273a31}
.showcase-scenic img{width:100%;height:100%;position:absolute;object-fit:cover;object-position:center 48%}
.showcase-scenic:after{content:"";position:absolute;inset:30% 0 0;background:linear-gradient(transparent,rgba(13,24,17,.84))}
.showcase-caption{position:absolute;z-index:1;inset-inline:clamp(14px,2vw,24px);bottom:24px;color:#fff;display:grid;gap:9px}
.showcase-caption>span{font-size:14px;color:#eef5ee}
.showcase-caption strong{font-size:clamp(22px,3vw,38px);font-weight:650;line-height:1.12;letter-spacing:-.03em;text-wrap:balance}
.showcase-product{display:grid;justify-items:center;gap:14px;min-width:0}
.showcase-device{display:block;width:min(100%,290px);padding:6px;border-radius:30px;border:2px solid #353e37;background:#171b18;box-shadow:0 24px 44px rgba(23,39,27,.22);transition:transform .25s ease;direction:ltr}
.showcase-device:hover{transform:translateY(-4px)}
.showcase-screen{position:relative;overflow:hidden;aspect-ratio:706/1000;border-radius:22px;background:white}
.showcase-screen img{position:absolute;display:block;top:-23%;left:0;width:100%;height:auto;max-width:none}
.showcase-label{font-size:12px;text-align:center;color:#45584b;line-height:1.4;max-width:260px}
.showcase-route{min-width:0;align-self:center;padding:clamp(8px,1.2vw,18px)}
.showcase-route h2{font-size:clamp(20px,2.5vw,31px);line-height:1.12;margin-bottom:18px;text-wrap:balance}
.showcase-route .preview-list li{border-color:#cbd6c9;font-size:16px;line-height:1.35;min-height:43px}
.showcase-route .component-dot{background:#6b9881;width:7px;height:7px}
.showcase-route .preview-result{justify-content:flex-start;text-align:start;line-height:1.35;margin-top:21px;font-size:16px}
.hero-showcase>figcaption{font-size:13px;padding-top:15px}
.hero-showcase>figcaption a{color:var(--forest);text-decoration:underline;text-underline-offset:3px;margin-inline-start:5px}
.project-chapter{padding-block:var(--chapter-space)}
.project-chapter--white{background:var(--canvas)}
.project-chapter--sand{background:var(--sand)}
.project-chapter--sage{background:var(--sage)}
.project-chapter--ink{background:var(--dark);color:#f6faf6}
.project-chapter .chapter-inner>.section:first-child{margin-block-start:0}
.project-chapter .chapter-inner>.section{margin-block-start:var(--section-space)}
.project-chapter--white:first-of-type{border-top:1px solid var(--line)}
.section-heading{max-width:850px;margin:0 auto clamp(32px,5vw,56px)}
.section-heading h2,.feature-copy h2{font-size:clamp(36px,5vw,63px);font-weight:700;line-height:1.08;text-wrap:balance;letter-spacing:-.052em}
.section-heading p,.feature-copy p{font-size:clamp(17px,2vw,22px);max-width:720px;margin:19px auto 0;line-height:1.52;text-wrap:pretty}
.panel{background:#fff;border:1px solid var(--line);box-shadow:none}
.architecture{max-width:930px;padding:clamp(17px,4vw,46px);border:none;background:#f3f5f0}
.architecture-brand{margin-bottom:28px}
.engine-node,.engine-small,.feature-engine,.package-engine,.agency-engine{background:var(--dark)}
.engine-node{font-size:clamp(23px,3vw,30px);border-radius:var(--radius-pill)}
.branch-line,.branch-line:before{border-color:#a7b3a7}
.branch-line:after{border-color:#a7b3a7}
.business-grid{gap:14px}
.business-card{background:white;border:0;padding:clamp(17px,3vw,30px);border-radius:var(--radius-card)}
.business-type{width:fit-content;background:none;border:0;color:var(--forest);text-align:start;font-size:15px;padding:0;margin-bottom:13px;letter-spacing:.015em}
.business-card h3{font-size:clamp(24px,3.3vw,38px);font-weight:650}
.business-card>p{font-size:17px;line-height:1.5}
.metric strong{font-size:clamp(42px,5.7vw,68px);font-weight:650;color:var(--forest)}
.metric p{font-size:14px;line-height:1.45}
.challenge-grid,.position-grid{gap:24px}
.narrative-card,.position-card{border:0;border-radius:0;padding:18px 4px;background:transparent;border-block-start:2px solid #a9b9ab}
.narrative-card h3,.position-card h3{font-size:clamp(23px,3vw,34px);font-weight:650}
.narrative-card>p,.position-card>p{font-size:17px;margin-bottom:19px}
.narrative-response{border-top:0;padding-top:8px}
.narrative-response>span{font-size:14px;color:var(--forest)}
.position-card--iumrah{border-radius:var(--radius-card);background:var(--dark);color:white;padding:25px;border:0}
.position-card--iumrah p{color:#e0ebe2}
.product-media{margin:0 auto clamp(50px,7vw,88px);max-width:1100px}
.product-media h3{font-size:clamp(30px,4vw,49px);font-weight:650;text-align:center;margin-bottom:26px;text-wrap:balance}
.product-media-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.product-media-grid figure{min-width:0;overflow:hidden;border-radius:var(--radius-card);background:#fff}
.product-media-grid img{width:100%;aspect-ratio:1.42;object-fit:cover}
.product-media-grid figcaption{padding:19px;text-align:start;display:grid;gap:6px}
.product-media-grid figcaption strong{font-size:22px;color:var(--ink);font-weight:650}
.product-media-grid figcaption span{font-size:15px;color:var(--body);line-height:1.5}
.media-note{text-align:center;font-size:12px;margin-top:12px}
.product-media+.section{margin-block-start:0!important}
.package-diagram{background:transparent;border:none;padding:0;max-width:920px}
.package-component{border:0;background:#fff;min-height:116px;padding:20px;border-radius:var(--radius-inner);gap:16px}
.package-component svg{color:var(--forest)}
.package-engine,.agency-engine{border-radius:var(--radius-card)}
.package-outcome{border:0;background:#e0ebe1;padding:24px}
.package-outcome p{color:#435b47}
.package-demo,.agency-demo,.tech-readiness{margin-block-start:clamp(70px,9vw,116px)}
.package-card,.agency-card,.finance-card{border-radius:var(--radius-card);padding:clamp(23px,3.2vw,35px);border:1px solid #d9dfd7;box-shadow:none}
.package-config,.agency-config,.finance-controls,.finance-units,.package-itinerary,.agency-scale{background:#f9faf7}
.package-card h3,.package-config legend,.agency-card h3,.agency-config legend,.finance-card h3{font-size:clamp(24px,2.8vw,31px);font-weight:650;letter-spacing:-.032em}
.package-field label,.agency-input-label label,.finance-input-label label{font-size:15px;font-weight:550}
.package-field select,.agency-scale select{min-height:51px;border-radius:var(--radius-inner);border-color:#cbd3c9;font-weight:500}
.package-switch{border-color:#cbd3c9;border-radius:var(--radius-inner);font-weight:500}
.package-switch input,.package-fee-controls input[type=range],.agency-input input[type=range],.finance-input input[type=range]{accent-color:var(--forest)}
.package-reset{font-weight:600;border-color:#c6d0c5}
.package-workspace,.agency-workspace,.finance-workspace{gap:18px}
.package-cost-list>div{gap:16px}
.package-itinerary li{border:0;background:#fff;padding:17px}
.package-itinerary-marker{background:#e7eee5;color:var(--forest)}
.package-itinerary-marker::before{color:var(--forest)}
.package-total>strong,.agency-net>strong,.finance-revenue>strong,.finance-operating>strong,.replacement-result>strong{font-weight:650}
.package-disclaimer{font-size:13px;max-width:950px;margin:20px auto 0}
.package-scenario{font-size:15px}
.agency-workflow-title{font-size:clamp(28px,3.6vw,40px);font-weight:650;margin-bottom:28px}
.agency-flow-grid{gap:20px;align-items:stretch}
.agency-flow-grid .agency-card{background:#f3f4ef;border:0;padding:clamp(20px,3vw,32px)}
.agency-flow-grid .agency-connected{background:#e5eee4}
.agency-card h4{font-weight:650;font-size:clamp(24px,2.8vw,32px)}
.agency-manager,.agency-traditional-manager{border:0}
.agency-traditional-tasks li{border:0;background:#fff}
.agency-recipients>div{background:#fff;border:0}
.agency-cost-bar [data-agency-meter=costAfter]::-webkit-meter-optimum-value{background:var(--forest)}
.agency-cost-bar [data-agency-meter=costAfter]::-moz-meter-bar{background:var(--forest)}
.agency-net{padding:19px;background:#e6f0e7;border-radius:var(--radius-inner)}
.agency-results[data-agency-outcome=loss] .agency-net{background:#fff0eb}
.agency-results[data-agency-outcome=neutral] .agency-net{background:#f3f4f0}
.agency-secondary-results>div,.finance-annual>div,.agency-scale-results>div{border:0;background:#f2f5f0}
.agency-scale-results>div{background:#fff}
.market-grid{gap:24px}
.market-chart{border:0;padding:clamp(22px,4vw,42px)}
.market-meter::-webkit-meter-optimum-value{background:var(--forest)}
.market-meter::-moz-meter-bar{background:var(--forest)}
.local-market-card{background:#f7faf5;border:0}
.market-number{color:var(--forest);font-weight:650}
.market-context,.market-compliance{background:transparent;border-color:#bdcabc}
.rollout.panel{background:transparent;border:0;padding:0}
.finance-presets button{border-color:#cfd9ce;font-weight:550}
.finance-presets button[aria-pressed=true]{background:var(--forest);border-color:var(--forest)}
.finance-gmv{background:#f1f5ef;border:0;padding:20px}
.finance-operating{background:#e6f0e7;border-radius:var(--radius-inner);padding:18px}
.finance-results[data-finance-result=loss] .finance-operating{background:#fff0eb}
.finance-results[data-finance-result=neutral] .finance-operating{background:#f3f4f0}
.finance-operating>strong{margin-bottom:0}
.finance-compare{border:0;background:#f5f7f3;padding:clamp(22px,4vw,36px)}
.finance-compare-grid>article{border:0;background:white;padding:22px}
.finance-compare-grid h4{font-size:24px;color:var(--forest);font-weight:650}
.finance-compare-grid dd{font-weight:650}
.tech-architecture{background:#fff;border:0}
.tech-stack-grid,.tech-env-grid{gap:20px}
.tech-stack-grid>.panel,.tech-env-grid>.panel,.tech-evidence{background:#fff;border:0}
.tech-research{background:#e5ece1;border:none}
.tech-research-stats>div{border:0;background:#fff}
.tech-research-stats strong{font-weight:650;color:var(--forest)}
.founder-grid{gap:24px}
.founder-profile{border:0;background:#f6f7f3}
.founder-photo{border-radius:var(--radius-hero)}
.founder-facts strong{color:var(--forest);font-weight:650}
.founder-mission{border:0;background:transparent;border-block-start:1px solid var(--line);border-radius:0;padding-inline:0;margin-top:34px}
.founder-readiness{background:var(--dark);border-radius:var(--radius-hero);padding:clamp(25px,5vw,56px)}
.readiness-figure strong{font-weight:650}
.replacement-result{background:#e8f0e6;border:none}
.replacement-result>strong{color:var(--forest)}
.replacement-context>.panel{background:#f5f6f2;border:0}
.contact-panel{background:transparent;color:#fff;border:0;padding:0;max-width:1020px;margin:auto;gap:clamp(26px,7vw,80px)}
.contact-panel h2{font-size:clamp(40px,5.6vw,70px);line-height:1.04;font-weight:650;text-wrap:balance}
.contact-panel p,.contact-person span,.contact-actions p{color:#c9d9cd}
.contact-panel>div:first-child>p{font-size:clamp(17px,2vw,20px)}
.contact-person{border-top:1px solid #506257;padding-top:20px}
.contact-actions .pill--primary{background:#f3f8ef;color:#183b2b;border-color:#f3f8ef}
.contact-actions .pill--primary:hover{background:#dbe9d8}
.contact-actions .pill--secondary{background:transparent;color:#fff;border-color:#819586}
.contact-actions .pill--secondary:hover{background:#253a2d}
.platforms-section{padding-block:clamp(56px,7vw,95px);margin-block:0}
.platform-card{background:#f4f6f2;border:0;border-radius:var(--radius-card)}
.platform-card:hover{background:#e6eee4}
.footer-dark{background:#101310;color:#f4f7f2}
.footer-main{border-top:0;padding-block:56px 25px}
.footer-brand p,.footer-column a{color:#bfcac0}
.footer-column h2{font-size:15px;color:#fff}
.footer-column a{font-size:15px}
.footer-column a:hover,.footer-bottom a:hover,.footer-column a[aria-current=page]{color:#fff}
.footer-bottom{border-color:#405046;color:#b7c4b9}
.status{padding-block:100px}
:root[dir=rtl] .hero h1,:root[dir=rtl] .section-heading h2,:root[dir=rtl] h2,:root[dir=rtl] h3{letter-spacing:normal;line-height:1.38}
:root[dir=rtl] .showcase-caption strong{letter-spacing:normal}
:root[dir=rtl] .hero h1{font-size:clamp(44px,5.7vw,75px)}
:root[dir=rtl] .contact-panel h2{letter-spacing:normal;line-height:1.32}
@media(max-width:1000px){
  .site-header.wrap{gap:12px}
  .desktop-nav{display:none}
  .mobile-nav{display:block}
  .showcase-stage{grid-template-columns:minmax(0,1fr) minmax(0,.82fr);gap:20px}
  .showcase-route{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);align-items:center;gap:16px;padding:10px 8px 0}
  .showcase-route h2{margin:0}
  .showcase-route .preview-result{grid-column:1/-1;justify-content:center;margin:2px 0 4px}
}
@media(max-width:680px){
  :root{--gutter:20px;--section-space:78px;--chapter-space:64px;--radius-card:25px;--radius-hero:30px;--radius-inner:15px}
  body{padding-block-start:9px}
  html{scroll-padding-top:88px}
  .site-header.wrap{top:9px;width:calc(100% - 24px);min-height:62px;padding:6px 9px 6px 17px}
  .site-header .brand{width:104px}
  .header-actions>.pill{display:none}
  .header-actions{gap:4px}
  .mobile-nav{position:static}
  .mobile-nav .dropdown{inset-inline:0;top:calc(100% + 8px);min-width:0;padding:12px;gap:2px;max-height:calc(100dvh - 98px)}
  .mobile-nav .dropdown a:not(.pill){font-size:17px;padding:12px 18px}
  .mobile-nav .dropdown .pill{margin-top:5px}
  .hero{padding-block:57px 45px}
  .hero h1{font-size:clamp(41px,10.7vw,62px);line-height:1.045;letter-spacing:-.05em}
  :root[dir=rtl] .hero h1{font-size:clamp(37px,9.8vw,54px)}
  .hero-copy>p{font-size:19px;line-height:1.49;margin:20px auto 24px}
  .hero-actions .pill{min-height:49px;max-width:100%;white-space:normal;text-align:center;font-size:15px;padding:12px 19px}
  .hero-showcase{margin-top:34px}
  .showcase-stage{grid-template-columns:minmax(0,1fr) minmax(0,1.32fr);gap:10px;padding:12px;align-items:start}
  .showcase-scenic{min-height:0;aspect-ratio:auto;height:100%;border-radius:16px}
  .showcase-caption{bottom:15px;inset-inline:11px;gap:6px}
  .showcase-caption>span{font-size:11px}
  .showcase-caption strong{font-size:clamp(16px,4.6vw,24px);letter-spacing:-.018em;line-height:1.17;overflow-wrap:break-word}
  .showcase-device{border-radius:22px;padding:4px;border-width:1px}
  .showcase-screen{border-radius:17px}
  .showcase-label{font-size:11px;line-height:1.4}
  .showcase-product{gap:9px}
  .showcase-route{grid-template-columns:1fr;gap:8px;padding:13px 7px 4px}
  .showcase-route h2{font-size:24px}
  .showcase-route .preview-list{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}
  .showcase-route .preview-list li{font-size:14px;min-height:35px;gap:7px}
  .showcase-route .preview-result{justify-content:flex-start;font-size:15px}
  .hero-showcase>figcaption{font-size:12px;line-height:1.5}
  .section-heading h2,.feature-copy h2{font-size:clamp(34px,8.6vw,48px);letter-spacing:-.043em;line-height:1.1}
  .section-heading p,.feature-copy p{font-size:18px;margin-top:15px}
  .architecture{padding:15px}
  .business-grid{gap:10px;grid-template-columns:repeat(2,minmax(0,1fr));margin-top:14px}
  .business-card{padding:15px 12px;border-radius:17px}
  .business-card h3{font-size:clamp(18px,5.2vw,27px);overflow-wrap:anywhere}
  .business-card>p{font-size:14px}
  .metric strong{font-size:clamp(30px,8.9vw,46px);letter-spacing:-.045em;overflow-wrap:anywhere}
  .metric p{font-size:12px}
  .business-type{font-size:14px;margin-bottom:12px}
  .branch-line{height:30px;display:block}
  .challenge-grid,.position-grid{grid-template-columns:1fr;gap:22px}
  .narrative-card,.position-card{padding:17px 0}
  .position-card--iumrah{padding:24px}
  .narrative-card h3,.position-card h3{font-size:27px}
  .narrative-card>p,.position-card>p{font-size:17px}
  .product-media-grid{grid-template-columns:1fr;gap:12px}
  .product-media-grid figure{display:grid;grid-template-columns:40% 1fr;align-items:center}
  .product-media-grid img{height:100%;min-height:112px;aspect-ratio:auto}
  .product-media-grid figcaption{padding:15px;gap:3px}
  .product-media-grid figcaption strong{font-size:19px}
  .product-media-grid figcaption span{font-size:14px}
  .package-component{min-height:96px;padding:14px;gap:12px}
  .package-card,.agency-card,.finance-card{padding:20px}
  .package-demo,.agency-demo,.tech-readiness{margin-block-start:76px}
  .agency-flow-grid,.package-workspace,.agency-workspace,.finance-workspace{gap:14px}
  .agency-workflow-title{font-size:29px}
  .agency-flow-grid .agency-card{padding:21px}
  .agency-recipients>div{padding:11px 6px}
  .agency-net,.finance-operating{padding:16px}
  .contact-panel h2{font-size:clamp(39px,10vw,55px)}
  .contact-panel>div:first-child>p{font-size:18px}
  .footer-grid{gap:32px 22px}
  .footer-brand .brand{width:125px}
  .platforms-section{padding-block:60px}
}
@media(max-width:360px){
  :root{--gutter:16px}
  .hero h1{font-size:38px}
  .hero-copy>p{font-size:17px}
  .business-grid{grid-template-columns:1fr;margin-top:0}
  .branch-line{display:none}
  .business-card{padding:20px}
  .metric strong{font-size:40px}
  .package-card,.agency-card,.finance-card{padding:17px}
  .showcase-stage{padding:9px}
  .showcase-caption strong{font-size:17px}
  .footer-grid{gap:26px 16px}
}

/* Keep the active model's output in sight while editing inputs on narrow screens.
   The bottom result cards remain the authoritative detailed readouts. */
.live-summary{display:none}
@media(max-width:800px){
  .live-summary{
    position:sticky;top:88px;z-index:2;display:grid;gap:8px;
    margin:0 0 19px;padding:13px 14px;background:#e4eee4;
    border:1px solid #cadaca;border-radius:var(--radius-inner);
    box-shadow:0 6px 15px rgba(28,47,32,.08);min-width:0
  }
  .live-summary>div{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
  .live-summary span{font-size:12px;line-height:1.35;color:#365741;min-width:0}
  .live-summary strong{font-size:clamp(17px,4.6vw,22px);font-weight:650;font-variant-numeric:tabular-nums;color:var(--forest);flex:none}
  .live-summary[data-outcome=loss]{background:#fff0eb;border-color:#e5c5bd}
  .live-summary[data-outcome=loss]>div:last-child strong{color:#8e322a}
  .live-summary[data-outcome=neutral]{background:#eef1eb}
  .package-config select,.package-config input,.agency-config input,.finance-controls input{scroll-margin-top:110px}
}

@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.showcase-device:hover{transform:none}}
`;
