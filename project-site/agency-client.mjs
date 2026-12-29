import { agencyConfig, createAgencyModel } from './agency-model.mjs';
import { agencyCopy } from './agency-copy.mjs';

// Local deterministic enhancement of the server-rendered sample. No forms,
// requests, tracking, persisted settings, payments, or real staffing changes.
export function connectAgencyDemo(model,copies){
  for(const root of document.querySelectorAll('[data-agency-demo]')){
    const locale=Object.hasOwn(copies,root.dataset.locale)?root.dataset.locale:'en';
    const t=copies[locale];
    const fields=Object.fromEntries([...root.querySelectorAll('[data-agency-field]')].map(el=>[el.dataset.agencyField,el]));
    const values=[...root.querySelectorAll('[data-agency-value]')];
    const moneyKeys=['staffCost','subscription','extraCost'];
    // Object methods stay self-contained when Wrangler serializes the factory.
    const price=root.closest('section').querySelector('[data-example-value="subscription"]');
    const ui={
      read(){return Object.fromEntries(Object.entries(fields).map(([key,el])=>[key,Number(el.value)*(moneyKeys.includes(key)?100:1)]));},
      render(raw,announce){
        const q=model.calculate(raw),v=model.display(q,locale,t);
        fields.releasedStaff.max=String(q.input.operationsStaff-1);
        for(const [key,el] of Object.entries(fields)){
          el.value=String(q.input[key]/(moneyKeys.includes(key)?100:1));
          if(el.tagName==='INPUT'&&el.type==='range')el.setAttribute('aria-valuetext',v[key]);
          if(el.tagName==='INPUT'&&el.type==='range')el.disabled=key==='releasedStaff'&&q.input.operationsStaff===1;
        }
        price.textContent=v.subscription;
        for(const node of values)node.textContent=v[node.dataset.agencyValue];
        for(const meter of root.querySelectorAll('[data-agency-meter]')){
          const k=meter.dataset.agencyMeter;
          meter.max=Math.max(q.payrollBefore,q.costAfter);
          meter.value=q[k];
          meter.setAttribute('aria-valuetext',v[k]);
        }
        root.querySelector('[data-agency-outcome]').dataset.agencyOutcome=q.netSavings<0?'loss':q.netSavings===0?'neutral':'saving';
        if(announce)root.querySelector('[data-agency-announcement]').textContent=v.announcement;
      },
    };
    ui.render(model.config.defaults,false);
    root.querySelector('[data-agency-controls]').disabled=false;
    root.querySelector('[data-agency-scale-controls]').disabled=false;
    const reset=root.querySelector('[data-agency-reset]');
    reset.disabled=false;
    for(const el of Object.values(fields)){
      el.addEventListener('input',()=>ui.render(ui.read(),true));
      el.addEventListener('change',()=>ui.render(ui.read(),true));
    }
    const transfer=root.querySelector('[data-agency-transfer]');
    transfer.querySelector('button').addEventListener('click',()=>{
      const {subscription,accounts}=model.normalize(ui.read());
      window.dispatchEvent(new CustomEvent('iumrah:example',{detail:{
        source:'agency',subscription,agencies:accounts,
      }}));
    });
    transfer.hidden=false;
    reset.addEventListener('click',()=>ui.render(model.config.defaults,true));
  }
}
export const agencyDemoJS=';('+connectAgencyDemo.toString()+')(('+createAgencyModel.toString()+')('+JSON.stringify(agencyConfig)+'),'+JSON.stringify(agencyCopy)+');';
