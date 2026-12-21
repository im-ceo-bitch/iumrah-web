// Independent project-domain visual system. Imported only by project-site/styles.mjs.
export const designV2 = `
:root{
  --ink:#111111;--body:#505050;--muted:#646464;--surface:#f5f5f5;
  --canvas:#fff;--line:#e1e1e1;--accent:#111111;--finance-positive:#16834e;--neutral-chapter:#f5f5f5;
  --sand:#f8f8f8;--dark:#111111;--radius-card:30px;--radius-inner:17px;
  --radius-hero:38px;--max:1160px;--gutter:clamp(20px,4.2vw,54px);
  --section-space:clamp(78px,10vw,138px);--chapter-space:clamp(64px,9vw,124px);
  --shadow:0 12px 42px rgba(0,0,0,.08);--header-elevation:0 8px 32px rgba(0,0,0,.09);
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
  background:rgba(255,255,255,.95);border:1px solid #e3e3e3;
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
.disclosure summary:hover,.disclosure[open] summary{background:#f1f1f1;border-color:#dedede}
.hamburger{width:19px;height:16px;border:0;position:relative;display:block}
.hamburger::before,.hamburger::after{content:"";position:absolute;inset-inline:0;top:7px;height:1.8px;border-radius:1px;background:currentColor;transition:transform .2s ease}
.hamburger::before{transform:translateY(-4px)}
.hamburger::after{transform:translateY(4px)}
.mobile-nav[open] .hamburger::before{transform:rotate(45deg)}
.mobile-nav[open] .hamburger::after{transform:rotate(-45deg)}
.dropdown{border-color:#e1e1e1;border-radius:24px;box-shadow:var(--header-elevation);padding:10px;background:#fff}
.dropdown a{font-size:15px;padding:12px 15px;min-height:44px}
.dropdown a.pill{border-radius:var(--radius-pill)}
.mobile-nav .dropdown{max-height:calc(100vh - 110px);max-height:calc(100dvh - 110px);overflow:auto;overscroll-behavior:contain}
.pill{min-height:50px;font-weight:600;padding:13px 23px}
.pill--primary{background:var(--ink);color:#fff}
.pill--primary:hover{background:#292929}
.pill--secondary{border-color:#d0d0d0;background:#fff}
.text-link{color:var(--ink);font-size:15px}
.hero-wrap{max-width:1240px}
.hero{padding-block:clamp(56px,8vw,112px) clamp(48px,7vw,90px)}
.hero-copy{max-width:980px}
.hero h1{font-size:clamp(48px,6.3vw,90px);font-weight:700;letter-spacing:-.061em;line-height:1.02;text-wrap:balance}
.hero h1 span+span{color:var(--ink)}
.hero-copy>p{font-size:clamp(19px,2.1vw,25px);line-height:1.46;max-width:710px;margin:25px auto 32px;text-wrap:pretty}
.hero-actions{gap:12px}
.hero-actions .pill{font-size:16px}
.hero-showcase{max-width:none;margin:clamp(44px,6vw,76px) auto 0}
.showcase-stage{
  position:relative;isolation:isolate;display:grid;align-items:center;
  grid-template-columns:minmax(0,1.05fr) minmax(0,.96fr) minmax(0,.85fr);
  gap:clamp(14px,2vw,28px);padding:clamp(16px,3vw,32px);
  background:linear-gradient(145deg,#f5f5f5,#f7f7f7 72%);border-radius:var(--radius-hero);
}
.showcase-scenic{position:relative;min-width:0;min-height:365px;align-self:stretch;overflow:hidden;border-radius:var(--radius-card);background:#262626}
.showcase-scenic img{width:100%;height:100%;position:absolute;object-fit:cover;object-position:center 48%}
.showcase-scenic:after{content:"";position:absolute;inset:30% 0 0;background:linear-gradient(transparent,rgba(0,0,0,.84))}
.showcase-caption{position:absolute;z-index:1;inset-inline:clamp(14px,2vw,24px);bottom:24px;color:#fff;display:grid;gap:9px}
.showcase-caption>span{font-size:14px;color:#f3f3f3}
.showcase-caption strong{font-size:clamp(22px,3vw,38px);font-weight:650;line-height:1.12;letter-spacing:-.03em;text-wrap:balance}
.showcase-product{display:grid;justify-items:center;gap:14px;min-width:0}
.showcase-device{display:block;width:min(100%,290px);padding:6px;border-radius:30px;border:2px solid #363636;background:#171717;box-shadow:0 24px 44px rgba(0,0,0,.22);transition:transform .25s ease;direction:ltr}
.showcase-device:hover{transform:translateY(-4px)}
.showcase-screen{position:relative;overflow:hidden;aspect-ratio:706/1000;border-radius:22px;background:white}
.showcase-screen img{position:absolute;display:block;top:-23%;left:0;width:100%;height:auto;max-width:none}
.showcase-label{font-size:12px;text-align:center;color:#575757;line-height:1.4;max-width:260px}
.showcase-route{min-width:0;align-self:center;padding:clamp(8px,1.2vw,18px)}
.showcase-route h2{font-size:clamp(20px,2.5vw,31px);line-height:1.12;margin-bottom:18px;text-wrap:balance}
.showcase-route .preview-list li{border-color:#d7d7d7;font-size:16px;line-height:1.35;min-height:43px}
.showcase-route .component-dot{background:#919191;width:7px;height:7px}
.showcase-route .preview-result{justify-content:flex-start;text-align:start;line-height:1.35;margin-top:21px;font-size:16px}
.hero-showcase>figcaption{font-size:13px;padding-top:15px}
.hero-showcase>figcaption a{color:var(--ink);text-decoration:underline;text-underline-offset:3px;margin-inline-start:5px}
.project-chapter{padding-block:var(--chapter-space)}
.project-chapter--white{background:var(--canvas)}
.project-chapter--sand{background:var(--sand)}
.project-chapter--sage{background:var(--neutral-chapter)}
.project-chapter--ink{background:var(--dark);color:#fafafa}
.project-chapter .chapter-inner>.section:first-child{margin-block-start:0}
.project-chapter .chapter-inner>.section{margin-block-start:var(--section-space)}
.project-chapter--white:first-of-type{border-top:1px solid var(--line)}
.section-heading{max-width:850px;margin:0 auto clamp(32px,5vw,56px)}
.section-heading h2,.feature-copy h2{font-size:clamp(36px,5vw,63px);font-weight:700;line-height:1.08;text-wrap:balance;letter-spacing:-.052em}
.section-heading p,.feature-copy p{font-size:clamp(17px,2vw,22px);max-width:720px;margin:19px auto 0;line-height:1.52;text-wrap:pretty}
.panel{background:#fff;border:1px solid var(--line);box-shadow:none}
.architecture{max-width:930px;padding:clamp(17px,4vw,46px);border:none;background:#f4f4f4}
.architecture-brand{margin-bottom:28px}
.engine-node,.engine-small,.feature-engine,.package-engine,.agency-engine{background:var(--dark)}
.engine-node{font-size:clamp(23px,3vw,30px);border-radius:var(--radius-pill)}
.branch-line,.branch-line:before{border-color:#a9a9a9}
.branch-line:after{border-color:#a9a9a9}
.business-grid{gap:14px}
.business-card{background:white;border:0;padding:clamp(17px,3vw,30px);border-radius:var(--radius-card)}
.business-type{width:fit-content;background:none;border:0;color:var(--ink);text-align:start;font-size:15px;padding:0;margin-bottom:13px;letter-spacing:.015em}
.business-card h3{font-size:clamp(24px,3.3vw,38px);font-weight:650}
.business-card>p{font-size:17px;line-height:1.5}
.metric strong{font-size:clamp(42px,5.7vw,68px);font-weight:650;color:var(--finance-positive)}
.metric p{font-size:14px;line-height:1.45}
.challenge-grid,.position-grid{gap:24px}
.narrative-card,.position-card{border:0;border-radius:0;padding:18px 4px;background:transparent;border-block-start:2px solid #bdbdbd}
.narrative-card h3,.position-card h3{font-size:clamp(23px,3vw,34px);font-weight:650}
.narrative-card>p,.position-card>p{font-size:17px;margin-bottom:19px}
.narrative-response{border-top:0;padding-top:8px}
.narrative-response>span{font-size:14px;color:var(--ink)}
.position-card--iumrah{border-radius:var(--radius-card);background:var(--dark);color:white;padding:25px;border:0}
.position-card--iumrah p{color:#e5e5e5}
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
.package-component svg{color:var(--ink)}
.package-engine,.agency-engine{border-radius:var(--radius-card)}
.package-outcome{border:0;background:#f5f5f5;padding:24px}
.package-outcome p{color:#505050}
.package-demo,.agency-demo,.tech-readiness{margin-block-start:clamp(70px,9vw,116px)}
.package-card,.agency-card,.finance-card{border-radius:var(--radius-card);padding:clamp(23px,3.2vw,35px);border:1px solid #dedede;box-shadow:none}
.package-config,.agency-config,.finance-controls,.finance-units,.package-itinerary,.agency-scale{background:#fafafa}
.package-card h3,.package-config legend,.agency-card h3,.agency-config legend,.finance-card h3{font-size:clamp(24px,2.8vw,31px);font-weight:650;letter-spacing:-.032em}
.package-field label,.agency-input-label label,.finance-input-label label{font-size:15px;font-weight:550}
.package-field select,.agency-scale select{min-height:51px;border-radius:var(--radius-inner);border-color:#d3d3d3;font-weight:500}
.package-switch{border-color:#d3d3d3;border-radius:var(--radius-inner);font-weight:500}
.package-switch input,.package-fee-controls input[type=range],.agency-input input[type=range],.finance-input input[type=range]{accent-color:var(--ink)}
.package-reset{font-weight:600;border-color:#d0d0d0}
.package-workspace,.agency-workspace,.finance-workspace{gap:18px}
.package-cost-list>div{gap:16px}
.package-itinerary li{border:0;background:#fff;padding:17px}
.package-itinerary-marker{background:#eeeeee;color:var(--ink)}
.package-itinerary-marker::before{color:var(--ink)}
.package-total>strong,.agency-net>strong,.finance-revenue>strong,.finance-operating>strong,.replacement-result>strong{font-weight:650}
.package-disclaimer{font-size:13px;max-width:950px;margin:20px auto 0}
.package-scenario{font-size:15px}
.agency-workflow-title{font-size:clamp(28px,3.6vw,40px);font-weight:650;margin-bottom:28px}
.agency-flow-grid{gap:20px;align-items:stretch}
.agency-flow-grid .agency-card{background:#f4f4f4;border:0;padding:clamp(20px,3vw,32px)}
.agency-flow-grid .agency-connected{background:#f5f5f5}
.agency-card h4{font-weight:650;font-size:clamp(24px,2.8vw,32px)}
.agency-manager,.agency-traditional-manager{border:0}
.agency-traditional-tasks li{border:0;background:#fff}
.agency-recipients>div{background:#fff;border:0}
.agency-cost-bar [data-agency-meter=costAfter]::-webkit-meter-optimum-value{background:var(--ink)}
.agency-cost-bar [data-agency-meter=costAfter]::-moz-meter-bar{background:var(--ink)}
.agency-net{padding:19px;background:#f5f5f5;border-radius:var(--radius-inner)}
.agency-results[data-agency-outcome=loss] .agency-net{background:#f5f5f5}
.agency-results[data-agency-outcome=neutral] .agency-net{background:#f5f5f5}
.agency-secondary-results>div,.finance-annual>div,.agency-scale-results>div{border:0;background:#f5f5f5}
.agency-scale-results>div{background:#fff}
.market-grid{gap:24px}
.market-chart{border:0;padding:clamp(22px,4vw,42px)}
.market-meter::-webkit-meter-optimum-value{background:var(--ink)}
.market-meter::-moz-meter-bar{background:var(--ink)}
.local-market-card{background:#ffffff;border:0}
.market-number{color:var(--ink);font-weight:650}
.market-context,.market-compliance{background:transparent;border-color:#d1d1d1}
.rollout.panel{background:transparent;border:0;padding:0}
.finance-presets button{border-color:#d2d2d2;font-weight:550}
.finance-presets button[aria-pressed=true]{background:var(--ink);border-color:var(--ink)}
.finance-gmv{background:#f5f5f5;border:0;padding:20px}
.finance-operating{background:#f5f5f5;border-radius:var(--radius-inner);padding:18px}
.finance-results[data-finance-result=loss] .finance-operating{background:#f5f5f5}
.finance-results[data-finance-result=neutral] .finance-operating{background:#f5f5f5}
.finance-operating>strong{margin-bottom:0}
.finance-compare{border:0;background:#f5f5f5;padding:clamp(22px,4vw,36px)}
.finance-compare-grid>article{border:0;background:white;padding:22px}
.finance-compare-grid h4{font-size:24px;color:var(--ink);font-weight:650}
.finance-compare-grid dd{font-weight:650}
.tech-architecture{background:#fff;border:0}
.tech-stack-grid,.tech-env-grid{gap:20px}
.tech-stack-grid>.panel,.tech-env-grid>.panel,.tech-evidence{background:#fff;border:0}
.tech-research{background:#f5f5f5;border:none}
.tech-research-stats>div{border:0;background:#fff}
.tech-research-stats strong{font-weight:650;color:var(--ink)}
.founder-grid{gap:24px}
.founder-profile{border:0;background:#f6f6f6}
.founder-photo{border-radius:var(--radius-hero)}
.founder-facts strong{color:var(--ink);font-weight:650}
.founder-mission{border:0;background:transparent;border-block-start:1px solid var(--line);border-radius:0;padding-inline:0;margin-top:34px}
.founder-readiness{background:var(--dark);border-radius:var(--radius-hero);padding:clamp(25px,5vw,56px)}
.readiness-figure strong{font-weight:650}
.replacement-result{background:#f5f5f5;border:none}
.replacement-result>strong{color:var(--ink)}
.replacement-context>.panel{background:#f5f5f5;border:0}
.contact-panel{background:transparent;color:#fff;border:0;padding:0;max-width:1020px;margin:auto;gap:clamp(26px,7vw,80px)}
.contact-panel h2{font-size:clamp(40px,5.6vw,70px);line-height:1.04;font-weight:650;text-wrap:balance}
.contact-panel p,.contact-person span,.contact-actions p{color:#d0d0d0}
.contact-panel>div:first-child>p{font-size:clamp(17px,2vw,20px)}
.contact-person{border-top:1px solid #515151;padding-top:20px}
.contact-actions .pill--primary{background:#ffffff;color:#101010;border-color:#ffffff}
.contact-actions .pill--primary:hover{background:#e9e9e9}
.contact-actions .pill--secondary{background:transparent;color:#fff;border-color:#777777}
.contact-actions .pill--secondary:hover{background:#292929}
.platforms-section{padding-block:clamp(56px,7vw,95px);margin-block:0}
.platform-card{background:#f5f5f5;border:0;border-radius:var(--radius-card)}
.platform-card:hover{background:#eeeeee}
.footer-dark{background:#101010;color:#f7f7f7}
.footer-main{border-top:0;padding-block:56px 25px}
.footer-brand p,.footer-column a{color:#c6c6c6}
.footer-column h2{font-size:15px;color:#fff}
.footer-column a{font-size:15px}
.footer-column a:hover,.footer-bottom a:hover,.footer-column a[aria-current=page]{color:#fff}
.footer-bottom{border-color:#3d3d3d;color:#bdbdbd}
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
    margin:0 0 19px;padding:13px 14px;background:#ffffff;
    border:1px solid #dddddd;border-radius:var(--radius-inner);
    box-shadow:0 6px 15px rgba(0,0,0,.08);min-width:0
  }
  .live-summary>div{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
  .live-summary span{font-size:12px;line-height:1.35;color:#555555;min-width:0}
  .live-summary strong{font-size:clamp(17px,4.6vw,22px);font-weight:650;font-variant-numeric:tabular-nums;color:var(--ink);flex:none}
  .live-summary[data-outcome=loss]{background:#f5f5f5;border-color:#dddddd}
  .live-summary[data-outcome=loss]>div:last-child strong{color:#111111}
  .live-summary[data-outcome=neutral]{background:#f5f5f5}
  .package-config select,.package-config input,.agency-config input,.finance-controls input{scroll-margin-top:110px}
}

@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.showcase-device:hover{transform:none}}

/* Design Architecture 2.2 — iumrah monochrome, green reserved for positive financial figures. */
.mobile-nav summary{background:#f3f3f3;border-color:#e5e5e5}
.dropdown a.pill:hover{background:#292929;color:#fff}
.hero-showcase>figcaption a,.narrative-response>span{color:var(--ink)}
.legend-actual{background:var(--ink)}
.legend-target{background:var(--surface);border-color:var(--ink)}
.market-target .market-meter::-webkit-meter-optimum-value{background:var(--surface);border-color:var(--ink)}
.market-target .market-meter::-moz-meter-bar{background:var(--surface);border-color:var(--ink)}
.market-target .market-row-label{color:var(--ink)}
.market-source{color:#555;text-decoration-color:#a6a6a6}
.package-payment-meter{background:var(--ink)}
.package-payment-meter::-webkit-meter-bar{background:var(--ink)}
.package-payment-legend span+span i{background:var(--ink)}
.finance-meter{background:var(--ink)}
.finance-meter::-webkit-meter-bar{background:var(--ink)}
.finance-meter[data-empty=true]{background:#e5e5e5}
.finance-meter[data-empty=true]::-webkit-meter-bar{background:#e5e5e5}
.finance-revenue-grid>div:last-child i{background:var(--ink)}
.readiness-meter span{background:#ffffff}
.agency-tick{color:#ffffff;border-color:#ffffff}
.agency-net,.finance-operating,.package-outcome{background:var(--surface)}
.agency-results[data-agency-outcome=loss] .agency-net,.finance-results[data-finance-result=loss] .finance-operating{background:#f5f5f5}
.agency-results[data-agency-outcome=neutral] .agency-net,.finance-results[data-finance-result=neutral] .finance-operating{background:#f5f5f5}
.live-summary strong{color:var(--ink)}
.live-summary:not([data-outcome])>div:last-child strong,.live-summary[data-outcome=positive]>div:last-child strong,.live-summary[data-outcome=saving]>div:last-child strong,.live-summary[data-outcome=profit]>div:last-child strong{color:var(--ink)}
.live-summary[data-outcome=loss]>div:last-child strong{color:#111111}
.live-summary[data-outcome=neutral]>div:last-child strong{color:var(--ink)}

input{color:var(--ink);accent-color:var(--ink)}
/* Neutral chart segments and legends. Reported market data is black;
   its policy target is a gray outline, not a financial success state. */
.component-dot{background:#b9b9b9}
.package-payment-meter::-webkit-meter-optimum-value{background:#777}
.package-payment-meter::-moz-meter-bar{background:#777}
.package-payment-legend i{background:#777}
.package-payment-legend span+span i{background:var(--ink)}
.finance-meter::-webkit-meter-optimum-value{background:#777}
.finance-meter::-moz-meter-bar{background:#777}
.finance-revenue-grid i{background:#777}
.finance-revenue-grid>div:last-child i{background:var(--ink)}
.agency-cost-bar meter::-webkit-meter-optimum-value{background:#777}
.agency-cost-bar meter::-moz-meter-bar{background:#777}
.agency-cost-bar [data-agency-meter=costAfter]::-webkit-meter-optimum-value{background:var(--ink)}
.agency-cost-bar [data-agency-meter=costAfter]::-moz-meter-bar{background:var(--ink)}
.legend-target{background:#eee;border-color:#777}
.market-target .market-meter::-webkit-meter-optimum-value{background:#eee;border-color:#777}
.market-target .market-meter::-moz-meter-bar{background:#eee;border-color:#777}
.market-target .market-row-label{color:#555}
.founder-readiness .founder-readiness-note{color:#bfbfbf}
/* Positive amounts only. Zero and losses retain the explicit signed number,
   labels, and neutral typography. No colored backgrounds. */
.package-revenue strong,
.agency-results[data-agency-outcome=saving] .agency-net>strong,
.finance-results[data-finance-result=positive] .finance-operating>strong,
.finance-compare-grid dd[data-sign=positive]{
  color:var(--finance-positive);
}
.agency-results[data-agency-outcome=loss] .agency-net>strong,
.finance-results[data-finance-result=loss] .finance-operating>strong,
.finance-compare-grid dd[data-sign=loss]{color:var(--ink)}
.live-summary:not([data-outcome])>div:last-child strong,
.live-summary[data-outcome=positive]>div:last-child strong,
.live-summary[data-outcome=saving]>div:last-child strong{color:var(--finance-positive)}

/* Footer Architecture 3.0. Match the contact chapter's black background;
   everything below is scoped to the project footer only. */
.site-footer .footer-dark{background:var(--dark);color:#fff}
.site-footer .footer-main{padding-block:clamp(12px,2vw,28px) clamp(24px,4vw,44px);border-top:0}
.site-footer .platforms-section{padding:clamp(26px,4vw,42px) 0 clamp(30px,5vw,48px);margin:0;border-top:1px solid #333}
.site-footer .platforms-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:24px}
.site-footer .platforms-heading .section-heading{margin:0;text-align:start;min-width:0}
.site-footer .platforms-heading h2{color:#fff;font-size:clamp(32px,4.7vw,52px);line-height:1.1;letter-spacing:-.045em;text-wrap:balance}
.site-footer .platforms-heading p{color:#b5b5b5;font-size:16px;margin-top:10px}
.site-footer .carousel-controls{gap:8px;margin:0;flex:none}
.site-footer .carousel-controls button{width:40px;height:40px;color:#fff;background:transparent;border:1px solid #565656}
.site-footer .carousel-controls button:not(:disabled):hover{background:#333;border-color:#888}
.site-footer .carousel-controls button:disabled{opacity:.32}
.site-footer .platform-carousel{
  grid-auto-columns:minmax(180px,calc((100% - 36px)/4));
  gap:12px;align-items:stretch;padding:4px 3px 12px;scrollbar-color:#5a5a5a transparent;
}
.site-footer .platform-card{
  display:grid;grid-template-rows:auto 1fr;gap:16px;align-items:start;
  padding:17px;min-height:130px;background:#1c1c1c;border:1px solid #343434;
  color:#fff;border-radius:22px;transition:background .18s,border-color .18s;
}
.site-footer .platform-card:hover{background:#272727;border-color:#5b5b5b}
.site-footer .platform-card-top{display:flex;align-items:center;justify-content:space-between;gap:12px}
.site-footer .platform-icon{display:grid;place-items:center;width:44px;height:44px;border-radius:13px;background:#2c2c2c;flex:none}
.site-footer .platform-card .platform-icon img{width:34px;height:34px;object-fit:contain}
.site-footer .platform-icon--store img{filter:invert(1)}
.site-footer .platform-card .platform-external{position:relative;width:16px;height:16px;color:#b5b5b5;flex:none}
.site-footer .platform-external::before{content:"";position:absolute;top:2px;right:2px;width:8px;height:8px;border-top:1.5px solid currentColor;border-right:1.5px solid currentColor}
.site-footer .platform-external::after{content:"";position:absolute;top:7px;left:1px;width:14px;height:1.5px;background:currentColor;transform:rotate(-45deg);border-radius:1px}
.site-footer .platform-card-copy{display:grid;gap:5px;min-width:0;align-self:end}
.site-footer .platform-card-copy strong{color:#fff;font-size:17px;font-weight:650;line-height:1.25;white-space:normal;overflow-wrap:anywhere;justify-self:start}
.site-footer .platform-card-copy>span{color:#b5b5b5;font-size:13px;line-height:1.4}
.site-footer .footer-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(22px,5vw,58px);padding-block:clamp(24px,4vw,40px);border-top:1px solid #333}
.site-footer .footer-column{gap:12px}
.site-footer .footer-column h2{font-size:16px;color:#fff;margin:0 0 6px;letter-spacing:normal}
.site-footer .footer-column a{font-size:15px;color:#bdbdbd;line-height:1.45}
.site-footer .footer-column a:hover{color:#fff}
.site-footer .footer-controls{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 0 32px;flex-wrap:wrap}
.site-footer .footer-languages{display:flex;align-items:center;flex-wrap:wrap;gap:8px;min-width:0}
.site-footer .footer-language-pill,.site-footer .footer-back-top{
  display:inline-flex;align-items:center;justify-content:center;min-height:44px;
  border-radius:var(--radius-pill);border:1px solid #484848;color:#ccc;font-size:14px;line-height:1.3;
}
.site-footer .footer-language-pill{min-width:48px;padding:9px 16px;font-weight:550}
.site-footer .footer-language-pill:hover,.site-footer .footer-back-top:hover{background:#282828;color:#fff;border-color:#737373}
.site-footer .footer-language-pill[aria-current=page]{background:#fff;color:#111;border-color:#fff}
.site-footer .footer-back-top{width:44px;flex:none;color:#fff;font-size:23px}
.site-footer .footer-signature{border-top:1px solid #333;padding-top:clamp(28px,5vw,60px)}
.site-footer .footer-brand{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px}
.site-footer .footer-brand .brand{width:min(100%,460px);max-width:100%;display:block}
.site-footer .footer-brand .brand img{display:block;width:100%;height:auto}
.site-footer .footer-brand p{color:#b5b5b5;font-size:14px;line-height:1.5;max-width:none;margin:0}
.site-footer .footer-bottom{justify-content:center;border:0;margin:0;padding:clamp(22px,3vw,32px) 0 0;color:#a3a3a3;font-size:12px}
.site-footer :is(a,button,[tabindex]):focus-visible{outline:2px solid #fff;outline-offset:3px}
:root[dir=rtl] .site-footer .platforms-heading h2{letter-spacing:normal;line-height:1.35}
:root[dir=rtl] .site-footer .platform-external{transform:scaleX(-1)}
@media(max-width:680px){
  .site-footer .footer-main{padding-block:8px 30px}
  .site-footer .platforms-heading{gap:10px;margin-bottom:20px;align-items:flex-end}
  .site-footer .platforms-heading h2{font-size:clamp(28px,7.2vw,38px)}
  .site-footer .platforms-heading p{font-size:14px;margin-top:8px}
  .site-footer .carousel-controls{gap:6px}
  .site-footer .carousel-controls button{width:38px;height:38px;font-size:19px}
  .site-footer .platform-carousel{grid-auto-columns:clamp(152px,46vw,184px);gap:10px}
  .site-footer .platform-card{min-height:125px;padding:14px;gap:12px;border-radius:20px}
  .site-footer .footer-grid{gap:25px 18px;padding-block:28px}
  .site-footer .footer-column a{font-size:14px}
  .site-footer .footer-controls{padding-bottom:28px}
  .site-footer .footer-brand .brand{width:min(100%,330px)}
}
@media(max-width:360px){
  .site-footer .platforms-heading{flex-wrap:wrap}
  .site-footer .footer-language-pill{padding-inline:12px}
  .site-footer .footer-grid{column-gap:14px}
}
`;
