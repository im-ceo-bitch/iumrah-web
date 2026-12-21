import {createReplacementModel,replacementConfig} from './replacement-model.mjs';
function connectReplacement(model){
  for(const root of document.querySelectorAll('[data-replacement-demo]')){
    const locale=root.dataset.locale,fields=[...root.querySelectorAll('[data-replacement-field]')],controls=root.querySelector('[data-replacement-controls]'),presets=[...root.querySelectorAll('[data-replacement-rate]')],reset=root.querySelector('[data-replacement-reset]');
    const ui={
      read(){return Object.fromEntries(fields.map(el=>[el.dataset.replacementField,Number(el.value)]));},
      render(raw){
        const q=model.calculate(raw);
        for(const el of fields){const key=el.dataset.replacementField,formatted=model.format(locale,q.input[key],key==='rate');el.value=q.input[key];el.setAttribute('aria-valuetext',formatted);root.querySelector('[data-replacement-value="'+key+'"]').textContent=formatted;}
        root.querySelector('[data-replacement-value="total"]').textContent=model.format(locale,q.total,true);
        for(const s of q.scenarios)root.querySelector('[data-replacement-scenario="'+s.rate+'"]').textContent=model.format(locale,s.total,true);
        for(const el of presets)el.setAttribute('aria-pressed',String(Number(el.dataset.replacementRate)===q.input.rate));
      }
    };
    ui.render(ui.read());controls.disabled=false;reset.disabled=false;
    for(const el of fields)el.addEventListener('input',()=>ui.render(ui.read()));
    for(const el of presets){el.disabled=false;el.addEventListener('click',()=>ui.render({...ui.read(),rate:Number(el.dataset.replacementRate)}));}
    reset.addEventListener('click',()=>ui.render(model.config.defaults));
  }
}
export const replacementDemoJS='\n;('+connectReplacement.toString()+')(('+createReplacementModel.toString()+')('+JSON.stringify(replacementConfig)+'));\n';
