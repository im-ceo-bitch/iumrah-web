import type { RecommendationLeg } from "@/lib/flights/discovery";
import { backendFetch } from "@/lib/unified-backend";
import { publishedCatalog, type PublishedRecommendation } from "@/lib/flights/published-catalog";

const UZ = new Set(["TAS","FEG","NMA","AZN","SKD","BHK","KSQ","TMJ","UGC"]);
const SA = new Set(["JED","MED"]);
const providers = new Set(["ignav","centrum","uzbekistan","flynas"]);
type HubFare = {provider?:string;currency?:string;amount_minor?:number;adults?:number;children?:number;infants?:number;fresh?:boolean;price_scope?:string;checked_at?:string;expires_at?:string|null};
type HubFlight = {flight_key?:string;origin?:string;destination?:string;airline_code?:string;flight_number?:string;departure_at?:string|null;arrival_at?:string|null;operational_status?:string|null;offers?:HubFare[]};
type HubPage = {ok?:boolean;flights?:HubFlight[];has_more?:boolean};
const zoneOffset = (airport:string) => UZ.has(airport)?5:SA.has(airport)?3:null;
// The Flight Hub stores RFC3339 instants, frequently in UTC. The existing UI
// expects airport-local ISO wall-clock fields. Preserve the instant AND offset.
export function localTimestamp(value:unknown,airport:string):string|null {
  if(typeof value!=="string"||!/(?:Z|[+-]\d{2}:\d{2})$/i.test(value))return null;
  const instant=Date.parse(value),offset=zoneOffset(airport);
  if(!Number.isFinite(instant)||offset===null)return null;
  return new Date(instant+offset*3600000).toISOString().slice(0,19)+`+0${offset}:00`;
}
function observedFare(offers:HubFare[]|undefined,now:number):number|undefined {
  const valid=(Array.isArray(offers)?offers:[]).filter(o=>o&&providers.has(o.provider??"")&&o.fresh===true&&o.currency==="USD"&&o.adults===1&&o.children===0&&o.infants===0&&Number.isSafeInteger(o.amount_minor)&&o.amount_minor!>0&&["api_observed_not_bookable","site_displayed_not_checkout_verified"].includes(o.price_scope??"")&&Number.isFinite(Date.parse(o.checked_at??""))&&Date.parse(o.checked_at!)<=now+300000&&Date.parse(o.checked_at!)>=now-(o.provider==="ignav"?4:24)*3600000&&(!o.expires_at||Date.parse(o.expires_at)>now));
  return valid.length?Math.min(...valid.map(o=>o.amount_minor!))/100:undefined;
}
export function mapHubFlight(f:HubFlight,origin:string,from:string,to:string,now=Date.now()):PublishedRecommendation|null {
  if(!f||!UZ.has(origin)||typeof f.origin!=="string"||typeof f.destination!=="string"||!((f.origin===origin&&SA.has(f.destination))||(f.destination===origin&&SA.has(f.origin))))return null;
  if(typeof f.flight_key!=="string"||f.flight_key.length>150||!f.flight_key||typeof f.airline_code!=="string"||!/^[A-Z0-9]{2}$/.test(f.airline_code)||typeof f.flight_number!=="string"||!/^[A-Z0-9]{2}\d{1,5}[A-Z]?$/.test(f.flight_number)||!f.flight_number.startsWith(f.airline_code))return null;
  if(/cancel|divert|departed|arrived|landed|active|enroute/i.test(f.operational_status??""))return null;
  const departure=localTimestamp(f.departure_at,f.origin),arrival=localTimestamp(f.arrival_at,f.destination);
  if(!departure||Date.parse(departure)<now+180*60000||departure.slice(0,10)<from||departure.slice(0,10)>to)return null;
  const duration=arrival?Math.round((Date.parse(arrival)-Date.parse(departure))/60000):0;
  if(arrival&&(duration<=0||duration>96*60))return null;
  const leg:RecommendationLeg={airline:"",airline_code:f.airline_code,flight_number:f.flight_number,origin:f.origin,destination:f.destination,departure_at:departure,arrival_at:arrival??"",duration_minutes:duration,stops:0,cabin_class:""};
  const price=observedFare(f.offers,now);
  return {id:`hub:${f.flight_key}`,outboundDate:departure.slice(0,10),inboundDate:null,outbound:leg,inbound:null,nonstop:true,offerType:"one_way",journeyRole:f.origin===origin?"outbound":"return",catalogSource:"flight_hub",...(price===undefined?{}:{oneWayPriceUSD:price})};
}
async function readDirection(origin:string,direction:"origin"|"destination") {
  const rows:HubFlight[]=[];
  // Bounded pagination, small D1 query batches. The existing API has a rolling
  // 30-day horizon; do not request a supplier search or mutate inventory.
  for(let page=0;page<25;page++){
    const q=new URLSearchParams({[direction]:origin,limit:"30",page:String(page)});
    const response=await backendFetch(`/api/flight-hub/v1/public/flights?${q}`);
    const data=await response.json() as HubPage;
    if(!response.ok||data.ok!==true||!Array.isArray(data.flights)||typeof data.has_more!=="boolean")throw Error(`FLIGHT_HUB_${direction.toUpperCase()}_${response.status}`);
    rows.push(...data.flights);
    if(!data.has_more)return rows;
    if(!data.flights.length)throw Error("FLIGHT_HUB_INVALID_PAGINATION");
  }
  throw Error("FLIGHT_HUB_PAGE_LIMIT");
}
function key(leg:RecommendationLeg){const flight=leg.flight_number.toUpperCase().replace(/[\s-]/g,"");const code=leg.airline_code.toUpperCase();return [leg.origin,leg.destination,flight.startsWith(code)?flight:code+flight,leg.departure_at.slice(0,10)].join("|");}
/** Discovery only: curated/quote APIs keep their existing semantics. */
export async function discoveryCatalog(origin:string,from:string,to:string){
  const [curated,out,back]=await Promise.allSettled([publishedCatalog(origin,from,to),readDirection(origin,"origin"),readDirection(origin,"destination")]);
  const rows=curated.status==="fulfilled"?curated.value.recommendations:[];
  const selected=new Set(rows.flatMap(r=>[r.outbound,...(r.inbound?[r.inbound]:[])].map(key)));
  const hub=new Map<string,PublishedRecommendation>();
  let hubRaw=0;
  for(const result of [out,back])if(result.status==="fulfilled")for(const f of result.value){hubRaw++;const r=mapHubFlight(f,origin,from,to);if(!r||selected.has(key(r.outbound)))continue;const k=key(r.outbound);const prev=hub.get(k);if(!prev||(!prev.oneWayPriceUSD&&r.oneWayPriceUSD))hub.set(k,r);}
  const partial=curated.status==="rejected"||curated.value.partial||out.status==="rejected"||back.status==="rejected";
  if(!rows.length&&!hub.size&&(out.status==="rejected"||back.status==="rejected"||curated.status==="rejected"))throw Error("FLIGHT_CATALOG_UNAVAILABLE");
  return {ok:true,recommendations:[...rows,...hub.values()].sort((a,b)=>a.outboundDate.localeCompare(b.outboundDate)||a.id.localeCompare(b.id)),partial,sourceCounts:{curated:rows.length,flightHub:hub.size,flightHubRaw:hubRaw}};
}
