"use client";

import { airportTimeZone } from "@/lib/flights/validity";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ConfiguratorAirportPicker } from "@/components/generator/ConfiguratorAirportPicker";
import { FinalPackageStep } from "@/components/generator/FinalPackageStep";
import { requestManualEstimate, type ManualEstimate, type ManualEstimateRequest } from "@/lib/manual/estimate";
import Link from "next/link";
import Image from "next/image";
import { buildManualQuote, manualStay, manualTier, manualMeals, manualRooms, type ManualQuoteInput } from "@/lib/manual/quote";
import { fetchManualDataFlights, manualPublishedFlight, manualFlightEstimate, manualJourneyIdentity, manualExternalJourney, type ManualFlight } from "@/lib/manual/flight-sources";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { Symbol } from "@/components/design/Symbol";
import {
  fetchCuratedRecommendations,
  publishedFlightGroups, resolvePublishedSelection, savePackageDraft, quoteReadyForBooking,
  stayPlanForJourney,
  type CuratedFlightRecommendation, type HotelSummary, type PublishedFlightSelection,
  type TravelerSelection, type MealSelection,
  type StayPlan, type WebPackageDraft,
} from "@/lib/web-package";
import {listNuiteeHotels,listNuiteeRates,roomSelection,validateSupplierRooms, type NuiteeListHotel, type NuiteeRoomOffer, type NuiteeRoomSelection} from "@/lib/nuitee/web-quote-contract";
import { readManualFlightIntent, readManualRoomIntent, matchesPublishedFlight, matchesLiveRoom,
  type StagedFlightIntent, type StagedRoomIntent } from "@/lib/manual/catalog-intent";
import { smartTodayKey } from "@/lib/smart/ios-v7-contract";
import styles from "./ManualConfigurator.module.css";

