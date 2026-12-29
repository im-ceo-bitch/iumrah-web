// Investor overview and founder experience. Reuse the site typography, sticky
// navigation, monochrome palette, campaign photography and capsule actions.
export const overviewCSS=`
:root{--chapter-space:clamp(52px,5.2vw,78px);--section-space:clamp(48px,6vw,82px);--finance-positive:#107043}
.hero{padding-block:clamp(48px,5.6vw,84px) 0}
.hero-copy>p{max-width:745px;margin-block:21px 24px;font-size:clamp(18px,1.8vw,23px)}
.hero h1{font-size:clamp(48px,5.7vw,82px)}
.income-preview{margin:0 auto 28px;max-width:560px}
.income-preview p{font-size:14px;line-height:1.35}
.income-pair{display:grid;grid-template-columns:1fr 1fr;align-items:start;margin-top:12px}
.income-pair>div{display:grid;justify-items:center;gap:4px;padding-inline:10px;min-width:0}
.income-pair>div+div{border-inline-start:1px solid var(--line)}
.income-pair strong{font-size:clamp(34px,3.75vw,51px);line-height:1.05;letter-spacing:-.045em}
.income-pair span{line-height:1.35;color:var(--body);font-size:16px;text-wrap:balance}
.hero-showcase{margin-block-start:clamp(36px,4.5vw,64px)}
.showcase-stage{grid-template-columns:minmax(0,1fr) minmax(0,.94fr) minmax(0,1.09fr);gap:clamp(16px,2.9vw,39px)}
.showcase-route{padding:0}
.showcase-route h2{font-size:clamp(25px,2.25vw,31px);line-height:1.15}
.showcase-route>p{margin-top:18px;font-size:14px;line-height:1.5}
.showcase-device{width:min(100%,278px)}
.showcase-device[dir=rtl]{direction:rtl}
.showcase-device:hover{transform:none}
.showcase-screen{aspect-ratio:auto;isolation:isolate}
.showcase-screen .example-trip{height:142px;display:flex;align-items:flex-end;position:relative;background:#333}
.showcase-screen .example-trip img{inset:0;width:100%;height:100%;object-fit:cover;object-position:center 52%}
.example-trip div{position:relative;width:100%;padding:40px 16px 13px;background:linear-gradient(transparent,rgba(0,0,0,.86));color:white}
.example-trip span{font-size:13px}
.example-trip strong{display:block;font-size:20px;line-height:1.22;letter-spacing:-.02em;margin-top:4px}
.showcase-screen>p{padding:16px 15px 0;font-size:13px;font-weight:600;color:var(--ink);text-align:center}
.showcase-screen dl{padding:5px 16px 10px;margin:0}
.example-line{display:flex;justify-content:space-between;align-items:baseline;gap:9px;padding-block:8px;line-height:1.3;font-size:14px}
.example-line dt{color:var(--body);text-align:start}
.example-line dt small{display:block;width:fit-content;padding-top:3px;font-size:13px;line-height:1.25;font-variant-numeric:tabular-nums}
.example-line dd{margin:0;font-weight:600;flex:none;font-variant-numeric:tabular-nums;white-space:nowrap}
.example-total{border-top:1px solid #d7d7d7;margin-top:5px;padding-top:12px}
.example-total dt{color:var(--ink);font-weight:600}
.showcase-screen .example-total dd{font-size:17px}
.example-calculation dl{margin:0}
.example-calculation .example-line{font-size:15px}
.example-calculation dl+dl{margin-top:16px}
.example-calculation .example-total{align-items:center;padding-block:8px}
.example-calculation .example-total dd{font-size:26px;letter-spacing:-.035em;color:var(--finance-positive)}
.showcase-label{font-size:15px;font-weight:600;color:var(--ink);border-radius:var(--radius-pill);padding:11px 16px;min-height:44px;background:white;border:1px solid #dadada}
.showcase-label:hover{border-color:#888}
.showcase-label .arrow{margin-inline-start:5px}
.showcase-product{gap:22px}
.section-heading{margin-bottom:clamp(22px,3vw,36px)}
.section-heading h2{font-size:clamp(35px,4.45vw,55px)}
#economics .section-heading{margin-bottom:15px}
#economics .package-scenario{margin-top:0}
#economics .finance-preset-hint{margin-bottom:22px}
#economics:focus{outline:none}
#economics .finance-operating>strong,.finance-compare-grid dd{overflow-wrap:anywhere}
#economics .finance-compare{margin-top:24px}
.founder-grid{grid-template-columns:minmax(0,1.16fr) minmax(0,1fr);gap:clamp(30px,5vw,70px);align-items:center}
.founder-story h2{font-size:clamp(36px,4.25vw,53px);text-wrap:balance;margin-block:12px 20px}
.founder-story p:not(.founder-role){font-size:clamp(17px,1.5vw,19px);line-height:1.55;margin-top:14px}
.founder-story .founder-role{font-size:16px;color:var(--ink)}
.founder-profile{background:#fff;padding:clamp(24px,3.4vw,42px)}
.founder-facts{margin:0}
.founder-facts>div:first-child{padding-top:0;border:0}
.founder-facts>div:last-child{padding-bottom:0}
.founder-facts>div{display:grid;gap:6px}
.founder-facts strong{font-size:clamp(24px,2.3vw,32px)}
.founder-facts span{font-size:16px;line-height:1.45}
.investor-questions{max-width:850px;margin-inline:auto}
.investor-questions .section-heading h2{font-size:clamp(30px,3.4vw,44px)}
.questions-list details{border-top:1px solid var(--line)}
.questions-list details:last-child{border-bottom:1px solid var(--line)}
.questions-list summary{cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:20px;padding-block:20px;font-weight:600;font-size:clamp(17px,1.65vw,21px);line-height:1.35}
.questions-list summary::-webkit-details-marker{display:none}
.questions-list summary::after{content:"";flex:none;width:16px;height:16px;background:linear-gradient(currentColor,currentColor) center/100% 1.6px no-repeat,linear-gradient(currentColor,currentColor) center/1.6px 100% no-repeat}
.questions-list details[open] summary::after{background-size:100% 1.6px,0 0}
.questions-list details>p{margin-top:-4px;max-width:730px;padding:0 16px 19px 0;font-size:17px;line-height:1.6}
.product-visit{text-align:center;margin-top:19px;font-size:16px}
.visit-platform{text-decoration:underline;text-underline-offset:3px;color:var(--ink)}
.contact-section a:focus-visible,.site-footer a:focus-visible,.site-footer button:focus-visible{outline-color:#fff}
:root[dir=rtl] :is(.example-trip strong,.founder-facts strong,.site-footer .platforms-heading h2){letter-spacing:normal;line-height:1.4}
:root[dir=rtl] .questions-list details>p{padding-inline:0 16px}
@media(min-width:1001px){
 .desktop-nav a{white-space:nowrap}
}
@media(max-width:1000px){
 .showcase-stage{grid-template-columns:minmax(0,1fr) minmax(0,.92fr)}
 .showcase-route{grid-template-columns:minmax(0,1fr);gap:10px}
 .showcase-route>p{margin-top:6px}
 .example-calculation{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px;align-items:end}
 .example-calculation dl+dl{margin:0}
 .showcase-product{gap:15px}
}
@media(max-width:760px){
 .founder-grid{grid-template-columns:1fr}
 .founder-profile{padding:22px}
 .showcase-stage{grid-template-columns:minmax(0,.84fr) minmax(0,1.16fr)}
}
@media(max-width:680px){
 :root{--section-space:54px;--chapter-space:54px}
 .site-header.wrap{gap:5px;padding-inline:12px 7px}
 .site-header .brand{width:clamp(78px,24vw,103px)}
 .header-actions>.pill{display:inline-flex;font-size:13px;padding:9px 12px;min-height:40px}
 .header-actions{gap:3px}
 .language-menu summary{padding-inline:7px}
 .language-menu{position:static}
 .language-menu .dropdown{inset-inline-end:4px;top:calc(100% + 8px)}
 .hero{padding-block:40px 0}
 .hero h1{font-size:clamp(35px,9.85vw,55px)}
 .hero-copy>p{font-size:17px;line-height:1.43;margin-block:17px 22px}
 .hero-actions{gap:10px}
 .hero-actions .pill{min-height:48px;width:min(100%,355px);padding-inline:14px}
 .income-pair strong{font-size:clamp(31px,8vw,39px)}
 .income-pair span,.income-preview p{font-size:14px}
 .income-preview{margin-bottom:23px}
 .showcase-stage{padding:12px 14px 20px;gap:18px}
 .showcase-route{padding-inline:4px}
 .showcase-route h2{font-size:26px}
 .showcase-device{width:min(100%,295px)}
 .showcase-screen .example-trip{height:108px}
 .showcase-screen>p{padding:12px 8px 0}
 .showcase-screen dl{padding-inline:10px}
 .showcase-screen .example-line{font-size:13px;gap:4px;padding-block:6px}
 .showcase-screen .example-total dd{font-size:15px}
 .example-trip div{padding-inline:11px}
 .example-trip strong{font-size:18px}
 .example-calculation{display:block}
 .example-calculation dl+dl{margin-top:14px}
 .showcase-label{font-size:14px}
 .example-calculation .example-line{font-size:14px}
 .example-calculation .example-total dd{font-size:24px}
 .questions-list details>p{font-size:16px}
 .section-heading h2{font-size:clamp(30px,8.1vw,40px)}
}
@media(max-width:530px){
 .showcase-stage{grid-template-columns:minmax(0,1fr);gap:22px}
 .showcase-scenic{height:168px;min-height:0}
 .showcase-scenic img{object-position:center 55%}
 .showcase-caption{inset-inline:18px;bottom:18px}
 .showcase-caption strong{font-size:24px}
 .showcase-screen .example-trip{height:120px}
 .showcase-screen .example-line{font-size:14px;padding-block:7px}
 .showcase-device{width:min(100%,275px);padding:5px}
 .showcase-screen dl{padding-inline:15px}
 .showcase-product{gap:17px}
}
@media(max-width:365px){
 .site-header.wrap{padding-inline:10px 4px}
 .header-actions>.pill{padding-inline:9px;font-size:12px}
 .header-actions{gap:1px}
 .hero-actions .pill{font-size:14px;padding-inline:9px}
 .income-pair>div{padding-inline:6px}
 .income-pair span{font-size:13px}
 .hero h1{font-size:clamp(30px,9.8vw,36px)}
}
`;
