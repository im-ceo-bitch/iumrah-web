import { packageConfig, createPackageModel } from './package-model.mjs';
import { packageCopy } from './package-copy.mjs';

// All interaction is local; no form, fetch, tracking, storage or booking.
export function connectPackageDemo(model,copies) {
  for(const root of document.querySelectorAll('[data-package-demo]')){
    const locale=Object.hasOwn(copies,root.dataset.locale)?root.dataset.locale:'en';
    const t=copies[locale];
    const elements=Object.fromEntries([...root.querySelectorAll('[data-package-field]')].map(el=>[el.dataset.packageField,el]));
    const values=Object.fromEntries([...root.querySelectorAll('[data-package-value]')].map(el=>[el.dataset.packageValue,el]));
    const notes=Object.fromEntries([...root.querySelectorAll('[data-package-note]')].map(el=>[el.dataset.packageNote,el]));
    const summary=root.closest('section').querySelectorAll('[data-example-value]');
    const routeLabel=root.closest('section').querySelector('[data-example-label]');
    const ui={
      read(){
        return model.normalize({
          route:elements.route.value,arrival:elements.arrival.value,guests:Number(elements.guests.value),
          flight:elements.flight.value,hotel:elements.hotel.value,makkahNights:Number(elements.makkahNights.value),
          madinahNights:Number(elements.madinahNights.value),ziyarat:elements.ziyarat.checked,fee:Number(elements.fee.value),
        });
      },
      write(input){
        for(const [key,value] of Object.entries(input)){
          if(key==='ziyarat')elements[key].checked=value;
          else if(key!=='madinahNights'||value!==0)elements[key].value=String(value);
        }
      },
      render(announce,refreshItinerary){
        const q=model.calculate(this.read());
        this.write(q.input);
        const both=q.input.route==='both';
        elements.arrival.disabled=!both;
        elements.madinahNights.disabled=!both;
        root.querySelector('[data-package-wrap="madinahNights"]').hidden=!both;
        root.querySelector('[data-package-route-note]').hidden=both;
        const money=model.money.bind(model,locale);
        for(const row of model.breakdown(q,locale,t)){
          values[row.key].textContent=money(row.amount);
          notes[row.key].textContent=row.note;
        }
        for(const key of ['subtotal','revenue','total']) values[key].textContent=money(q[key]);
        for(const el of summary)el.textContent=money(q[el.dataset.exampleValue]);
        values.perGuest.textContent=money(Math.round(q.total/q.input.guests));
        root.querySelector('[data-package-per-guest]').hidden=q.input.guests===1;
        const fee=q.input.fee+'%';
        root.querySelector('[data-package-fee-output]').textContent=fee;
        elements.fee.setAttribute('aria-valuetext',fee);
        const meter=root.querySelector('[data-package-meter]');
        meter.max=q.total;
        meter.value=q.subtotal;
        meter.setAttribute('aria-valuetext',t.suppliers+': '+money(q.subtotal)+'; '+t.platformShare+': '+money(q.revenue));
        routeLabel.textContent=model.scenario(q,locale,t);
        if(refreshItinerary){
          const list=root.querySelector('[data-package-itinerary]');
          const fragment=document.createDocumentFragment();
          for(const segment of q.itinerary){
            const item=model.describe(segment,locale,t);
            const li=document.createElement('li');
            li.dataset.kind=segment.kind;
            const marker=document.createElement('div');
            marker.className='package-itinerary-marker';
            marker.setAttribute('aria-hidden','true');
            const body=document.createElement('div');
            const title=document.createElement('strong');
            title.textContent=item.title;
            const detail=document.createElement('span');
            detail.textContent=item.detail;
            body.append(title,detail);
            li.append(marker,body);
            fragment.append(li);
          }
          list.replaceChildren(fragment);
        }
        if(announce)root.querySelector('[data-package-announcement]').textContent=model.interpolate(t.update,{total:money(q.total),revenue:money(q.revenue)});
      },
      reset(){
        this.write(model.config.defaults);
        this.render(true,true);
      },
    };
    ui.render(false,false);
    // Only enable controls after the initial render successfully reconciles the
    // server example with the same browser calculation.
    root.querySelector('[data-package-controls]').disabled=false;
    root.querySelector('[data-package-fee-controls]').disabled=false;
    for(const [key,element] of Object.entries(elements)){
      element.addEventListener(key==='fee'?'input':'change',()=>ui.render(true,key!=='fee'));
    }
    // Keyboard/platform change events are covered, including range changes
    // that commit without an input event; no needless itinerary rerender.
    elements.fee.addEventListener('change',()=>ui.render(true,false));
    const transfer=root.querySelector('[data-package-transfer]');
    transfer.querySelector('button').addEventListener('click',()=>{
      const q=model.calculate(ui.read());
      window.dispatchEvent(new CustomEvent('iumrah:example',{detail:{
        source:'package',componentCost:q.subtotal,fee:q.input.fee,
      }}));
    });
    transfer.hidden=false;
    root.querySelector('[data-package-reset]').addEventListener('click',()=>ui.reset());
  }
}

export const packageDemoJS = ';('+connectPackageDemo.toString()+')(('+createPackageModel.toString()+')('+JSON.stringify(packageConfig)+'),'+JSON.stringify(packageCopy)+');';