type City = "makkah" | "madinah";
type Panel = "flights" | "hotels" | "services";
type Transfer = "malibu" | "carnival" | "yukon";
type RoomChoice = {hotel:HotelSummary;roomId:string;roomName:string;rate:NuiteeRoomOffer;room:NuiteeRoomSelection};
const airports = ["TAS", "FEG", "NMA", "AZN", "SKD", "BHK", "KSQ", "TMJ", "UGC", "NCU"];
const vehicleNames:Record<Transfer,string>={malibu:"Chevrolet Malibu",carnival:"Kia Carnival",yukon:"GMC Yukon"};
const copy = {
 ru:{title:"Мой пакет",tag:"РУЧНОЙ КОНФИГУРАТОР",intro:"Выбирайте каждый компонент самостоятельно. Стоимость появится только после проверки рейсов, номеров и услуг сервером iumrah.",route:"Маршрут",scope:"Города",makkah:"Только Мекка",both:"Мекка и Медина",arrive:"Первый аэропорт",origin:"Вылет",guests:"Паломники",adults:"Взрослые",children:"Дети",infants:"Младенцы",rooms:"Номера",level:"Категория",outbound:"Рейс туда",inbound:"Рейс обратно",makkahHotel:"Отель в Мекке",madinahHotel:"Отель в Медине",transfer:"Личный трансфер",flights:"Авиабилеты",hotels:"Отели и номера",services:"Услуги",choose:"Выбрать",change:"Изменить",selected:"Выбрано",waiting:"Ещё не выбрано",check:"Проверить стоимость пакета",checking:"Проверяем доступность и стоимость…",continue:"Продолжить к бронированию",price:"Подтверждённый расчёт",failure:"Не удалось подтвердить текущие рейсы, номера или стоимость. Выберите доступные варианты и повторите.",flightEmpty:"На этом маршруте нет доступных опубликованных рейсов. Выберите другой аэропорт или даты.",loading:"Загружаем доступные варианты…",room:"Тип номера",hotelEmpty:"Отели не найдены. Попробуйте обновить каталог.",retry:"Обновить",more:"Показать ещё",days:"Дата вылета",returnDay:"Дата возврата",complete:"Рейс туда и обратно",night:"ночей",meal:"Питание",lunch:"Обед в Мекке",dinner:"Ужин в Мекке",medDinner:"Ужин в Медине",train:"Поезд Haramain",info:"Калькуляция производится только из актуальной проверки backend. Просмотр каталога не подтверждает бронирование.",support:"Нужна помощь с подбором?",none:"Без подтверждённой стоимости",tierNames:["Эконом","Стандарт","Комфорт","Люкс"]},
 en:{title:"My package",tag:"MANUAL CONFIGURATOR",intro:"Choose each part of your trip. Your final amount is shown only after server verification of flights, rooms and services.",route:"Journey",scope:"Cities",makkah:"Makkah only",both:"Makkah and Madinah",arrive:"First airport",origin:"Departure",guests:"Pilgrims",adults:"Adults",children:"Children",infants:"Infants",rooms:"Rooms",level:"Category",outbound:"Outbound flight",inbound:"Return flight",makkahHotel:"Makkah hotel",madinahHotel:"Madinah hotel",transfer:"Private transfer",flights:"Flights",hotels:"Hotels & rooms",services:"Services",choose:"Select",change:"Change",selected:"Selected",waiting:"Not yet selected",check:"Verify package price",checking:"Checking live availability and pricing…",continue:"Continue to booking",price:"Verified quote",failure:"The selected flight, room or price is no longer available. Please try another option.",flightEmpty:"No published flight available for these dates and airports.",loading:"Loading available options…",room:"Room category",hotelEmpty:"No hotels found. Please refresh.",retry:"Refresh",more:"Show more",days:"Departure",returnDay:"Return",complete:"Round-trip flight",night:"nights",meal:"Meals",lunch:"Makkah lunch",dinner:"Makkah dinner",medDinner:"Madinah dinner",train:"Haramain train",info:"The backend is the sole authority for the final quote. Selecting a catalogue item does not confirm a booking.",support:"Need help planning?",none:"No verified price yet",tierNames:["Economy","Standard","Comfort","Luxury"]},
 uz:{title:"Mening paketim",tag:"QO‘LDA KONFIGURATOR",intro:"Safarning har bir qismini o‘zingiz tanlang. Yakuniy narx server tekshiruvidan keyin ko‘rsatiladi.",route:"Yo‘nalish",scope:"Shaharlar",makkah:"Faqat Makka",both:"Makka va Madina",arrive:"Birinchi aeroport",origin:"Uchish",guests:"Ziyoratchilar",adults:"Kattalar",children:"Bolalar",infants:"Chaqaloqlar",rooms:"Xonalar",level:"Kategoriya",outbound:"Borish reysi",inbound:"Qaytish reysi",makkahHotel:"Makka mehmonxonasi",madinahHotel:"Madina mehmonxonasi",transfer:"Shaxsiy transfer",flights:"Reyslar",hotels:"Mehmonxona va xona",services:"Xizmatlar",choose:"Tanlash",change:"O‘zgartirish",selected:"Tanlangan",waiting:"Hali tanlanmadi",check:"Paket narxini tekshirish",checking:"Mavjudligi va narxi tekshirilmoqda…",continue:"Bronlashga o‘tish",price:"Tasdiqlangan narx",failure:"Tanlangan reys, xona yoki narxni tasdiqlab bo‘lmadi. Qayta urinib ko‘ring.",flightEmpty:"Ushbu yo‘nalishda mos tasdiqlangan reys yo‘q.",loading:"Variantlar yuklanmoqda…",room:"Xona turi",hotelEmpty:"Mehmonxonalar topilmadi.",retry:"Yangilash",more:"Ko‘proq ko‘rsatish",days:"Uchish sanasi",returnDay:"Qaytish sanasi",complete:"Borish-qaytish reysi",night:"tun",meal:"Ovqatlanish",lunch:"Makkada tushlik",dinner:"Makkada kechki ovqat",medDinner:"Madinada kechki ovqat",train:"Haramain poyezdi",info:"Yakuniy hisob-kitob faqat backend orqali tasdiqlanadi. Katalogdagi tanlov bron emas.",support:"Yordam kerakmi?",none:"Tasdiqlangan narx yo‘q",tierNames:["Ekonom","Standart","Komfort","Lyuks"]},
 "uz-Cyrl":{title:"Менинг пакетим",tag:"ҚЎЛДА КОНФИГУРАТОР",intro:"Сафарнинг ҳар бир қисмини ўзингиз танланг. Якуний нарх сервер текширувидан кейин кўрсатилади.",route:"Йўналиш",scope:"Шаҳарлар",makkah:"Фақат Макка",both:"Макка ва Мадина",arrive:"Биринчи аэропорт",origin:"Учиш",guests:"Зиёратчилар",adults:"Катталар",children:"Болалар",infants:"Чақалоқлар",rooms:"Хоналар",level:"Категория",outbound:"Бориш рейси",inbound:"Қайтиш рейси",makkahHotel:"Макка меҳмонхонаси",madinahHotel:"Мадина меҳмонхонаси",transfer:"Шахсий трансфер",flights:"Рейслар",hotels:"Меҳмонхона ва хона",services:"Хизматлар",choose:"Танлаш",change:"Ўзгартириш",selected:"Танланган",waiting:"Ҳали танланмади",check:"Пакет нархини текшириш",checking:"Мавжудлиги ва нархи текширилмоқда…",continue:"Бронлашга ўтиш",price:"Тасдиқланган нарх",failure:"Танланган рейс, хона ёки нархни тасдиқлаб бўлмади. Қайта уриниб кўринг.",flightEmpty:"Ушбу йўналишда мос тасдиқланган рейс йўқ.",loading:"Вариантлар юкланмоқда…",room:"Хона тури",hotelEmpty:"Меҳмонхоналар топилмади.",retry:"Янгилаш",more:"Кўпроқ кўрсатиш",days:"Учиш санаси",returnDay:"Қайтиш санаси",complete:"Бориш-қайтиш рейси",night:"тун",meal:"Овқатланиш",lunch:"Маккада тушлик",dinner:"Маккада кечки овқат",medDinner:"Мадинада кечки овқат",train:"Haramain поезди",info:"Якуний ҳисоб-китоб фақат backend орқали тасдиқланади. Каталогдан танлаш брон эмас.",support:"Ёрдам керакми?",none:"Тасдиқланган нарх йўқ",tierNames:["Эконом","Стандарт","Комфорт","Люкс"]}
} as const;
function flightLine(f:CuratedFlightRecommendation){return `${f.outbound.airline} ${f.outbound.flight_number} · ${f.outbound.origin} → ${f.outbound.destination} · ${f.outboundDate.slice(0,10)}`;}
function addDays(day:string,count:number){const d=new Date(`${day}T00:00:00Z`);d.setUTCDate(d.getUTCDate()+count);return d.toISOString().slice(0,10);}
type SummaryItemProps = {
 label: string;
 value: string | null;
 onClick: () => void;
 icon: "airplane" | "bed" | "car";
 disabled: boolean;
 waiting: string;
 change: string;
 choose: string;
 onRemove: () => void;
 removeLabel: string;
 details?: ReactNode;
};
function SummaryItem({label,value,onClick,icon,disabled,waiting,change,choose,onRemove,removeLabel,details}:SummaryItemProps){
 return <article className={styles.nativeCard} data-selected={!!value}>
  <div className={styles.nativeTitle}><Symbol name={icon} size={21}/><strong>{label}</strong>{value&&<span className={styles.selectedMark}><Symbol name="check" size={15}/></span>}</div>
  {value?<>{details??<strong>{value}</strong>}</>:<p className={styles.nativeMissing}>{waiting}</p>}
  <div className={styles.nativeActions}><button type="button" onClick={onClick} disabled={disabled}>{value?change:choose}</button>{value&&<button type="button" className={styles.removeComponent} disabled={disabled} onClick={onRemove} aria-label={`${removeLabel}: ${label}`}><Symbol name="close" size={18}/></button>}</div>
 </article>;
}
function FlightCardDetails({flight}:{flight:ManualFlight}){
 const leg=flight.leg;
 const local=(raw:string,airport:string)=>{
  if(!/(?:Z|[+-]\d{2}:\d{2})$/.test(raw))return {day:raw.slice(0,10),time:raw.slice(11,16)};
  if(!Number.isFinite(Date.parse(raw)))return {day:"—",time:"—"};
  const zone=airportTimeZone(airport);
  if(!zone)return {day:raw.slice(0,10),time:`${raw.slice(11,16)} ${raw.match(/(?:Z|[+-]\d{2}:\d{2})$/)?.[0]??""}`};
  const parts=new Intl.DateTimeFormat("en-GB",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(raw));
  const get=(type:string)=>parts.find(x=>x.type===type)?.value??"";
  return {day:`${get("year")}-${get("month")}-${get("day")}`,time:`${get("hour")}:${get("minute")}`};
 };
 const dep=local(leg.departure_at,leg.origin),arr=local(leg.arrival_at,leg.destination);
 return <><div className={styles.nativeAirline}><span className={styles.airlineCode}>{leg.airline_code}</span><div><strong>{leg.airline}</strong><small>{leg.flight_number}</small></div><small>{leg.cabin_class}</small></div><div className={styles.nativeRoute}><div><b>{leg.origin}</b><strong>{dep.time}</strong><small>{dep.day}</small></div><Symbol name="airplane" size={24}/><div><b>{leg.destination}</b><strong>{arr.time}</strong><small>{arr.day}</small></div></div></>;
}
function HotelCardDetails({choice}:{choice:RoomChoice}){
 const image=choice.hotel.images.find(x=>x.isCover)?.url??choice.hotel.images[0]?.url;
 return <>{image&&<Image unoptimized src={image} alt={choice.hotel.name} width={640} height={308} className={styles.nativeHotelImage}/>}<strong className={styles.nativeHotelName}>{choice.hotel.name}</strong><small>{'★'.repeat(Math.max(0,Math.min(5,choice.hotel.stars??0)))} {choice.hotel.rating??''}</small><strong>{choice.roomName}</strong><small>{choice.room.checkin} — {choice.room.checkout}</small><small>{choice.rate.mealPlan}</small></>;
}
export function ManualConfigurator(){
 const {locale}=useSiteLocale(); const t=copy[locale as keyof typeof copy]??copy.en;
 const removeLabel=locale==="ru"?"Удалить":locale==="uz"?"O‘chirish":locale==="uz-Cyrl"?"Ўчириш":"Remove";
 const [catalogFlight,setCatalogFlight]=useState<StagedFlightIntent|null>(null);
 const [catalogRooms,setCatalogRooms]=useState<Partial<Record<City,StagedRoomIntent>>>({});
 const [outboundDay,setOutboundDay]=useState(()=>addDays(smartTodayKey(),14));const [returnDay,setReturnDay]=useState(()=>addDays(smartTodayKey(),21));const [flightRevision,setFlightRevision]=useState(0);
 const [origin,setOrigin]=useState("TAS");const [scope,setScope]=useState<"makkah"|"both">("both");const [arrival,setArrival]=useState<"MED"|"JED">("JED");const [returnAirport,setReturnAirport]=useState<"MED"|"JED">("MED");
 const [party,setParty]=useState<TravelerSelection>({adults:2,children:0,infants:0,rooms:1});
 const [flights,setFlights]=useState<CuratedFlightRecommendation[]>([]);const [loadingFlights,setLoadingFlights]=useState(true);const [flightError,setFlightError]=useState(false);
 const [selectedOut,setSelectedOut]=useState<ManualFlight|null>(null);const [selectedBack,setSelectedBack]=useState<ManualFlight|null>(null);
 const [dataResults,setDataResults]=useState<{key:string;out:ManualFlight[];back:ManualFlight[];errors:number}|null>(null);
 const [dataAttempt,setDataAttempt]=useState(0);const [dataEnabled,setDataEnabled]=useState(false);

 const [hotels,setHotels]=useState<HotelSummary[]>([]);const [hotelCity,setHotelCity]=useState<City>("makkah");const [hotelLoading,setHotelLoading]=useState(false);const [hotelError,setHotelError]=useState(false);const [hotelVisible,setHotelVisible]=useState(24);
 const [rooms,setRooms]=useState<NuiteeRoomOffer[]>([]);const [roomLoading,setRoomLoading]=useState(false);const [roomHotel,setRoomHotel]=useState<HotelSummary|null>(null);
 const [makkahChoice,setMakkahChoice]=useState<RoomChoice|null>(null);const [madinahChoice,setMadinahChoice]=useState<RoomChoice|null>(null);
 const [transfer,setTransfer]=useState<Transfer|null>(null);const [meals,setMeals]=useState<MealSelection>({makkahLunch:false,makkahDinner:false,madinahDinner:false});const [haramain,setHaramain]=useState(false);
 const [fareClass,setFareClass]=useState<"economy"|"business">("economy");
 const [trainTickets,setTrainTickets]=useState(1);
 const [reviewDraft,setReviewDraft]=useState<WebPackageDraft|null>(null);
 const [pricing,setPricing]=useState<{key:string;draft?:WebPackageDraft;estimate?:ManualEstimate;failed:boolean;finalFailed?:boolean}|null>(null);
 const [estimateRetry,setEstimateRetry]=useState(0);
 const [panel,setPanel]=useState<Panel>("flights");const [error,setError]=useState("");
 const requestId=useRef(0);const hotelsRequestId=useRef(0);const roomsRequestId=useRef(0);
 const [hotelStay,setHotelStay]=useState<StayPlan|null>(null);
 const returnOrigin: "JED" | "MED"=scope==="makkah"?"JED":returnAirport;
 const groups=useMemo(()=>{const current=publishedFlightGroups(flights,origin,scope==="makkah"?"JED":arrival,returnOrigin);
 return {outbound:current.outbound.filter(f=>!outboundDay||f.outboundDate.slice(0,10)===outboundDay),returns:current.returns.filter(f=>!returnDay||f.outboundDate.slice(0,10)===returnDay),complete:current.complete.filter(f=>(!outboundDay||f.outboundDate.slice(0,10)===outboundDay)&&(!returnDay||f.inboundDate?.slice(0,10)===returnDay))};
 },[flights,origin,scope,arrival,returnOrigin,outboundDay,returnDay]);
 const selection:PublishedFlightSelection={completeID:selectedOut?.paired&&selectedBack?.paired&&selectedOut.id===selectedBack.id?selectedOut.id:null,outboundID:selectedOut?.source==="published"&&!selectedOut.paired?selectedOut.id:null,returnID:selectedBack?.source==="published"&&!selectedBack.paired?selectedBack.id:null};
 const identity=selectedOut&&selectedBack?manualJourneyIdentity(selectedOut,selectedBack):null;
 const hasFlights=!!identity&&selectedOut?.leg.origin===origin&&selectedOut.leg.destination===(scope==="makkah"?"JED":arrival)&&selectedBack?.leg.origin===returnOrigin&&selectedBack.leg.destination===origin;
 const plannedStay=selectedOut&&selectedBack&&hasFlights?manualStay(stayPlanForJourney({outbound:selectedOut.leg,inbound:selectedBack.leg}),scope,arrival):null;
 const roomsMatch=!!plannedStay&&validateSupplierRooms([...(makkahChoice?[makkahChoice.room]:[]),...(scope==="both"&&madinahChoice?[madinahChoice.room]:[])],{adults:party.adults,children:0,infants:0,rooms:1,includeMadinah:scope==="both",stays:plannedStay});
 const dataKey=JSON.stringify([origin,arrival,scope,returnOrigin,outboundDay,returnDay,dataAttempt]);
 const currentData=dataResults?.key===dataKey?dataResults:null;
 useEffect(()=>{
  if(!dataEnabled)return;
  const ctrl=new AbortController();
  const timer=window.setTimeout(()=>{
   void Promise.allSettled([fetchManualDataFlights(origin,scope==="makkah"?"JED":arrival,outboundDay,ctrl.signal),fetchManualDataFlights(returnOrigin,origin,returnDay,ctrl.signal)]).then(results=>{
    if(ctrl.signal.aborted)return;
    const [a,b]=results;
    setDataResults({key:dataKey,out:a.status==="fulfilled"?a.value:[],back:b.status==="fulfilled"?b.value:[],errors:results.filter(x=>x.status==="rejected").length});
   });
  },0);
  return()=>{ctrl.abort();window.clearTimeout(timer)};
 },[dataEnabled,dataKey,origin,arrival,scope,returnOrigin,outboundDay,returnDay]);
 async function resolveJourney(){
  if(!selectedOut||!selectedBack||!identity)throw Error("MANUAL_FLIGHT_MISMATCH");
  if(selectedOut.source==="data"||selectedBack.source==="data")return manualExternalJourney(selectedOut,selectedBack);
  return resolvePublishedSelection({selection,travelerCount:party.adults,origin,outboundDestination:scope==="makkah"?"JED":arrival,returnOrigin});
 }

 const adultOccupancyException=party.adults>5&&party.rooms===1;
 const capacity:Record<Transfer,number>={malibu:3,carnival:7,yukon:6};
 const completePackage=hasFlights&&roomsMatch&&!!makkahChoice&&(scope==="makkah"||!!madinahChoice)&&!!transfer&&capacity[transfer]>=party.adults&&!adultOccupancyException;
 const estimateBody:ManualEstimateRequest={adults:party.adults,includeMadinah:scope==="both",start:selectedOut?.day??outboundDay,end:selectedBack?.day??returnDay,transferVehicle:transfer,
   haramain:{enabled:haramain&&!!transfer&&scope==="both",fareClass,ticketCount:Math.min(trainTickets,party.adults)},rooms:manualRooms(makkahChoice,scope==="both"?madinahChoice:null,manualMeals(manualTier(makkahChoice,scope==="both"?madinahChoice:null),scope==="both",meals)),flights:[...(selectedOut?[manualFlightEstimate(selectedOut)]:[]),...(selectedBack?[manualFlightEstimate(selectedBack)]:[])]};
 const fullInput:ManualQuoteInput|null=completePackage&&selectedOut&&selectedBack&&makkahChoice&&transfer?{origin,scope,arrival:scope==="makkah"?"JED":arrival,returnOrigin,party,out:selectedOut,back:selectedBack,makkah:makkahChoice,madinah:scope==="both"?madinahChoice:null,transfer,meals,haramain,fareClass,trainTickets}:null;
 const priceKey=JSON.stringify({estimateBody,fullInput,estimateRetry});
 const hasEstimateComponent=!!(selectedOut||selectedBack||makkahChoice||madinahChoice);
 useEffect(()=>{
   const ctrl=new AbortController();
   const input=JSON.parse(priceKey) as {estimateBody:ManualEstimateRequest;fullInput:ManualQuoteInput|null};
   if(!input.estimateBody.flights.length&&!input.estimateBody.rooms.length)return;
   const timer=window.setTimeout(()=>{void (async()=>{
    let finalFailed=false;
    if(input.fullInput){try{const draft=await buildManualQuote(input.fullInput,ctrl.signal);if(!ctrl.signal.aborted)setPricing({key:priceKey,draft,failed:false});return;}catch{if(ctrl.signal.aborted)return;finalFailed=true;}}
    try{const estimate=await requestManualEstimate(input.estimateBody,ctrl.signal);if(!ctrl.signal.aborted)setPricing({key:priceKey,estimate,failed:false,finalFailed});}
    catch{if(!ctrl.signal.aborted)setPricing({key:priceKey,failed:true,finalFailed});}
   })()},350);
   return()=>{ctrl.abort();window.clearTimeout(timer)};
 },[priceKey]);
 const currentPricing=pricing?.key===priceKey?pricing:null;
 const currentEstimate=currentPricing?.estimate;
 const finalDraft=currentPricing?.draft;
 const pendingPrice=hasEstimateComponent&&!currentPricing;
 // Pricing is abortable; users can change their selections while it runs.
 const busy=false;
 function openReview(){if(!finalDraft||!quoteReadyForBooking(finalDraft)){setEstimateRetry(n=>n+1);return;}savePackageDraft(finalDraft);setReviewDraft(finalDraft);window.scrollTo({top:0});}
 // A ticket/room selected on a separate catalogue page is a staged choice,
 // not a server-verified fare. Restore it for selection but do not create a quote.
 useEffect(() => {
  let mounted=true;
  const timer=window.setTimeout(() => {
   if(!mounted)return;
   const today=smartTodayKey();
   const staged=readManualFlightIntent(window.sessionStorage,today);
   if(staged){
    setCatalogFlight(staged);
    if(!["JED","MED"].includes(staged.origin)){
     setOrigin(staged.origin);setOutboundDay(staged.departureDay);
     if(staged.returnDay)setReturnDay(staged.returnDay);
     setScope("both");setReturnAirport(staged.destination==="JED"?"MED":"JED");
     setArrival(staged.destination==="MED"?"MED":"JED");
    }else if(!["JED","MED"].includes(staged.destination)){
     setOrigin(staged.destination);setReturnDay(staged.departureDay);
     setScope("both");setReturnAirport(staged.origin==="MED"?"MED":"JED");
     setArrival(staged.origin==="MED"?"JED":"MED");
    }
   }
   const makkah=readManualRoomIntent(window.localStorage,"makkah",today);
   const madinah=readManualRoomIntent(window.localStorage,"madinah",today);
   setCatalogRooms({...(makkah?{makkah}:{}),...(madinah?{madinah}:{})});
  },0);
  return()=>{mounted=false;window.clearTimeout(timer)};
 },[]);
 const matchingCatalogFlight=catalogFlight
   ? [...groups.complete,...groups.outbound,...groups.returns].find(item=>matchesPublishedFlight(catalogFlight,item))
   : undefined;
 const displayDate=(s:string)=>s.slice(0,10);
 const resetFlight=()=>{setSelectedOut(null);setSelectedBack(null);stopHotelLookup();setError("");};
 useEffect(()=>{let cancelled=false;const id=++requestId.current;const timeout=window.setTimeout(()=>{setLoadingFlights(true);setFlightError(false);void fetchCuratedRecommendations(origin).then(rows=>{if(!cancelled&&id===requestId.current)setFlights(rows)}).catch(()=>{if(!cancelled&&id===requestId.current){setFlightError(true);setFlights([])}}).finally(()=>{if(!cancelled&&id===requestId.current)setLoadingFlights(false)})},0);return()=>{cancelled=true;window.clearTimeout(timeout)}},[origin,flightRevision]);
 const changeOrigin=(code:string)=>{setOrigin(code);resetFlight();};
 const changeScope=(s:"makkah"|"both")=>{setScope(s);if(s==="makkah"){setArrival("JED");setReturnAirport("JED");setHaramain(false);setMadinahChoice(null);if(selectedOut?.leg.destination==="MED")setSelectedOut(null);if(selectedBack?.leg.origin==="MED")setSelectedBack(null);}stopHotelLookup();};
 const changeParty=(field:keyof TravelerSelection,delta:number)=>{
  if(field!=="adults")return; // iOS V7 IumrahManualJourneyStore: adults-only, exactly one room.
  setParty(p=>({...p,adults:Math.min(6,Math.max(1,p.adults+delta)),children:0,infants:0,rooms:1}));
  stopHotelLookup();setError("");
 };
 const toSummary=(h:NuiteeListHotel):HotelSummary=>({id:h.id,name:h.name,city:h.city,country:"SA",address:h.address??"",description:"",checkIn:null,checkOut:null,status:"available",amenities:[],stars:h.stars??null,rating:h.rating??null,reviewCount:h.reviewCount??null,
   images:[...new Set([h.coverImageURL,...(h.previewImages??[])].filter((url):url is string=>!!url))].map((url,i)=>({id:`${h.id}:${i}`,url,isCover:i===0,position:i})),rooms:[]});
 const hotelWindow=(stay:StayPlan,city:City)=>({checkin:city==="makkah"?stay.makkahCheckIn:stay.madinahCheckIn,checkout:city==="makkah"?stay.makkahCheckOut:stay.madinahCheckOut,adults:party.adults});
 async function openHotel(city:City){
  if(!outboundDay||!returnDay||returnDay<=outboundDay){setError(locale==="ru"?"Укажите даты поездки.":"Set your travel dates.");return;}
  roomsRequestId.current++;setPanel("hotels");setHotelCity(city);setRoomHotel(null);setRooms([]);setHotelVisible(24);setHotelLoading(true);setHotelError(false);
  const id=++hotelsRequestId.current;
  try{
   const journey=hasFlights?await resolveJourney():null;
   const startDate=outboundDay,endDate=returnDay;
   const totalNights=Math.round((Date.parse(endDate)-Date.parse(startDate))/86400000);
   if(totalNights<1||(scope==="both"&&totalNights<2))throw Error("INVALID_STAY");
   const makkahNights=Math.min(totalNights-1,Math.ceil(totalNights*.6));const madinahNights=totalNights-makkahNights;
   const planned:StayPlan={startDate,endDate,totalNights,totalDays:totalNights+1,makkahNights,madinahNights,makkahCheckIn:addDays(startDate,madinahNights),makkahCheckOut:endDate,madinahCheckIn:startDate,madinahCheckOut:addDays(startDate,madinahNights)};
   const stay=manualStay(journey?stayPlanForJourney(journey):planned,scope,arrival);
   const window=hotelWindow(stay,city);
   if(window.checkout<=window.checkin)throw Error("INVALID_STAY");
   const rows=await listNuiteeHotels(city,window);
   if(id===hotelsRequestId.current){setHotelStay(stay);setHotels(rows.map(toSummary));}
  }catch{if(id===hotelsRequestId.current){setHotelError(true);setHotels([])}}
  finally{if(id===hotelsRequestId.current)setHotelLoading(false)}
 }
 async function openRooms(hotel:HotelSummary){
  if(!hotelStay)return;
  setRoomHotel(hotel);setRoomLoading(true);setRooms([]);
  const id=++roomsRequestId.current;
  try{
   const window=hotelWindow(hotelStay,hotelCity);
   const rates=await listNuiteeRates(hotel.id,{...window,children:[]});
   if(id===roomsRequestId.current)setRooms(rates);
  }catch{if(id===roomsRequestId.current)setRooms([])}
  finally{if(id===roomsRequestId.current)setRoomLoading(false)}
 }
 function chooseRoom(rate:NuiteeRoomOffer){
  if(!roomHotel||!hotelStay) return;
  const window=hotelWindow(hotelStay,hotelCity);
  try{
   const room=roomSelection({city:hotelCity,hotelId:roomHotel.id,...window,children:[],rate});
   const value={hotel:{...roomHotel,rooms:[{id:rate.roomId,name:rate.roomName,maxGuests:party.adults,beds:null}]},roomId:rate.roomId,roomName:rate.roomName,rate,room};
   if(hotelCity==="makkah")setMakkahChoice(value);else setMadinahChoice(value);
   setRoomHotel(null);setRooms([]);setError("");
  }catch{setError(t.failure)}
 }
 function stopHotelLookup(){hotelsRequestId.current++;roomsRequestId.current++;setHotelLoading(false);setRoomLoading(false);setRoomHotel(null);setHotelStay(null);setRooms([]);setError("");}
 function chooseFull(item:CuratedFlightRecommendation){setSelectedOut(manualPublishedFlight(item));setSelectedBack(manualPublishedFlight(item,"inbound"));stopHotelLookup();}
 function chooseOut(item:CuratedFlightRecommendation){setSelectedOut(manualPublishedFlight(item));stopHotelLookup();}
 function chooseReturn(item:CuratedFlightRecommendation){setSelectedBack(manualPublishedFlight(item));stopHotelLookup();}
 function updateArrival(value:"JED"|"MED"){setArrival(value);resetFlight();}
 const activeCatalogRoom=roomHotel ? catalogRooms[hotelCity] : undefined;
 const matchingCatalogRoom=roomHotel && hotelStay && activeCatalogRoom
  ? rooms.find(rate=>matchesLiveRoom(activeCatalogRoom,rate,roomHotel.id,
      hotelWindow(hotelStay,hotelCity).checkin,hotelWindow(hotelStay,hotelCity).checkout,party.adults))
  : undefined;
 if(reviewDraft)return <main className={styles.page}><button type="button" className={styles.secondary} onClick={()=>setReviewDraft(null)}>← {t.change}</button><FinalPackageStep draft={reviewDraft} comparisons={{}} comparisonLoading={false} currentTier={reviewDraft.tier} onSelectComparison={()=>{}} singleMode onEdit={section=>{setReviewDraft(null);if(section==="makkah"||section==="madinah")void openHotel(section);else if(section==="transfer")setPanel("services");else if(section==="flights")setPanel("flights");else window.scrollTo({top:0});}} /></main>;
 return <main className={styles.page} data-manual-flow="independent">
  <header className={styles.hero}><span>{t.tag}</span><h1>{t.title}</h1><p>{t.intro}</p></header>
  <div className={styles.columns}><div className={styles.left}>
   <section className={styles.config}><h2>{t.route}</h2><ConfiguratorAirportPicker value={origin} onPick={changeOrigin}/><div className={styles.fieldGrid}><label>{t.origin}<select value={origin} disabled={busy} onChange={e=>changeOrigin(e.target.value)}>{[...new Set([origin,...airports])].map(code=><option key={code} value={code}>{code}</option>)}</select></label>
    <label>{t.scope}<select value={scope} disabled={busy} onChange={e=>changeScope(e.target.value as typeof scope)}><option value="makkah">{t.makkah}</option><option value="both">{t.both}</option></select></label>
    {scope==="both"&&<label>{t.arrive}<select value={arrival} disabled={busy} onChange={e=>updateArrival(e.target.value as "MED"|"JED")}><option value="MED">MED</option><option value="JED">JED</option></select></label>}
    {scope==="both"&&<label>{locale==="ru"?"Обратный аэропорт":"Return airport"}<select value={returnAirport} disabled={busy} onChange={e=>{setReturnAirport(e.target.value as "JED"|"MED");resetFlight()}}><option value="MED">MED</option><option value="JED">JED</option></select></label>}
    </div>
    <div className={styles.fieldGrid}><label>{t.days}<input aria-label={t.days} type="date" value={outboundDay} onChange={e=>{setOutboundDay(e.target.value);resetFlight()}}/></label><label>{t.returnDay}<input aria-label={t.returnDay} type="date" min={outboundDay||undefined} value={returnDay} onChange={e=>{setReturnDay(e.target.value);resetFlight()}}/></label></div>
    <h3>{t.guests}</h3><div className={styles.people}>{([['adults',t.adults]] as const).map(([field,label])=><div key={field}><span>{label}</span><button type="button" disabled={busy||party.adults<=1} onClick={()=>changeParty(field,-1)}>−</button><b>{party[field]}</b><button type="button" disabled={busy||party.adults>=6} onClick={()=>changeParty(field,1)}>+</button></div>)}</div>
   </section>
   <section className={styles.package}>
    <div className={styles.heading}><span>IUMRAH · SUMMARY</span><h2>{t.title}</h2></div>
    <SummaryItem label={t.outbound} removeLabel={removeLabel} onRemove={()=>{setSelectedOut(null);stopHotelLookup()}} value={selectedOut?selectedOut.id:null} details={selectedOut&&<FlightCardDetails flight={selectedOut}/>} onClick={()=>setPanel("flights")} icon="airplane" disabled={busy} waiting={t.waiting} change={t.change} choose={t.choose}/>
    <SummaryItem label={t.inbound} removeLabel={removeLabel} onRemove={()=>{setSelectedBack(null);stopHotelLookup()}} value={selectedBack?selectedBack.id:null} details={selectedBack&&<FlightCardDetails flight={selectedBack}/>} onClick={()=>setPanel("flights")} icon="airplane" disabled={busy} waiting={t.waiting} change={t.change} choose={t.choose}/>
    <SummaryItem label={t.makkahHotel} removeLabel={removeLabel} onRemove={()=>setMakkahChoice(null)} value={makkahChoice?makkahChoice.hotel.name:null} details={makkahChoice&&<HotelCardDetails choice={makkahChoice}/>} onClick={()=>void openHotel("makkah")} icon="bed" disabled={busy} waiting={t.waiting} change={t.change} choose={t.choose}/>
    {scope==="both"&&<SummaryItem label={t.madinahHotel} removeLabel={removeLabel} onRemove={()=>setMadinahChoice(null)} value={madinahChoice?madinahChoice.hotel.name:null} details={madinahChoice&&<HotelCardDetails choice={madinahChoice}/>} onClick={()=>void openHotel("madinah")} icon="bed" disabled={busy} waiting={t.waiting} change={t.change} choose={t.choose}/>}
    <SummaryItem label={t.transfer} removeLabel={removeLabel} onRemove={()=>{setTransfer(null);setHaramain(false)}} value={transfer?vehicleNames[transfer]:null} details={transfer&&<><Image src={`/iumrah/transfer-${transfer}.png`} width={440} height={130} alt={vehicleNames[transfer]} className={styles.nativeCarImage}/><strong>{vehicleNames[transfer]}</strong></>} onClick={()=>setPanel("services")} icon="car" disabled={busy} waiting={t.waiting} change={t.change} choose={t.choose}/>
   </section>
   {selectedOut&&selectedBack&&!hasFlights&&<p role="status" className={styles.occupancyWarning}>{locale==="ru"?"Проверьте совместимость рейсов и даты поездки.":"Check flight compatibility and dates."}</p>}
   {hasFlights&&makkahChoice&&(scope==="makkah"||madinahChoice)&&!roomsMatch&&<p role="status" className={styles.occupancyWarning}>{locale==="ru"?"Проверьте даты и гостей выбранных номеров.":"Check the room dates and guests."}</p>}
   {adultOccupancyException&&<div className={styles.occupancyWarning} role="status">{locale==="ru"?"Для шести и более взрослых в одном номере требуется согласование с поддержкой. Дети не учитываются в этом пороге.":"Six or more adults in one room require a check with iumrah Care. Children do not count toward this adult-only threshold."} <Link href="/support">iumrah Care</Link></div>}
   <div className={styles.quoteBox}><h3>{finalDraft?(locale==="ru"?"Итоговая цена":"Package total"):(locale==="ru"?"Стоимость пакета":"Package total")}</h3><strong>{finalDraft||currentEstimate?new Intl.NumberFormat(locale==="ru"?"ru-RU":"en-US",{style:"currency",currency:"USD"}).format(finalDraft?.quote.totalPackagePrice??currentEstimate?.totalPackagePrice??0):!hasEstimateComponent?"$0.00":pendingPrice?t.checking:t.none}</strong><p>{finalDraft?(locale==="ru"?"Стоимость подтверждена сервером.":"Server-verified package total."):currentEstimate?(locale==="ru"?"Предварительный расчёт сервера. Не является подтверждением брони.":"Server estimate only. Not a confirmed booking."):t.info}</p>{currentEstimate?.pairedFareIncluded&&<p>{locale==="ru"?"Связанный тариф включает полную пару рейсов.":"The linked fare covers the entire flight pair."}</p>}{currentEstimate?.provisionalTier&&<p>{locale==="ru"?"До выбора отеля применяется тариф Standard.":"Standard tier is assumed until a hotel is selected."}</p>}{(currentPricing?.failed||currentPricing?.finalFailed)&&<><p role="alert">{t.failure}</p><button type="button" className={styles.secondary} onClick={()=>setEstimateRetry(v=>v+1)}>{t.retry}</button></>}{error&&<p role="alert" className={styles.error}>{error}</p>}<button type="button" className={styles.primary} disabled={!finalDraft||pendingPrice} onClick={openReview}>{t.continue}<Symbol name="arrowRight" size={18}/></button></div>
  </div><aside className={styles.editor}>
   <nav className={styles.tabs} aria-label={t.title}>{([['flights',t.flights],['hotels',t.hotels],['services',t.services]] as const).map(([value,label])=><button type="button" key={value} data-active={value===panel} onClick={()=>setPanel(value)}>{label}</button>)}</nav>
   {panel==="flights"&&<div className={styles.editorContent}>
     <h2>{t.flights}</h2>
     {catalogFlight&&<div className={styles.catalogImport} role="status">
      <strong>{locale==="ru"?"Выбор из каталога авиабилетов":"Selection from flight catalogue"}</strong>
      <p>{catalogFlight.origin} → {catalogFlight.destination} · {catalogFlight.airlineCode} {catalogFlight.flightNumber} · {catalogFlight.departureDay}</p>
      {matchingCatalogFlight?<button type="button" className={styles.secondary} disabled={busy||loadingFlights} onClick={()=>{
        if(groups.complete.some(x=>x.id===matchingCatalogFlight.id))chooseFull(matchingCatalogFlight);
        else if(groups.outbound.some(x=>x.id===matchingCatalogFlight.id))chooseOut(matchingCatalogFlight);
        else chooseReturn(matchingCatalogFlight);
        setCatalogFlight(null);
      }}>{locale==="ru"?"Подтвердить опубликованный рейс":"Confirm the published flight"}</button>
      :<p>{locale==="ru"?"Выбор из кеша Aviasales не подтверждает наличие билета. Выберите проверенный рейс ниже — окончательную цену проверит PackageEngine.":"A cached Aviasales ticket is not a confirmed fare. Choose a verified flight below; PackageEngine will check its price."}</p>}
     </div>}{loadingFlights?<p role="status">{t.loading}</p>:flightError?<button type="button" onClick={()=>setFlightRevision(v=>v+1)}>{t.retry}</button>:null}
     {!loadingFlights&&!flightError&&<>
       {groups.complete.length>0&&<div><h3>{t.complete}</h3>{groups.complete.slice(0,36).map(item=><button type="button" className={styles.option} data-active={selection.completeID===item.id} key={item.id} onClick={()=>chooseFull(item)}><span><strong>{flightLine(item)}</strong><small>{item.inbound?`${item.inbound.airline} ${item.inbound.flight_number} · ${displayDate(item.inboundDate??"")}`:""}</small></span><Symbol name={selection.completeID===item.id?"check":"arrowRight"} size={18}/></button>)}</div>}
       <h3>{t.outbound}</h3>{groups.outbound.slice(0,32).map(item=><button type="button" key={item.id} className={styles.option} data-active={selection.outboundID===item.id} onClick={()=>chooseOut(item)}><span>{flightLine(item)}</span><Symbol name={selection.outboundID===item.id?"check":"arrowRight"} size={16}/></button>)}
       <h3>{t.inbound}</h3>{groups.returns.filter(item=>!selectedOut||item.outboundDate.slice(0,10)>selectedOut.day).slice(0,32).map(item=><button key={item.id} type="button" className={styles.option} data-active={selection.returnID===item.id} onClick={()=>chooseReturn(item)}><span>{flightLine(item)}</span><Symbol name={selection.returnID===item.id?"check":"arrowRight"} size={16}/></button>)}
       {!groups.complete.length&&!groups.outbound.length&&<p>{t.flightEmpty}</p>}
     </>}
     <h3>Aviasales</h3><button type="button" className={styles.secondary} disabled={busy} onClick={()=>{setDataEnabled(true);setDataAttempt(n=>n+1)}}>{dataEnabled?t.retry:(locale==="ru"?"Найти рейсы Aviasales":"Find Aviasales flights")}</button>
     {dataEnabled&&!currentData&&<p role="status">{t.loading}</p>}
     {currentData&&<>{currentData.errors>0&&<p role="alert">{t.failure}</p>}{([['out',t.outbound,currentData.out],['back',t.inbound,currentData.back]] as const).map(([direction,title,rows])=><div key={direction}><h3>{title}</h3>{rows.length?rows.map(f=><button key={f.id} type="button" className={styles.option} disabled={busy} data-active={(direction==="out"?selectedOut:selectedBack)?.id===f.id} onClick={()=>{if(direction==="out")setSelectedOut(f);else setSelectedBack(f);stopHotelLookup();}}><span><strong>{f.leg.airline_code} {f.leg.flight_number} · {f.leg.origin} → {f.leg.destination}</strong><small>{f.leg.departure_at.slice(0,16)}</small></span><Symbol name="arrowRight" size={16}/></button>):<p>{locale==="ru"?"Нет доступных вариантов":"No available options"}</p>}</div>)}</>}
   </div>}
   {panel==="hotels"&&<div className={styles.editorContent}><h2>{t.hotels}</h2><div className={styles.cityButtons}><button type="button" onClick={()=>void openHotel("makkah")} data-active={hotelCity==="makkah"}>{t.makkahHotel}</button>{scope==="both"&&<button type="button" data-active={hotelCity==="madinah"} onClick={()=>void openHotel("madinah")}>{t.madinahHotel}</button>}</div>
     {roomHotel?<><button type="button" className={styles.back} onClick={()=>setRoomHotel(null)}>← {t.hotels}</button><h3>{roomHotel.name}</h3>{roomLoading?<p>{t.loading}</p>:rooms.length?<><p>{t.room}</p>{matchingCatalogRoom&&<button type="button" className={styles.catalogImport} onClick={()=>{chooseRoom(matchingCatalogRoom);setCatalogRooms(prev=>({...prev,[hotelCity]:undefined}))}}><Symbol name="check" size={18}/>{locale==="ru"?"Подтвердить выбранный в каталоге номер":"Confirm the room saved from the catalogue"} · {matchingCatalogRoom.roomName}</button>}{rooms.map(room=><button type="button" className={styles.option} key={`${room.offerId}:${room.roomId}`} onClick={()=>chooseRoom(room)}><span><strong>{room.roomName}</strong><small>{room.mealPlan} · {room.refundable?"Refundable":"Non-refundable"} · {room.price.toFixed(2)} USD</small></span><Symbol name="check" size={17}/></button>)}</>:<p>{t.hotelEmpty}</p>}</>:
     hotelLoading?<p>{t.loading}</p>:hotelError?<button type="button" onClick={()=>void openHotel(hotelCity)}>{t.retry}</button>:<>{catalogRooms[hotelCity]&&<p className={styles.catalogImport} role="status">{locale==="ru"?"Номер из каталога сохранён. Выберите этот отель и подтвердите актуальный тариф.":"A saved catalogue room is available. Choose its hotel and verify the current supplier offer."} · {catalogRooms[hotelCity]?.hotelName}</p>}{[...hotels].sort((a,b)=>Number(b.id===catalogRooms[hotelCity]?.hotelId)-Number(a.id===catalogRooms[hotelCity]?.hotelId)).slice(0,hotelVisible).map(h=><button key={h.id} className={styles.hotelOption} type="button" onClick={()=>void openRooms(h)}><span><b>{h.name}</b><small>{h.stars?`${h.stars}★ · `:""}{h.address}</small></span><Symbol name="arrowRight" size={16}/></button>)}{hotels.length>hotelVisible&&<button type="button" className={styles.secondary} onClick={()=>setHotelVisible(v=>v+24)}>{t.more}</button>}{!hotels.length&&<p>{t.hotelEmpty}</p>}</>}
   </div>}
   {panel==="services"&&<div className={styles.editorContent}><h2>{t.services}</h2><h3>{t.transfer}</h3>{(Object.entries(vehicleNames) as [Transfer,string][]).map(([value,name])=><button type="button" key={value} className={styles.option} data-active={transfer===value} onClick={()=>setTransfer(value)}><strong>{name}</strong><Symbol name={transfer===value?"check":"arrowRight"} size={17}/></button>)}
     <h3>{t.meal}</h3>{(['makkahLunch','makkahDinner',...(scope==='both'?['madinahDinner']:[])] as (keyof MealSelection)[]).map((key,i)=><label key={key} className={styles.check}><input type="checkbox" checked={meals[key]} onChange={e=>setMeals(p=>({...p,[key]:e.target.checked}))}/>{[t.lunch,t.dinner,t.medDinner][i]}</label>)}
     {scope==="both"&&<><label className={styles.check}><input type="checkbox" checked={haramain} onChange={e=>setHaramain(e.target.checked)}/>{t.train}</label>{haramain&&<div className={styles.fieldGrid}><label>{locale==="ru"?"Класс":"Class"}<select value={fareClass} onChange={e=>setFareClass(e.target.value as "economy"|"business")}><option value="economy">Economy</option><option value="business">Business</option></select></label><label>{locale==="ru"?"Билеты":"Tickets"}<select value={Math.min(trainTickets,party.adults)} onChange={e=>setTrainTickets(Number(e.target.value))}>{Array.from({length:party.adults},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label></div>}</>}
     <Link href="/support" className={styles.help}>{t.support}<Symbol name="arrowRight" size={16}/></Link>
   </div>}
  </aside></div>
 </main>;
}
