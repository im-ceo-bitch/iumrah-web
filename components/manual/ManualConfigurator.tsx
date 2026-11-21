"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { Symbol } from "@/components/design/Symbol";
import {
  fetchCuratedRecommendations,
  publishedFlightGroups, requestPackageQuote, resolvePublishedSelection, savePackageDraft,
  stayPlanForJourney,
  type CuratedFlightRecommendation, type HotelSummary, type PublishedFlightSelection,
  type PackageTier, type TravelerSelection, type MealSelection,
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
function scopedStay(base:StayPlan,scope:"makkah"|"both",arrival:"MED"|"JED"):StayPlan {
 if(scope==="makkah")return {...base,makkahNights:base.totalNights,makkahCheckIn:base.startDate,makkahCheckOut:base.endDate,madinahNights:0,madinahCheckIn:base.endDate,madinahCheckOut:base.endDate};
 if(arrival==="JED")return {...base,makkahCheckIn:base.startDate,makkahCheckOut:addDays(base.startDate,base.makkahNights),madinahCheckIn:addDays(base.startDate,base.makkahNights),madinahCheckOut:base.endDate};
 return base;
}
type SummaryItemProps = {
 label: string;
 value: string | null;
 onClick: () => void;
 icon: "airplane" | "bed" | "car";
 disabled: boolean;
 waiting: string;
 change: string;
 choose: string;
};
function SummaryItem({label,value,onClick,icon,disabled,waiting,change,choose}:SummaryItemProps){
 return <button type="button" className={styles.component} onClick={onClick} disabled={disabled}>
  <span className={styles.componentIcon}><Symbol name={icon} size={22}/></span>
  <span className={styles.componentText}><small>{label}</small><strong>{value||waiting}</strong></span>
  <span className={styles.componentAction}>{value?change:choose}<Symbol name="arrowRight" size={15}/></span>
 </button>;
}
export function ManualConfigurator(){
 const {locale}=useSiteLocale(); const t=copy[locale as keyof typeof copy]??copy.en; const router=useRouter();
 const [catalogFlight,setCatalogFlight]=useState<StagedFlightIntent|null>(null);
 const [catalogRooms,setCatalogRooms]=useState<Partial<Record<City,StagedRoomIntent>>>({});
 const [outboundDay,setOutboundDay]=useState("");const [returnDay,setReturnDay]=useState("");const [flightRevision,setFlightRevision]=useState(0);
 const [origin,setOrigin]=useState("TAS");const [scope,setScope]=useState<"makkah"|"both">("both");const [arrival,setArrival]=useState<"MED"|"JED">("MED");
 const [party,setParty]=useState<TravelerSelection>({adults:2,children:0,infants:0,rooms:1});
 const [flights,setFlights]=useState<CuratedFlightRecommendation[]>([]);const [loadingFlights,setLoadingFlights]=useState(true);const [flightError,setFlightError]=useState(false);
 const [selection,setSelection]=useState<PublishedFlightSelection>({completeID:null,outboundID:null,returnID:null});
 const [hotels,setHotels]=useState<HotelSummary[]>([]);const [hotelCity,setHotelCity]=useState<City>("makkah");const [hotelLoading,setHotelLoading]=useState(false);const [hotelError,setHotelError]=useState(false);const [hotelVisible,setHotelVisible]=useState(24);
 const [rooms,setRooms]=useState<NuiteeRoomOffer[]>([]);const [roomLoading,setRoomLoading]=useState(false);const [roomHotel,setRoomHotel]=useState<HotelSummary|null>(null);
 const [makkahChoice,setMakkahChoice]=useState<RoomChoice|null>(null);const [madinahChoice,setMadinahChoice]=useState<RoomChoice|null>(null);
 const [transfer,setTransfer]=useState<Transfer|null>(null);const [meals,setMeals]=useState<MealSelection>({makkahLunch:false,makkahDinner:false,madinahDinner:false});const [haramain,setHaramain]=useState(false);
 const [panel,setPanel]=useState<Panel>("flights");const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 const requestId=useRef(0);const hotelsRequestId=useRef(0);const roomsRequestId=useRef(0);
 const currentRevisionRef=useRef("");
 const [hotelStay,setHotelStay]=useState<StayPlan|null>(null);
 const returnOrigin: "JED" | "MED"=scope==="makkah"?"JED":arrival==="MED"?"JED":"MED";
 const groups=useMemo(()=>{const current=publishedFlightGroups(flights,origin,scope==="makkah"?"JED":arrival,returnOrigin);
 return {outbound:current.outbound.filter(f=>!outboundDay||f.outboundDate.slice(0,10)===outboundDay),returns:current.returns.filter(f=>!returnDay||f.outboundDate.slice(0,10)===returnDay),complete:current.complete.filter(f=>(!outboundDay||f.outboundDate.slice(0,10)===outboundDay)&&(!returnDay||f.inboundDate?.slice(0,10)===returnDay))};
 },[flights,origin,scope,arrival,returnOrigin,outboundDay,returnDay]);
 const complete=groups.complete.find(x=>x.id===selection.completeID);
 const outbound=groups.outbound.find(x=>x.id===selection.outboundID);
 const inbound=groups.returns.find(x=>x.id===selection.returnID && (!outbound||x.outboundDate>outbound.outboundDate));
 const hasFlights=Boolean(complete||(outbound&&inbound));
 const adultOccupancyException=party.adults>5&&party.rooms===1;
 const capacity:Record<Transfer,number>={malibu:3,carnival:7,yukon:6};
 const completePackage=hasFlights&&!!makkahChoice&&(scope==="makkah"||!!madinahChoice)&&!!transfer&&capacity[transfer]>=party.adults&&!adultOccupancyException;
 const revisionKey=JSON.stringify([origin,scope,arrival,selection,outboundDay,returnDay,party,makkahChoice?.room,madinahChoice?.room,transfer,meals,haramain]);
 useEffect(()=>{currentRevisionRef.current=revisionKey;},[revisionKey]);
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
     setScope(staged.destination==="JED"?"makkah":"both");
     setArrival(staged.destination==="MED"?"MED":"JED");
    }else if(!["JED","MED"].includes(staged.destination)){
     setOrigin(staged.destination);setReturnDay(staged.departureDay);
     setScope(staged.origin==="JED"?"makkah":"both");
     setArrival(staged.origin==="MED"?"MED":"JED");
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
 const invalidateHotelSelection=()=>{hotelsRequestId.current++;roomsRequestId.current++;setMakkahChoice(null);setMadinahChoice(null);setHotelStay(null);setRoomHotel(null);setRooms([]);};
 const resetFlight=()=>{setSelection({completeID:null,outboundID:null,returnID:null});invalidateHotelSelection();setError("");};
 useEffect(()=>{let cancelled=false;const id=++requestId.current;const timeout=window.setTimeout(()=>{setLoadingFlights(true);setFlightError(false);void fetchCuratedRecommendations(origin).then(rows=>{if(!cancelled&&id===requestId.current)setFlights(rows)}).catch(()=>{if(!cancelled&&id===requestId.current){setFlightError(true);setFlights([])}}).finally(()=>{if(!cancelled&&id===requestId.current)setLoadingFlights(false)})},0);return()=>{cancelled=true;window.clearTimeout(timeout)}},[origin,flightRevision]);
 const changeOrigin=(code:string)=>{setOrigin(code);resetFlight();};
 const changeScope=(s:"makkah"|"both")=>{setScope(s);setArrival(s==="makkah"?"JED":"MED");resetFlight();};
 const changeParty=(field:keyof TravelerSelection,delta:number)=>{
  if(field!=="adults")return; // iOS V7 IumrahManualJourneyStore: adults-only, exactly one room.
  setParty(p=>({...p,adults:Math.min(6,Math.max(1,p.adults+delta)),children:0,infants:0,rooms:1}));
  invalidateHotelSelection();setError("");
 };
 const toSummary=(h:NuiteeListHotel):HotelSummary=>({id:h.id,name:h.name,city:h.city,country:"SA",address:h.address??"",description:"",checkIn:null,checkOut:null,status:"available",amenities:[],stars:h.stars??null,rating:h.rating??null,reviewCount:h.reviewCount??null,
   images:[...new Set([h.coverImageURL,...(h.previewImages??[])].filter((url):url is string=>!!url))].map((url,i)=>({id:`${h.id}:${i}`,url,isCover:i===0,position:i})),rooms:[]});
 const hotelWindow=(stay:StayPlan,city:City)=>({checkin:city==="makkah"?stay.makkahCheckIn:stay.madinahCheckIn,checkout:city==="makkah"?stay.makkahCheckOut:stay.madinahCheckOut,adults:party.adults});
 async function openHotel(city:City){
  if(!hasFlights){setPanel("flights");setError(locale==='ru'?"Сначала выберите подтверждённые рейсы туда и обратно.":"Select verified outbound and return flights before choosing hotels.");return;}
  roomsRequestId.current++;setPanel("hotels");setHotelCity(city);setRoomHotel(null);setRooms([]);setHotelVisible(24);setHotelLoading(true);setHotelError(false);
  const id=++hotelsRequestId.current;
  try{
   const journey=await resolvePublishedSelection({selection,travelerCount:party.adults,origin,outboundDestination:scope==="makkah"?"JED":arrival,returnOrigin});
   const stay=scopedStay(stayPlanForJourney(journey),scope,arrival);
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
 function chooseFull(item:CuratedFlightRecommendation){invalidateHotelSelection();setSelection({completeID:item.id,outboundID:null,returnID:null});setError("");}
 function chooseOut(item:CuratedFlightRecommendation){invalidateHotelSelection();setSelection({completeID:null,outboundID:item.id,returnID:null});setError("");}
 function chooseReturn(item:CuratedFlightRecommendation){invalidateHotelSelection();setSelection(p=>({...p,completeID:null,returnID:item.id}));setError("");}
 function updateArrival(value:"JED"|"MED"){setArrival(value);resetFlight();}
 async function verify(){
  if(!completePackage||busy||!makkahChoice)return;
  const revisionAtStart=revisionKey;
  setBusy(true);setError("");
  try{
   const flightSelection=selection;
   const journey=await resolvePublishedSelection({selection:flightSelection,travelerCount:party.adults+party.children+party.infants,origin,outboundDestination:scope==="makkah"?"JED":arrival,returnOrigin});
   const stay=scopedStay(stayPlanForJourney(journey),scope,arrival);
   const highestStars=Math.max(makkahChoice.hotel.stars??3,scope==="both"?(madinahChoice?.hotel.stars??3):0);
   const actualTier:PackageTier=highestStars<=2?"economy":highestStars===3?"standard":highestStars===4?"comfort":"luxury";
   const effectiveMeals:MealSelection=(actualTier==="economy"||actualTier==="standard")?{makkahLunch:true,makkahDinner:true,madinahDinner:scope==="both"}:{...meals,madinahDinner:scope==="both"&&meals.madinahDinner};
   const rooms=[makkahChoice.room,...(scope==="both"&&madinahChoice?[madinahChoice.room]:[])].map(room=>({...room,
     meals:{breakfast:true,lunch:room.city==="makkah"&&effectiveMeals.makkahLunch,
       dinner:room.city==="makkah"?effectiveMeals.makkahDinner:effectiveMeals.madinahDinner},
   }));
   if(!validateSupplierRooms(rooms,{adults:party.adults,children:0,infants:0,rooms:1,includeMadinah:scope==="both",stays:stay}))throw Error("NUITEE_ROOM_SELECTION_INCOMPLETE");
   const quote=await requestPackageQuote({tier:actualTier,travelers:party,journey,stay,meals:effectiveMeals,transferVehicle:transfer,haramainEnabled:haramain&&scope==="both",haramainFareClass:"economy",haramainTicketCount:party.adults+party.children,makkahHotelId:makkahChoice.hotel.id,makkahRoomId:makkahChoice.roomId,madinahHotelId:scope==="both"?madinahChoice?.hotel.id??null:null,madinahRoomId:scope==="both"?madinahChoice?.roomId??null:null,nuiteeRooms:rooms});
   if(quote.resolvedTier && quote.resolvedTier!==actualTier)throw Error("PACKAGE_TIER_MISMATCH");
   if(currentRevisionRef.current!==revisionAtStart)throw Error("SELECTION_CHANGED_DURING_QUOTE");
   if(!quote.quoteId?.startsWith("server-")||!quote.quoteProof?.trim()||quote.bookingAllowed!==true||!Number.isFinite(quote.totalPackagePrice)||quote.totalPackagePrice<=0)throw Error("UNVERIFIED_QUOTE");
   const now=new Date().toISOString();
   const draft:WebPackageDraft={version:1,createdAt:now,originCode:origin,tier:actualTier,travelers:party,journey,stay,meals:effectiveMeals,transferVehicle:transfer,haramainEnabled:haramain&&scope==="both",haramainFareClass:"economy",haramainTicketCount:party.adults+party.children,makkahHotel:makkahChoice.hotel,madinahHotel:madinahChoice?.hotel??makkahChoice.hotel,makkahRoomId:makkahChoice.roomId,madinahRoomId:scope==="both"?madinahChoice?.roomId??null:null,nuiteeRooms:rooms,quote};
   savePackageDraft(draft);router.push("/booking");
  }catch{setError(t.failure)}finally{setBusy(false)}
 }
 const activeCatalogRoom=roomHotel ? catalogRooms[hotelCity] : undefined;
 const matchingCatalogRoom=roomHotel && hotelStay && activeCatalogRoom
  ? rooms.find(rate=>matchesLiveRoom(activeCatalogRoom,rate,roomHotel.id,
      hotelWindow(hotelStay,hotelCity).checkin,hotelWindow(hotelStay,hotelCity).checkout,party.adults))
  : undefined;
 return <main className={styles.page} data-manual-flow="independent">
  <header className={styles.hero}><span>{t.tag}</span><h1>{t.title}</h1><p>{t.intro}</p></header>
  <div className={styles.columns}><div className={styles.left}>
   <section className={styles.config}><h2>{t.route}</h2><div className={styles.fieldGrid}><label>{t.origin}<select value={origin} disabled={busy} onChange={e=>changeOrigin(e.target.value)}>{airports.map(code=><option key={code} value={code}>{code}</option>)}</select></label>
    <label>{t.scope}<select value={scope} disabled={busy} onChange={e=>changeScope(e.target.value as typeof scope)}><option value="makkah">{t.makkah}</option><option value="both">{t.both}</option></select></label>
    {scope==="both"&&<label>{t.arrive}<select value={arrival} disabled={busy} onChange={e=>updateArrival(e.target.value as "MED"|"JED")}><option value="MED">MED</option><option value="JED">JED</option></select></label>}
    </div>
    <div className={styles.fieldGrid}><label>{t.days}<input aria-label={t.days} type="date" value={outboundDay} onChange={e=>{setOutboundDay(e.target.value);resetFlight()}}/></label><label>{t.returnDay}<input aria-label={t.returnDay} type="date" min={outboundDay||undefined} value={returnDay} onChange={e=>{setReturnDay(e.target.value);resetFlight()}}/></label></div>
    <h3>{t.guests}</h3><div className={styles.people}>{([['adults',t.adults]] as const).map(([field,label])=><div key={field}><span>{label}</span><button type="button" disabled={busy||party[field]<=(field==='adults'||field==='rooms'?1:0)} onClick={()=>changeParty(field,-1)}>−</button><b>{party[field]}</b><button type="button" disabled={busy||party[field]>=(field==='adults'?6:field==='rooms'?6:field==='infants'?party.adults:8)} onClick={()=>changeParty(field,1)}>+</button></div>)}</div>
   </section>
   <section className={styles.package}>
    <div className={styles.heading}><span>IUMRAH · SUMMARY</span><h2>{t.title}</h2></div>
    <SummaryItem label={t.outbound} value={complete?flightLine(complete):outbound?flightLine(outbound):null} onClick={()=>setPanel("flights")} icon="airplane" disabled={busy} waiting={t.waiting} change={t.change} choose={t.choose}/>
    <SummaryItem label={t.inbound} value={complete?.inbound?`${complete.inbound.airline} ${complete.inbound.flight_number} · ${displayDate(complete.inboundDate??"")}`:inbound?flightLine(inbound):null} onClick={()=>setPanel("flights")} icon="airplane" disabled={busy} waiting={t.waiting} change={t.change} choose={t.choose}/>
    <SummaryItem label={t.makkahHotel} value={makkahChoice?`${makkahChoice.hotel.name} · ${makkahChoice.roomName}`:null} onClick={()=>void openHotel("makkah")} icon="bed" disabled={busy} waiting={t.waiting} change={t.change} choose={t.choose}/>
    {scope==="both"&&<SummaryItem label={t.madinahHotel} value={madinahChoice?`${madinahChoice.hotel.name} · ${madinahChoice.roomName}`:null} onClick={()=>void openHotel("madinah")} icon="bed" disabled={busy} waiting={t.waiting} change={t.change} choose={t.choose}/>}
    <SummaryItem label={t.transfer} value={transfer?vehicleNames[transfer]:null} onClick={()=>setPanel("services")} icon="car" disabled={busy} waiting={t.waiting} change={t.change} choose={t.choose}/>
   </section>
   {adultOccupancyException&&<div className={styles.occupancyWarning} role="status">{locale==="ru"?"Для шести и более взрослых в одном номере требуется согласование с поддержкой. Дети не учитываются в этом пороге.":"Six or more adults in one room require a check with iumrah Care. Children do not count toward this adult-only threshold."} <Link href="/support">iumrah Care</Link></div>}
   <div className={styles.quoteBox}><strong>{t.none}</strong><p>{t.info}</p>{error&&<p role="alert" className={styles.error}>{error}</p>}<button type="button" className={styles.primary} disabled={!completePackage||busy} onClick={()=>void verify()}>{busy?t.checking:t.check}<Symbol name="arrowRight" size={18}/></button></div>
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
       <h3>{t.inbound}</h3>{groups.returns.filter(item=>!outbound||item.outboundDate>outbound.outboundDate).slice(0,32).map(item=><button key={item.id} type="button" className={styles.option} data-active={selection.returnID===item.id} onClick={()=>chooseReturn(item)}><span>{flightLine(item)}</span><Symbol name={selection.returnID===item.id?"check":"arrowRight"} size={16}/></button>)}
       {!groups.complete.length&&!groups.outbound.length&&<p>{t.flightEmpty}</p>}
     </>}
   </div>}
   {panel==="hotels"&&<div className={styles.editorContent}><h2>{t.hotels}</h2><div className={styles.cityButtons}><button type="button" onClick={()=>void openHotel("makkah")} data-active={hotelCity==="makkah"}>{t.makkahHotel}</button>{scope==="both"&&<button type="button" data-active={hotelCity==="madinah"} onClick={()=>void openHotel("madinah")}>{t.madinahHotel}</button>}</div>
     {roomHotel?<><button type="button" className={styles.back} onClick={()=>setRoomHotel(null)}>← {t.hotels}</button><h3>{roomHotel.name}</h3>{roomLoading?<p>{t.loading}</p>:rooms.length?<><p>{t.room}</p>{matchingCatalogRoom&&<button type="button" className={styles.catalogImport} onClick={()=>{chooseRoom(matchingCatalogRoom);setCatalogRooms(prev=>({...prev,[hotelCity]:undefined}))}}><Symbol name="check" size={18}/>{locale==="ru"?"Подтвердить выбранный в каталоге номер":"Confirm the room saved from the catalogue"} · {matchingCatalogRoom.roomName}</button>}{rooms.map(room=><button type="button" className={styles.option} key={`${room.offerId}:${room.roomId}`} onClick={()=>chooseRoom(room)}><span><strong>{room.roomName}</strong><small>{room.mealPlan} · {room.refundable?"Refundable":"Non-refundable"} · {room.price.toFixed(2)} USD</small></span><Symbol name="check" size={17}/></button>)}</>:<p>{t.hotelEmpty}</p>}</>:
     hotelLoading?<p>{t.loading}</p>:hotelError?<button type="button" onClick={()=>void openHotel(hotelCity)}>{t.retry}</button>:<>{catalogRooms[hotelCity]&&<p className={styles.catalogImport} role="status">{locale==="ru"?"Номер из каталога сохранён. Выберите этот отель и подтвердите актуальный тариф.":"A saved catalogue room is available. Choose its hotel and verify the current supplier offer."} · {catalogRooms[hotelCity]?.hotelName}</p>}{[...hotels].sort((a,b)=>Number(b.id===catalogRooms[hotelCity]?.hotelId)-Number(a.id===catalogRooms[hotelCity]?.hotelId)).slice(0,hotelVisible).map(h=><button key={h.id} className={styles.hotelOption} type="button" onClick={()=>void openRooms(h)}><span><b>{h.name}</b><small>{h.stars?`${h.stars}★ · `:""}{h.address}</small></span><Symbol name="arrowRight" size={16}/></button>)}{hotels.length>hotelVisible&&<button type="button" className={styles.secondary} onClick={()=>setHotelVisible(v=>v+24)}>{t.more}</button>}{!hotels.length&&<p>{t.hotelEmpty}</p>}</>}
   </div>}
   {panel==="services"&&<div className={styles.editorContent}><h2>{t.services}</h2><h3>{t.transfer}</h3>{(Object.entries(vehicleNames) as [Transfer,string][]).map(([value,name])=><button type="button" key={value} className={styles.option} data-active={transfer===value} onClick={()=>setTransfer(value)}><strong>{name}</strong><Symbol name={transfer===value?"check":"arrowRight"} size={17}/></button>)}
     <h3>{t.meal}</h3>{(['makkahLunch','makkahDinner',...(scope==='both'?['madinahDinner']:[])] as (keyof MealSelection)[]).map((key,i)=><label key={key} className={styles.check}><input type="checkbox" checked={meals[key]} onChange={e=>setMeals(p=>({...p,[key]:e.target.checked}))}/>{[t.lunch,t.dinner,t.medDinner][i]}</label>)}
     {scope==="both"&&<label className={styles.check}><input type="checkbox" checked={haramain} onChange={e=>setHaramain(e.target.checked)}/>{t.train}</label>}
     <Link href="/support" className={styles.help}>{t.support}<Symbol name="arrowRight" size={16}/></Link>
   </div>}
  </aside></div>
 </main>;
}
