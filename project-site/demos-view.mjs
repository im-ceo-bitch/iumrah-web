import { escape } from './components.mjs';

export const exampleStrip = (label,items) => `<div class="example-strip">
  <p data-example-label>${escape(label)}</p>
  <dl>${items.map(([name,value,key])=>`<div><dt>${escape(name)}</dt><dd dir="ltr"${key?` data-example-value="${key}"`:''}>${escape(value)}</dd></div>`).join('')}</dl>
</div>`;

export const demoSummary = label => `<summary class="pill pill--secondary"><span>${escape(label)}</span><span class="chevron" aria-hidden="true"></span></summary>`;

export const transferAction = (source,t) => `<div class="demo-transfer" data-${source}-transfer hidden>
  <p id="${source}-transfer-note">${escape(t.transferNote)}</p>
  <button type="button" class="pill pill--primary" aria-describedby="${source}-transfer-note">${escape(t.transfer)}<span class="arrow" aria-hidden="true">→</span></button>
</div>`;

export const demosCSS = `
.investor-example .section-heading{margin-bottom:clamp(24px,3vw,36px)}
.example-strip{max-width:900px;margin:auto}
.example-strip>p,.example-approval,.demo-transfer p{text-align:center;font-size:14px;color:var(--body);text-wrap:pretty}
.example-strip dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:15px 0 0;padding:18px 0;border-block:1px solid var(--line)}
.example-strip dl>div{display:flex;flex-direction:column-reverse;justify-content:end;gap:6px;text-align:center;padding-inline:14px}
.example-strip dl>div+div{border-inline-start:1px solid var(--line)}
.example-strip dt{font-size:15px;line-height:1.4;color:var(--body);overflow-wrap:anywhere}
.example-strip dd{font-size:clamp(26px,3.5vw,40px);font-weight:650;letter-spacing:-.04em;font-variant-numeric:tabular-nums;margin:0}
.example-approval{margin:13px auto 0;max-width:740px}
.investor-example details{margin:24px auto 0}
.investor-example details>summary{display:flex;width:fit-content;margin-inline:auto;list-style:none;white-space:normal;cursor:pointer;text-wrap:balance;gap:14px;line-height:1.4}
.investor-example details>summary::-webkit-details-marker{display:none}
.investor-example details>summary .chevron{flex:none;width:8px;height:8px}
.investor-example details[open]>summary .chevron{transform:rotate(225deg);margin:4px 0 0}
.investor-example .package-workspace,.investor-example .agency-scale{margin-top:26px}
.investor-example .agency-workspace{margin-top:18px}
.investor-example .agency-config .agency-small{margin-bottom:0}
.investor-example .agency-break-even,.investor-example .agency-small,.investor-example .package-small,.investor-example .package-disclaimer{font-size:14px}
.investor-example .agency-scale-config>.agency-equation{margin-block:9px 0}
.investor-example .agency-scale-config .agency-input{margin-block:12px}
.investor-example .agency-scale-config .package-reset{margin-block:12px 0}
.investor-example .agency-scale-config .agency-input input{accent-color:var(--ink);width:100%;min-width:0}
.investor-example .agency-scale-config .agency-input label{margin-bottom:0}
.investor-example .agency-scale-config .agency-input input:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.demo-transfer{text-align:center;margin-block:22px 0}
.demo-transfer p{max-width:580px;margin:0 auto 14px}
.demo-transfer button{cursor:pointer;white-space:normal;text-wrap:balance;line-height:1.4}
.investor-example .package-disclaimer{text-align:center;text-wrap:pretty;margin-bottom:0;max-width:740px}
.investor-example .package-card select{font-size:16px}
.investor-example .agency-workspace .agency-input input{min-height:36px}
@media(max-width:680px){
  .example-strip dl{grid-template-columns:minmax(0,1fr);gap:12px;padding:15px 0}
  .example-strip dl>div{flex-direction:row;align-items:center;justify-content:space-between;padding:0;text-align:start;gap:14px}
  .example-strip dl>div+div{border-inline:0}
  .example-strip dd{font-size:23px;white-space:nowrap}
  .investor-example .package-subtotal,.investor-example .package-revenue,.investor-example .agency-input-label,.investor-example .agency-cost-bar>div,.investor-example .agency-breakdown>div{overflow-wrap:anywhere}
  .investor-example .agency-scale-results,.investor-example .agency-scale,.investor-example .agency-workspace,.investor-example .package-workspace{grid-template-columns:minmax(0,1fr)}
  .investor-example .agency-workspace .agency-input input,.investor-example .agency-scale .agency-input input,.investor-example .package-fee-controls input[type=range]{min-height:44px}
  .investor-example .agency-input-label label{overflow-wrap:break-word}
  .investor-example .agency-secondary-results{grid-template-columns:minmax(0,1fr)}
  .investor-example details>summary,.demo-transfer button{font-size:15px}
}
`;
