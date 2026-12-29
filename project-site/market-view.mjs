export const marketCSS = `
/* Market figures, sources, purchase decisions and the proposed pilot. */
.project-chapter .chapter-inner>#market+#positioning,.project-chapter .chapter-inner>#positioning+#rollout{margin-block-start:clamp(52px,6vw,86px)}
#market .section-heading,#rollout .section-heading{margin-bottom:clamp(24px,3.5vw,42px)}
.market-highlights{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));list-style:none;margin:0;padding:0}
.market-highlights li{min-width:0;padding:6px clamp(15px,2.2vw,30px);text-align:center}
.market-highlights li+li{border-inline-start:1px solid #d3d3d3}
.market-highlights .market-number{font-size:clamp(34px,4.1vw,53px)}
.market-highlights span{display:block;text-wrap:pretty;color:var(--body);line-height:1.5;font-size:16px;margin:11px auto 0;max-width:300px}
.market-model-note{max-width:810px;margin:26px auto 0;text-align:center;text-wrap:pretty;font-size:15px}
#market-sources{margin-top:25px}
#market-sources summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:52px}
#market-sources summary::-webkit-details-marker{display:none}
#market-sources summary::after{content:"";width:9px;height:9px;border-right:1.6px solid;border-bottom:1.6px solid;transform:translateY(-2px) rotate(45deg);flex:none;margin-inline-end:3px}
#market-sources[open] summary::after{transform:translateY(2px) rotate(225deg)}
#market-sources .market-grid{margin-top:6px;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}
#market-sources .market-chart{padding:clamp(18px,2.6vw,28px)}
#market-sources .market-chart-rows{gap:12px;margin:6px 0 16px}
#market-sources .market-row-label strong{font-size:25px}
#market-sources h3{font-size:clamp(22px,2.4vw,27px);line-height:1.25}
#market-sources .market-source-list{gap:0;margin-top:8px}
#market-sources .market-source{font-size:14px;padding-block:7px;line-height:1.55}
#market-sources .market-methods{padding:clamp(16px,2vw,26px) 4px 6px}
#market-sources .market-methods p{margin-top:12px;padding-bottom:0;font-size:15px}
.market-fit{display:grid;grid-template-columns:minmax(0,.92fr) minmax(0,1.08fr);gap:clamp(28px,6vw,78px);align-items:center}
.market-question h2{font-size:clamp(32px,4vw,48px);line-height:1.1;text-wrap:balance}
.market-question p{margin-top:16px;font-size:clamp(16px,1.7vw,19px)}
.market-tests article+article{margin-top:20px;padding-top:20px;border-top:1px solid #d3d3d3}
.market-tests h3{font-size:clamp(21px,2.1vw,26px);line-height:1.2}
.market-tests p{margin-top:8px;font-size:16px}
#rollout .rollout-period{display:block;color:var(--muted);font-weight:600;font-size:14px;line-height:1.45;margin-bottom:8px;font-variant-numeric:tabular-nums}
#rollout .rollout-steps h3{font-size:clamp(20px,2.1vw,25px);line-height:1.2;text-wrap:pretty}
#rollout .rollout-note{font-size:14px;max-width:780px;margin-inline:auto}
:root[dir=rtl] .market-fit :is(h2,h3),:root[dir=rtl] #rollout .rollout-steps h3{letter-spacing:normal;line-height:1.36}
@media(max-width:780px){
  #market-sources .market-grid,.market-fit{grid-template-columns:1fr}
  .market-highlights{grid-template-columns:1fr}
  .market-highlights li{display:grid;grid-template-columns:minmax(104px,35%) minmax(0,1fr);align-items:center;gap:clamp(12px,3vw,24px);text-align:start;padding:15px 0}
  .market-highlights li+li{border-inline-start:0;border-top:1px solid #d3d3d3}
  .market-highlights .market-number{font-size:clamp(22px,6.3vw,36px);text-align:left}
  :root[dir=rtl] .market-highlights .market-number{text-align:right}
  .market-highlights span{max-width:none;margin:0;font-size:15px}
  .market-model-note{text-align:start;margin-top:10px;font-size:14px}
  #market-sources{padding-inline:14px}
  #market-sources .market-chart{padding:14px}
  #market-sources .market-source{min-height:44px;align-items:center}
  #rollout .rollout-steps{grid-template-columns:1fr;gap:24px;margin-inline-start:8px}
  #rollout .rollout-steps>li{border-top:0;border-inline-start:2px solid #c5c5c5;padding:0 0 4px;padding-inline-start:20px}
  #rollout .rollout-dot{top:2px;inset-inline-start:-8px}
  #rollout .rollout-note{text-align:start}
}
`;
