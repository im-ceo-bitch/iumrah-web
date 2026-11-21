"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { fetchCuratedRecommendations } from "@/lib/web-package";
import { planPublishedSmartFlights, type SmartFlightCandidate } from "@/lib/smart-plan";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import styles from "./SmartConfigurator.module.css";

const COPY = {
 ru: ["Умный конфигуратор", "Подберём даты по опубликованным прямым рейсам. Цена рассчитывается только после проверки выбранного пакета.", "Аэропорт вылета", "Месяц", "Продолжительность, дней", "Маршрут", "Только Мекка", "Мекка и Медина", "Начать с", "Медины", "Джидды", "Найти варианты", "Ищем прямые рейсы…", "Подходящих опубликованных рейсов не найдено. Выберите другой месяц или направление.", "Не удалось загрузить рейсы. Попробуйте снова.", "Выбрать и рассчитать", "Прямые рейсы", "Туда", "Обратно", "дней", "Цена пересчитывается на следующем шаге"],
 en: ["Smart configurator", "We match published non-stop flights. Actual package prices are calculated after selection.", "Departure airport", "Month", "Duration, days", "Route", "Makkah only", "Makkah and Madinah", "Start in", "Madinah", "Jeddah", "Find itineraries", "Searching flights…", "No published flights found. Try another month or route.", "Could not load flights. Retry.", "Select and calculate", "Non-stop flights", "Outbound", "Return", "days", "The final price will be recalculated"],
 uz: ["Aqlli konfigurator", "Rasmiy e’lon qilingan to‘g‘ridan-to‘g‘ri reyslar asosida tanlaymiz. Narx keyingi bosqichda hisoblanadi.", "Uchish aeroporti", "Oy", "Davomiyligi, kun", "Yo‘nalish", "Faqat Makka", "Makka va Madina", "Boshlash", "Madinadan", "Jiddadan", "Variantlarni topish", "Reyslar qidirilmoqda…", "Mos reyslar topilmadi. Boshqa oy yoki yo‘nalishni tanlang.", "Reyslarni yuklab bo‘lmadi. Qayta urinib ko‘ring.", "Tanlash va hisoblash", "To‘g‘ridan-to‘g‘ri reyslar", "Borish", "Qaytish", "kun", "Narx keyingi bosqichda qayta hisoblanadi"],
 "uz-Cyrl": ["Ақлли конфигуратор", "Эълон қилинган тўғридан-тўғри рейслар асосида танлаймиз. Нарх кейинги босқичда ҳисобланади.", "Учиш аэропорти", "Ой", "Давомийлиги, кун", "Йўналиш", "Фақат Макка", "Макка ва Мадина", "Бошлаш", "Мадинадан", "Жиддадан", "Вариантларни топиш", "Рейслар қидирилмоқда…", "Мос рейслар топилмади. Бошқа ой ёки йўналишни танланг.", "Рейсларни юклаб бўлмади. Қайта уриниб кўринг.", "Танлаш ва ҳисоблаш", "Тўғридан-тўғри рейслар", "Бориш", "Қайтиш", "кун", "Нарх кейинги босқичда қайта ҳисобланади"],
} as const;
const originCodes = ["TAS","FEG","NMA","AZN","SKD","BHK","KSQ","TMJ","UGC","NCU"];
const currentMonth = () => new Date().toISOString().slice(0,7);
export function SmartConfigurator() {
 const {locale}=useSiteLocale();
 const t:readonly string[]=COPY[locale as keyof typeof COPY]??COPY.en;
 const router=useRouter();
 const [origin,setOrigin]=useState("TAS");
 const [month,setMonth]=useState(currentMonth);
 const [duration,setDuration]=useState(7);
 const [scope,setScope]=useState<"makkah"|"both">("both");
 const [firstCity,setFirstCity]=useState<"JED"|"MED">("MED");
 const [items,setItems]=useState<SmartFlightCandidate[]|null>(null);
 const [state,setState]=useState<"idle"|"loading"|"error">("idle");
 async function search() {
   if(state==="loading")return;
   setState("loading");setItems(null);
   try{
     const published=await fetchCuratedRecommendations(origin);
     setItems(planPublishedSmartFlights(published,{origin,month,durationDays:duration,scope,firstCity},new Date().toISOString().slice(0,10)));
     setState("idle");
   }catch{setState("error");}
 }
 function choose(candidate:SmartFlightCandidate) {
  const values=new URLSearchParams({mode:"smart",origin,scope,arrival:firstCity,start:candidate.departureDay,end:candidate.returnDay});
  if(candidate.selection.completeID) values.set("completeId",candidate.selection.completeID);
  if(candidate.selection.outboundID) values.set("outboundId",candidate.selection.outboundID);
  if(candidate.selection.returnID) values.set("returnId",candidate.selection.returnID);
  // IDs are only hints; the generator resolves them against fresh published inventory.
  router.push(`/generator?${values.toString()}`);
 }
 return <main className={styles.page}>
   <header className={styles.hero}><span>IUMRAH · SMART</span><h1>{t[0]}</h1><p>{t[1]}</p></header>
   <section className={styles.controls}>
    <label>{t[2]}<select value={origin} onChange={e=>{setOrigin(e.target.value);setItems(null)}}>{originCodes.map(code=><option key={code} value={code}>{code}</option>)}</select></label>
    <label>{t[3]}<input type="month" min={currentMonth()} value={month} onChange={e=>{setMonth(e.target.value);setItems(null)}}/></label>
    <label>{t[4]}<select value={duration} onChange={e=>{setDuration(Number(e.target.value));setItems(null)}}>{[5,7,10,12,14,21].map(n=><option key={n} value={n}>{n}</option>)}</select></label>
    <fieldset><legend>{t[5]}</legend><div className={styles.choice}>{([["makkah",t[6]],["both",t[7]]] as const).map(([v,label])=><button type="button" key={v} data-active={scope===v} onClick={()=>{setScope(v);setItems(null)}}>{label}</button>)}</div></fieldset>
    {scope==="both"&&<fieldset><legend>{t[8]}</legend><div className={styles.choice}>{([["MED",t[9]],["JED",t[10]]] as const).map(([v,label])=><button type="button" key={v} data-active={firstCity===v} onClick={()=>{setFirstCity(v);setItems(null)}}>{label}</button>)}</div></fieldset>}
    <button className={styles.cta} type="button" disabled={state==="loading"} onClick={()=>void search()}>{state==="loading"?t[12]:t[11]}</button>
   </section>
   {state==="error"&&<p role="alert" className={styles.note}>{t[14]}</p>}
   {items&&items.length===0&&<p className={styles.note}>{t[13]}</p>}
   {items&&items.length>0&&<section className={styles.results}><h2>{t[16]}</h2><p>{t[20]}</p><div className={styles.list}>{items.map(item=><article key={`${item.departureDay}:${item.returnDay}`} className={styles.option}>
    <div><small>{t[17]}</small><strong>{item.departureDay}</strong><span>{item.outgoing.outbound.airline} · {item.outgoing.outbound.flight_number}</span></div>
    <div><b>{item.nights} {t[19]}</b><small>{t[18]}</small><strong>{item.returnDay}</strong><span>{(() => { const leg=item.incoming?.outbound??item.outgoing.inbound; return leg ? `${leg.origin} → ${leg.destination} · ${leg.airline} · ${leg.flight_number}` : ""; })()}</span></div>
    <button type="button" onClick={()=>choose(item)}>{t[15]}</button>
   </article>)}</div></section>}
 </main>;
}
