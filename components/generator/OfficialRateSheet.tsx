"use client";
import { useEffect, useState } from "react";
import { localizeGeneratorText } from "@/lib/generator-i18n";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { officialRatesForHotel, officialSelectedRooms, type OfficialRoomChoice, type UmrahCity } from "@/lib/journey/official-nuitee";
import type { NuiteeRoomSelection } from "@/lib/nuitee/web-quote-contract";
import type { HotelSummary, StayPlan, TravelerSelection } from "@/lib/web-package";
import styles from "./OfficialRateSheet.module.css";

/** Matches iOS Nuitee room selection: one actual rate/offer for every occupied room. */
export function OfficialRateSheet({city,hotel,stay,travelers,childAges,onConfirm,onClose}: {
 city:UmrahCity;hotel:HotelSummary;stay:StayPlan;travelers:TravelerSelection;childAges:readonly number[];
 onConfirm:(rooms:NuiteeRoomSelection[],details:HotelSummary["rooms"])=>void;onClose:()=>void;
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
   try {const rooms=officialSelectedRooms(city,hotel.id,stay,options,selected);onConfirm(rooms,options.map((choice,i)=>({id:choice.rates[selected[i]].roomId,name:choice.rates[selected[i]].roomName,maxGuests:choice.occupancy.adults+choice.occupancy.children.length,beds:null})));}
   catch(e){setError(e instanceof Error?e.message:"OFFICIAL_INCOMPLETE_RATE_SELECTION");}
 }
 return <div className={styles.backdrop} role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)onClose();}}>
   <section role="dialog" aria-modal="true" aria-label={hotel.name} className={styles.sheet}>
     <header className={styles.header}><div><small>NUITEE · {city==="makkah"?"MAKKAH":"MADINAH"}</small><h2>{hotel.name}</h2><p>{localizeGeneratorText("Выберите фактический тариф для каждого номера.",locale)}</p></div>
       <button type="button" className={styles.close} aria-label={localizeGeneratorText("Закрыть",locale)} onClick={onClose}>×</button></header>
     {loading?<div className={styles.message} role="status">{localizeGeneratorText("Проверяем наличие номеров у поставщика…",locale)}</div>:
     error?<div className={styles.message} role="alert"><p>{localizeGeneratorText("Не удалось подтвердить номера. Попробуйте снова или выберите другой отель.",locale)}</p><button type="button" onClick={()=>{setLoading(true);setError("");setAttempt(x=>x+1)}}>{localizeGeneratorText("Повторить",locale)}</button><small>{error}</small></div>:
     <div className={styles.list}>{options.map((choice,i)=><fieldset className={styles.room} key={`${hotel.id}:${i}`}><legend>{localizeGeneratorText("Номер",locale)} {i+1} · {choice.occupancy.adults} {localizeGeneratorText("взрослых",locale)}{choice.occupancy.children.length?` + ${choice.occupancy.children.length} ${localizeGeneratorText("детей",locale)}`:""}</legend>
       {choice.rates.map((rate,j)=><label key={`${rate.offerId}:${rate.roomId}:${j}`} className={styles.rate} data-active={selected[i]===j}><input type="radio" name={`official-room-${city}-${i}`} value={j} checked={selected[i]===j} onChange={()=>setSelected(prev=>prev.map((value,k)=>k===i?j:value))}/>
          <span><strong>{rate.roomName}</strong><small>{rate.mealPlan} · {rate.refundable?(localizeGeneratorText("Возвратный тариф",locale)):(localizeGeneratorText("Невозвратный тариф",locale))}</small>{rate.cancellationDescription?<small>{rate.cancellationDescription}</small>:null}</span><b>{new Intl.NumberFormat(ru?"ru-RU":"en-US",{style:"currency",currency:"USD",maximumFractionDigits:2}).format(rate.price)}</b></label>)}
     </fieldset>)}</div>}
     <footer className={styles.footer}><span>{localizeGeneratorText("Стоимость пакета пересчитывается PackageEngine после выбора.",locale)}</span><button type="button" disabled={loading||!!error||options.length!==travelers.rooms} onClick={confirm}>{localizeGeneratorText("Подтвердить номера",locale)}</button></footer>
   </section>
 </div>;
}
