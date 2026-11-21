"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { tripStatusLabel } from "@/lib/guest-trip-status";
import styles from "./PublicTrip.module.css";
import { bookmarkSharedTrip, readSharedBookmarks } from "@/lib/saved-shared-trips";

type Flight = { airline: string | null; number: string | null; origin: string | null; destination: string | null; departureAt: string | null; arrivalAt: string | null };
type Hotel = { city: "makkah" | "madinah"; name: string; room: string | null; checkin: string | null; checkout: string | null; nights: number | null; hotelId: string | null };
type SharedTrip = {
  schemaVersion: number; status: string;
  dates: {start: string | null; end: string | null};
  hotels: Hotel[];
  flights: {outbound: Flight; inbound: Flight};
  services: {guide: boolean; makkahZiyarat: boolean; madinahZiyarat: boolean; meals: boolean; esim: boolean};
  documents: {visa: {status: string; type: string | null; generalRulesOnly: boolean}; flightTickets: {status: string}};
  permissions: {viewer: true; canManage: false};
};
const UI = {
 ru: ["Общая поездка", "Индивидуальная Умра", "Только просмотр", "Данные поездки обновляются из iumrah", "Ссылка недействительна или была отключена владельцем", "Авиабилеты", "Туда", "Обратно", "Рейс", "Отели", "Мекка", "Медина", "Номер", "Документы", "Виза", "Готова", "Ожидает подтверждения", "Туристическая виза", "Общие визовые условия зависят от гражданства и выданного документа.", "Билеты выписаны", "Услуги", "Персональный гид", "Зияраты в Мекке", "Зияраты в Медине", "Питание", "eSIM", "Собрать такую же Умру", "Моя поездка", "Управление и персональные документы доступны только владельцу.", "Обновить", "Бронирование", "Нет доступных сведений", "Готовим поездку", "Туристическая мультивиза", "Вылет", "Прилёт", "Местное время аэропорта"],
 en: ["Shared trip", "Individual Umrah", "View only", "Trip details are updated by iumrah", "This share link is unavailable or was revoked", "Flights", "Outbound", "Return", "Flight", "Hotels", "Makkah", "Madinah", "Room", "Documents", "Visa", "Ready", "Awaiting confirmation", "Tourist visa", "Visa rules depend on citizenship and the issued document.", "Tickets issued", "Services", "Personal guide", "Makkah ziyarat", "Madinah ziyarat", "Meals", "eSIM", "Build a similar Umrah", "My trips", "Booking controls and personal documents are available to the owner only.", "Refresh", "Booking", "No information available", "Preparing your trip", "Multiple-entry tourist visa", "Departure", "Arrival", "Airport local time"],
 uz: ["Ulashilgan safar", "Individual Umra", "Faqat ko‘rish", "Safar ma’lumotlari iumrah orqali yangilanadi", "Havola mavjud emas yoki egasi tomonidan o‘chirilgan", "Reyslar", "Borish", "Qaytish", "Reys", "Mehmonxonalar", "Makka", "Madina", "Xona", "Hujjatlar", "Viza", "Tayyor", "Tasdiq kutilmoqda", "Turistik viza", "Viza qoidalari fuqarolik va berilgan hujjatga bog‘liq.", "Chiptalar chiqarilgan", "Xizmatlar", "Shaxsiy gid", "Makkadagi ziyoratlar", "Madinadagi ziyoratlar", "Ovqatlanish", "eSIM", "Shunga o‘xshash Umra yaratish", "Safarlarim", "Bronni boshqarish va shaxsiy hujjatlar faqat egasiga tegishli.", "Yangilash", "Bron", "Ma’lumot yo‘q", "Safar tayyorlanmoqda", "Ko‘p martalik turistik viza", "Uchish", "Qo‘nish", "Aeroport mahalliy vaqti"],
 "uz-Cyrl": ["Улашилган сафар", "Индивидуал Умра", "Фақат кўриш", "Сафар маълумотлари iumrah орқали янгиланади", "Ҳавола мавжуд эмас ёки эгаси ўчирган", "Рейслар", "Бориш", "Қайтиш", "Рейс", "Меҳмонхоналар", "Макка", "Мадина", "Хона", "Ҳужжатлар", "Виза", "Тайёр", "Тасдиқ кутилмоқда", "Туристик виза", "Виза қоидалари фуқаролик ва берилган ҳужжатга боғлиқ.", "Чипталар берилган", "Хизматлар", "Шахсий гид", "Макка зиёратлари", "Мадина зиёратлари", "Овқатланиш", "eSIM", "Шунга ўхшаш Умра яратиш", "Сафарларим", "Брон бошқаруви ва шахсий ҳужжатлар фақат эгасига тегишли.", "Янгилаш", "Брон", "Маълумот йўқ", "Сафар тайёрланмоқда", "Кўп марталик туристик виза", "Учиш", "Қўниш", "Аэропорт маҳаллий вақти"],
} as const;
function formatDate(value: string | null, locale: string) {
  if (!value) return "—";
  const date = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat(locale === "uz-Cyrl" ? "uz-Cyrl" : locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}
const UZ_AIRPORTS = new Set(["TAS", "FEG", "NMA", "AZN", "SKD", "BHK", "KSQ", "TMJ", "UGC", "NCU"]);
const SA_AIRPORTS = new Set(["JED", "MED", "RUH", "DMM", "TIF", "YNB"]);
function airportTimeZone(code: string | null) {
  if (code && UZ_AIRPORTS.has(code)) return "Asia/Tashkent";
  if (code && SA_AIRPORTS.has(code)) return "Asia/Riyadh";
  return "UTC";
}
function airportClock(value: string | null, code: string | null, locale: string) {
  if (!value) return "—";
  // Provider timestamps without offsets are airport-local wall time, never
  // reinterpret them using the viewer's browser timezone.
  if (!/(?:Z|[+-]\d{2}:?\d{2})$/i.test(value)) {
    const wall = value.match(/T(\d{2}:\d{2})/);
    return wall?.[1] ?? "—";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale === "uz-Cyrl" ? "uz-Cyrl" : locale, {
    hour: "2-digit", minute: "2-digit", hour12: false, timeZone: airportTimeZone(code),
  }).format(date);
}
function airportDate(value: string | null, code: string | null, locale: string) {
  if (!value) return "—";
  if (!/(?:Z|[+-]\d{2}:?\d{2})$/i.test(value)) return formatDate(value.slice(0,10), locale);
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale === "uz-Cyrl" ? "uz-Cyrl" : locale, {
    day:"numeric", month:"short", year:"numeric", timeZone: airportTimeZone(code),
  }).format(date);
}
function flightText(f: Flight, t: readonly string[]) {
  return [f.airline, f.number && `${t[8]} ${f.number}`].filter(Boolean).join(" · ");
}
function flightRoute(f: Flight) { return [f.origin, f.destination].filter(Boolean).join(" → "); }
function useHotelPhotos(hotels: Hotel[]) {
  const [photos, setPhotos] = useState<Record<string, string>>({});
  useEffect(() => {
    const controller = new AbortController();
    for (const hotel of hotels) {
      // Public Nuitee hotel details provide photos; never load rates or spend
      // flight-search quota just to show a shared trip's imagery.
      if (!hotel.hotelId || hotel.hotelId.length > 180) continue;
      void fetch(`/discovery-data/hotel?${new URLSearchParams({hotelId:hotel.hotelId,language:"en"})}`, {signal:controller.signal})
        .then(async r => r.ok ? await r.json() as {hotel?:{coverImageURL?:string; images?:string[]}} : null)
        .then(data => {
          const src = data?.hotel?.coverImageURL || data?.hotel?.images?.[0];
          if (src && /^https:\/\//i.test(src) && !controller.signal.aborted) setPhotos(p => ({...p,[hotel.city]:src}));
        }).catch(() => {});
    }
    return () => controller.abort();
  }, [hotels]);
  return photos;
}
function SharedContent({trip, t, locale, token}:{trip:SharedTrip;t:readonly string[];locale:string;token:string}) {
  const photos = useHotelPhotos(trip.hotels);
  const flights = [trip.flights.outbound,trip.flights.inbound];
  const services = [
    ["guide",21], ["makkahZiyarat",22], ["madinahZiyarat",23], ["meals",24], ["esim",25],
  ] as const;
  return <>
    <section className={styles.cover}>
      <div className={styles.coverText}><p>IUMRAH · {t[0]}</p><h1>{t[1]}</h1><span>{formatDate(trip.dates.start, locale)} — {formatDate(trip.dates.end, locale)}</span></div>
    </section>
    <div className={styles.statusRow}><span className={styles.readOnly}>◉ {t[2]}</span><strong>{tripStatusLabel(trip.status, locale) || t[32]}</strong></div>
    <p className={styles.description}>{t[3]}</p>
    <section className={styles.section}><h2>{t[5]}</h2>
      <div className={styles.grid}>{flights.map((flight, i) => <article key={i} className={styles.card}>
        <small>{t[i===0?6:7]}</small><strong>{flightRoute(flight)||t[31]}</strong>
        <p>{flightText(flight,t)||t[31]}</p>
        <div className={styles.flightTimeline}>
          <div><small>{t[34]} · {flight.origin||"—"}</small><strong>{airportClock(flight.departureAt,flight.origin,locale)}</strong><span>{airportDate(flight.departureAt,flight.origin,locale)}</span></div>
          <div><small>{t[35]} · {flight.destination||"—"}</small><strong>{airportClock(flight.arrivalAt,flight.destination,locale)}</strong><span>{airportDate(flight.arrivalAt,flight.destination,locale)}</span></div>
        </div>
        <small>{t[36]}</small>
      </article>)}</div>
    </section>
    <section className={styles.section}><h2>{t[9]}</h2><div className={styles.grid}>
      {trip.hotels.map((hotel,i) => <article className={styles.hotel} key={hotel.city+String(i)}>
        <div className={styles.hotelImage}>
          {photos[hotel.city] ? /* Only public supplier URLs validated as HTTPS. */
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photos[hotel.city]} alt={hotel.name} loading="lazy" referrerPolicy="no-referrer"/> :
            <div className={styles.hotelPlaceholder} aria-hidden="true">{hotel.city === "makkah" ? "MAKKAH" : "MADINAH"}</div>}
        </div>
        <div className={styles.hotelBody}><small>{t[hotel.city==="makkah"?10:11]}</small>
          <h3>{hotel.name}</h3>{hotel.room&&<p>{t[12]} · {hotel.room}</p>}
          <p>{formatDate(hotel.checkin,locale)} — {formatDate(hotel.checkout,locale)}</p>
        </div>
      </article>)}
      {trip.hotels.length===0&&<p>{t[31]}</p>}
      </div></section>
    <section className={styles.section}><h2>{t[13]}</h2>
      <div className={styles.grid}>
        <article className={styles.card}><small>{t[14]}</small><strong>{trip.documents.visa.status==="ready"?t[15]:t[16]}</strong>
          {trip.documents.visa.status==="ready"&&<p>{trip.documents.visa.type==="tourist_multiple"?t[33]:trip.documents.visa.type==="tourist"?t[17]:trip.documents.visa.type}</p>}
          <p>{t[18]}</p>
        </article>
        <article className={styles.card}><small>{t[5]}</small><strong>{trip.documents.flightTickets.status==="ready"?t[19]:t[16]}</strong></article>
      </div>
    </section>
    <section className={styles.section}><h2>{t[20]}</h2><div className={styles.serviceList}>
      {services.filter(([key])=>trip.services[key]).map(([key,index])=><span key={key}>✓ {t[index]}</span>)}
    </div></section>
    <div className={styles.footer}><p>🔒 {t[28]}</p><div className={styles.footerLinks}>
      <Link className={styles.cta} href={`/generator?${new URLSearchParams({shared:token})}`}>{t[26]}</Link>
      <Link className={styles.secondary} href="/account">{t[27]}</Link>
    </div></div>
  </>;
}
export function PublicTrip({token}:{token:string}) {
  const {locale}=useSiteLocale();
  const t: readonly string[] = UI[locale as keyof typeof UI] ?? UI.en;
  const [trip,setTrip]=useState<SharedTrip|null>(null);
  const [bookmarked,setBookmarked]=useState(false);
  const [state,setState]=useState<"loading"|"ready"|"error">("loading");
  const [revision,setRevision]=useState(0);
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") setRevision(n => n + 1);
    }, 90000);
    return () => window.clearInterval(interval);
  }, []);
  useEffect(() => {
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return;
    const controller=new AbortController();
    void fetch(`/api/package/shares/${encodeURIComponent(token)}`, {signal:controller.signal,cache:"no-store"})
      .then(async r=>r.ok? await r.json() as {ok?:boolean;trip?:SharedTrip}: null)
      .then(result=> { if(controller.signal.aborted)return; if(result?.ok && result.trip?.permissions?.viewer===true && result.trip.permissions.canManage===false) {setTrip(result.trip);setBookmarked(readSharedBookmarks().some(item=>item.token===token));setState("ready");} else setState("error"); })
      .catch(()=>{ if(!controller.signal.aborted)setState("error"); });
    return ()=>controller.abort();
  },[token,revision]);
  return <main className={styles.page}>
    {state==="loading"&&/^[A-Za-z0-9_-]{43}$/.test(token)?<div className={styles.loading} role="status">{t[32]}…</div>:
    state==="error"||!trip?<div className={styles.loading}><h1>{t[4]}</h1><Link href="/">iumrah</Link></div>:
    <><SharedContent trip={trip} t={t} locale={locale} token={token}/><div className={styles.publicActions}><button type="button" disabled={bookmarked} onClick={()=>{if(bookmarkSharedTrip(token,trip.dates))setBookmarked(true)}}>{bookmarked?({ru:"Предложение сохранено",en:"Offer saved",uz:"Taklif saqlandi","uz-Cyrl":"Таклиф сақланди"}[locale as "ru"|"en"|"uz"|"uz-Cyrl"]??"Offer saved"):({ru:"Сохранить предложение",en:"Save offer",uz:"Taklifni saqlash","uz-Cyrl":"Таклифни сақлаш"}[locale as "ru"|"en"|"uz"|"uz-Cyrl"]??"Save offer")}</button></div><button type="button" className={styles.refresh} onClick={()=>{setState("loading");setRevision(v=>v+1)}}>{t[29]}</button></>}
  </main>;
}
