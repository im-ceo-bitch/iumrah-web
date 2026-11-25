"use client";
import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useSiteLocale } from "./SiteLocaleProvider";
import { consentKey, createAnalytics, getConsent, screenForPath, setConsent } from "@/lib/analytics/client";
const change = "iumrah:analytics-consent";
function subscribe(fn: () => void) {
  const storage = (e: StorageEvent) => { if (e.key === consentKey || e.key === null) fn(); };
  window.addEventListener("storage",storage);window.addEventListener(change,fn);
  return () => {window.removeEventListener("storage",storage);window.removeEventListener(change,fn);};
}
let tracker: ReturnType<typeof createAnalytics> = null;
const copy = {
 ru: ["Аналитика сайта", "Разрешить обезличенный учёт посещений? Мы используем случайный ID браузера и приблизительную географию сети, без данных бронирований и GPS.","Разрешить","Не сейчас","Настройки аналитики","Отключить"],
 uz: ["Sayt tahlili", "Tashriflar tahliliga rozimisiz? Tasodifiy brauzer ID va taxminiy tarmoq joylashuvi, bron ma’lumotlari va GPSsiz.","Ruxsat berish","Hozir emas","Tahlil sozlamalari","O‘chirish"],
 "uz-Cyrl": ["Сайт таҳлили", "Ташрифлар таҳлилига розимисиз? Тасодифий браузер ID ва тахминий тармоқ жойлашуви, брон маълумотлари ва GPSсиз.","Рухсат бериш","Ҳозир эмас","Таҳлил созламалари","Ўчириш"],
 en: ["Website analytics", "Allow pseudonymous visit analytics? We use a random browser ID and approximate network location, without booking data or GPS.","Allow","Not now","Analytics settings","Disable"],
 tr: ["Site analitiği", "Ziyaret analitiğine izin verilsin mi? Rastgele tarayıcı kimliği ve yaklaşık ağ konumu kullanılır; rezervasyon verisi ve GPS kullanılmaz.","İzin ver","Şimdi değil","Analitik ayarları","Kapat"],
 id: ["Analitik situs", "Izinkan analitik kunjungan? Kami menggunakan ID browser acak dan lokasi jaringan perkiraan, tanpa data pemesanan atau GPS.","Izinkan","Nanti","Pengaturan analitik","Nonaktifkan"],
 ms: ["Analitik laman", "Benarkan analitik lawatan? Kami menggunakan ID pelayar rawak dan lokasi rangkaian anggaran, tanpa data tempahan atau GPS.","Benarkan","Bukan sekarang","Tetapan analitik","Nyahaktifkan"]
} as const;
export function AnalyticsConsent() {
 const path=usePathname();const {locale}=useSiteLocale();const words=copy[locale as keyof typeof copy] || copy.en;
 const consent=useSyncExternalStore(subscribe,getConsent,()=>"pending");
 useEffect(()=>{
   if(consent!=="yes") return;
   tracker=createAnalytics();
   return ()=>{tracker?.stop();tracker=null;};
 },[consent]);
 useEffect(()=>{if(consent==="yes") tracker?.screen(screenForPath(path));},[path,consent]);
 function choose(value:"yes"|"no") {if(value==="no"){tracker?.stop();tracker=null;}setConsent(value);window.dispatchEvent(new Event(change));}
 if(consent==="pending") return null;
 return <section aria-label={words[0]} style={{maxWidth:900,margin:"12px auto",padding:"12px 18px",fontSize:13}}>
   {consent==="" ? <><strong>{words[0]}</strong><p>{words[1]}</p></> : <span>{words[4]} · </span>}
   {consent!=="yes" && <button type="button" onClick={()=>choose("yes")} style={{padding:8,textDecoration:"underline"}}>{words[2]}</button>}
   {consent!=="no" && <button type="button" onClick={()=>choose("no")} style={{padding:8,textDecoration:"underline"}}>{consent==="yes"?words[5]:words[3]}</button>}
 </section>;
}
