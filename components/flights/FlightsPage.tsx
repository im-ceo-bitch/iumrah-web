"use client";

import { localizePhrase } from "@/lib/web-locale-bridge";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { PlatformMediaNav } from "@/components/platform/PlatformMediaNav";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { Airport } from "@/lib/airports/types";
import {
  addDays, airlineName, arrivalTime, aviasalesUrl, dateKey, displayDate, displayMoney,
  durationText, isDirect, isLowFare, isoDay, mergeCalendarFares, visibleDateOffers, timeOf,
  type CalendarFare, type FlightDataResponse, type FlightOffer, type RecommendedFlight, type RecommendationLeg,
} from "@/lib/flights/discovery";
import { localizedDate } from "@/lib/ui-dates";
import { isBookableDeparture } from "@/lib/flights/validity";
import { flightTicketHref } from "@/lib/flights/ticket-url";
import { parseHomeSearch } from "@/lib/home-search-handoff";
import styles from "./FlightsPage.module.css";

type Modal = "origin" | "destination" | "calendar" | "passengers" | "filters" | "airlines" | "graph" | "favorites" | null;
type FlightMode = "global" | "recommended";
type Scope = "makkah" | "both";
const CITIES: Record<string, [string, string, string, string]> = {
  TAS: ["Ташкент", "Tashkent", "Toshkent", "Тошкент"], JED: ["Джидда", "Jeddah", "Jidda", "Жидда"],
  MED: ["Медина", "Madinah", "Madina", "Мадина"], SKD: ["Самарканд", "Samarkand", "Samarqand", "Самарқанд"],
  BHK: ["Бухара", "Bukhara", "Buxoro", "Бухоро"], FEG: ["Фергана", "Fergana", "Farg‘ona", "Фарғона"],
  NMA: ["Наманган", "Namangan", "Namangan", "Наманган"], UGC: ["Ургенч", "Urgench", "Urganch", "Урганч"],
};
const FAVORITES_KEY = "iumrah.flights.favorites.web.v1";
const PICKED_KEY = "iumrah.flights.selected.web.v1";
const GENERATOR_KEY = "iumrah.flights.generator.selection.v1";
const dateLocale = { ru: "ru-RU", en: "en-US", uz: "uz-Latn-UZ", "uz-Cyrl": "uz-Cyrl-UZ", tr: "tr-TR", id: "id-ID", ms: "ms-MY" } as const;
function toLocalDate(value: string) { return new Date(`${value.slice(0, 10)}T12:00:00`); }
function shiftMonth(month: string, delta: number) {
  const [year, number] = month.split("-").map(Number);
  return isoDay(new Date(year, number - 1 + delta, 1)).slice(0, 7);
}
function initialDay(offset: number) { return isoDay(addDays(new Date(), offset)); }
function airlineLogo(code: string) { return /^[A-Z0-9]{2}$/.test(code.toUpperCase()) ? `https://www.gstatic.com/flights/airline_logos/70px/${code.toUpperCase()}.png` : null; }
function AirlineMark({ code, size = 42 }: { code: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  const url = airlineLogo(code);
  return <span className={styles.airlineMark} style={{ width: size, height: size, borderRadius: Math.round(size * 0.28) }}>
    {url && !failed ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={url} alt="" onError={() => setFailed(true)} loading="lazy" />
    ) : <b>{code || <Symbol name="airplane" size={17} />}</b>}
  </span>;
}
function Glyph({ name, size = 18 }: { name: SymbolName; size?: number }) { return <Symbol name={name} size={size} />; }

function FlightTimeline({ origin, destination, departure, arrival, minutes, stops, language, dateLanguage }: {
  origin: string; destination: string; departure: string; arrival?: string; minutes: number; stops: number; language: (strings: [string, string, string, string]) => string; dateLanguage: string;
}) {
  return <div className={styles.timeline}>
    <div className={styles.timelineAirport}><strong>{timeOf(departure)}</strong><span>{origin}</span><small>{departure ? displayDate(departure, dateLanguage) : ""}</small></div>
    <div className={styles.timelineMiddle}>
      <small>{durationText(minutes, dateLanguage)}</small>
      <span className={styles.flightLine}><i /><Glyph name="airplane" size={12} /><i /></span>
      <small className={stops === 0 ? styles.greenText : ""}>{stops < 0 ? "—" : stops === 0 ? language(["Прямой", "Non-stop", "To‘g‘ri", "Тўғри"]) : `${stops} ${language(["перес.", "stops", "tranzit", "транзит"])}`}</small>
    </div>
    <div className={`${styles.timelineAirport} ${styles.alignRight}`}><strong>{arrival ?? arrivalTime(departure, minutes, destination)}</strong><span>{destination}</span></div>
  </div>;
}

function TicketCard({ offer, currency, lowest, fastest, favorite, onFavorite, onSelect, language, dateLanguage }: {
  offer: FlightOffer; currency: string; lowest: boolean; fastest: boolean; favorite: boolean;
  onFavorite: () => void; onSelect: () => void; language: (strings: [string, string, string, string]) => string; dateLanguage: string;
}) {
  return <article className={styles.ticketCard}>
    <div className={styles.ticketBadges}>
      {isDirect(offer) && <span className={styles.badgeGreen}>{language(["Рекомендует iumrah", "iumrah recommends", "iumrah tavsiya qiladi", "iumrah тавсия қилади"])}</span>}
      {lowest && <span className={styles.badgeOrange}>{language(["Самый дешёвый", "Cheapest", "Eng arzon", "Энг арзон"])}</span>}
      {fastest && <span className={styles.badgePurple}>{language(["Самый быстрый", "Fastest", "Eng tez", "Энг тез"])}</span>}
    </div>
    <div className={styles.ticketHeader}>
      <button type="button" className={styles.ticketHeaderTap} onClick={onSelect}>
        <AirlineMark code={offer.airlineCode} />
        <span className={styles.ticketProvider}><strong>{displayMoney(offer.price, currency)}</strong><b>{airlineName(offer.airlineCode)}</b><small>{[offer.airlineCode, offer.flightNumber].filter(Boolean).join(" ")}</small></span>
      </button>
      <div className={styles.ticketHeaderSide}>
        <button type="button" className={`${styles.roundIcon} ${favorite ? styles.favoriteActive : ""}`} onClick={onFavorite} aria-label={favorite ? language(["Удалить из избранного", "Remove from favorites", "Sevimlilardan olib tashlash", "Севимлилардан олиб ташлаш"]) : language(["Сохранить рейс", "Save flight", "Reysni saqlash", "Рейсни сақлаш"])} aria-pressed={favorite}><Glyph name="heart" size={18} /></button>
        <small>{offer.returnAt ? language(["Туда-обратно", "Round trip", "Borib-kelish", "Бориб-келиш"]) : language(["В одну сторону", "One way", "Bir tomonga", "Бир томонга"])}</small>
      </div>
    </div>
    <button type="button" className={styles.ticketTimelineTap} onClick={onSelect}>
      <FlightTimeline origin={offer.originAirport || offer.origin} destination={offer.destinationAirport || offer.destination} departure={offer.departureAt} minutes={offer.durationMinutes} stops={offer.transfers} language={language} dateLanguage={dateLanguage} />
      {offer.returnAt && <><div className={styles.hr} /><FlightTimeline origin={offer.destinationAirport || offer.destination} destination={offer.originAirport || offer.origin} departure={offer.returnAt} minutes={offer.returnDurationMinutes ?? 0} stops={offer.returnTransfers ?? -1} language={language} dateLanguage={dateLanguage} />
        {(offer.returnAirlineCode || offer.returnFlightNumber) && <div className={styles.returnAirline}><AirlineMark code={offer.returnAirlineCode ?? ""} size={24} /><span>{airlineName(offer.returnAirlineCode ?? "")} · {[offer.returnAirlineCode, offer.returnFlightNumber].filter(Boolean).join(" ")}</span></div>}
      </>}
    </button>
    <button type="button" className={styles.cardFooter} onClick={onSelect}><span className={styles.inline}><Glyph name="calendar" size={14} />{displayDate(offer.departureAt, dateLanguage, { day: "numeric", month: "short", year: "numeric" })}</span><span>{language(["Подробнее", "Details", "Batafsil", "Батафсил"])} <Glyph name="chevronRight" size={13} /></span></button>
  </article>;
}

