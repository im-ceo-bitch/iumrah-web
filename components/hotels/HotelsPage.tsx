"use client";

import {distinctHotelPhotos} from "@/lib/hotel-photo-identity";
import { useEffect, useMemo, useRef, useState } from "react";
import { uniqueHotels, reconcileCatalog, mergeRateDelta, markRatesFailed, visibleHotelRows, publicReviewScore } from "@/lib/hotels/catalog-stability";
import { useRouter } from "next/navigation";
import { hydrateHotelPrices, scopeKey, NUITEE_PRICE_CACHE_TTL, type PriceRow } from "@/lib/hotels/price-hydration";
import { Symbol } from "@/components/design/Symbol";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { localizePhrase } from "@/lib/web-locale-bridge";
import { localizedDate } from "@/lib/ui-dates";
import { AirportSheet, PassengerSheet, Segments, Sheet } from "@/components/home/HomeJourneySearch";
import { airlineName, displayMoney, durationText, timeOf, arrivalTime, uniqueOffers, type FlightOffer, type FlightDataResponse } from "@/lib/flights/discovery";
import { flightTicketHref } from "@/lib/flights/ticket-url";
import { isBookableDeparture } from "@/lib/flights/validity";
import type { Airport } from "@/lib/airports/types";
import native from "@/components/home/HomeNative.module.css";
import styles from "./HotelsDiscovery.module.css";

