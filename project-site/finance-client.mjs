import {financeConfig,createFinanceModel} from './finance-model.mjs';
import {financeCopy} from './finance-copy.mjs';

// Browser-local, read-only presentation. Serialize method-only factory so
// Wrangler's function-name helpers cannot leak into browser source.
export function connectFinanceDemo(model,copies){
  for(const root of document.querySelectorAll('[data-finance-demo]')){
    const locale=Object.hasOwn(copies,root.dataset.locale)?root.dataset.locale:'en',t=copies[locale];
    const fields=Object.fromEntries([...root.querySelectorAll('[data-finance-field]')].map(el=>[el.dataset.financeField,el]));
    const values=[...root.querySelectorAll('[data-finance-value]')];
    const compare=[...root.querySelectorAll('[data-finance-compare]')];
    const presets=[...root.querySelectorAll('[data-finance-preset]')];
    const scaled=['componentCost','subscription','paymentBps','orderCost','agencyCost','fixedCost'];
    const ui={
      read(){return Object.fromEntries(Object.entries(fields).map(([key,el])=>[key,Math.round(Number(el.value)*(scaled.includes(key)?100:1))]));},
      render(raw,announce){
        const q=model.calculate(raw),v=model.display(q,locale,t);
        for(const [key,el] of Object.entries(fields)){
          el.value=String(q.input[key]/(scaled.includes(key)?100:1));
          el.setAttribute('aria-valuetext',v[key]);
        }
        for(const node of values)node.textContent=v[node.dataset.financeValue];
        const outcome=root.querySelector('[data-finance-result]');
        outcome.dataset.financeResult=q.operatingResult<0?'loss':q.operatingResult===0?'neutral':'positive';
        const meter=root.querySelector('[data-finance-meter]');
        meter.max=q.revenueMixMax;meter.value=q.b2cRevenue;
        meter.setAttribute('aria-valuetext',t.model.b2cRevenue+': '+v.b2cRevenue+'; '+t.model.b2bRevenue+': '+v.b2bRevenue);
        if(q.revenue===0)meter.dataset.empty='true';else delete meter.dataset.empty;
        const scenarioQuotes=Object.fromEntries(Object.keys(model.config.presets).map(key=>[key,model.scenario(q.input,key)]));
        const scenarioValues=Object.fromEntries(Object.entries(scenarioQuotes).map(([key,quote])=>[key,model.display(quote,locale,t)]));
        for(const cell of compare){
          const [preset,key]=cell.dataset.financeCompare.split(':');
          cell.textContent=scenarioValues[preset][key];
          if(key==='operatingResult')cell.dataset.sign=scenarioQuotes[preset].operatingResult<0?'loss':scenarioQuotes[preset].operatingResult===0?'neutral':'positive';
        }
        const active=model.currentPreset(q.input);
        for(const btn of presets)btn.setAttribute('aria-pressed',String(btn.dataset.financePreset===active));
        root.querySelector('[data-finance-custom]').hidden=active!==null;
        if(announce)root.querySelector('[data-finance-announcement]').textContent=v.announcement;
      }
    };
    ui.render(model.config.defaults,false);
    root.querySelector('[data-finance-controls]').disabled=false;
    const reset=root.querySelector('[data-finance-reset]');reset.disabled=false;
    for(const el of Object.values(fields)){
      el.addEventListener('input',()=>ui.render(ui.read(),true));
      el.addEventListener('change',()=>ui.render(ui.read(),true));
    }
    for(const btn of presets){
      btn.disabled=false;
      btn.addEventListener('click',()=>ui.render(model.scenario(ui.read(),btn.dataset.financePreset).input,true));
    }
    reset.addEventListener('click',()=>ui.render(model.config.defaults,true));
  }
}
export const financeDemoJS=';('+connectFinanceDemo.toString()+')(('+createFinanceModel.toString()+')('+JSON.stringify(financeConfig)+'),'+JSON.stringify(financeCopy)+');';
