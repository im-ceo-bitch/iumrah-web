// Deliberately outside public/ and the project host route allowlist.
// Generates a standalone local file for manual sharing only.
import {writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {privateCopy} from '../private-investor/copy.mjs';
import {createPrivateModel,privateConfig} from '../private-investor/model.mjs';
const escape=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const scalarKeys=['bookings','growth','agencies','newAgencies','churn','fee'];
export function renderPrivateModel(locale='ru'){
  if(!Object.hasOwn(privateCopy,locale))throw new Error('Expected ru, en or ar');
  const t=privateCopy[locale],model=createPrivateModel(privateConfig),q=model.calculate(),fmt=(n,m)=>model.format(locale,n,m);
  const field=Object.entries(privateConfig.ranges).map(([key,[min,max,step]],index)=>{
    const factor=scalarKeys.includes(key)?1:100;
    return `<label for="${key}">${escape(t.fields[index])}<input id="${key}" data-key="${key}" data-factor="${factor}" type="number" min="${min/factor}" max="${max/factor}" step="${step/factor}" value="${q.i[key]/factor}"></label>`;
  }).join('');
  const rows=q.months.map(m=>'<tr>'+Object.entries(m).map(([key,v])=>'<td dir="ltr">'+escape(fmt(v,!['month','bookings','agencies'].includes(key)))+'</td>').join('')+'</tr>').join('');
  const stats=[q.totals.revenue,q.totals.result,q.endingCash,q.additionalCash];
  return `<!doctype html><html lang="${locale}" dir="${locale==='ar'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'"><title>${escape(t.title)}</title><style>
*{box-sizing:border-box}body{margin:0 auto;padding:clamp(16px,4vw,40px);max-width:1160px;font:16px/1.5 system-ui,sans-serif;color:#161616;background:#fff}h1{font-size:clamp(27px,4vw,44px);line-height:1.15}p{color:#555}fieldset{border:1px solid #ddd;border-radius:24px;padding:20px;min-width:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:18px}label{display:grid;gap:7px;font-size:14px}input{width:100%;font:inherit;padding:10px;border:1px solid #bbb;border-radius:12px;color:#111;background:white;direction:ltr}button{margin-top:16px;background:#161616;color:white;font:inherit;padding:10px 20px;border:0;border-radius:99px;cursor:pointer}.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:12px;margin:24px 0}.stats div{border:1px solid #ddd;border-radius:18px;padding:16px}.stats span{font-size:14px;color:#666}.stats strong{display:block;font-size:clamp(25px,3vw,34px);overflow-wrap:anywhere}.scroll{overflow-x:auto;border:1px solid #ddd;border-radius:18px}table{width:100%;border-collapse:collapse;white-space:nowrap;font-size:14px}th,td{text-align:start;padding:12px;border-bottom:1px solid #eee}th{background:#f5f5f5}tr:last-child td{border-bottom:0}.note{font-size:13px}input:focus-visible,button:focus-visible,.scroll:focus-visible{outline:3px solid #087045;outline-offset:3px}
</style></head><body><main><h1>${escape(t.title)}</h1><p>${escape(t.intro)}</p><fieldset id="inputs" disabled><legend class="note">${escape(({ru:'USD · 12 месяцев',en:'USD · 12 months',ar:'USD · 12 شهرًا'})[locale])}</legend>${field}</fieldset><button id="reset" type="button" disabled>${escape(t.reset)}</button><div class="stats">${stats.map((v,i)=>`<div><span>${escape(t.stats[i])}</span><strong dir="ltr" data-stat="${i}">${escape(fmt(v,true))}</strong></div>`).join('')}</div><div class="scroll" tabindex="0"><table><thead><tr>${t.head.map(v=>'<th scope="col">'+escape(v)+'</th>').join('')}</tr></thead><tbody>${rows}</tbody></table></div><p class="note">${escape(t.note)}</p></main><script>
const model=(${createPrivateModel.toString()})(${JSON.stringify(privateConfig)});
const locale=${JSON.stringify(locale)},inputs=[...document.querySelectorAll('input[data-key]')],fmt=(v,m)=>model.format(locale,v,m);
function read(){return Object.fromEntries(inputs.map(el=>[el.dataset.key,el.value.trim()===''?undefined:Math.round(Number(el.value)*Number(el.dataset.factor))]));}
function render(raw){
 const q=model.calculate(raw),stats=[q.totals.revenue,q.totals.result,q.endingCash,q.additionalCash];
 stats.forEach((v,i)=>document.querySelector('[data-stat="'+i+'"]').textContent=fmt(v,true));
 const body=document.querySelector('tbody');body.replaceChildren(...q.months.map(m=>{const tr=document.createElement('tr');for(const [key,v] of Object.entries(m)){const td=document.createElement('td');td.dir='ltr';td.textContent=fmt(v,!['month','bookings','agencies'].includes(key));tr.append(td);}return tr;}));
}
function fill(raw){const {i}=model.calculate(raw);for(const el of inputs)el.value=i[el.dataset.key]/Number(el.dataset.factor);render(i);}
for(const input of inputs){input.addEventListener('input',()=>render(read()));input.addEventListener('change',()=>fill(read()));}
document.getElementById('reset').addEventListener('click',()=>fill(model.config.defaults));document.getElementById('inputs').disabled=false;document.getElementById('reset').disabled=false;
</script></body></html>`;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2),locale=args[args.indexOf('--locale')+1],out=args[args.indexOf('--out')+1];
  if(!args.includes('--locale')||!args.includes('--out')||!out||!out.endsWith('.html'))throw new Error('Usage: node scripts/generate-investor-model.mjs --locale ru --out /path/to/model.html');
  // Require explicit new, non-public output; avoid overwriting or publishing accidentally.
  const dest=resolve(out),repo=resolve(fileURLToPath(new URL('..',import.meta.url)));
  if(dest===repo||dest.startsWith(repo+'/'))throw new Error('Write outside the web repository (do not publish private investor materials).');
  await writeFile(dest,renderPrivateModel(locale),{flag:'wx'});console.log('Generated local material: '+dest);
}
