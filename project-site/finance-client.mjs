import {financeConfig,createFinanceModel} from './finance-model.mjs';
import {financeCopy} from './finance-copy.mjs';

// The same model renders the initial HTML and all browser updates. The last
// valid input is retained during partial edits (e.g. "46," on a RU keyboard).
export function connectFinanceDemo(model,copies){
  for(const root of document.querySelectorAll('[data-finance-demo]')){
    const locale=Object.hasOwn(copies,root.dataset.locale)?root.dataset.locale:'en',t=copies[locale];
    const fields=Object.fromEntries([...root.querySelectorAll('[data-finance-field]')].map(el=>[el.dataset.financeField,el]));
    const values=[...root.querySelectorAll('[data-finance-value]')];
    const compare=[...root.querySelectorAll('[data-finance-compare]')];
    const presets=[...root.querySelectorAll('[data-finance-preset]')];
    const jump=root.querySelector('[data-finance-break-even]');
    const transfer=root.querySelector('[data-finance-transfer]');
    const message=root.querySelector('[data-finance-import-message]');
    const outcome=root.querySelector('[data-finance-result]');
    const announcement=root.querySelector('[data-finance-announcement]');
    const ui={
      current:model.calculate(),
      validate(key,valid){
        const field=fields[key],error=root.querySelector('#'+field.id+'-error');
        if(error)error.hidden=valid;
        if(valid)field.removeAttribute('aria-invalid');
        else field.setAttribute('aria-invalid','true');
      },
      render(raw,announce,editing=null){
        const q=model.calculate(raw),v=model.display(q,locale,t);
        this.current=q;
        for(const [key,el] of Object.entries(fields)){
          if(editing===null)this.validate(key,true);
          if(key!==editing&&!el.hasAttribute('aria-invalid')){
            const value=q.input[key]/model.factor(key);
            el.value=key==='acquisitionCost'?String(value).replace('.',locale==='ru'?',':'.'):String(value);
          }
          if(el.type==='range')el.setAttribute('aria-valuetext',v[key]);
        }
        for(const node of values)node.textContent=v[node.dataset.financeValue];
        outcome.dataset.financeResult=q.operatingResult<0?'loss':q.operatingResult===0?'neutral':'positive';
        jump.hidden=q.breakEven===null||q.breakEven>model.config.ranges.bookings[1];
        jump.disabled=!!root.querySelector('[aria-invalid="true"]');
        root.querySelector('[data-finance-tip]').hidden=q.input.acquisitionCost!==0;
        const meter=root.querySelector('[data-finance-meter]');
        meter.max=q.revenueMixMax;meter.value=q.b2cRevenue;
        meter.setAttribute('aria-valuetext',t.model.b2cRevenue+' '+v.b2cRevenue+', '+t.model.b2bRevenue+' '+v.b2bRevenue);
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
        if(announce)announcement.textContent=v.announcement;
        return v;
      },
      edit(key){
        const field=fields[key],value=model.parse(key,field.value);
        this.validate(key,value!==null);
        if(value===null){
          jump.disabled=true;
          return;
        }
        transfer.hidden=true;
        this.render({...this.current.input,[key]:value},true,key);
      },
      reset(){
        transfer.hidden=true;
        this.render(model.config.defaults,true);
      },
      receive(detail){
        const raw=model.applyExample(this.current.input,detail);
        transfer.hidden=false;
        if(raw){
          const v=this.render(raw,false);
          message.textContent=model.fill(t.transfer[detail.source],{
            cost:'\u2066'+v.componentCost+'\u2069',fee:'\u2066'+v.fee+'\u2069',
            agencies:v.agencies,subscription:'\u2066'+v.subscription+'\u2069'
          });
          announcement.textContent=message.textContent+' '+v.announcement;
        }else{
          message.textContent=t.transfer.invalid;
          announcement.textContent=message.textContent;
        }
        root.focus({preventScroll:true});
        root.scrollIntoView({block:'start'});
      },
    };
    ui.render(model.config.defaults,false);
    root.querySelector('[data-finance-controls]').disabled=false;
    for(const btn of root.querySelectorAll('[data-finance-reset],[data-finance-transfer-reset]')){
      btn.disabled=false;
      btn.addEventListener('click',()=>{
        const wasTransfer=transfer.contains(btn);
        ui.reset();
        if(wasTransfer)root.focus({preventScroll:true});
      });
    }
    for(const [key,el] of Object.entries(fields)){
      el.addEventListener('input',()=>ui.edit(key));
      el.addEventListener('change',()=>ui.edit(key));
      el.addEventListener('keydown',event=>{
        if(event.key==='Escape'&&el.hasAttribute('aria-invalid')){
          el.value=String(ui.current.input[key]/model.factor(key));
          ui.edit(key);
        }
      });
    }
    for(const btn of presets){
      btn.disabled=false;
      btn.addEventListener('click',()=>{
        transfer.hidden=true;
        ui.render(model.scenario(ui.current.input,btn.dataset.financePreset).input,true);
      });
    }
    jump.addEventListener('click',()=>{
      const count=ui.current.breakEven;
      if(count===null||count>model.config.ranges.bookings[1])return;
      transfer.hidden=true;
      ui.render({...ui.current.input,bookings:count},true);
      fields.bookings.focus({preventScroll:true});
      fields.bookings.scrollIntoView({block:'center'});
    });
    window.addEventListener('iumrah:example',event=>ui.receive(event.detail));
  }
}
export const financeDemoJS=';('+connectFinanceDemo.toString()+')(('+createFinanceModel.toString()+')('+JSON.stringify(financeConfig)+'),'+JSON.stringify(financeCopy)+');';