export function FlightsPage() {
  const router = useRouter();
  const { locale } = useSiteLocale();
  const localeIndex = { ru: 0, en: 1, uz: 2, "uz-Cyrl": 3, tr: 1, id: 1, ms: 1 }[locale];
  const tr = useCallback((s: [string, string, string, string]) => localizePhrase(s[localeIndex], locale), [localeIndex, locale]);
  const [homeCabin, setHomeCabin] = useState("economy");
  const [homeFlex, setHomeFlex] = useState<number | null>(null);
  const [mode, setMode] = useState<FlightMode>("global");
  const [scope, setScope] = useState<Scope>("both");
  const [origin, setOrigin] = useState("TAS");
  const [destination, setDestination] = useState("JED");
  const [airportLabels, setAirportLabels] = useState<Record<string, string>>({});
  const [departure, setDeparture] = useState(() => initialDay(7));
  const [returnDate, setReturnDate] = useState(() => initialDay(14));
  const [roundTrip, setRoundTrip] = useState(true);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [nonstop, setNonstop] = useState(false);
  const [airlineFilter, setAirlineFilter] = useState<string[]>([]);
  const [offers, setOffers] = useState<FlightOffer[]>([]);
  const [calendar, setCalendar] = useState<CalendarFare[]>([]);
  const [monthlyCalendar, setMonthlyCalendar] = useState<Record<string, CalendarFare[]>>({});
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [graphLeg, setGraphLeg] = useState<"outbound" | "return">("outbound");
  const [graphDirect, setGraphDirect] = useState(false);
  const [graphDays, setGraphDays] = useState<CalendarFare[]>([]);
  const [graphLoading, setGraphLoading] = useState(false);
  const [currency, setCurrency] = useState("usd");
  const [loading, setLoading] = useState(true);
  const [searched, setSearched] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [searchRevision, setSearchRevision] = useState(0);
  const [clockNow, setClockNow] = useState(() => 0);
  const [recommendations, setRecommendations] = useState<RecommendedFlight[]>([]);
  const [recommendLoading, setRecommendLoading] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [airportTerm, setAirportTerm] = useState("");
  const [airportMatches, setAirportMatches] = useState<Airport[]>([]);
  const [airportSearching, setAirportSearching] = useState(false);
  const [pickingReturn, setPickingReturn] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => initialDay(7).slice(0, 7));
  const [favorites, setFavorites] = useState<FlightOffer[]>([]);
  const [pickedRecommendations, setPickedRecommendations] = useState<Record<string, string>>({});
  const runRef = useRef(0);

  useEffect(() => {
    // Read URL after hydration; do not change the default direct /flights route.
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const p = parseHomeSearch(window.location.search, initialDay(0));
      if (!p) return;
      setMode("recommended"); setScope(p.scope); setOrigin(p.origin); setDestination(p.destination);
      setDeparture(p.departure); setReturnDate(p.returnDate); setAdults(p.adults); setChildren(p.children); setInfants(p.infants);
      setHomeCabin(p.cabin); setHomeFlex(p.flex); setRoundTrip(true); setNonstop(true);
    });
    return () => { cancelled = true; };
  }, []);
  useEffect(() => {
    const refresh = () => setClockNow(Date.now());
    const timer = window.setInterval(refresh, 60_000);
    queueMicrotask(refresh);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    // Restore browser-only preferences after hydration. A microtask avoids
    // synchronous setState in an effect (React 19 lint) and SSR mismatches.
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try { const raw = window.localStorage.getItem(FAVORITES_KEY); if (raw) { const val: unknown = JSON.parse(raw); if (Array.isArray(val)) setFavorites(val.filter((f): f is FlightOffer => Boolean(f && typeof f.id === "string"))); } } catch { /* ignore invalid saved entries */ }
      try { const raw = window.sessionStorage.getItem(PICKED_KEY); if (raw) { const parsed: unknown = JSON.parse(raw); if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) setPickedRecommendations(parsed as Record<string, string>); } } catch { /* ignore */ }
    });
    return () => { cancelled = true; };
  }, []);
  useEffect(() => { if (!modal) return; const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setModal(null); }; window.addEventListener("keydown", onKey); const body = document.body; const original = body.style.overflow; body.style.overflow = "hidden"; return () => { window.removeEventListener("keydown", onKey); body.style.overflow = original; }; }, [modal]);
  useEffect(() => {
    if (modal !== "origin" && modal !== "destination") return;
    const controller = new AbortController();
    const handle = window.setTimeout(() => {
      setAirportSearching(true);
      const query = airportTerm.trim() || (modal === "origin" ? origin : destination);
      fetch(`/api/airports?q=${encodeURIComponent(query)}&limit=12`, { signal: controller.signal })
        .then(r => r.ok ? r.json() as Promise<{ airports: Airport[] }> : Promise.reject(new Error("airports")))
        .then(result => setAirportMatches(result.airports ?? []))
        .catch(() => { if (!controller.signal.aborted) setAirportMatches([]); })
        .finally(() => { if (!controller.signal.aborted) setAirportSearching(false); });
    }, 160);
    return () => { clearTimeout(handle); controller.abort(); };
  }, [modal, airportTerm, origin, destination]);

  const openAirport = (which: "origin" | "destination") => { setAirportTerm(""); setAirportMatches([]); setModal(which); };
  const chooseAirport = (airport: Airport) => {
    setAirportLabels(existing => ({ ...existing, [airport.iata]: airport.city }));
    if (modal === "origin") setOrigin(airport.iata);
    else setDestination(airport.iata);
    setModal(null);
  };
  const airportName = (code: string) => airportLabels[code] || (CITIES[code]?.[localeIndex]) || code;

  // iOS equivalent: monthly calendar + exact-date offers, then monthly fallback for
  // matching date, dedupe and rank. Cancellation prevents older searches from winning.
  useEffect(() => {
    if (mode !== "global") return;
    const controller = new AbortController(); const seq = ++runRef.current;
    const timer = window.setTimeout(async () => {
      setLoading(true); setSearchError(false); setOffers([]);
      const base = new URLSearchParams({ origin, destination, currency: "usd" });
      const days = new URLSearchParams(base); days.set("view", "calendar"); days.set("departure", departure.slice(0, 7)); days.set("direct", nonstop ? "true" : "false");
      const exact = new URLSearchParams(base); exact.set("view", nonstop ? "direct" : "offers"); exact.set("departure", departure); exact.set("limit", "100");
      if (roundTrip) exact.set("return", returnDate);
      const read = async (params: URLSearchParams): Promise<FlightDataResponse> => {
        const response = await fetch(`/api/flights/data?${params}`, { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error(String(response.status));
        const data = await response.json() as FlightDataResponse;
        if (!data.ok) throw new Error(data.error || "Unavailable");
        return data;
      };
      try {
        if (origin === destination) throw new Error("Same airport");
        const oneWayMonth = new URLSearchParams(base);
        oneWayMonth.set("view", nonstop ? "direct" : "offers");
        oneWayMonth.set("departure", departure.slice(0, 7));
        oneWayMonth.set("limit", "100");
        // Native uses grouped_prices for the calendar. Also query the
        // documented prices_for_dates cache for genuinely observed one-way
        // fares on missing days; the two sources can have different coverage.
        const [calendarResult, exactResult, oneWayMonthResult] = await Promise.allSettled([
          read(days), read(exact), read(oneWayMonth),
        ]);
        if (controller.signal.aborted || seq !== runRef.current) return;
        const calendarData = calendarResult.status === "fulfilled" ? calendarResult.value : null;
        const exactData = exactResult.status === "fulfilled" ? exactResult.value : null;
        const monthData = oneWayMonthResult.status === "fulfilled" ? oneWayMonthResult.value : null;
        // Include monthly one-way fares for the selected day regardless of how
        // many exact-date offers were returned. This maximizes real coverage.
        let combined = [...(exactData?.offers ?? []), ...(monthData?.offers ?? []).filter(f => dateKey(f.departureAt) === departure)];
        const newCalendar = mergeCalendarFares(calendarData?.days ?? [], monthData?.offers ?? [], origin, destination, departure.slice(0, 7), nonstop);
        // The iOS store keeps genuinely observed one-way fares even when the search
        // form is set to round-trip. Travelpayouts does not guarantee a confirmed
        // return leg for each cached result: filtering it out hides cheap/direct fares.
        if (combined.length < 6) {
          const month = new URLSearchParams(exact);
          month.set("departure", departure.slice(0, 7));
          // First keep iOS exact round-trip query semantics. If the supplier's
          // return-date cache is sparse, merge available one-way fares as well.
          try {
            const broad = await read(month);
            combined = [...combined, ...(broad.offers ?? []).filter(f => dateKey(f.departureAt) === departure)];
          } catch { /* exact-day and calendar responses remain usable */ }
        }
        if (roundTrip && combined.length === 0) {
          const oneWay = new URLSearchParams(exact);
          oneWay.delete("return");
          try { const found = await read(oneWay); combined = found.offers ?? []; } catch { /* leave an honest empty state */ }
        }
        if (controller.signal.aborted || seq !== runRef.current) return;
        setCalendar(newCalendar); setCurrency(exactData?.currency || calendarData?.currency || "usd");
        setOffers(visibleDateOffers(combined, newCalendar, departure, nonstop));
        setSearchError(!calendarData && !exactData && !monthData);
      } catch (error) { if (!controller.signal.aborted) { console.error("Flight discovery", error); setSearchError(true); setOffers([]); setCalendar([]); } }
      finally { if (!controller.signal.aborted && seq === runRef.current) { setLoading(false); setSearched(true); } }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [mode, origin, destination, departure, returnDate, roundTrip, nonstop, searchRevision]);

  useEffect(() => {
    if (mode !== "recommended") return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setRecommendLoading(true);
      try {
        const params = new URLSearchParams({ umrah_origin: origin, from: initialDay(0), to: initialDay(365), limit: "500" });
        const resp = await fetch(`/api/storefront/flight-recommendations?${params}`, { cache: "no-store", signal: controller.signal });
        if (!resp.ok) throw new Error("recommendations unavailable");
        const data = await resp.json() as { recommendations?: RecommendedFlight[] };
        if (!controller.signal.aborted) setRecommendations(Array.isArray(data.recommendations) ? data.recommendations : []);
      } catch { if (!controller.signal.aborted) setRecommendations([]); }
      finally { if (!controller.signal.aborted) setRecommendLoading(false); }
    }, 240);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [mode, origin, departure, returnDate]);

  // The native calendar displays two successive months. Each visible month
  // needs its own request: prices from the departure month are not a substitute.
  useEffect(() => {
    if (modal !== "calendar") return;
    const controller = new AbortController();
    const months = [calendarMonth, shiftMonth(calendarMonth, 1)];
    const needed = months.filter(month => month !== departure.slice(0, 7) && !monthlyCalendar[`${origin}|${destination}|${nonstop}|${month}`]);
    if (!needed.length) return;
    const task = async () => {
      setCalendarLoading(true);
      const results = await Promise.all(needed.map(async month => {
        const params = new URLSearchParams({ view: "calendar", origin, destination, currency: "usd", departure: month, direct: String(nonstop) });
        const offersParams = new URLSearchParams({ view: nonstop ? "direct" : "offers", origin, destination, currency: "usd", departure: month, limit: "100" });
        const fetchData = async (query: URLSearchParams): Promise<FlightDataResponse | null> => {
          try {
            const response = await fetch(`/api/flights/data?${query}`, { signal: controller.signal, cache: "no-store" });
            if (!response.ok) return null;
            const data = await response.json() as FlightDataResponse;
            return data.ok ? data : null;
          } catch { return null; }
        };
        const [grouped, monthly] = await Promise.all([fetchData(params), fetchData(offersParams)]);
        if (!grouped && !monthly) return null;
        return {
          month,
          days: mergeCalendarFares(grouped?.days ?? [], monthly?.offers ?? [], origin, destination, month, nonstop),
        };
      }));
      if (!controller.signal.aborted) {
        const found = results.filter((item): item is { month: string; days: CalendarFare[] } => item !== null);
        if (found.length) setMonthlyCalendar(previous => ({ ...previous,
          ...Object.fromEntries(found.map(item => [`${origin}|${destination}|${nonstop}|${item.month}`, item.days]))
        }));
        setCalendarLoading(false);
      }
    };
    void task();
    return () => controller.abort();
  }, [modal, calendarMonth, origin, destination, nonstop, departure, monthlyCalendar]);

  // FlightDiscoveryPriceGraphSheet: both directions use independent real
  // calendar requests; its direct-only switch must not mutate the global search.
  useEffect(() => {
    if (modal !== "graph") return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setGraphLoading(true);
      const from = graphLeg === "outbound" ? origin : destination;
      const to = graphLeg === "outbound" ? destination : origin;
      const month = (graphLeg === "outbound" ? departure : returnDate).slice(0, 7);
      const params = new URLSearchParams({ view: "calendar", origin: from, destination: to, departure: month, direct: String(graphDirect), currency: "usd" });
      try {
        const offersParams = new URLSearchParams({
          view: graphDirect ? "direct" : "offers", origin: from, destination: to,
          departure: month, limit: "100", currency: "usd",
        });
        const read = async (query: URLSearchParams): Promise<FlightDataResponse | null> => {
          try {
            const response = await fetch(`/api/flights/data?${query}`, { signal: controller.signal, cache: "no-store" });
            if (!response.ok) return null;
            const data = await response.json() as FlightDataResponse;
            return data.ok ? data : null;
          } catch { return null; }
        };
        // Both observed supplier caches are independent: monthly one-way
        // prices must still appear if grouped_prices is temporarily unavailable.
        const [grouped, monthly] = await Promise.all([read(params), read(offersParams)]);
        if (!controller.signal.aborted) {
          setGraphDays(mergeCalendarFares(grouped?.days ?? [], monthly?.offers ?? [], from, to, month, graphDirect));
        }
      } catch { if (!controller.signal.aborted) setGraphDays([]); }
      finally { if (!controller.signal.aborted) setGraphLoading(false); }
    }, 120);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [modal, graphLeg, graphDirect, origin, destination, departure, returnDate]);

  const filteredOffers = useMemo(() => offers.filter(f =>
    (!airlineFilter.length || airlineFilter.includes(f.airlineCode.toUpperCase()))
    && (clockNow === 0 || isBookableDeparture(f.departureAt, f.originAirport || f.origin, clockNow))
    && (!f.returnAt || clockNow === 0 || isBookableDeparture(f.returnAt, f.destinationAirport || f.destination, clockNow, 0))
    && (!roundTrip || Boolean(f.returnAt))
  ), [offers, airlineFilter, clockNow, roundTrip]);
  const oneWayAlternatives = useMemo(() => roundTrip ? offers.filter(f =>
    !f.returnAt && (!airlineFilter.length || airlineFilter.includes(f.airlineCode.toUpperCase()))
    && (clockNow === 0 || isBookableDeparture(f.departureAt, f.originAirport || f.origin, clockNow))
  ) : [], [offers, airlineFilter, clockNow, roundTrip]);
  const lowest = Math.min(...filteredOffers.map(f => f.price).filter(p => p > 0));
  const fastest = Math.min(...filteredOffers.map(f => f.durationMinutes).filter(d => d > 0));
  const airlineCodes = useMemo(() => [...new Set(offers.map(f => f.airlineCode.toUpperCase()).filter(Boolean))].sort(), [offers]);
  const favoritesIds = useMemo(() => new Set(favorites.map(f => f.id)), [favorites]);
  const priceMap = useMemo(() => {
    const fares = new Map<string, number>();
    const consider = (day: CalendarFare) => {
      if (!Number.isFinite(day.price) || day.price <= 0) return;
      const current = fares.get(day.date);
      if (current === undefined || day.price < current) fares.set(day.date, day.price);
    };
    for (const day of calendar) consider(day);
    for (const month of [calendarMonth, shiftMonth(calendarMonth, 1)]) {
      const loaded = monthlyCalendar[`${origin}|${destination}|${nonstop}|${month}`] ?? [];
      for (const day of loaded) consider(day);
    }
    return fares;
  }, [calendar, calendarMonth, monthlyCalendar, origin, destination, nonstop]);
  const nearbyDeals = useMemo(() => [...calendar].filter(day => day.date !== departure).sort((a, b) => Math.abs(Date.parse(a.date) - Date.parse(departure)) - Math.abs(Date.parse(b.date) - Date.parse(departure))).slice(0, 8), [calendar, departure]);
  const toggleFavorite = (offer: FlightOffer) => setFavorites(prev => {
    const next = prev.some(f => f.id === offer.id) ? prev.filter(f => f.id !== offer.id) : [...prev, offer];
    try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(next)); } catch { /* storage optional */ }
    return next;
  });
  const selectOffer = (offer: FlightOffer) => router.push(flightTicketHref(offer, adults, children, infants, currency));
  const selectMonth = (direction: number) => { setCalendarMonth(current => shiftMonth(current, direction)); };
  const pickDay = (value: string) => {
    if (!roundTrip && mode !== "recommended") { setDeparture(value); setModal(null); return; }
    if (!pickingReturn) {
      setDeparture(value);
      if (returnDate <= value) setReturnDate(isoDay(addDays(toLocalDate(value), 7)));
      setPickingReturn(true);
    } else if (value > departure) {
      setReturnDate(value);
      setPickingReturn(false);
      setModal(null);
    } else {
      setDeparture(value);
      if (returnDate <= value) setReturnDate(isoDay(addDays(toLocalDate(value), 7)));
    }
  };
  const openCalendar = () => { setCalendarMonth(departure.slice(0, 7)); setPickingReturn(false); setModal("calendar"); };
  const priceSearchLink = aviasalesUrl({ id: "search", origin, destination, originAirport: origin, destinationAirport: destination, price: 0, airlineCode: "", flightNumber: "", departureAt: `${departure}T12:00:00Z`, returnAt: roundTrip ? `${returnDate}T12:00:00Z` : null, returnAirlineCode: null, returnFlightNumber: null, transfers: 0, returnTransfers: null, durationMinutes: 0, returnDurationMinutes: null, bookingUrl: null }, adults, children, infants, roundTrip, returnDate);

  const selectedRecommended = (item: RecommendedFlight) => pickedRecommendations[item.journeyRole === "return" ? "return" : "outbound"] === item.id;
  const chooseRecommended = (item: RecommendedFlight) => {
    const key = item.journeyRole === "return" ? "return" : "outbound";
    setPickedRecommendations(prev => {
      const next = { ...prev, [key]: item.id };
      try {
        sessionStorage.setItem(PICKED_KEY, JSON.stringify(next));
        sessionStorage.setItem(GENERATOR_KEY, JSON.stringify({ ...next, origin, destination, scope, departure, returnDate, adults, children, infants }));
      } catch { /* private browsing can disable storage */ }
      return next;
    });
  };
  const getRecommended = (dir: "outbound" | "return") => recommendations.filter(item => {
    const role = item.journeyRole ?? (item.inbound ? "complete" : "outbound");
    const leg = item.outbound;
    if (homeFlex !== null) {
      const expected = dir === "outbound" ? departure : returnDate;
      const delta = Math.abs(Date.parse(item.outboundDate) - Date.parse(expected)) / 86400000;
      const cabin = (leg.cabin_class ?? "").toLowerCase().replace(/[ -]/g,"_");
      if (!Number.isFinite(delta) || delta > homeFlex || (cabin ? cabin !== homeCabin : homeCabin !== "economy")) return false;
      if (dir === "return" && leg.origin !== (scope === "both" && destination === "JED" ? "MED" : "JED")) return false;
    }
    if (dir === "outbound") return role === "outbound" && !item.inbound && leg.origin.toUpperCase() === origin && leg.destination.toUpperCase() === destination;
    return role === "return" && !item.inbound && (scope === "both" ? ["JED", "MED"].includes(leg.origin.toUpperCase()) : leg.origin.toUpperCase() === "JED") && leg.destination.toUpperCase() === origin;
  });
  const passengerRows = [
    { key: "adults", name: tr(["Взрослые", "Adults", "Kattalar", "Катталар"]), count: adults, setter: setAdults, min: 1, max: 9 },
    { key: "children", name: tr(["Дети", "Children", "Bolalar", "Болалар"]), count: children, setter: setChildren, min: 0, max: 8 },
    { key: "infants", name: tr(["Младенцы", "Infants", "Chaqaloqlar", "Чақалоқлар"]), count: infants, setter: setInfants, min: 0, max: Math.min(8, adults) },
  ];
  const close = () => setModal(null);

  return <div className={styles.page}>
    <PlatformMediaNav active="flights" />
    <main className={styles.main}>
      <div className={styles.pageTitle}><span className={styles.titleIcon}><Glyph name="airplane" size={22} /></span><h1>iumrah Flights</h1><p>{tr(["Авиабилеты для вашего путешествия", "Flights for your journey", "Sayohatingiz uchun aviachiptalar", "Саёҳатингиз учун авиачипталар"])}</p></div>
      <div className={styles.flightContent}>
        <div className={styles.segment} role="group" aria-label={tr(["Режим поиска", "Search mode", "Qidiruv rejimi", "Қидирув режими"])}><button type="button" aria-pressed={mode === "global"} className={mode === "global" ? styles.segmentSelected : ""} onClick={() => { setMode("global"); setHomeCabin("economy"); setHomeFlex(null); }}>{tr(["Глобальный поиск", "Global search", "Global qidiruv", "Глобал қидирув"])}</button><button type="button" aria-pressed={mode === "recommended"} className={mode === "recommended" ? styles.segmentSelected : ""} onClick={() => setMode("recommended")}>{tr(["Рекомендует iumrah", "iumrah recommends", "iumrah tavsiya qiladi", "iumrah тавсия қилади"])}</button></div>
        <section className={styles.configuration} aria-label={tr(["Поиск авиабилетов", "Flight search", "Aviachipta qidiruvi", "Авиачипта қидируви"])}>
          <button type="button" className={styles.routeRow} onClick={() => openAirport("origin")}><span className={styles.roundBlue}><Glyph name="airplane" size={17} /></span><span className={styles.routeText}><small>{tr(["ОТКУДА", "FROM", "QAYERDAN", "ҚАЕРДАН"])}</small><strong>{airportName(origin)}</strong><span>{origin}</span></span><Glyph name="chevronRight" size={15} /></button>
          <div className={styles.rowDivider} />
          <button type="button" className={styles.routeRow} onClick={() => openAirport("destination")}><span className={styles.roundBlue}><Glyph name="airplane" size={17} /></span><span className={styles.routeText}><small>{tr(["КУДА", "TO", "QAYERGA", "ҚАЕРГА"])}</small><strong>{airportName(destination)}</strong><span>{destination}</span></span><Glyph name="chevronRight" size={15} /></button>
          <div className={styles.rowDividerFull} />
          <div className={styles.scopeRow}><label>{tr(["Маршрут Umrah", "Umrah route", "Umra yo‘nalishi", "Умра йўналиши"])}</label><div className={styles.segment} role="group"><button type="button" className={scope === "makkah" ? styles.segmentSelected : ""} onClick={() => { setScope("makkah"); setDestination("JED"); }}>{tr(["Мекка", "Makkah", "Makka", "Макка"])}</button><button type="button" className={scope === "both" ? styles.segmentSelected : ""} onClick={() => setScope("both")}>{tr(["Мекка + Медина", "Makkah + Madinah", "Makka + Madina", "Макка + Мадина"])}</button></div></div>
          <div className={styles.rowDividerFull} />
          <div className={styles.configBottom}><button type="button" onClick={openCalendar}><span className={styles.roundBlue}><Glyph name="calendar" size={17} /></span><span><small>{tr(["ДАТЫ", "DATES", "SANALAR", "САНАЛАР"])}</small><strong>{displayDate(departure, dateLocale[locale])}{roundTrip || mode === "recommended" ? ` – ${displayDate(returnDate, dateLocale[locale])}` : ""}</strong></span></button><div className={styles.configVerticalDivider} /><button type="button" onClick={() => setModal("passengers")}><span className={styles.roundBlue}><Glyph name="people" size={17} /></span><span><small>{tr(["ПАЛОМНИКИ", "PILGRIMS", "ZIYORATCHILAR", "ЗИЁРАТЧИЛАР"])}</small><strong>{adults + children + infants}, {tr(homeCabin === "business" ? ["бизнес", "business", "biznes", "бизнес"] : homeCabin === "first" ? ["первый", "first", "birinchi", "биринчи"] : homeCabin === "premium_economy" ? ["премиум", "premium economy", "premium", "премиум"] : ["эконом", "economy", "ekonom", "эконом"])}</strong></span></button></div>
        </section>
        {mode === "global" ? <>
          <div className={styles.segment} role="group" aria-label={tr(["Тип поездки", "Trip type", "Safar turi", "Сафар тури"])}><button type="button" aria-pressed={!roundTrip} className={!roundTrip ? styles.segmentSelected : ""} onClick={() => setRoundTrip(false)}>{tr(["В одну сторону", "One way", "Bir tomonga", "Бир томонга"])}</button><button type="button" aria-pressed={roundTrip} className={roundTrip ? styles.segmentSelected : ""} onClick={() => { setRoundTrip(true); if (returnDate <= departure) setReturnDate(isoDay(addDays(new Date(`${departure}T12:00:00`), 7))); }}>{tr(["Туда-обратно", "Round trip", "Borib-kelish", "Бориб-келиш"])}</button></div>
          <div className={styles.actionRail}>
            <button type="button" onClick={() => setModal("graph")}><span className={styles.actionBlue}><Glyph name="chartBar" size={19} /></span><b>{tr(["График цен", "Price chart", "Narx grafigi", "Нарх графиги"])}</b></button>
            <button type="button" aria-pressed={nonstop} onClick={() => setNonstop(v => !v)}><span className={nonstop ? styles.actionGreenSolid : styles.actionGreen}><Glyph name="airplane" size={19} /></span><b>{tr(["Прямые", "Non-stop", "To‘g‘ri", "Тўғри"])}</b></button>
            <button type="button" aria-pressed={airlineFilter.length > 0} onClick={() => setModal("airlines")}><span className={styles.actionPurple}><Glyph name="building" size={19} /></span><b>{tr(["Авиакомпании", "Airlines", "Aviakompaniya", "Авиакомпания"])}</b></button>
          </div>
          <section className={styles.results} aria-live="polite">
            <div className={styles.resultCaption}><span>{displayDate(departure, dateLocale[locale])} · {nonstop ? tr(["только прямые", "non-stop only", "faqat to‘g‘ri", "фақат тўғри"]) + " · " : ""}{tr(["недавно найденные предложения", "recently found fares", "yaqinda topilgan takliflar", "яқинда топилган таклифлар"])}</span><span className={styles.resultActions}>{loading ? <span className={styles.spinner} /> : filteredOffers.length > 0 ? <span className={styles.countBadge}>{filteredOffers.length}</span> : null}<button type="button" className={styles.roundIcon} aria-label={tr(["Избранное", "Favorites", "Sevimlilar", "Севимлилар"])} onClick={() => setModal("favorites")}><Glyph name="heart" size={18} /></button></span></div>
            {loading ? <div className={styles.statusCard}><span className={styles.spinner} /><div><b>{tr(["Ищем подходящие авиабилеты", "Searching for matching flights", "Mos aviachiptalar qidirilmoqda", "Мос авиачипталар қидирилмоқда"])}</b><p>{tr(["Результаты появятся по мере проверки доступных предложений.", "Results appear as fare options are checked.", "Narxlar tekshirilishi bilan natijalar chiqadi.", "Нархлар текширилиши билан натижалар чиқади."])}</p></div></div> : !filteredOffers.length && searched ? <div className={styles.statusCard}><span className={styles.roundBlue}><Glyph name="airplane" size={21} /></span><div><b>{searchError ? tr(["Не удалось обновить авиабилеты", "Could not refresh flights", "Aviachiptalarni yangilab bo‘lmadi", "Авиачипталарни янгилаб бўлмади"]) : tr(["По выбранным параметрам билеты не найдены", "No flights found for these parameters", "Tanlangan parametrlar bo‘yicha chipta topilmadi", "Танланган параметрлар бўйича чипта топилмади"])}</b><p>{tr(["Измените дату или фильтры либо продолжите поиск у партнёра Aviasales.", "Try another date or filter, or continue with Aviasales.", "Sana yoki filtrni o‘zgartiring yoxud Aviasales’da qidiring.", "Сана ёки фильтрни ўзгартиринг ёхуд Aviasales’да қидиринг."])}</p><div className={styles.retryActions}><button type="button" className={styles.retryButton} onClick={() => setSearchRevision(v => v + 1)}><Glyph name="arrowRight" size={16} />{tr(["Обновить", "Refresh", "Yangilash", "Янгилаш"])}</button><a className={styles.miniLink} href={priceSearchLink} target="_blank" rel="noopener noreferrer">Aviasales <Glyph name="arrowRight" size={14} /></a></div></div></div> : <div className={styles.ticketGrid}>{filteredOffers.slice(0, 30).map(offer => <TicketCard key={offer.id} offer={offer} currency={currency} lowest={Math.abs(offer.price - lowest) < 0.5} fastest={offer.durationMinutes > 0 && offer.durationMinutes === fastest} favorite={favoritesIds.has(offer.id)} onFavorite={() => toggleFavorite(offer)} onSelect={() => selectOffer(offer)} language={tr} dateLanguage={dateLocale[locale]} />)}</div>}
          </section>
          {roundTrip && oneWayAlternatives.length > 0 && <div className={styles.cachedFareNote}>
            <strong>{tr(["Отдельные предложения в одну сторону", "One-way alternatives (separate fares)", "Bir tomonlama muqobil narxlar", "Бир томонлама муқобил нархлар"])}</strong>
            <p>{tr(["Это не стоимость перелёта туда-обратно: обратный билет оплачивается отдельно. Эти цены не участвуют в сравнении стоимости поездки туда-обратно.", "These are not return-ticket prices. A return flight costs extra and these fares are excluded from round-trip comparisons.", "Bular borib-kelish narxlari emas. Qaytish chiptasi alohida to‘lanadi va bu narxlar borib-kelish solishtirishiga kirmaydi.", "Булар бориб-келиш нархлари эмас. Қайтиш чиптаси алоҳида тўланади ва бу нархлар бориб-келиш солиштиришига кирмайди."])}</p>
            <div className={styles.ticketGrid}>{oneWayAlternatives.slice(0, 6).map(offer => <TicketCard key={`alternative:${offer.id}`} offer={offer} currency={currency} lowest={false} fastest={false} favorite={favoritesIds.has(offer.id)} onFavorite={() => toggleFavorite(offer)} onSelect={() => selectOffer(offer)} language={tr} dateLanguage={dateLocale[locale]} />)}</div>
          </div>}
          {searched && calendar.length > 0 && <section className={styles.nearby}><h2>{tr(["Выгодные даты рядом", "Nearby cheaper dates", "Yaqin qulay sanalar", "Яқин қулай саналар"])}</h2><p>{tr(["Если дата гибкая — сравните недавно найденные цены.", "If your dates are flexible, compare recently found fares.", "Sana moslashuvchan bo‘lsa, narxlarni solishtiring.", "Сана мослашувчан бўлса, нархларни солиштиринг."])}</p><div className={styles.nearbyRail}>{nearbyDeals.map(day => <button type="button" key={day.date} onClick={() => { setDeparture(day.date); if (day.date >= returnDate) setReturnDate(isoDay(addDays(new Date(`${day.date}T12:00:00`), 7))); }}><span>{displayDate(day.date, dateLocale[locale])}</span><strong>{displayMoney(day.price, currency)}</strong><span className={styles.inline}><AirlineMark code={day.airlineCode} size={20} /> {day.airlineCode}</span></button>)}</div></section>}
          <p className={styles.footnote}><Glyph name="exclamationCircle" size={17} />{tr(["Цены основаны на недавно найденных предложениях Aviasales. Перед бронированием актуальная цена и наличие подтверждаются отдельно.", "Prices are based on recently found Aviasales fares. Live price and availability are reconfirmed before booking.", "Narxlar Aviasales’da yaqinda topilgan takliflarga asoslanadi. Bron qilishdan oldin narx va mavjudlik tekshiriladi.", "Нархлар Aviasales’да яқинда топилган таклифларга асосланади. Брон қилишдан олдин нарх ва мавжудлик текширилади."])}</p>
        </> : <section className={styles.recommendations}>
          <h2>{tr(["Рекомендует iumrah", "iumrah recommends", "iumrah tavsiya qiladi", "iumrah тавсия қилади"])}</h2><p>{tr(["Только опубликованные прямые рейсы из базы iumrah. Выберите рейс туда и обратный рейс отдельно.", "Published non-stop flights from the iumrah database. Select outbound and return flights separately.", "iumrah bazasidagi to‘g‘ri reyslar. Borish va qaytishni alohida tanlang.", "iumrah базасидаги тўғри рейслар. Бориш ва қайтишни алоҳида танланг."])}</p>
          {(["outbound", "return"] as const).map(dir => {
            const expectedReturnOrigin = scope === "both" ? (destination === "MED" ? "JED" : "MED") : "JED";
            const items = getRecommended(dir).filter(item => dir !== "return" || (scope === "both" ? ["JED", "MED"].includes(item.outbound.origin) : item.outbound.origin === expectedReturnOrigin)).sort((a,b) => Math.abs(Date.parse(a.outboundDate) - Date.parse(dir === "outbound" ? departure : returnDate)) - Math.abs(Date.parse(b.outboundDate) - Date.parse(dir === "outbound" ? departure : returnDate)));
            return <div className={styles.recommendGroup} key={dir}><h3>{dir === "outbound" ? tr(["Рейсы туда", "Outbound flights", "Borish reyslari", "Бориш рейслари"]) : tr(["Обратные рейсы", "Return flights", "Qaytish reyslari", "Қайтиш рейслари"])}</h3><span className={styles.recommendMeta}>{dir === "outbound" ? `${origin} → ${destination} · ${displayDate(departure, dateLocale[locale])}` : `${expectedReturnOrigin} → ${origin} · ${displayDate(returnDate, dateLocale[locale])}`}</span>
              {recommendLoading ? <div className={styles.statusCard}><span className={styles.spinner} /></div> : items.length ? <div className={styles.recommendRail}>{items.map(item => <article className={styles.recommendCard} key={item.id}><div className={styles.recommendCardTop}><AirlineMark code={item.outbound.airline_code} size={44} /><div><b>{item.outbound.airline || airlineName(item.outbound.airline_code)}</b><small>{item.outbound.airline_code} {item.outbound.flight_number}</small></div><span className={styles.badgeGreen}>{tr(["Прямой", "Non-stop", "To‘g‘ri", "Тўғри"])}</span></div><RecommendedLegRow leg={item.outbound} language={tr} dateLanguage={dateLocale[locale]} />{item.inbound && <><div className={styles.hr} /><RecommendedLegRow leg={item.inbound} language={tr} dateLanguage={dateLocale[locale]} /></>}<button type="button" className={selectedRecommended(item) ? styles.pickedButton : styles.pickButton} onClick={() => chooseRecommended(item)}><Glyph name={selectedRecommended(item) ? "check" : "plus"} size={17} />{selectedRecommended(item) ? tr(["Выбрано", "Selected", "Tanlangan", "Танланган"]) : tr(["Выбрать рейс", "Select flight", "Reysni tanlash", "Рейсни танлаш"])}</button></article>)}</div> : <div className={styles.statusCard}><Glyph name="airplane" size={20} /><span>{tr(["Нет опубликованных рейсов для выбранного маршрута.", "No published flights for this route.", "Ushbu yo‘nalish uchun reyslar yo‘q.", "Ушбу йўналиш учун рейслар йўқ."])}</span></div>}
            </div>;
          })}
          {Object.keys(pickedRecommendations).length > 0 && <Link href="/generator" className={styles.recommendLink}>{tr(["Открыть сборку Umrah", "Open Umrah configurator", "Umra paketini ochish", "Умра пакетини очиш"])} <Glyph name="arrowRight" size={17} /></Link>}
        </section>}
      </div>
    </main>
    {modal && typeof document !== "undefined" && createPortal(<div className={styles.modalOverlay} onMouseDown={event => { if (event.target === event.currentTarget) close(); }}><section className={styles.sheet} role="dialog" aria-modal="true" aria-label={modal}>
      <div className={styles.sheetHead}><h2>{modal === "origin" ? tr(["Откуда", "From", "Qayerdan", "Қаердан"]) : modal === "destination" ? tr(["Куда", "To", "Qayerga", "Қаерга"]) : modal === "calendar" ? tr(["Даты поездки", "Trip dates", "Safar sanalari", "Сафар саналари"]) : modal === "passengers" ? tr(["Паломники", "Pilgrims", "Ziyoratchilar", "Зиёратчилар"]) : modal === "filters" ? tr(["Фильтры", "Filters", "Filtrlar", "Фильтрлар"]) : modal === "airlines" ? tr(["Авиакомпании", "Airlines", "Aviakompaniyalar", "Авиакомпаниялар"]) : modal === "graph" ? tr(["График цен", "Price chart", "Narx grafigi", "Нарх графиги"]) : modal === "favorites" ? tr(["Избранное", "Favorites", "Sevimlilar", "Севимлилар"]) : tr(["Авиабилет", "Flight", "Aviachipta", "Авиачипта"])}</h2><button type="button" className={styles.roundIcon} onClick={close} aria-label={tr(["Закрыть", "Close", "Yopish", "Ёпиш"])}><Glyph name="close" size={20} /></button></div>
      <div className={styles.sheetBody}>
        {(modal === "origin" || modal === "destination") && <><div className={styles.searchField}><Glyph name="location" size={20} /><input autoFocus type="search" value={airportTerm} onChange={e => setAirportTerm(e.target.value)} placeholder={tr(["Город или код аэропорта", "City or airport code", "Shahar yoki aeroport kodi", "Шаҳар ёки аэропорт коди"])} /></div><div className={styles.airportList}>{airportSearching && <span className={styles.spinner} />}{airportMatches.map(a => <button type="button" key={a.iata} onClick={() => chooseAirport(a)}><span className={styles.roundBlue}><Glyph name="airplane" size={16} /></span><span><b>{a.city || a.name}</b><small>{a.name} · {a.country}</small></span><strong>{a.iata}</strong></button>)}</div></>}
        {modal === "passengers" && <div className={styles.passengerRows}>{passengerRows.map(({ key, name, count, setter, min, max }) => <div key={key}><span><b>{name}</b></span><div><button type="button" disabled={count <= min} onClick={() => { const next = Math.max(min, count - 1); setter(next); if (key === "adults") setInfants(value => Math.min(value, next)); }}><Glyph name="minus" size={18} /></button><strong>{count}</strong><button type="button" disabled={count >= max} onClick={() => setter(n => Math.min(max, n + 1))}><Glyph name="plus" size={18} /></button></div></div>)}<button type="button" className={styles.primaryButton} onClick={close}>{tr(["Готово", "Done", "Tayyor", "Тайёр"])}</button></div>}
        {modal === "calendar" && <>
          <p className={styles.calendarRoute}>{origin} → {destination} · {tr(["Цены за один перелёт", "One-way fare prices", "Bir tomonlama narxlar", "Бир томонлама нархлар"])}</p>
          <div className={styles.calendarPills}>
            <button type="button" className={!pickingReturn ? styles.pillActive : ""} onClick={() => setPickingReturn(false)}><small>{tr(["Туда", "Outbound", "Borish", "Бориш"])}</small><strong>{displayDate(departure, dateLocale[locale])}</strong></button>
            {(roundTrip || mode === "recommended") && <button type="button" className={pickingReturn ? styles.pillActive : ""} onClick={() => setPickingReturn(true)}><small>{tr(["Обратно", "Return", "Qaytish", "Қайтиш"])}</small><strong>{displayDate(returnDate, dateLocale[locale])}</strong></button>}
          </div>
          <div className={styles.monthHead}><button type="button" aria-label={tr(["Предыдущий месяц", "Previous month", "Oldingi oy", "Олдинги ой"])} disabled={calendarMonth <= isoDay(new Date()).slice(0, 7)} onClick={() => selectMonth(-1)}><Glyph name="arrowLeft" size={18} /></button><h3>{localizedDate(toLocalDate(`${calendarMonth}-15`), dateLocale[locale], { month: "long", year: "numeric" })}</h3><button type="button" aria-label={tr(["Следующий месяц", "Next month", "Keyingi oy", "Кейинги ой"])} onClick={() => selectMonth(1)}><Glyph name="arrowRight" size={18} /></button></div>
          {[calendarMonth, shiftMonth(calendarMonth, 1)].map((month, index) => <div key={month} className={styles.calendarMonth}>
            {index > 0 && <h3>{localizedDate(toLocalDate(`${month}-15`), dateLocale[locale], { month: "long", year: "numeric" })}</h3>}
            <CalendarGrid month={month} priceMap={priceMap} currency={currency} departure={departure} returnDate={roundTrip || mode === "recommended" ? returnDate : null} onPick={pickDay} locale={dateLocale[locale]} />
          </div>)}
          {calendarLoading && <div className={styles.calendarLoad}><span className={styles.spinner} />{tr(["Загружаем цены", "Loading prices", "Narxlar yuklanmoqda", "Нархлар юкланмоқда"])}</div>}
          <p className={styles.calendarFootnote}>{tr(["Цены указаны за билет в одну сторону и основаны на недавних поисках Aviasales.", "Prices are per one-way ticket and based on recent Aviasales searches.", "Narxlar bir tomonlama chipta uchun va Aviasales’dagi yaqindagi qidiruvlarga asoslangan.", "Нархлар бир томонлама чипта учун ва Aviasales’даги яқиндаги қидирувларга асосланган."])}</p>
          <button type="button" className={styles.primaryButton} onClick={close}>{tr(["Готово", "Done", "Tayyor", "Тайёр"])}</button>
        </>}
        {modal === "airlines" && <div className={styles.checkRows}><button type="button" onClick={() => setAirlineFilter([])}><b>{tr(["Все авиакомпании", "All airlines", "Barcha aviakompaniyalar", "Барча авиакомпаниялар"])}</b>{!airlineFilter.length && <Glyph name="check" size={19} />}</button>{airlineCodes.map(code => <button type="button" key={code} onClick={() => setAirlineFilter(prev => prev.includes(code) ? prev.filter(v => v !== code) : [...prev, code])}><span className={styles.inline}><AirlineMark code={code} size={28} /> {airlineName(code)}</span>{airlineFilter.includes(code) && <Glyph name="check" size={19} />}</button>)}<button type="button" className={styles.primaryButton} onClick={close}>{tr(["Показать рейсы", "Show flights", "Reyslarni ko‘rsatish", "Рейсларни кўрсатиш"])}</button></div>}
        {modal === "graph" && <div className={styles.priceGraph}>
          <div className={styles.graphRoute}><b>{graphLeg === "outbound" ? `${origin} → ${destination}` : `${destination} → ${origin}`}</b><span>{tr(["1 пассажир · эконом", "1 passenger · economy", "1 yo‘lovchi · ekonom", "1 йўловчи · эконом"])}</span></div>
          {roundTrip && <div className={styles.segment} role="group" aria-label={tr(["Направление", "Flight direction", "Yo‘nalish", "Йўналиш"])}><button type="button" className={graphLeg === "outbound" ? styles.segmentSelected : ""} onClick={() => setGraphLeg("outbound")}>{tr(["Туда", "Outbound", "Borish", "Бориш"])} · {origin} → {destination}</button><button type="button" className={graphLeg === "return" ? styles.segmentSelected : ""} onClick={() => setGraphLeg("return")}>{tr(["Обратно", "Return", "Qaytish", "Қайтиш"])} · {destination} → {origin}</button></div>}
          <h3>{graphLeg === "outbound" ? tr(["Перелёт туда", "Outbound flight", "Borish reysi", "Бориш рейси"]) : tr(["Обратный перелёт", "Return flight", "Qaytish reysi", "Қайтиш рейси"])}</h3>
          {graphDays.find(d => d.date === (graphLeg === "outbound" ? departure : returnDate)) && <p className={styles.graphSelected}>{tr(["Выбранная дата", "Selected date", "Tanlangan sana", "Танланган сана"])}: {displayMoney(graphDays.find(d => d.date === (graphLeg === "outbound" ? departure : returnDate))!.price, currency)}</p>}
          {graphLoading ? <div className={styles.statusCard}><span className={styles.spinner} /></div> : graphDays.length ? <div className={styles.chartBars}>
            {[...graphDays].sort((a,b) => a.date.localeCompare(b.date)).map(day => {
              const values = graphDays.map(d => d.price).filter(p => p > 0);
              const min = Math.min(...values); const max = Math.max(...values);
              const height = 40 + Math.max(0, Math.min(1, (day.price - min) / Math.max(1, max - min))) * 70;
              const selected = day.date === (graphLeg === "outbound" ? departure : returnDate);
              const cheap = Math.abs(day.price - min) < .5;
              return <button title={`${day.date} · ${displayMoney(day.price, currency)}`} key={day.date} type="button" onClick={() => { if (graphLeg === "return") { if (day.date > departure) setReturnDate(day.date); } else { setDeparture(day.date); if (day.date >= returnDate) setReturnDate(isoDay(addDays(toLocalDate(day.date), 7))); } }}><span className={selected ? styles.graphPriceSelected : cheap ? styles.lowFare : ""}>{selected || cheap ? displayMoney(day.price, currency) : " "}</span><i style={{ height: `${height}px` }} className={selected ? styles.chartBarSelected : cheap ? styles.chartBarCheap : ""} /><small>{day.date.slice(8)}</small></button>;
            })}
          </div> : <div className={styles.statusCard}>{tr(["Нет данных по этим датам", "No fare data for these dates", "Bu sanalar uchun ma’lumot yo‘q", "Бу саналар учун маълумот йўқ"])}</div>}
          <p>{tr(["График показывает недавно найденные цены за одно направление, а не стоимость всего билета туда-обратно.", "These are recently cached one-way fares, not the price of a full return ticket.", "Grafik bir tomonlik narxlarni ko‘rsatadi, borib-kelish chiptasining narxini emas.", "График бир томонлик нархларни кўрсатади, бориб-келиш чиптасининг нархини эмас."])}</p>
          <label className={styles.graphToggle}><span>{tr(["Только прямые рейсы", "Non-stop flights only", "Faqat to‘g‘ridan-to‘g‘ri", "Фақат тўғридан-тўғри"])}</span><input type="checkbox" checked={graphDirect} onChange={event => setGraphDirect(event.target.checked)} /></label>
          <button type="button" className={styles.primaryButton} onClick={close}>{tr(["Готово", "Done", "Tayyor", "Тайёр"])}</button>
        </div>}
        {modal === "favorites" && <div className={styles.favoriteList}>{favorites.length ? favorites.map(f => <div className={styles.favoriteItem} key={f.id}><button type="button" onClick={() => selectOffer(f)}><AirlineMark code={f.airlineCode} size={40} /><span><b>{f.origin} → {f.destination}</b><small>{airlineName(f.airlineCode)} · {displayMoney(f.price, currency)}</small></span></button><button type="button" className={styles.roundIcon} aria-label={tr(["Удалить", "Remove", "O‘chirish", "Ўчириш"])} onClick={() => toggleFavorite(f)}><Glyph name="close" size={17} /></button></div>) : <div className={styles.statusCard}><Glyph name="heart" size={22} /><span>{tr(["Нажмите сердечко на авиабилете, чтобы сохранить его.", "Tap the heart on a flight to save it.", "Saqlash uchun reysdagi yurakni bosing.", "Сақлаш учун рейсдаги юракни босинг."])}</span></div>}</div>}

      </div>
    </section></div>, document.body)}
  </div>;
}

