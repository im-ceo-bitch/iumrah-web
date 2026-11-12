"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Symbol } from "@/components/design/Symbol";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { isBookableDeparture } from "@/lib/flights/validity";
import { localizePhrase } from "@/lib/web-locale-bridge";
import styles from "./HomeNative.module.css";

type Copy = [string, string, string, string];
type Leg = { origin: string; destination: string; departure_at: string; stops: number; cabin_class?: string };
type Option = { outbound: Leg; inbound?: Leg | null };
const AIRPORTS = [["TAS","Ташкент","Tashkent","Toshkent","Тошкент"],["FEG","Фергана","Fergana","Farg‘ona","Фарғона"],["NMA","Наманган","Namangan","Namangan","Наманган"],["AZN","Андижан","Andijan","Andijon","Андижон"],["SKD","Самарканд","Samarkand","Samarqand","Самарқанд"],["BHK","Бухара","Bukhara","Buxoro","Бухоро"],["KSQ","Карши","Karshi","Qarshi","Қарши"],["TMJ","Термез","Termez","Termiz","Термиз"],["UGC","Ургенч","Urgench","Urganch","Урганч"],["NCU","Нукус","Nukus","Nukus","Нукус"]];
export function useHomeCopy() {
  const { locale } = useSiteLocale();
  const index = { ru: 0, en: 1, uz: 2, "uz-Cyrl": 3, tr: 1, id: 1, ms: 1 }[locale];
  return { locale, index, tr: (s: Copy) => localizePhrase(s[index], locale) };
}
const dateOnly = (value: string) => value?.slice(0, 10) ?? "";