type Copy=[string,string,string,string];
type Tr=(c:Copy)=>string;
type City="makkah"|"madinah";
type Cabin="economy"|"premium_economy"|"business"|"first";
type Party={adults:number;children:number;infants:number;cabin:Cabin};
type Hotel={id:string;name:string;city:string;address?:string;stars?:number;rating?:number;reviewCount?:number;coverImageURL?:string;previewImages?:string[];minimumRate?:{price:number;currency:string};rateStatus?:string};
type Stay={city:City;name:string;checkin:string;nights:number;rooms:number;adults:number;ages:number[]};
type Flight={id:string;origin:string;destination:string;airline:string;code:string;number:string;departure:string;arrival?:string;duration:number;stops:number;price:number;offer:FlightOffer};
const key=(d:Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const after=(n:number,base?:string)=>{const d=base?new Date(`${base}T12:00:00`):new Date();d.setDate(d.getDate()+n);return key(d)};
const initialStay=():Stay=>({city:"makkah",name:"",checkin:after(14),nights:7,rooms:1,adults:2,ages:[]});
const manual=(s:Stay)=>s.rooms>1||s.adults>6;
const api=async<T,>(kind:string,params:Record<string,string>,signal:AbortSignal):Promise<T>=>{const r=await fetch(`/discovery-data/${kind}?${new URLSearchParams(params)}`,{signal,cache:"no-store"});const data=await r.json();if(!r.ok||data.ok===false)throw Error("Unavailable");return data as T};
// iOS parity: Sources/Views/Flights/IumrahFlightBrowseCatalog.swift loads the
// Aviasales Data API for JED/MED in both directions over two calendar months.
// Keep hotel data on Nuitee; never use the legacy published-flight database as
// the main public flight catalogue. Prices are supplier observations, not quotes.
const flightCache=new Map<string,{until:number;offers:FlightOffer[]}>();
const hotelPriceCache=new Map<string,{until:number;rows:PriceRow[]}>();
const flightMonths=()=>{const day=after(1);const first=day.slice(0,7);const next=new Date(`${first}-15T12:00:00`);next.setMonth(next.getMonth()+1);return [first,key(next).slice(0,7)]};
const routes=(origin:string)=>["JED","MED"].flatMap(saudi=>[[origin,saudi],[saudi,origin]] as [string,string][]);
const fromOffer=(offer:FlightOffer):Flight=>{
 const finalLeg=offer.outboundSegments?.at(-1);
 return {
  id:`feed:${offer.id}`,origin:offer.origin,destination:offer.destination,
  airline:airlineName(offer.airlineCode),code:offer.airlineCode,number:offer.flightNumber,
  departure:offer.departureAt,
  arrival:finalLeg?.destinationAirport===offer.destination?finalLeg.arrivalAt:undefined,
  duration:offer.durationMinutes,stops:offer.transfers,price:offer.price,offer,
 };
};
const dedupeFlights=(values:Flight[]):Flight[]=>{
 const result=new Map<string,Flight>();
 for(const value of values){
  const id=[value.origin,value.destination,value.code,value.number,value.departure].join(":");
  const old=result.get(id);if(!old||value.price<old.price)result.set(id,value);
 }
 return [...result.values()].sort((a,b)=>a.departure.localeCompare(b.departure));
};
async function providerFlights(origin:string,destination:string,departure:string,signal:AbortSignal):Promise<Flight[]>{
 const cacheKey=`${origin}:${destination}:${departure}`;
 const cached=flightCache.get(cacheKey);
 if(cached&&cached.until>Date.now())return cached.offers.map(fromOffer);
 const query=new URLSearchParams({origin,destination,departure,view:"offers",limit:"100"});
 const response=await fetch(`/api/flights/data?${query}`,{cache:"no-store",signal});
 if(!response.ok)throw Error("FLIGHTS_UNAVAILABLE");
 const payload=await response.json() as FlightDataResponse;
 if(payload.ok!==true||!Array.isArray(payload.offers))throw Error("FLIGHTS_UNAVAILABLE");
 const offers=uniqueOffers(payload.offers).filter(offer=>offer.origin===origin&&offer.destination===destination&&!offer.returnAt);
 flightCache.set(cacheKey,{until:Date.now()+300000,offers});
 return offers.map(fromOffer);
}
const imageURL=(value?:string)=>{try{const u=new URL(value??"");return u.protocol==="https:"?u.href:undefined}catch{return undefined}};
const money=(value:number,currency:string)=>displayMoney(value,currency||"USD");
const cityName=(city:City,tr:Tr)=>city==="makkah"?tr(["Мекка","Makkah","Makka","Макка"]):tr(["Медина","Madinah","Madina","Мадина"]);
const priceLabel:Copy=["Цена после выбора параметров","Price after selecting options","Narx tanlovdan keyin","Нарх танловдан кейин"];
const retryLabel:Copy=["Повторить","Retry","Qayta urinish","Қайта уриниш"];
const flightLabel:Copy=["Авиабилеты","Flights","Aviachiptalar","Авиачипталар"];
const hotelLabel:Copy=["Отели","Hotels","Mehmonxonalar","Меҳмонхоналар"];
const cabinLabels:Record<Cabin,Copy>={economy:["Эконом","Economy","Ekonom","Эконом"],premium_economy:["Премиум","Premium","Premium","Премиум"],business:["Бизнес","Business","Biznes","Бизнес"],first:["Первый","First","Birinchi","Биринчи"]};
// Flight dates are chosen independently of curated/package flight data. The
// live catalogue and price-by-date rail use the same Aviasales API as iOS.
function FlightDatesSheet({tr,departure,returnDate,flex,onClose,onSave}:{tr:Tr;departure:string;returnDate:string;flex:number;onClose:()=>void;onSave:(d:string,r:string,f:number)=>void}){
 const [outbound,setOutbound]=useState(departure);
 const [inbound,setInbound]=useState(returnDate);
 const [flexDays,setFlexDays]=useState(flex);
 const valid=outbound>=after(1)&&inbound>outbound;
 return <Sheet title={tr(["Даты поездки","Journey dates","Safar sanalari","Сафар саналари"])} tr={tr} onClose={onClose} footer={<button className={native.cta} type="button" disabled={!valid} onClick={()=>onSave(outbound,inbound,flexDays)}>{tr(["Выбрать даты","Choose dates","Sanalarni tanlash","Саналарни танлаш"])}</button>}>
  <div className={styles.datePickerFields}>
   <label className={styles.dateField}><span>{tr(["Вылет","Departure","Uchish","Учиш"])}</span><input type="date" min={after(1)} value={outbound} onChange={e=>{if(!e.target.value)return;setOutbound(e.target.value);if(inbound<=e.target.value)setInbound(after(7,e.target.value))}}/></label>
   <label className={styles.dateField}><span>{tr(["Обратно","Return","Qaytish","Қайтиш"])}</span><input type="date" min={after(1,outbound)} value={inbound} onChange={e=>{if(e.target.value)setInbound(e.target.value)}}/></label>
   <Counter label={tr(["Гибкость, дней","Flexibility, days","Moslashuvchanlik, kun","Мослашувчанлик, кун"])} value={flexDays} min={0} max={7} change={setFlexDays}/>
  </div>
 </Sheet>
}
function Photo({src}:{src?:string}){const [failed,setFailed]=useState(false);const url=imageURL(src);return url&&!failed?(
  // eslint-disable-next-line @next/next/no-img-element
  <img src={url} alt="" loading="lazy" onError={()=>setFailed(true)}/>
):<span className={styles.photoPlaceholder}><Symbol name="building" size={26}/></span>}
function AirlineLogo({code}:{code:string}){const [failed,setFailed]=useState(false);const valid=/^[A-Z0-9]{2}$/.test(code.toUpperCase());return <span className={styles.airlineIcon}>{valid&&!failed?(
 // eslint-disable-next-line @next/next/no-img-element
 <img src={`https://www.gstatic.com/flights/airline_logos/70px/${code.toUpperCase()}.png`} alt="" onError={()=>setFailed(true)} loading="lazy"/>
):code||<Symbol name="airplane" size={16}/>}</span>}
function Counter({label,value,min,max,change}:{label:string;value:number;min:number;max:number;change:(v:number)=>void}){return <div className={styles.counter}><span>{label}</span><div><button type="button" aria-label={`${label} −`} disabled={value<=min} onClick={()=>change(value-1)}><Symbol name="minus" size={15}/></button><b>{value}</b><button type="button" aria-label={`${label} +`} disabled={value>=max} onClick={()=>change(value+1)}><Symbol name="plus" size={15}/></button></div></div>}
function Collage({hotel}:{hotel:Hotel}){const images=distinctHotelPhotos([hotel.coverImageURL,...(hotel.previewImages??[])]).slice(0,3);return <div className={styles.collage} data-count={images.length}><Photo key={images[0]} src={images[0]}/>{images.length>1&&<div>{images.slice(1).map(src=><Photo key={src} src={src}/>)}</div>}</div>}
function HotelCard({hotel,stay,sandbox,favorite,toggle,open,tr}:{hotel:Hotel;stay:Stay;sandbox:boolean;favorite:boolean;toggle:()=>void;open:()=>void;tr:Tr}){const rate=manual(stay)?undefined:hotel.minimumRate;return <article className={styles.hotelCard}><div className={styles.hotelPhoto}><button type="button" className={styles.photoOpen} onClick={open} aria-label={hotel.name}><Collage hotel={hotel}/></button><div className={styles.photoActions}><button type="button" aria-pressed={favorite} onClick={toggle} aria-label={tr(["Избранное","Favorite","Sevimli","Севимли"])}>{favorite?<span>♥</span>:<Symbol name="heart" size={16}/>}</button><button type="button" aria-label={tr(["Поделиться","Share","Ulashish","Улашиш"])} onClick={async()=>{const url=new URL(`/hotels/detail?${new URLSearchParams({id:hotel.id,city:stay.city,checkin:stay.checkin,nights:String(stay.nights),adults:String(stay.adults),rooms:String(stay.rooms),ages:stay.ages.join(","),manual:manual(stay)?"1":"0"})}`,location.origin);try{if(navigator.share)await navigator.share({title:hotel.name,url:url.href});else await navigator.clipboard.writeText(url.href)}catch{/* user cancelled */}}}><Symbol name="share" size={16}/></button></div></div><button type="button" className={styles.hotelInfo} onClick={open}><strong>{hotel.name}</strong><span>{"★".repeat(Math.max(0,Math.min(5,Math.round(hotel.stars??0))))} {publicReviewScore(hotel)!=null&&<small>{publicReviewScore(hotel)!.toFixed(1)}</small>}</span><small><Symbol name="location" size={12}/> {cityName(stay.city,tr)}</small><div className={styles.hotelPrice}>{rate&&rate.price>0?<>{sandbox&&<small>{tr(["Тестовый тариф","Test rate","Sinov tarifi","Синов тарифи"])}</small>}{!sandbox&&hotel.rateStatus==="cached"&&<small>{tr(["Сохранённая цена","Cached price","Saqlangan narx","Сақланган нарх"])}</small>}<b>{money(rate.price,rate.currency)}</b><small>{stay.nights} {tr(["ночей · 1 номер","nights · 1 room","tun · 1 xona","тун · 1 хона"])} · {stay.adults} {tr(["гостя","guests","mehmon","меҳмон"])}</small></>:<small>{manual(stay)?tr(priceLabel):hotel.rateStatus==="loading"?tr(["Загружаем цену…","Loading price…","Narx yuklanmoqda…","Нарх юкланмоқда…"]):hotel.rateStatus==="provider_error"?tr(["Не удалось загрузить цену","Could not load price","Narx yuklanmadi","Нарх юкланмади"]):tr(["Нет тарифа на эти даты","No rate for these dates","Bu sanalarda tarif yo‘q","Бу саналарда тариф йўқ"])}</small>}</div><span className={styles.cardChevron}><Symbol name="chevronRight" size={12}/></span></button></article>}
export function HotelsPage(){
 const {locale}=useSiteLocale();const router=useRouter();const ix=locale==="ru"?0:locale==="uz"?2:locale==="uz-Cyrl"?3:1;const tr:Tr=c=>localizePhrase(c[ix],locale);
 const [mode,setMode]=useState<"hotels"|"flights">("hotels");const [expanded,setExpanded]=useState(false);const [draft,setDraft]=useState<Stay>(initialStay);const [stay,setStay]=useState<Stay>(initialStay);const [stars,setStars]=useState(0);const [hotels,setHotels]=useState<Hotel[]>([]);const [sandbox,setSandbox]=useState(false);const [hotelStatus,setHotelStatus]=useState("loading");const [hotelRevision,setHotelRevision]=useState(0);const [visible,setVisible]=useState(12);const [favorites,setFavorites]=useState<string[]>([]);const [favoritesOnly,setFavoritesOnly]=useState(false);
 const [airport,setAirport]=useState<Airport|null>(null);const [origin,setOrigin]=useState("TAS");const [destination,setDestination]=useState("JED");const [out,setOut]=useState(()=>after(14));const [back,setBack]=useState(()=>after(21));const [party,setParty]=useState<Party>({adults:2,children:0,infants:0,cabin:"economy"});const [flex,setFlex]=useState(0);const [direction,setDirection]=useState("out");const [modal,setModal]=useState<"airport"|"calendar"|"passengers"|null>(null);const [flights,setFlights]=useState<Flight[]>([]);const [flightStatus,setFlightStatus]=useState("loading");const [flightRevision,setFlightRevision]=useState(0);const [flightDay,setFlightDay]=useState("");const [direct,setDirect]=useState(false);const [airline,setAirline]=useState("");const [sort,setSort]=useState("time");const [flightVisible,setFlightVisible]=useState(30);const [dayModal,setDayModal]=useState(false);const [draftDay,setDraftDay]=useState(()=>after(1));
 const fmt=(s:string)=>localizedDate(s,locale); const change=(v:Partial<Stay>)=>setDraft(d=>({...d,...v}));
 useEffect(()=>{const p=new URLSearchParams(window.location.search);queueMicrotask(()=>{if(p.get("favorites")==="1")setFavoritesOnly(true);if(p.get("mode")==="flights"){setMode("flights");const a=p.get("origin");if(a&&/^[A-Z]{3}$/.test(a))setOrigin(a);if(p.get("direction")==="back")setDirection("back");
  const airport=p.get("destination");if(airport==="JED"||airport==="MED")setDestination(airport);
  const target=p.get("day")??p.get("departure");if(target&&/^\d{4}-\d{2}-\d{2}$/.test(target)&&target>=after(0))setFlightDay(target)}else if(p.has("city")||p.has("checkin")){const city=p.get("city")==="madinah"?"madinah":"makkah";const date=p.get("checkin")??"";const nights=Number(p.get("nights"));const adults=Number(p.get("adults"));const rooms=Number(p.get("rooms"));const ages=(p.get("ages")??"").split(",").filter(Boolean).map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<=17).slice(0,6);const next:Stay={...initialStay(),city,checkin:/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&date>=after(0)?date:after(14),nights:Number.isInteger(nights)&&nights>=1&&nights<=28?nights:7,adults:Number.isInteger(adults)&&adults>=1&&adults<=12?adults:2,rooms:Number.isInteger(rooms)&&rooms>=1&&rooms<=6?rooms:1,ages};setStay(next);setDraft(next)}})},[]);
 useEffect(()=>{window.dispatchEvent(new CustomEvent("iumrah-discovery-mode",{detail:mode}))},[mode]);
 useEffect(()=>{const handler=(event:Event)=>{const next=(event as CustomEvent<string>).detail;if(next==="hotels"||next==="flights"){setMode(next);setExpanded(false);setFlightDay("");setFlightVisible(30)}};window.addEventListener("iumrah-discovery-set-mode",handler);return()=>window.removeEventListener("iumrah-discovery-set-mode",handler)},[]);
 useEffect(()=>{queueMicrotask(()=>{try{const stored=JSON.parse(localStorage.getItem("iumrah.nuitee.favorites.v1")??"[]");if(Array.isArray(stored))setFavorites(stored.filter(v=>typeof v==="string"))}catch{/* invalid old storage */}})},[]);
 // Network identity excludes the name/star filters, matching iOS V7.
 const hotelSearch = useMemo(() => ({
  city: stay.city, checkin: stay.checkin, checkout: after(stay.nights, stay.checkin),
  adults: String(Math.min(6, stay.adults)), rooms: stay.rooms, ages: stay.ages,
 }), [stay.city, stay.checkin, stay.nights, stay.adults, stay.rooms, stay.ages]);
 const hotelScope = `${hotelSearch.city}:${hotelSearch.checkin}:${hotelSearch.checkout}:${hotelSearch.adults}:${hotelSearch.rooms}:${hotelSearch.ages.join(",")}`;
 const activeHotelScope = useRef("");
 useEffect(()=>{if(mode!=="hotels")return;
  const ctrl=new AbortController();
  const sameScope = activeHotelScope.current === hotelScope;
  activeHotelScope.current = hotelScope;
  queueMicrotask(()=>{
   if(ctrl.signal.aborted)return;
   if(!sameScope){setHotels([]);setHotelStatus("loading")}
  });
  void(async()=>{
   let loaded:Hotel[]=[];
   const params={city:hotelSearch.city,checkin:hotelSearch.checkin,checkout:hotelSearch.checkout,adults:hotelSearch.adults};
   try{
    const catalog=await api<{hotels:Hotel[];sandbox:boolean}>("hotels",{...params,catalogOnly:"1"},ctrl.signal);
    if(ctrl.signal.aborted)return;
    if(!Array.isArray(catalog.hotels))throw Error("Invalid hotel catalogue");
    loaded=uniqueHotels(catalog.hotels);
    setHotels(current=>reconcileCatalog(current,loaded,sameScope));
    setSandbox(catalog.sandbox);
    setHotelStatus("ready");
    if(hotelSearch.rooms>1||Number(hotelSearch.adults)>6)return;
    // iOS V7: stream 40-ID price pages in two concurrent lanes; retain the
    // original hotel order while prices arrive. A missing page is recovered
    // from the detail-room rate endpoint, never treated as a zero price.
    const priceRequest={city:hotelSearch.city,checkin:hotelSearch.checkin,checkout:hotelSearch.checkout,
      adults:Number(hotelSearch.adults),childrenAges:hotelSearch.ages};
    const pricingKey=scopeKey(priceRequest);
    const saved=hotelPriceCache.get(pricingKey);
    const cached=saved&&saved.until>Date.now()?saved.rows:[];
    if(cached.length)setHotels(current=>mergeRateDelta(current,cached,true));
    const missing=loaded.map(h=>h.id).filter(id=>!cached.some(r=>r.id===id&&r.minimumRate));
    if(missing.length)setHotels(current=>mergeRateDelta(current,missing.map(id=>({id,rateStatus:'loading'}))));
    const cacheRows=new Map((cached??[]).map(row=>[row.id,row]));
    const cacheNew=(rows:PriceRow[])=>{
      for(const row of rows){if(row.minimumRate&&row.minimumRate.price>0)cacheRows.set(row.id,row);}
      hotelPriceCache.set(pricingKey,{until:Date.now()+NUITEE_PRICE_CACHE_TTL,rows:[...cacheRows.values()]});
    };
    await hydrateHotelPrices(priceRequest,missing,ctrl.signal,(rows,options)=>{
      if(ctrl.signal.aborted)return;
      setHotels(current=>mergeRateDelta(current,rows,options.pricesStale));
      if(!options.pricesStale)cacheNew(rows);
    },(reason)=>{
      if(ctrl.signal.aborted)return;
      if(reason==='NUITEE_RATE_LIMIT')setHotels(current=>markRatesFailed(current));
    });
   }catch{
    if(ctrl.signal.aborted)return;
    if(loaded.length){setHotels(current=>markRatesFailed(current));setHotelStatus("ready")}
    else setHotelStatus("error");
   }
  })();
  return()=>ctrl.abort();
 },[mode,hotelScope,hotelSearch,hotelRevision]);
 useEffect(()=>{if(mode!=="flights")return;const ctrl=new AbortController();queueMicrotask(()=>{if(!ctrl.signal.aborted){setFlightStatus("loading");setFlights([])}});void(async()=>{
   let rows:Flight[]=[];let succeeded=false;
   // Native browse model loads route by route, publishes each route without
   // waiting for the full catalogue, and avoids eight simultaneous backend calls.
   for(const [a,b] of routes(origin)){
     if(ctrl.signal.aborted)return;
     const result=await Promise.allSettled(flightMonths().map(month=>providerFlights(a,b,month,ctrl.signal)));
     if(ctrl.signal.aborted)return;
     if(result.some(r=>r.status==="fulfilled"))succeeded=true;
     rows=dedupeFlights([...rows,...result.flatMap(r=>r.status==="fulfilled"?r.value:[])]);
     setFlights(rows);
     if(rows.length)setFlightStatus("ready");
   }
   setFlightStatus(succeeded?"ready":"error");
 })();return()=>ctrl.abort()},[mode,origin,flightRevision]);
 useEffect(()=>{if(mode!=="flights"||!flightDay)return;const ctrl=new AbortController();void(async()=>{
   const saudi=destination;
   const legs=direction==="out"?[[origin,saudi]]:[[saudi,origin]];
   const result=await Promise.allSettled(legs.map(([a,b])=>providerFlights(a,b,flightDay,ctrl.signal)));
   if(ctrl.signal.aborted)return;
   const rows=result.flatMap(r=>r.status==="fulfilled"?r.value:[]);
   if(rows.length)setFlights(previous=>dedupeFlights([...previous,...rows]));
   if(result.every(r=>r.status==="rejected"))setFlightStatus(previous=>previous==="loading"?"error":previous);
 })();return()=>ctrl.abort()},[mode,flightDay,direction,origin,destination,flightRevision]);
 const filtered=useMemo(()=>visibleHotelRows(hotels,stars,stay.name),[hotels,stars,stay.name]);
 const visibleFavorites=useMemo(()=>favoritesOnly?filtered.filter(h=>favorites.includes(h.id)):filtered,[filtered,favorites,favoritesOnly]);
 const directional=flights.filter(f=>direction==="out"?f.origin===origin:f.destination===origin);const calendarFares=directional.filter(f=>(!direct||f.stops===0)&&(!airline||f.code===airline)&&f.price&&Number.isFinite(f.price));const prices=new Map<string,number>();for(const f of calendarFares){const d=f.departure.slice(0,10);prices.set(d,Math.min(prices.get(d)??Infinity,f.price!))}const days=[...prices.keys()].sort();const maxFare=Math.max(1,...prices.values());const filteredFlights=directional.filter(f=>(!flightDay||f.departure.startsWith(flightDay))&&(!direct||f.stops===0)&&(!airline||f.code===airline)).sort((a,b)=>sort==="price"?(a.price??Infinity)-(b.price??Infinity)||a.departure.localeCompare(b.departure):sort==="duration"?(a.duration||Infinity)-(b.duration||Infinity)||a.departure.localeCompare(b.departure):a.departure.localeCompare(b.departure));
 function chooseCity(city:City){change({city,name:""});setStay(s=>({...s,city,name:""}));setStars(0);setVisible(12)}
 function submitHotel(){if(draft.checkin<after(0))return;setStay({...draft});setVisible(12);setStars(0);setExpanded(false)}
 function submitFlight(){if(out<after(0)||back<=out||!validParty)return;setExpanded(false);setFlightDay(direction==="out"?out:back);setFlightVisible(30)}
 function changeMode(v:string){setMode(v==="flights"?"flights":"hotels");setExpanded(false);setFlightDay("");setFlightVisible(30)}
 function favorite(id:string){const next=favorites.includes(id)?favorites.filter(v=>v!==id):[...favorites,id];setFavorites(next);try{localStorage.setItem("iumrah.nuitee.favorites.v1",JSON.stringify(next))}catch{/* browser storage unavailable */}}
 const nights=tr(["ночей","nights","tun","тун"]);const validParty=party.adults+party.children+party.infants<=9&&party.infants<=party.adults;
 return <main className={styles.page}><section className={native.searchWrap}><div className={native.search}><button type="button" className={native.summary} aria-expanded={expanded} aria-controls="discovery-fields" onClick={()=>setExpanded(v=>!v)}><Symbol name="magnify" size={23}/><span><strong>{mode==="hotels"?tr(["Поиск отелей","Hotel search","Mehmonxona qidirish","Меҳмонхона қидириш"]):tr(flightLabel)}</strong><small suppressHydrationWarning>{mode==="hotels"?`${fmt(stay.checkin)} · ${stay.nights} ${nights}`:tr(["Даты и пассажиры","Dates and passengers","Sanalar va yo‘lovchilar","Саналар ва йўловчилар"])}</small></span><span className={native.chevron} data-open={expanded}><Symbol name="chevronDown" size={13}/></span></button><div className={native.collapse} data-open={expanded} id="discovery-fields" inert={!expanded}><div className={native.collapseInner}><div className={`${native.fields} ${styles.fields}`}>{mode==="hotels"?<><strong>{tr(["Найти отель","Find a hotel","Mehmonxona qidirish","Меҳмонхона қидириш"])}</strong><label className={styles.inputLabel}><small>{tr(["Название отеля (необязательно)","Hotel name (optional)","Mehmonxona nomi","Меҳмонхона номи"])}</small><input value={draft.name} placeholder={tr(["Например, Hilton","For example, Hilton","Masalan, Hilton","Масалан, Hilton"])} onChange={e=>change({name:e.target.value})}/></label><hr/><label className={styles.dateField}><span>{tr(["Заселение","Check-in","Kirish","Кириш"])}</span><input type="date" min={after(0)} value={draft.checkin} onChange={e=>{if(e.target.value)change({checkin:e.target.value})}}/></label><Counter label={nights} value={draft.nights} min={1} max={28} change={v=>change({nights:v})}/><hr/><Counter label={tr(["Номеров","Rooms","Xonalar","Хоналар"])} value={draft.rooms} min={1} max={4} change={v=>change({rooms:v})}/><Counter label={tr(["Взрослых","Adults","Kattalar","Катталар"])} value={draft.adults} min={1} max={12} change={v=>change({adults:v})}/><Counter label={tr(["Детей","Children","Bolalar","Болалар"])} value={draft.ages.length} min={0} max={4} change={v=>change({ages:Array.from({length:v},(_,i)=>draft.ages[i]??6)})}/>{draft.ages.map((age,i)=><Counter key={i} label={`${tr(["Ребёнок","Child","Bola","Бола"])} ${i+1}`} value={age} min={0} max={17} change={v=>change({ages:draft.ages.map((a,j)=>i===j?v:a)})}/>)}{manual(draft)&&<small>{tr(["Для нескольких номеров или детей требуется отдельное подтверждение цены.","Multiple rooms or children require a separate quote.","Bir nechta xona yoki bolalar uchun alohida narx kerak.","Бир нечта хона ёки болалар учун алоҳида нарх керак."])}</small>}<button className={native.cta} type="button" onClick={submitHotel}>{tr(["Найти отели","Search hotels","Mehmonxona qidirish","Меҳмонхона қидириш"])}</button></>:<><button className={native.airportSelect} type="button" onClick={()=>setModal("airport")}><span className={native.iconCircle}><Symbol name="airplane" size={18}/></span><span><small>{tr(["Аэропорт вылета","Departure airport","Jo‘nash aeroporti","Жўнаш аэропорти"])}</small><strong>{airport?`${airport.city} · ${airport.iata}`:origin}</strong></span></button><hr/><div className={native.fieldGroup}><small>{tr(["Аэропорт прилёта","Arrival airport","Kelish aeroporti","Келиш аэропорти"])}</small><Segments value={destination} change={setDestination} items={[{value:"JED",label:tr(["Джидда","Jeddah","Jidda","Жидда"])},{value:"MED",label:cityName("madinah",tr)}]}/></div><hr/><button className={native.dateRow} type="button" onClick={()=>setModal("calendar")}><span><small>{tr(["Вылет","Departure","Uchish","Учиш"])}</small><strong>{fmt(out)}</strong></span><Symbol name="arrowRight" size={17}/><span><small>{tr(["Обратно","Return","Qaytish","Қайтиш"])}</small><strong>{fmt(back)}</strong></span><Symbol name="calendar" size={19}/></button><hr/><button className={native.partyRow} type="button" onClick={()=>setModal("passengers")}><Symbol name="people" size={20}/><span><small>{tr(["Пассажиры","Passengers","Yo‘lovchilar","Йўловчилар"])}</small><strong>{party.adults+party.children+party.infants} · {tr(cabinLabels[party.cabin])}</strong></span><Symbol name="chevronRight" size={15}/></button><button className={native.cta} type="button" disabled={!validParty||out<after(0)||back<=out} onClick={()=>submitFlight()}>{tr(["Найти авиабилеты","Search flights","Reyslarni topish","Рейсларни топиш"])}</button></>}</div></div></div></div></section>
 <div className={styles.content}><details className={styles.help}><summary>{tr(["Что делать сейчас","What to do now","Hozir nima qilish kerak","Ҳозир нима қилиш керак"])}<Symbol name="chevronDown" size={14}/></summary><p>{mode==="hotels"?tr(["Выберите город, даты и состав гостей. Сравните отели и тарифы номеров.","Choose a city, dates and guests. Compare hotels and room rates.","Shahar, sana va mehmonlarni tanlang.","Шаҳар, сана ва меҳмонларни танланг."]):tr(["Выберите направление и дату. Нажмите на рейс, чтобы продолжить поиск.","Select a direction and date. Tap a flight to continue.","Yo‘nalish va sanani tanlang.","Йўналиш ва санани танланг."])}</p></details>
 {mode==="hotels"?<><Segments value={stay.city} change={v=>chooseCity(v as City)} items={[{value:"makkah",label:cityName("makkah",tr)},{value:"madinah",label:cityName("madinah",tr)}]}/><Segments value={String(stars)} change={v=>{setStars(Number(v));setVisible(12)}} items={[{value:"0",label:tr(["Все","All","Barchasi","Барчаси"])},...[1,2,3,4,5].map(n=>({value:String(n),label:`${n}★`}))]}/><button type="button" className={native.secondary} aria-pressed={favoritesOnly} onClick={()=>{setFavoritesOnly(v=>!v);setVisible(12)}}><Symbol name="heart" size={17}/> {favoritesOnly?tr(["Все отели","All hotels","Barcha mehmonxonalar","Барча меҳмонхоналар"]):tr(["Только избранное","Favorites only","Faqat sevimlilar","Фақат севимлилар"])}</button><h2>{tr(hotelLabel)} · {cityName(stay.city,tr)}</h2>{hotelStatus==="loading"?<p role="status" className={styles.status}>{tr(["Загружаем отели…","Loading hotels…","Mehmonxonalar yuklanmoqda…","Меҳмонхоналар юкланмоқда…"])}</p>:hotelStatus==="error"?<div className={styles.status}><p>{tr(["Не удалось загрузить отели","Could not load hotels","Mehmonxonalar yuklanmadi","Меҳмонхоналар юкланмади"])}</p><button className={native.secondary} onClick={()=>setHotelRevision(v=>v+1)}>{tr(retryLabel)}</button></div>:visibleFavorites.length===0?<p className={styles.status}>{tr(["Нет отелей по этим параметрам","No hotels match these filters","Mehmonxonalar topilmadi","Меҳмонхоналар топилмади"])}</p>:<div className={styles.cards}>{visibleFavorites.slice(0,visible).map(h=><HotelCard key={h.id} hotel={h} stay={stay} sandbox={sandbox} favorite={favorites.includes(h.id)} toggle={()=>favorite(h.id)} open={()=>router.push(`/hotels/detail?${new URLSearchParams({id:h.id,city:stay.city,checkin:stay.checkin,nights:String(stay.nights),adults:String(stay.adults),rooms:String(stay.rooms),ages:stay.ages.join(","),manual:manual(stay)?"1":"0"})}`)} tr={tr}/>)}</div>}{visibleFavorites.length>visible&&<button className={native.secondary} onClick={()=>setVisible(v=>v+12)}>{tr(["Показать ещё","Show more","Yana ko‘rsatish","Яна кўрсатиш"])}</button>}</>:<><Segments value={direction} change={v=>{setDirection(v);setFlightDay("");setAirline("");setFlightVisible(30)}} items={[{value:"out",label:tr(["Туда","Outbound","Borish","Бориш"])},{value:"back",label:tr(["Обратно","Return","Qaytish","Қайтиш"])}]}/><div className={styles.flightFilters}><button type="button" aria-pressed={direct} onClick={()=>setDirect(v=>!v)}>{tr(["Прямые","Non-stop","To‘g‘ri","Тўғри"])}</button><select aria-label={tr(["Авиакомпания","Airline","Aviakompaniya","Авиакомпания"])} value={airline} onChange={e=>setAirline(e.target.value)}><option value="">{tr(["Все авиакомпании","All airlines","Barcha aviakompaniyalar","Барча авиакомпаниялар"])}</option>{[...new Set(directional.map(f=>f.code))].sort().map(c=><option key={c} value={c}>{airlineName(c)}</option>)}</select><select aria-label={tr(["Сортировка","Sort","Saralash","Саралаш"])} value={sort} onChange={e=>setSort(e.target.value)}><option value="time">{tr(["По времени","Time","Vaqt","Вақт"])}</option><option value="price">{tr(["По цене","Price","Narx","Нарх"])}</option><option value="duration">{tr(["По длительности","Duration","Davomiylik","Давомийлик"])}</option></select><button type="button" onClick={()=>{setDraftDay(flightDay||after(1));setDayModal(true)}}>{tr(["Календарь","Calendar","Taqvim","Тақвим"])}</button></div>{(days.length>0||flightDay)&&<><div className={styles.graphTitle}><small>{tr(["Цены по датам · USD","Fares by date · USD","Sanalar bo‘yicha narx · USD","Саналар бўйича нарх · USD"])}</small>{flightDay&&<button type="button" onClick={()=>setFlightDay("")}>{tr(["Все даты","All dates","Barcha sanalar","Барча саналар"])}</button>}</div><div className={styles.dayRail}>{days.map(d=><button key={d} type="button" aria-pressed={flightDay===d} onClick={()=>{setFlightDay(d);setFlightVisible(30)}}><small>{money(prices.get(d)!,"USD")}</small><i style={{height:Math.max(12,52*prices.get(d)!/maxFare)}}/>{fmt(d)}</button>)}</div></>}<h2>{tr(flightLabel)}</h2>{flightStatus==="loading"&&<p role="status" className={styles.status}>{tr(["Загружаем рейсы…","Loading flights…","Reyslar yuklanmoqda…","Рейслар юкланмоқда…"])}</p>}{flightStatus==="error"&&<button className={native.secondary} onClick={()=>{flightCache.clear();setFlightRevision(v=>v+1)}}>{tr(retryLabel)}</button>}{flightStatus==="ready"&&!filteredFlights.length&&<p className={styles.status}>{tr(["Нет рейсов на выбранном направлении","No flights for this direction","Reyslar topilmadi","Рейслар топилмади"])}</p>}<div className={styles.cards}>{filteredFlights.slice(0,flightVisible).map(f=><button key={f.id} type="button" className={styles.flightCard} onClick={()=>router.push(flightTicketHref(f.offer,party.adults,party.children,party.infants))}><div className={styles.flightTop}><AirlineLogo key={f.code} code={f.code}/><span><strong>{f.airline||airlineName(f.code)}</strong><small>{f.number.toUpperCase().startsWith(f.code.toUpperCase())?f.number:`${f.code} ${f.number}`}</small></span><span className={styles.provider}>{"Aviasales"}</span></div><div className={styles.timeline}><span><b>{timeOf(f.departure)}</b><small>{f.origin}</small><small>{fmt(f.departure.slice(0,10))}</small></span><span><small>{durationText(f.duration,locale)}</small><i><span/><Symbol name="airplane" size={12}/><span/></i><small>{f.stops===0?tr(["Прямой","Non-stop","To‘g‘ri","Тўғри"]):`${f.stops} ${tr(["перес.","stops","tranzit","транзит"])}`}</small></span><span><b>{f.arrival?timeOf(f.arrival):arrivalTime(f.departure,f.duration,f.destination)}</b><small>{f.destination}</small>{f.arrival&&<small>{fmt(f.arrival.slice(0,10))}</small>}{!f.arrival&&arrivalTime(f.departure,f.duration,f.destination)!=="—"&&<small>{tr(["Расчётное","Estimated","Hisoblangan","Ҳисобланган"])}</small>}</span></div><div className={styles.flightBottom}><small>{tr(["За пассажира","Per passenger","Bir yo‘lovchi uchun","Бир йўловчи учун"])}</small><strong>{money(f.price,"USD")}</strong></div></button>)}</div>{filteredFlights.length>flightVisible&&<button className={native.secondary} onClick={()=>setFlightVisible(v=>v+30)}>{tr(["Показать ещё","Show more","Yana ko‘rsatish","Яна кўрсатиш"])}</button>}</>}
 </div>{dayModal&&<Sheet title={tr(["Календарь цен","Fare calendar","Narxlar taqvimi","Нархлар тақвими"])} tr={tr} onClose={()=>setDayModal(false)} footer={<button className={native.cta} type="button" onClick={()=>{setFlightDay(draftDay);setFlightVisible(30);setDayModal(false)}}>{tr(["Выбрать дату","Select date","Sanani tanlash","Санани танлаш"])}</button>}><label className={styles.dateField}>{tr(["Дата вылета","Departure date","Uchish sanasi","Учиш санаси"])}<input type="date" min={after(1)} value={draftDay} onChange={e=>{if(e.target.value)setDraftDay(e.target.value)}}/></label></Sheet>} {modal==="airport"&&<AirportSheet endpoint="/discovery-data/airports" tr={tr} initialOrigin={origin} onClose={()=>setModal(null)} onPick={a=>{setAirport(a);setOrigin(a.iata);setFlightDay("");setModal(null)}}/>}{modal==="calendar"&&<FlightDatesSheet tr={tr} departure={out} returnDate={back} flex={flex} onClose={()=>setModal(null)} onSave={(d,r,f)=>{setOut(d);setBack(r);setFlex(f);setModal(null)}}/>}{modal==="passengers"&&<PassengerSheet tr={tr} party={party} onClose={()=>setModal(null)} onSave={p=>{setParty(p);setModal(null)}}/>}</main>
}
