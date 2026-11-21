"use client";
import { useEffect, useState } from "react";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { officialRatesForHotel, officialSelectedRooms, type OfficialRoomChoice, type UmrahCity } from "@/lib/journey/official-nuitee";
import type { NuiteeRoomSelection } from "@/lib/nuitee/web-quote-contract";
import type { HotelSummary, StayPlan, TravelerSelection } from "@/lib/web-package";
import styles from "./OfficialRateSheet.module.css";

/** Matches iOS Nuitee room selection: one actual rate/offer for every occupied room. */
export function OfficialRateSheet({city,hotel,stay,travelers,childAges,onConfirm,onClose}: {
 city:UmrahCity;hotel:HotelSummary;stay:StayPlan;travelers:TravelerSelection;childAges:readonly number[];
 onConfirm:(rooms:NuiteeRoomSelection[])=>void;onClose:()=>void;
}) {
 const {locale}=useSiteLocale();
 const ru=locale==="ru"||locale==="uz-Cyrl";
 const [options,setOptions]=useState<OfficialRoomChoice[]>([]);
 const [selected,setSelected]=useState<number[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const [attempt,setAttempt]=useState(0);
 useEffect(()=>{
   const controller=new AbortController();
   void officialRatesForHotel(city,hotel.id,stay,travelers,childAges,controller.signal)
     .then(items=>{if(!controller.signal.aborted){setOptions(items);setSelected(items.map(()=>0));setError("");setLoading(false);}})
     .catch(e=>{if(!controller.signal.aborted){setOptions([]);setError(e instanceof Error?e.message:"NUITEE_RATES_UNAVAILABLE");setLoading(false);}});
   return ()=>controller.abort();
 },[city,hotel.id,stay,travelers,childAges,attempt]);
 function confirm(){
   try {onConfirm(officialSelectedRooms(city,hotel.id,stay,options,selected));}
   catch(e){setError(e instanceof Error?e.message:"OFFICIAL_INCOMPLETE_RATE_SELECTION");}
 }
 return <div className={styles.backdrop} role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)onClose();}}>
   <section role="dialog" aria-modal="true" aria-label={hotel.name} className={styles.sheet}>
     <header className={styles.header}><div><small>NUITEE · {city==="makkah"?"MAKKAH":"MADINAH"}</small><h2>{hotel.name}</h2><p>{ru?"Выберите фактический тариф для каждого номера.":"Choose a live rate for each room."}</p></div>
       <button type="button" className={styles.close} aria-label={ru?"Закрыть":"Close"} onClick={onClose}>×</button></header>
     {loading?<div className={styles.message} role="status">{ru?"Проверяем наличие номеров у поставщика…":"Checking live room availability…"}</div>:
     error?<div className={styles.message} role="alert"><p>{ru?"Не удалось подтвердить номера. Попробуйте снова или выберите другой отель.":"Could not verify rooms. Try again or choose another hotel."}</p><button type="button" onClick={()=>{setLoading(true);setError("");setAttempt(x=>x+1)}}>{ru?"Повторить":"Retry"}</button><small>{error}</small></div>:
     <div className={styles.list}>{options.map((choice,i)=><fieldset className={styles.room} key={`${hotel.id}:${i}`}><legend>{ru?"Номер":"Room"} {i+1} · {choice.occupancy.adults} {ru?"взрослых":"adults"}{choice.occupancy.children.length?` + ${choice.occupancy.children.length} ${ru?"детей":"children"}`:""}</legend>
       {choice.rates.map((rate,j)=><label key={`${rate.offerId}:${rate.roomId}:${j}`} className={styles.rate} data-active={selected[i]===j}><input type="radio" name={`official-room-${city}-${i}`} value={j} checked={selected[i]===j} onChange={()=>setSelected(prev=>prev.map((value,k)=>k===i?j:value))}/>
          <span><strong>{rate.roomName}</strong><small>{rate.mealPlan} · {rate.refundable?(ru?"Возвратный тариф":"Refundable"):(ru?"Невозвратный тариф":"Non-refundable")}</small>{rate.cancellationDescription?<small>{rate.cancellationDescription}</small>:null}</span><b>{new Intl.NumberFormat(ru?"ru-RU":"en-US",{style:"currency",currency:"USD",maximumFractionDigits:2}).format(rate.price)}</b></label>)}
     </fieldset>)}</div>}
     <footer className={styles.footer}><span>{ru?"Стоимость пакета пересчитывается PackageEngine после выбора.":"Your final package price is confirmed by PackageEngine."}</span><button type="button" disabled={loading||!!error||options.length!==travelers.rooms} onClick={confirm}>{ru?"Подтвердить номера":"Confirm rooms"}</button></footer>
   </section>
 </div>;
}