export function HomeJourneySearch() {
  const { tr, index, locale } = useHomeCopy();
  const router = useRouter();
  const [expanded, setExpanded] = useState(true);
  const [headline, setHeadline] = useState(0);
  const [origin, setOrigin] = useState("TAS");
  const [scope, setScope] = useState<"both" | "makkah">("both");
  const [destination, setDestination] = useState("JED");
  const [options, setOptions] = useState<Option[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [retry, setRetry] = useState(0);
  const [departure, setDeparture] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [cabin, setCabin] = useState("economy");
  const [passengers, setPassengers] = useState(false);
  const headlines = [tr(["Ваша умра. Ваш путь.","Your Umrah. Your way.","Umrangiz. O‘z yo‘lingiz.","Умрангиз. Ўз йўлингиз."]),tr(["Вместе с близкими.","Together with those you love.","Yaqinlaringiz bilan birga.","Яқинларингиз билан бирга."]),tr(["Всё путешествие — в одном месте.","Your entire journey. One place.","Butun safar bir joyda.","Бутун сафар бир жойда."])];
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const timer = window.setInterval(() => { if (!document.hidden) setHeadline(n => (n + 1) % 3); }, 5000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/storefront/published-flights?origin=${origin}`, { signal: controller.signal, cache: "no-store" })
      .then(async response => { const body = await response.json(); if (!response.ok || !body.ok || !Array.isArray(body.options)) throw new Error("board"); if (!controller.signal.aborted) { setOptions(body.options); setStatus("ready"); } })
      .catch(() => { if (!controller.signal.aborted) { setOptions([]); setStatus("error"); } });
    return () => controller.abort();
  }, [origin, retry]);
  const legs = useMemo(() => options.flatMap(item => [item.outbound, ...(item.inbound ? [item.inbound] : [])]).filter(leg => leg && leg.stops === 0 && /^\d{4}-\d{2}-\d{2}$/.test(dateOnly(leg.departure_at)) && isBookableDeparture(leg.departure_at, leg.origin) && (!leg.cabin_class || leg.cabin_class.toLowerCase() === cabin)), [options, cabin]);
  const outboundDates = [...new Set(legs.filter(leg => leg.origin === origin && leg.destination === destination).map(leg => dateOnly(leg.departure_at)))].sort();
  const start = outboundDates.includes(departure) ? departure : outboundDates[0] ?? "";
  const returnDates = [...new Set(legs.filter(leg => leg.destination === origin && (scope === "both" ? ["JED","MED"].includes(leg.origin) : leg.origin === "JED") && dateOnly(leg.departure_at) > start).map(leg => dateOnly(leg.departure_at)))].sort();
  const end = returnDates.includes(returnDate) ? returnDate : returnDates[0] ?? "";
  const ready = status === "ready" && !!start && !!end;
  const labelDate = (value: string) => new Intl.DateTimeFormat(locale === "uz-Cyrl" ? "uz-Cyrl" : locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));
  function resetDates() { setDeparture(""); setReturnDate(""); }
  function search() {
    if (!ready) return;
    const params = new URLSearchParams({ mode: "recommended", origin, destination, scope, departure: start, returnDate: end, adults: String(adults), children: String(children), infants: String(infants), cabin });
    setExpanded(false); router.push(`/flights?${params}`);
  }
  return <section className={styles.search} aria-label={tr(["Поиск поездки","Journey search","Safar qidiruvi","Сафар қидируви"])}>
    <button className={styles.summary} type="button" onClick={() => setExpanded(v => !v)} aria-expanded={expanded}><span><b>{headlines[headline]}</b>{!expanded && <small>{origin} · {start ? labelDate(start) : "—"}</small>}</span><Symbol name="chevronDown" size={19} className={expanded ? styles.rotated : undefined} /></button>
    {expanded && <div className={styles.fields}>
      <label className={styles.field}><Symbol name="airplane" size={23}/><span><small>{tr(["Аэропорт вылета","Departure airport","Jo‘nash aeroporti","Жўнаш аэропорти"])}</small><select value={origin} onChange={e => { setStatus("loading"); setOptions([]); setOrigin(e.target.value); resetDates(); }}>{AIRPORTS.map(airport => <option key={airport[0]} value={airport[0]}>{airport[index + 1]} · {airport[0]}</option>)}</select></span></label>
      <div className={styles.group}><div className={styles.segment}><button type="button" aria-pressed={scope === "makkah"} onClick={() => { setScope("makkah"); setDestination("JED"); resetDates(); }}>{tr(["Только Мекка","Makkah only","Faqat Makka","Фақат Макка"])}</button><button type="button" aria-pressed={scope === "both"} onClick={() => { setScope("both"); resetDates(); }}>{tr(["Мекка + Медина","Makkah + Madinah","Makka + Madina","Макка + Мадина"])}</button></div><small>{tr(["Маршрут умры","Your Umrah route","Umra yo‘nalishi","Умра йўналиши"])}</small></div>
      {scope === "both" && <div className={styles.group}><div className={styles.segment}><button type="button" aria-pressed={destination === "JED"} onClick={() => { setDestination("JED"); resetDates(); }}>{tr(["Джидда","Jeddah","Jidda","Жидда"])}</button><button type="button" aria-pressed={destination === "MED"} onClick={() => { setDestination("MED"); resetDates(); }}>{tr(["Медина","Madinah","Madina","Мадина"])}</button></div><small>{tr(["Первый аэропорт прилёта","First arrival airport","Birinchi kelish aeroporti","Биринчи келиш аэропорти"])}</small></div>}
      <div className={styles.dates}><label><small>{tr(["Вылет","Departure","Uchish","Учиш"])}</small><select disabled={!outboundDates.length} value={start} onChange={e => { setDeparture(e.target.value); setReturnDate(""); }}><option value="" disabled>—</option>{outboundDates.map(date => <option key={date} value={date}>{labelDate(date)}</option>)}</select></label><Symbol name="arrowRight" size={18}/><label><small>{tr(["Обратно","Return","Qaytish","Қайтиш"])}</small><select disabled={!returnDates.length} value={end} onChange={e => setReturnDate(e.target.value)}><option value="" disabled>—</option>{returnDates.map(date => <option key={date} value={date}>{labelDate(date)}</option>)}</select></label></div>
      <button className={styles.field} type="button" onClick={() => setPassengers(v => !v)} aria-expanded={passengers}><Symbol name="people" size={22}/><span><small>{tr(["Паломники","Travelers","Ziyoratchilar","Зиёратчилар"])}</small><b>{adults + children + infants} · {cabin === "business" ? tr(["Бизнес","Business","Biznes","Бизнес"]) : tr(["Эконом","Economy","Ekonom","Эконом"])}</b></span><Symbol name="chevronRight" size={17}/></button>
      {passengers && <div className={styles.passengers}>{([{name:tr(["Взрослые","Adults","Kattalar","Катталар"]),value:adults,min:1,max:9,change:(n:number)=>{setAdults(n);setInfants(v=>Math.min(v,n));}},{name:tr(["Дети","Children","Bolalar","Болалар"]),value:children,min:0,max:8,change:setChildren},{name:tr(["Младенцы","Infants","Chaqaloqlar","Чақалоқлар"]),value:infants,min:0,max:adults,change:setInfants}]).map(row=><div key={row.name}><span>{row.name}</span><button type="button" disabled={row.value<=row.min} onClick={()=>row.change(row.value-1)} aria-label={`${row.name} −`}>−</button><b>{row.value}</b><button type="button" disabled={row.value>=row.max} onClick={()=>row.change(row.value+1)} aria-label={`${row.name} +`}>+</button></div>)}<label>{tr(["Класс","Cabin","Klass","Класс"])}<select value={cabin} onChange={e=>setCabin(e.target.value)}><option value="economy">{tr(["Эконом","Economy","Ekonom","Эконом"])}</option><option value="business">{tr(["Бизнес","Business","Biznes","Бизнес"])}</option></select></label></div>}
      <button className={styles.cta} type="button" onClick={search} disabled={!ready}>{tr(["Найти авиабилеты","Find flights","Reyslarni topish","Рейсларни топиш"])}</button>
      <div className={styles.status} aria-live="polite">{status === "loading" ? tr(["Загружаем опубликованные рейсы…","Loading published flights…","Reyslar yuklanmoqda…","Рейслар юкланмоқда…"]) : status === "error" ? <button type="button" onClick={()=>{setStatus("loading");setRetry(n=>n+1);}}>{tr(["Не удалось загрузить рейсы. Повторить","Unable to load flights. Retry","Reyslar yuklanmadi. Qayta urinish","Рейслар юкланмади. Қайта уриниш"])}</button> : !ready ? tr(["Нет опубликованной пары рейсов. Измените маршрут.","No published flight pair. Change the route.","Reys juftligi yo‘q. Yo‘nalishni o‘zgartiring.","Рейс жуфтлиги йўқ. Йўналишни ўзгартиринг."]) : tr(["Даты из базы iumrah","Dates from the iumrah database","iumrah bazasidagi sanalar","iumrah базасидаги саналар"])}</div>
    </div>}
  </section>;
}
export function HomeHelpCard() {
  const { tr } = useHomeCopy();
  const [open, setOpen] = useState(true);
  return <section className={styles.help}><button type="button" className={styles.summary} onClick={()=>setOpen(v=>!v)} aria-expanded={open}><b>{tr(["Что делать сейчас","What to do now","Hozir nima qilish kerak","Ҳозир нима қилиш керак"])}</b><Symbol name="chevronDown" size={18}/></button>{open && <div className={styles.helpCopy}><strong>{tr(["Начните с маршрута","Start with your route","Safar yo‘nalishidan boshlang","Сафар ёъналишидан бошланг"])}</strong><p>{tr(["Раскройте поиск: укажите аэропорт вылета, маршрут, даты и пассажиров. Нажмите «Найти авиабилеты», чтобы перейти к выбору перелётов.","Expand search and choose your departure airport, route, dates and travelers. Tap Find flights to choose your flights.","Qidiruvni ochib, jo‘nash aeroporti, yo‘nalish, sanalar va yo‘lovchilarni belgilang. Parvozlarni tanlash uchun «Reyslarni topish» tugmasini bosing.","Қидирувни очиб, жўнаш аэропорти, ёъналиш, саналар ва ёъловчиларни белгиланг. Парвозларни танлаш учун «Рейсларни топиш» тугмасини босинг."])}</p></div>}</section>;
}