function RecommendedLegRow({ leg, language, dateLanguage }: { leg: RecommendationLeg; language: (s: [string, string, string, string]) => string; dateLanguage: string }) {
  return <div className={styles.recommendLeg}><span>{language(["РЕЙС", "FLIGHT", "REYS", "РЕЙС"])} · {displayDate(leg.departure_at, dateLanguage)}</span><FlightTimeline origin={leg.origin} destination={leg.destination} departure={leg.departure_at} arrival={timeOf(leg.arrival_at)} minutes={leg.duration_minutes} stops={leg.stops} language={language} dateLanguage={dateLanguage} /></div>;
}
function CalendarGrid({ month, priceMap, currency, departure, returnDate, onPick, locale }: { month: string; priceMap: Map<string, number>; currency: string; departure: string; returnDate: string | null; onPick: (day: string) => void; locale: string }) {
  const first = new Date(`${month}-01T12:00:00`);
  const offset = first.getDay(); // iOS native month grid starts on Sunday
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const today = isoDay(new Date());
  const labels = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: "short" }).format(new Date(2026, 10, 1 + i)));
  const prices = [...priceMap.values()];
  return <div className={styles.calendarGrid}>
    {labels.map((label, i) => <span className={styles.weekday} key={i}>{label}</span>)}
    {Array.from({ length: offset }, (_, i) => <span key={`blank${i}`} />)}
    {Array.from({ length: days }, (_, i) => {
      const day = `${month}-${String(i + 1).padStart(2, "0")}`;
      const value = priceMap.get(day);
      return <button type="button" key={day} disabled={day < today} onClick={() => onPick(day)} className={day === departure || day === returnDate ? styles.daySelected : ""}><b>{i + 1}</b><small className={value !== undefined && day !== departure && day !== returnDate && isLowFare(value, prices) ? styles.lowFare : ""}>{value !== undefined ? displayMoney(value, currency) : " "}</small></button>;
    })}
  </div>;
}
