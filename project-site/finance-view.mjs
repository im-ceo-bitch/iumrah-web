// Scoped to the public investor calculator. Keep Design 2.0 typography, surfaces and pill buttons.
export const financeCSS=`
#economics .finance-workspace{grid-template-areas:"controls results";grid-template-rows:auto;align-items:stretch}
#economics .finance-workspace:has(details[open]){align-items:start}
:root[dir=rtl] #economics :is(.finance-totals,.finance-operating,.finance-unit-row,.finance-annual,.finance-revenue-grid,.finance-gmv) strong,
:root[dir=rtl] #economics .finance-compare-grid dd{text-align:right}
#economics .finance-controls,#economics .finance-results{padding:clamp(18px,2.5vw,30px)}
#economics .finance-controls h3,#economics .finance-results h3{font-size:clamp(22px,2.35vw,29px);margin:0 0 13px}
#economics .finance-exact{min-width:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(90px,30%);gap:6px 11px;align-items:center;padding-block:5px}
#economics .finance-exact label{font-size:15px;line-height:1.36;font-weight:550;overflow-wrap:anywhere}
#economics .finance-exact input{font:inherit;font-size:17px;font-weight:650;line-height:1.2;min-height:44px;text-align:center;font-variant-numeric:tabular-nums;min-width:0;width:100%;padding:8px 5px;background:white;border-radius:12px;border:1px solid #ccc;color:var(--ink)}
#economics .finance-exact input:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
#economics .finance-exact input[aria-invalid=true]{border-color:#a33322}
#economics .finance-controls:has([aria-invalid=true]) .finance-tip{display:none}
#economics .finance-error{grid-column:1/-1;font-size:13px;color:#99321f}
#economics .finance-tip{margin:8px 0 0;line-height:1.4;color:var(--body)}
#economics .finance-input-label{flex-wrap:wrap;gap:4px 8px}
#economics .finance-input-label label{flex:1 1 130px}
#economics .finance-input{margin-top:12px;gap:3px}
#economics .finance-input output{font-size:16px}
#economics .finance-controls fieldset{min-width:0;width:100%}
#economics .finance-cost-controls{margin-top:16px;min-width:0}
#economics .finance-cost-controls summary{padding-block:13px;overflow-wrap:anywhere}
#economics .finance-totals,#economics .finance-revenue-grid,#economics .finance-annual{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(145px,100%),1fr));gap:10px}
#economics .finance-totals>div{min-width:0;margin:0;display:flex;flex-direction:column;justify-content:space-between}
#economics .finance-totals strong,#economics .finance-unit-row strong{display:block;font-size:clamp(23px,2.65vw,33px);letter-spacing:-.04em;line-height:1.15;font-weight:650;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;margin:4px 0 0}
#economics .finance-totals p,#economics .finance-unit-row span{font-size:15px;color:var(--body);line-height:1.4}
#economics .finance-operating{margin:16px 0 0;padding:15px 18px}
#economics .finance-operating>strong{font-size:clamp(29px,4vw,46px);line-height:1.14;margin:4px 0 0}
#economics .finance-break-even{font-size:15px;line-height:1.45;letter-spacing:normal;border:0;padding-top:15px}
#economics .finance-threshold button{margin:10px 0 0;max-width:100%;white-space:normal;overflow-wrap:anywhere}
#economics .finance-costs>div,#economics .finance-gmv>div{flex-wrap:wrap;gap:3px 10px}
#economics .finance-gmv>strong{font-size:clamp(20px,2.6vw,28px)}
#economics .finance-annual{margin-top:12px}
#economics .finance-annual strong,#economics .finance-revenue-grid strong{font-size:clamp(18px,2vw,23px)}
#economics .finance-unit-row{display:grid;grid-template-columns:1.3fr repeat(2,minmax(0,1fr));align-items:center;gap:14px;padding:20px clamp(18px,2.5vw,30px);border-bottom:1px solid var(--line)}
#economics .finance-unit-row>p{font-size:15px;font-weight:600;color:var(--ink)}
#economics .finance-unit-row>div{min-width:0}
#economics .finance-unit-row strong{font-size:clamp(20px,2.3vw,27px)}
#economics .finance-compare{border-radius:var(--radius-inner);padding:0 clamp(16px,2.5vw,26px)}
#economics .finance-compare summary{cursor:pointer;padding-block:16px;font-size:16px;font-weight:600}
#economics .finance-compare[open]{padding-bottom:20px}
#economics .finance-compare>p{margin:0}
#economics .finance-compare-grid dd{font-size:clamp(18px,2.1vw,25px)}
#economics .finance-contact-link{text-align:center}
#economics .finance-transfer{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;max-width:720px;margin:14px auto;background:var(--surface);border-radius:var(--radius-inner);padding:12px 16px}
#economics .finance-transfer p{font-size:15px;color:var(--ink);flex:1 1 220px}
#economics .finance-transfer .package-reset{margin:0;align-self:center}
#economics .finance-small{color:var(--body)}
#economics .finance-preset-hint{line-height:1.45}
@media(max-width:800px){
  #economics .finance-workspace{grid-template-columns:minmax(0,1fr);grid-template-areas:"controls" "results"}
  #economics .finance-unit-row{grid-template-columns:repeat(2,minmax(0,1fr));padding-block:16px;gap:12px}
  #economics .finance-unit-row>p{grid-column:1/-1}
  #economics .finance-presets{gap:5px}
  #economics .finance-presets button{padding-inline:clamp(10px,3.3vw,15px)}
  #economics .live-summary>div{flex-wrap:wrap;gap:3px 10px}
  #economics .live-summary strong{max-width:100%;overflow-wrap:anywhere}
  #economics .finance-exact input{scroll-margin-top:190px}
}
@media(max-width:540px){
  #economics .finance-exact label{font-size:14px}
  #economics .finance-totals{grid-template-columns:repeat(2,minmax(0,1fr))}
  #economics .finance-totals strong{font-size:clamp(18px,5.7vw,26px)}
  #economics .finance-totals p{font-size:14px}
  #economics .finance-compare-grid dl{grid-template-columns:repeat(2,minmax(0,1fr))}
  #economics .finance-compare-grid>article{padding:14px}
  #economics .finance-annual,#economics .finance-revenue-grid{grid-template-columns:minmax(0,1fr)}
}
@media(max-width:360px){
  #economics .finance-presets button{font-size:13px;padding-inline:10px}
  #economics .finance-exact{grid-template-columns:minmax(0,1fr) 85px}
}
`;
