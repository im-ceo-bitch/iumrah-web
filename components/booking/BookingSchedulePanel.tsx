"use client";

import { useCallback, useEffect, useState } from "react";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import styles from "./BookingSectionTabs.module.css";

type ScheduleEntry = { id:string; dateLocal:string; timeLocal:string|null; endTimeLocal:string|null; title:string; subtitle?:string; location?:string; notes?:string };
const copy={
 ru:{heading:"Расписание поездки",body:"Только подтверждённые пункты расписания из вашего бронирования.",refresh:"Обновить расписание",loading:"Загружаем расписание…",empty:"Расписание появится после подтверждения деталей поездки.",error:"Расписание пока недоступно. Попробуйте позже."},
 en:{heading:"Trip schedule",body:"Only confirmed itinerary entries from your booking.",refresh:"Refresh schedule",loading:"Loading itinerary…",empty:"Your schedule will appear when the journey details are confirmed.",error:"The schedule is unavailable. Please try later."},
 uz:{heading:"Safar jadvali",body:"Broningizdagi tasdiqlangan safar bandlari.",refresh:"Jadvalni yangilash",loading:"Jadval yuklanmoqda…",empty:"Jadval safar ma’lumotlari tasdiqlangandan keyin paydo bo‘ladi.",error:"Jadval hozircha mavjud emas."},
 "uz-Cyrl":{heading:"Сафар жадвали",body:"Бронингиздаги тасдиқланган сафар бандлари.",refresh:"Жадвални янгилаш",loading:"Жадвал юкланмоқда…",empty:"Жадвал сафар маълумотлари тасдиқлангач пайдо бўлади.",error:"Жадвал ҳозирча мавжуд эмас."},
} as const;
export function BookingSchedulePanel({id,token}:{id:string;token:string}){
 const {locale}=useSiteLocale();const t=copy[locale as keyof typeof copy]??copy.en;
 const [entries,setEntries]=useState<ScheduleEntry[]|null>(null);
 const [busy,setBusy]=useState(false);const [error,setError]=useState(false);
 const refresh=useCallback(async(signal?:AbortSignal)=>{
  setBusy(true);setError(false);
  try{
   const response=await fetch(`/api/package/booking/${encodeURIComponent(id)}/itinerary?lang=${encodeURIComponent(locale)}`,{headers:{"x-booking-token":token},cache:"no-store",signal});
   if(!response.ok)throw Error("ITINERARY_NOT_AVAILABLE");
   const body=await response.json() as {items?:ScheduleEntry[]};
   if(!Array.isArray(body.items))throw Error("INVALID_ITINERARY");
   if(!signal?.aborted)setEntries(body.items);
  }catch{if(!signal?.aborted)setError(true);}
  finally{if(!signal?.aborted)setBusy(false);}
 },[id,token,locale]);
 useEffect(()=>{const controller=new AbortController();const handle=window.setTimeout(()=>void refresh(controller.signal),0);return()=>{window.clearTimeout(handle);controller.abort();};},[refresh]);
 return <section className={styles.schedule}><header><span>IUMRAH · ITINERARY</span><h2>{t.heading}</h2><p>{t.body}</p></header>
  <button type="button" className={styles.refresh} onClick={()=>void refresh()} disabled={busy}>{busy?t.loading:t.refresh}</button>
  {error&&<p role="alert">{t.error}</p>}
  {entries?.length===0&&<p>{t.empty}</p>}
  {entries?.length?<ol className={styles.timeline}>{entries.map(item=><li key={item.id} className={styles.entry}><time>{[item.dateLocal,item.timeLocal].filter(Boolean).join(" · ")}{item.endTimeLocal?` – ${item.endTimeLocal}`:""}</time><strong>{item.title}</strong>{item.subtitle&&<p>{item.subtitle}</p>}{item.location&&<small>{item.location}</small>}{item.notes&&<p>{item.notes}</p>}</li>)}</ol>:null}
 </section>;
}
