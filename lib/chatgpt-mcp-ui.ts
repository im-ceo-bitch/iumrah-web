/** Static, CSP-restricted MCP Apps UI. No user data or untrusted HTML injected. */
export const IUMRAH_MCP_UI_URI = "ui://iumrah/journey-cards/v2.html";
export const IUMRAH_MCP_UI_HTML = String.raw`<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>
:root {color-scheme:light dark;--bg:#fff;--ink:#101114;--muted:#757780;--line:#e8e8eb;--surface:#f5f5f6}
@media(prefers-color-scheme:dark){:root{--bg:#18181a;--ink:#f7f7f9;--muted:#a6a6ae;--line:#39393c;--surface:#242427}}
*{box-sizing:border-box}html,body{margin:0;padding:0}body{font:14px/1.4 -apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;color:var(--ink);background:var(--bg)}
.wrap{padding:13px 2px 20px}.eyebrow{font-size:11px;font-weight:700;color:var(--muted);letter-spacing:.08em;text-transform:uppercase}.head{display:flex;justify-content:space-between;gap:10px;align-items:start;margin-bottom:12px;padding:0 4px}.head h1{font-size:21px;letter-spacing:-.045em;line-height:1.2;margin:3px 0 6px;font-weight:700}.sub{color:var(--muted);font-size:12px;max-width:44ch}.chips{display:flex;gap:6px;flex-wrap:wrap;margin:10px 3px 14px}.chip{border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:24px;padding:7px 12px;font:inherit;font-size:12px;cursor:pointer}.chip.active{background:var(--ink);color:var(--bg)}.cards{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:2px 4px 12px;scrollbar-width:thin}.card{border:1px solid var(--line);border-radius:20px;overflow:hidden;background:var(--bg);min-width:min(255px,82vw);width:min(255px,82vw);flex:0 0 auto;scroll-snap-align:start}.photo{width:100%;aspect-ratio:1.7;object-fit:cover;background:var(--surface)}.body{padding:13px}.label{font-size:11px;color:var(--muted);font-weight:600}.card h2{font-size:17px;letter-spacing:-.035em;margin:5px 0 4px}.desc{color:var(--muted);font-size:12px;min-height:50px}.status{font-size:11px;color:var(--muted);border-top:1px solid var(--line);padding-top:10px;margin-top:9px}.actions{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:12px}.btn{display:flex;justify-content:center;align-items:center;text-decoration:none;text-align:center;border-radius:12px;padding:11px 6px;font-size:12px;font-weight:600;color:var(--ink);border:1px solid var(--line);background:var(--surface);cursor:pointer}.btn.primary{color:var(--bg);background:var(--ink);border-color:var(--ink)}.footer{color:var(--muted);font-size:11px;margin:8px 4px 0}.empty{border:1px dashed var(--line);border-radius:16px;padding:20px;color:var(--muted)}.sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
</style></head>
<body><section class="wrap" aria-label="Iumrah travel planning">
<div class="head"><div><div class="eyebrow">IUMRAH PROJECT / PLAN</div><h1>Выберите формат Умры</h1><div class="sub" id="subtitle">Подбор маршрута без доступа к закрытой базе и ценам отелей.</div></div></div>
<div class="chips" aria-label="Продолжительность"><button class="chip active" data-days="all">Все</button><button class="chip" data-days="7">7 дней</button><button class="chip" data-days="10">10 дней</button><button class="chip" data-days="14">14 дней</button></div>
<div class="cards" id="cards" aria-live="polite"><div class="empty">Открываем варианты путешествия…</div></div>
<div class="footer">Информация справочная. Цена, наличие номеров, расписание рейсов и даты не проверялись. Для бронирования перейдите на Iumrah.</div>
</section>
<script>
(() => {
const cards=document.getElementById('cards');const chips=[...document.querySelectorAll('.chip')];
const defaultRoutes=[
{id:'makkah-7',title:'Makkah focus',days:7,cityLine:'Makkah',description:'Выберите отель и перелёт на Iumrah.',imageUrl:'https://iumrah.app/iumrah/makkah-background.jpg',continueUrl:'https://iumrah.app/generator',hotelsUrl:'https://iumrah.app/hotels'},
{id:'two-cities-7',title:'Makkah + Madinah',days:7,cityLine:'Makkah · Madinah',description:'Пример маршрута по двум городам.',imageUrl:'https://iumrah.app/iumrah/haramain-hero.jpg',continueUrl:'https://iumrah.app/generator',hotelsUrl:'https://iumrah.app/hotels'},
{id:'two-cities-10',title:'Balanced Umrah',days:10,cityLine:'Makkah · Madinah',description:'Подберите перелёт, отели и трансфер.',imageUrl:'https://iumrah.app/iumrah/hotels-showcase.jpeg',continueUrl:'https://iumrah.app/generator',hotelsUrl:'https://iumrah.app/hotels'}
];
let routes=defaultRoutes;let days='all';let counter=0;const pending=new Map();
function request(method,params){return new Promise((resolve,reject)=>{const id=++counter;pending.set(id,{resolve,reject});window.parent.postMessage({jsonrpc:'2.0',id,method,params},'*');});}
function notify(method,params){window.parent.postMessage({jsonrpc:'2.0',method,params},'*');}
function openLink(url){if(typeof url!=='string'||!/^https:\/\/iumrah\.app(?:\/|$)/.test(url))return;request('ui/open-link',{url}).catch(()=>{window.open(url,'_blank','noopener,noreferrer')});}
function node(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
function draw(){cards.replaceChildren();const showing=routes.filter(x=>days==='all'||x.days===Number(days));if(!showing.length){cards.append(node('div','empty','Нет готового примера для выбранного срока. Можно собрать поездку на сайте Iumrah.'));return;}
showing.forEach(r=>{const card=node('article','card');const img=node('img','photo');if(typeof r.imageUrl==='string'&&r.imageUrl.startsWith('https://iumrah.app/'))img.src=r.imageUrl;img.alt='Иллюстрация Умры — не фотография конкретного отеля';img.loading='lazy';card.append(img);
const body=node('div','body');body.append(node('div','label',r.days+' дней · '+r.cityLine));body.append(node('h2','',r.title));body.append(node('div','desc',r.description));body.append(node('div','status','Без цен · Наличие не проверено'));
const actions=node('div','actions');const hotels=node('button','btn','Отели');hotels.type='button';hotels.onclick=()=>openLink(r.hotelsUrl);const build=node('button','btn primary','Собрать поездку');build.type='button';build.onclick=()=>openLink(r.continueUrl);actions.append(hotels,build);body.append(actions);card.append(body);cards.append(card);});}
function update(result){if(!result||!result.structuredContent)return;const data=result.structuredContent;if(data.mode!=='planning-only'||!Array.isArray(data.routes))return;routes=data.routes;const count=typeof data.travelers==='number'?data.travelers:null;const origin=typeof data.originCode==='string'?data.originCode:null;const parts=[];if(origin)parts.push('Вылет: '+origin);if(count)parts.push('Путешественников: '+count);document.getElementById('subtitle').textContent=(parts.length?parts.join(' · ')+' — ':'')+'Примеры маршрутов. Выбор отеля и фактическая цена — на Iumrah.';draw();}
window.addEventListener('message',e=>{if(e.source!==window.parent||!e.data||e.data.jsonrpc!=='2.0')return;const m=e.data;if((typeof m.id==='number'||typeof m.id==='string')&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);return;}if(m.method==='ui/notifications/tool-result')update(m.params);},{passive:true});
chips.forEach(chip=>chip.addEventListener('click',()=>{days=chip.dataset.days||'all';chips.forEach(c=>c.classList.toggle('active',c===chip));draw();}));
draw();request('ui/initialize',{appInfo:{name:'iumrah-journey-cards',version:'2.0.0'},appCapabilities:{},protocolVersion:'2026-01-26'}).then(()=>notify('ui/notifications/initialized',{})).catch(()=>{});
})();
</script></body></html>`;

export function mcpUiResourcesList() {
  return { resources: [{ uri: IUMRAH_MCP_UI_URI, name: "Iumrah journey cards", title: "Iumrah interactive journey cards", description: "No-price, no-inventory trip planning cards", mimeType: "text/html;profile=mcp-app" }] };
}
export function mcpUiResourceRead(uri: string) {
  if (uri !== IUMRAH_MCP_UI_URI) return null;
  return { contents: [{ uri, mimeType: "text/html;profile=mcp-app", text: IUMRAH_MCP_UI_HTML, _meta: { ui: { prefersBorder: true, csp: { connectDomains: [], resourceDomains: ["https://iumrah.app"] } } } }] };
}
