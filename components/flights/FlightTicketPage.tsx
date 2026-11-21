"use client";

import { localizePhrase } from "@/lib/web-locale-bridge";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import {
  airlineName, arrivalTime, aviasalesUrl, dateKey, displayDate, displayMoney,
  durationText, isDirect, timeOf, type FlightDataResponse, type FlightOffer,
} from "@/lib/flights/discovery";
import { isBookableDeparture } from "@/lib/flights/validity";
import { parseFlightTicket } from "@/lib/flights/ticket-url";
import { layoverMinutes, verifiedItinerary } from "@/lib/flights/verified-itinerary";
import type { VerifiedFlightSegment } from "@/lib/flights/discovery";
import styles from "./FlightTicketPage.module.css";

const FAVORITES_KEY = "iumrah.flights.favorites.web.v1";
const dateLocales = { ru: "ru-RU", en: "en-US", uz: "uz-Latn-UZ", "uz-Cyrl": "uz-Cyrl-UZ", tr: "tr-TR", id: "id-ID", ms: "ms-MY" } as const;
const icon = (name: SymbolName, size = 18) => <Symbol name={name} size={size} />;

export function FlightTicketPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const ticket = useMemo(() => parseFlightTicket(searchParams.get("ticket")), [searchParams]);
  const { locale } = useSiteLocale();
  const tr = useCallback((a: [string, string, string, string]) => localizePhrase(a[{ ru: 0, en: 1, uz: 2, "uz-Cyrl": 3, tr: 1, id: 1, ms: 1 }[locale]], locale), [locale]);
  const [current, setCurrent] = useState<FlightOffer | null>(null);
  const [favorite, setFavorite] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshState, setRefreshState] = useState<"initial" | "updated" | "unavailable">("initial");
  const [refreshedAt, setRefreshedAt] = useState("");
  const [checkedAt, setCheckedAt] = useState(0);
  useEffect(() => {
    const update = () => setCheckedAt(Date.now());
    queueMicrotask(update);
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);
  const [shared, setShared] = useState(false);
  const [added, setAdded] = useState(false);
  const autoRefreshId = useRef<string | null>(null);
  const offer = current ?? ticket?.offer;

  useEffect(() => {
    if (!ticket) return;
    try {
      const json = localStorage.getItem(FAVORITES_KEY);
      const list: FlightOffer[] = json ? JSON.parse(json) : [];
      queueMicrotask(() => setFavorite(Array.isArray(list) && list.some(f => f.id === ticket.offer.id)));
    } catch { /* local storage optional */ }
  }, [ticket]);

  const checkPrice = useCallback(async () => {
    if (!offer || refreshing) return;
    setRefreshing(true);
    try {
      const params = new URLSearchParams({ origin: offer.origin, destination: offer.destination, departure: dateKey(offer.departureAt), view: "offers", limit: "100", fresh: "1" });
      if (offer.returnAt) params.set("return", dateKey(offer.returnAt));
      const response = await fetch(`/api/flights/data?${params}`, { cache: "no-store" });
      if (!response.ok) throw new Error("Flight data unavailable");
      const data = await response.json() as FlightDataResponse;
      if (!data.ok || !Array.isArray(data.offers)) throw new Error("Fare unavailable");
      const matched = data.offers.find(o => o.id === offer.id && dateKey(o.departureAt) === dateKey(offer.departureAt) && dateKey(o.returnAt ?? "") === dateKey(offer.returnAt ?? "")) ?? data.offers.find(o =>
        o.origin === offer.origin && o.destination === offer.destination &&
        o.airlineCode === offer.airlineCode && o.flightNumber === offer.flightNumber &&
        o.departureAt.slice(0, 16) === offer.departureAt.slice(0, 16) &&
        dateKey(o.returnAt ?? "") === dateKey(offer.returnAt ?? "") &&
        (!offer.returnAirlineCode || o.returnAirlineCode === offer.returnAirlineCode) &&
        (!offer.returnFlightNumber || o.returnFlightNumber === offer.returnFlightNumber));
      if (!matched) { setRefreshState("unavailable"); return; }
      setCurrent(matched);
      setRefreshState("updated");
      setRefreshedAt(new Intl.DateTimeFormat(dateLocales[locale], { hour: "2-digit", minute: "2-digit" }).format(new Date()));
    } catch { setRefreshState("unavailable"); }
    finally { setRefreshing(false); }
  }, [offer, refreshing, locale]);

  // SwiftUI .task refreshes the cached ticket once when its full page opens.
  // A deferred invocation avoids synchronous state updates within useEffect.
  useEffect(() => {
    const id = ticket?.offer.id;
    if (!id || autoRefreshId.current === id) return;
    // Mark only when the timer actually runs: React StrictMode can cancel
    // a first effect setup before its replacement effect has been scheduled.
    const handle = window.setTimeout(() => {
      if (autoRefreshId.current === id) return;
      autoRefreshId.current = id;
      void checkPrice();
    }, 90);
    return () => window.clearTimeout(handle);
  }, [ticket, checkPrice]);

  const toggleFavorite = () => {
    if (!offer) return;
    const nextFavorite = !favorite;
    setFavorite(nextFavorite);
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      const prev: FlightOffer[] = raw ? JSON.parse(raw) : [];
      const valid = Array.isArray(prev) ? prev.filter(f => f && f.id !== offer.id) : [];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(nextFavorite ? [...valid, offer] : valid));
    } catch { /* favorite still updates locally */ }
  };

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: "iumrah Flights", url: window.location.href });
      else { await navigator.clipboard.writeText(window.location.href); setShared(true); }
    } catch { /* user can cancel OS share sheet; never claim successful share */ }
  };

  const addToUmrah = () => {
    if (!offer) return;
    // Stage the exact cached offer for the package builder, never imply it is paid/confirmed.
    try { sessionStorage.setItem("iumrah.flights.selected.offer.v1", JSON.stringify({ offer, currency: ticket?.currency ?? "usd", adults: ticket?.adults ?? 1, children: ticket?.children ?? 0, infants: ticket?.infants ?? 0, addedAt: new Date().toISOString() })); }
    catch { /* private browsing mode may block storage */ }
    setAdded(true);
  };

  if (!offer || !ticket) return <div className={styles.page}><main className={styles.content}><Link className={styles.navBack} href="/hotels?mode=flights">{icon("arrowLeft")} {tr(["Назад к авиабилетам", "Back to flights", "Reyslarga qaytish", "Рейсларга қайтиш"])}</Link><div className={styles.tile}><h1>{tr(["Авиабилет не найден", "Flight not found", "Aviachipta topilmadi", "Авиачипта топилмади"])}</h1><p>{tr(["Вернитесь к поиску и выберите предложение заново.", "Return to search and choose a fare again.", "Qidiruvga qaytib, reysni qayta tanlang.", "Қидирувга қайтиб, рейсни қайта танланг."])}</p></div></main></div>;

  if (!checkedAt) return <main className={styles.page}><div className={styles.content}><div className={styles.tile}>{tr(["Проверяем актуальность рейса…", "Checking flight availability…", "Reys dolzarbligi tekshirilmoqda…", "Рейс долзарблиги текширилмоқда…"])}</div></div></main>;
  if (!isBookableDeparture(offer.departureAt, offer.originAirport || offer.origin, checkedAt)
    || (offer.returnAt && !isBookableDeparture(offer.returnAt, offer.destinationAirport || offer.destination, checkedAt, 0))) {
    return <main className={styles.page}><div className={styles.content}>
      <Link className={styles.navBack} href="/hotels?mode=flights">{icon("arrowLeft")} {tr(["Назад к авиабилетам", "Back to flights", "Reyslarga qaytish", "Рейсларга қайтиш"])}</Link>
      <div className={styles.tile}><h1>{tr(["Вылет уже недоступен", "This flight has expired", "Bu reys muddati o‘tgan", "Бу рейс муддати ўтган"])}</h1><p>{tr(["Выберите другую дату. Истёкшие предложения нельзя бронировать.", "Choose another date. Expired fares cannot be booked.", "Boshqa sanani tanlang. Eskirgan reyslarni bron qilib bo‘lmaydi.", "Бошқа санани танланг. Эскирган рейсларни брон қилиб бўлмайди."])}</p></div>
    </div></main>;
  }

  const airportOrigin = offer.originAirport || offer.origin;
  const airportDestination = offer.destinationAirport || offer.destination;
  const includesUmrah = ["JED", "MED"].some(code => code === offer.origin || code === offer.destination);
  const buyUrl = aviasalesUrl(offer, ticket.adults, ticket.children, ticket.infants, !!offer.returnAt, dateKey(offer.returnAt ?? offer.departureAt));
  const returnIsUnverified = Boolean(offer.returnAt && (!offer.returnAirlineCode || !offer.returnFlightNumber));
  const outboundLegs = verifiedItinerary(offer.outboundSegments, offer.origin, offer.destination, offer.transfers);
  const returnLegs = offer.returnAt ? verifiedItinerary(offer.inboundSegments, offer.destination, offer.origin, offer.returnTransfers ?? -1) : null;
  return <div className={styles.page}>
    <main className={styles.content}>
      <div className={styles.nav}><button type="button" className={styles.navBack} onClick={() => router.back()}>{icon("arrowLeft", 18)} <span>{tr(["Назад", "Back", "Orqaga", "Орқага"])}</span></button><strong>{tr(["Авиабилет", "Flight", "Aviachipta", "Авиачипта"])}</strong><div className={styles.tools}><button type="button" className={`${styles.iconButton} ${favorite ? styles.favActive : ""}`} onClick={toggleFavorite} aria-label={tr(["Сохранить рейс", "Save flight", "Reysni saqlash", "Рейсни сақлаш"])} aria-pressed={favorite}>{icon("heart", 20)}</button><button type="button" className={styles.iconButton} onClick={() => void share()} aria-label={tr(["Поделиться рейсом", "Share flight", "Reysni ulashish", "Рейсни улашиш"])}>{icon("share", 19)}</button></div></div>
      {shared && <p className={styles.statusMessage}>{tr(["Ссылка на авиабилет скопирована", "Flight link copied", "Aviachipta havolasi nusxalandi", "Авиачипта ҳаволаси нусхаланди"])}</p>}
      <section className={styles.tile}>
        <div className={styles.hero}>
          <span className={styles.blueBadge}>{tr([offer.returnAt ? "Туда и обратно" : "В одну сторону", offer.returnAt ? "Round-trip" : "One-way", offer.returnAt ? "Borib-kelish" : "Bir tomonga", offer.returnAt ? "Бориб-келиш" : "Бир томонга"])}</span>
          <strong>{displayMoney(offer.price, ticket.currency)}</strong>
          <p>{tr(["Недавно найденная цена · не является подтверждением бронирования", "Recently found fare · not a confirmed booking", "Yaqinda topilgan narx · bron tasdiqlanmagan", "Яқинда топилган нарх · брон тасдиқланмаган"])}</p>
        </div>
        <div className={styles.refreshRow}><span className={refreshState === "updated" ? styles.success : ""}>{icon(refreshState === "updated" ? "check" : "calendar", 15)} {refreshState === "updated" ? tr([`Обновлено в ${refreshedAt}`, `Updated at ${refreshedAt}`, `Yangilandi ${refreshedAt}`, `Янгиланди ${refreshedAt}`]) : tr(["Цена из недавних поисков", "Recently searched fare", "Yaqinda qidirilgan narx", "Яқинда қидирилган нарх"])}</span><button type="button" disabled={refreshing} onClick={() => void checkPrice()}>{refreshing ? tr(["Проверяем…", "Checking…", "Tekshirilmoqda…", "Текширилмоқда…"]) : tr(["Обновить цену", "Refresh price", "Narxni yangilash", "Нархни янгилаш"])}</button></div>
        {refreshState === "unavailable" && <p className={styles.warning}>{tr(["Этот тариф не удалось повторно найти в кэше. Проверьте актуальную цену у продавца.", "This cached fare could not be found again. Check live price with the seller.", "Bu tarif qayta topilmadi. Sotuvchida tekshiring.", "Бу тариф қайта топилмади. Сотувчида текширинг."])}</p>}
        <div className={styles.airlineRow}><span className={styles.airlineLogo}><AirlineLogo code={offer.airlineCode} /></span><span><b>{airlineName(offer.airlineCode)}</b><small>{[offer.airlineCode, offer.flightNumber].filter(Boolean).join(" ") || tr(["Номер уточняется", "Number unconfirmed", "Raqam noma’lum", "Рақам номаълум"])}</small></span><span className={styles.routeLabel}>{airportOrigin} → {airportDestination}</span></div>
      </section>

      <section className={styles.tile}><h2>{tr(["Маршрут билета", "Ticket itinerary", "Chipta yo‘nalishi", "Чипта йўналиши"])}</h2><ItineraryRow origin={airportOrigin} destination={airportDestination} date={offer.departureAt} airline={airlineName(offer.airlineCode)} flightNumber={offer.flightNumber} locale={dateLocales[locale]} />{offer.returnAt && <><div className={styles.rule} /><ItineraryRow origin={airportDestination} destination={airportOrigin} date={offer.returnAt} airline={offer.returnAirlineCode ? airlineName(offer.returnAirlineCode) : tr(["Перевозчик не подтверждён", "Carrier unconfirmed", "Tashuvchi tasdiqlanmagan", "Ташувчи тасдиқланмаган"])} flightNumber={offer.returnFlightNumber ?? ""} locale={dateLocales[locale]} /></>}</section>

      <section className={styles.tile}><h2>{tr(["Условия тарифа", "Fare conditions", "Tarif shartlari", "Тариф шартлари"])}</h2><div className={styles.conditions}><Condition icon="archive" color="green" label={tr(["Ручная кладь и багаж", "Cabin & checked baggage", "Qo‘l yuki va bagaj", "Қўл юки ва багаж"])} value={tr(["Уточняются при проверке тарифа", "Confirmed during fare check", "Tarif tekshirilganda aniqlanadi", "Тариф текширилганда аниқланади"])} /><Condition icon={isDirect(offer) ? "check" : "branch"} color={isDirect(offer) ? "green" : "orange"} label={tr(["Маршрут", "Route", "Yo‘nalish", "Йўналиш"])} value={isDirect(offer) ? tr(["Прямой", "Non-stop", "To‘g‘ri", "Тўғри"]) : tr(["С пересадками", "Connecting", "Almashish bilan", "Алмашиш билан"])} /><Condition icon="refund" color="neutral" label={tr(["Обмен и возврат", "Changes & refunds", "Almashtirish va qaytarish", "Алмаштириш ва қайтариш"])} value={tr(["По правилам тарифа продавца", "According to seller rules", "Sotuvchi qoidalariga ko‘ra", "Сотувчи қоидаларига кўра"])} />{offer.returnAt && <Condition icon="arrowRight" color="blue" label={tr(["Тип билета", "Ticket type", "Chipta turi", "Чипта тури"])} value={tr(["Туда-обратно", "Round trip", "Borib-kelish", "Бориб-келиш"])} />}</div></section>

      <LegCard title={tr(["Перелёт туда", "Outbound flight", "Borish reysi", "Бориш рейси"])} origin={airportOrigin} destination={airportDestination} when={offer.departureAt} minutes={offer.durationMinutes} stops={offer.transfers} airline={airlineName(offer.airlineCode)} airlineCode={offer.airlineCode} flightNumber={offer.flightNumber} verifiedSegments={outboundLegs} locale={dateLocales[locale]} tr={tr} />
      {offer.returnAt && <LegCard title={tr(["Обратный перелёт", "Return flight", "Qaytish reysi", "Қайтиш рейси"])} origin={airportDestination} destination={airportOrigin} when={offer.returnAt} minutes={offer.returnDurationMinutes ?? 0} stops={offer.returnTransfers ?? -1} airline={offer.returnAirlineCode ? airlineName(offer.returnAirlineCode) : tr(["Не подтверждено", "Unconfirmed", "Tasdiqlanmagan", "Тасдиқланмаган"])} airlineCode={offer.returnAirlineCode ?? ""} flightNumber={offer.returnFlightNumber ?? ""} verifiedSegments={returnLegs} locale={dateLocales[locale]} tr={tr} />}
      {returnIsUnverified && <div className={styles.orangeNotice}>{icon("exclamationCircle")} {tr(["Data API не подтверждает перевозчика и номер обратного рейса. Уточните их у продавца перед оплатой.", "Return carrier and flight number are not verified by the Data API. Confirm before paying.", "Qaytish reysi ma’lumotlarini sotuvchidan tekshiring.", "Қайтиш рейси маълумотларини сотувчидан текширинг."])}</div>}
      {((offer.transfers > 0 && !outboundLegs) || ((offer.returnTransfers ?? 0) > 0 && !returnLegs)) && <div className={styles.orangeNotice}><b>{tr(["Маршрут с пересадками", "Connecting itinerary", "Almashishli yo‘nalish", "Алмашишли йўналиш"])}</b><p>{tr(["Data API не содержит промежуточные аэропорты и длительность каждой пересадки. Подробности каждого сегмента уточните в Aviasales.", "Data API lacks intermediate airports and layover durations. Confirm every segment with Aviasales.", "Barcha segment tafsilotlarini Aviasales’da tekshiring.", "Барча сегмент тафсилотларини Aviasales’да текширинг."])}</p><a href={buyUrl} target="_blank" rel="noopener noreferrer">{tr(["Посмотреть все перелёты на Aviasales", "View all flight legs on Aviasales", "Barcha reyslarni ko‘rish", "Барча рейсларни кўриш"])} ↗</a></div>}
      <button type="button" className={styles.trackCard} onClick={toggleFavorite}>{icon(favorite ? "check" : "heart", 22)}<span><b>{favorite ? tr(["Рейс сохранён", "Flight saved", "Reys saqlandi", "Рейс сақланди"]) : tr(["Сохранить и следить за ценой", "Save and track fare", "Saqlash va narxni kuzatish", "Сақлаш ва нархни кузатиш"])}</b><small>{tr(["Можно вернуться к этому билету из избранного. Автоматические уведомления о цене в вебе пока не подключены.", "Return to this ticket from favorites. Automatic web fare alerts are not yet enabled.", "Ushbu reysni sevimlilardan topasiz. Avtomatik bildirishnomalar hozircha yo‘q.", "Ушбу рейсни севимлилардан топасиз. Автоматик билдиришномалар ҳозирча йўқ."])}</small></span>{icon(favorite ? "check" : "chevronRight")}</button>
      <div className={styles.orangeNotice}>{icon("exclamationCircle")} {tr(["Это недавно найденная цена. Перед оплатой проверьте тариф, багаж и наличие мест.", "This is a recently found fare. Verify price, baggage, and seat availability before payment.", "To‘lovdan oldin narx, bagaj va o‘rinlarni tekshiring.", "Тўловдан олдин нарх, багаж ва ўринларни текширинг."])}</div>
      <a href={buyUrl} target="_blank" rel="noopener noreferrer" className={styles.buyButton}>{icon("airplane", 20)} {tr(["Проверить и купить", "Check fare & buy", "Tekshirish va sotib olish", "Текшириш ва сотиб олиш"])} <span>↗</span></a>
      {includesUmrah && <button type="button" className={styles.addButton} onClick={addToUmrah}>{icon(added ? "check" : "plus", 19)} {added ? tr(["Рейс сохранён для сборки", "Flight saved for package", "Reys paket uchun saqlandi", "Рейс пакет учун сақланди"]) : tr(["Сохранить для сборки Umrah", "Save for Umrah package", "Umra paketi uchun saqlash", "Умра пакети учун сақлаш"])} {icon("arrowRight", 16)}</button>}
      {added && <Link href="/manual" className={styles.nextLink}>{tr(["Перейти к сборке Umrah", "Continue to Umrah package", "Umra paketiga o‘tish", "Умра пакетига ўтиш"])} →</Link>}
    </main>
  </div>;
}

function ItineraryRow({ origin, destination, date, airline, flightNumber, locale }: { origin: string; destination: string; date: string; airline: string; flightNumber: string; locale: string }) {
  return <div className={styles.itinerary}><span className={styles.iconCircle}>{icon("airplane")}</span><span><b>{origin} → {destination}</b><strong>{displayDate(date, locale, { day: "numeric", month: "long", year: "numeric" })}</strong><small>{[airline, flightNumber].filter(Boolean).join(" · ")}</small></span></div>;
}
function Condition({ icon: name, color, label, value }: { icon: SymbolName; color: "green" | "orange" | "neutral" | "blue"; label: string; value: string }) {
  return <div className={styles.condition}><span className={styles[color]}>{icon(name, 18)}</span><span><b>{label}</b><small>{value}</small></span></div>;
}
function AirlineLogo({ code }: { code: string }) {
  const [failed, setFailed] = useState(false);
  const valid = /^[A-Z0-9]{2}$/.test(code.toUpperCase());
  if (!valid || failed) return <b>{code || "✈"}</b>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`https://www.gstatic.com/flights/airline_logos/70px/${code.toUpperCase()}.png`}
    alt="" loading="lazy" onError={() => setFailed(true)} />;
}

function LegCard({ title, origin, destination, when, minutes, stops, airline, airlineCode, flightNumber, verifiedSegments, locale, tr }: {
  title: string; origin: string; destination: string; when: string; minutes: number; stops: number;
  airline: string; airlineCode: string; flightNumber: string; verifiedSegments?: VerifiedFlightSegment[] | null; locale: string; tr: (strings: [string, string, string, string]) => string;
}) {
  const estimatedArrival = arrivalTime(when, minutes, destination);
  const stopsText = stops < 0 ? tr(["Не подтверждено", "Unconfirmed", "Tasdiqlanmagan", "Тасдиқланмаган"])
    : stops === 0 ? tr(["Прямой", "Non-stop", "To‘g‘ri", "Тўғри"])
    : `${stops} ${tr(["перес.", "stops", "to‘xtash", "тўхташ"])}`;
  return <section className={styles.tile}>
    <h2>{origin} — {destination}</h2>
    <p className={styles.subtitle}>{durationText(minutes, locale)} · {stopsText}</p>
    <div className={styles.legHeader}><span className={styles.airlineLogo}><AirlineLogo code={airlineCode} /></span><span><b>{airline}</b><small>{flightNumber || tr(["Номер не подтверждён", "Flight number unconfirmed", "Raqam noma’lum", "Рақам номаълум"])}</small></span><span className={styles.legRole}>{title}</span></div>
    {stops > 0 && !verifiedSegments && <p className={styles.warning}>{tr(["С пересадками: детали каждого сегмента доступны у продавца.", "Connecting flight: segment details available from seller.", "Har bir segmentni sotuvchida tekshiring.", "Ҳар бир сегментни сотувчида текширинг."])}</p>}
    {verifiedSegments && <div className={styles.verifiedRoute}>
      {verifiedSegments.map((leg, index) => <div key={`${leg.originAirport}-${leg.destinationAirport}-${leg.departureAt}`} className={styles.verifiedLeg}>
        {index > 0 && <p className={styles.layover}>{icon("calendar", 13)} {tr(["Пересадка", "Connection", "Tranzit", "Транзит"])} · {leg.originAirport} · {durationText(layoverMinutes(verifiedSegments[index - 1], leg) ?? 0, locale)}</p>}
        <div className={styles.verifiedLegHeader}><span className={styles.airlineLogo}><AirlineLogo code={leg.airlineCode} /></span><span><b>{airlineName(leg.airlineCode)}</b><small>{leg.flightNumber}</small></span></div>
        <div className={styles.verifiedLegTimes}><span>{timeOf(leg.departureAt)} · {leg.originAirport}</span>{icon("airplane", 13)}<span>{timeOf(leg.arrivalAt)} · {leg.destinationAirport}</span></div>
      </div>)}
    </div>}
    {!verifiedSegments && <div className={styles.timelineVertical}>
      <div className={styles.timelineRail}><span /><i /><span /></div>
      <div className={styles.timelineStops}>
        <div><b>{timeOf(when)}</b><small>{displayDate(when, locale, { day: "numeric", month: "long", year: "numeric" })}</small><strong>{origin}</strong></div>
        <div><b>{estimatedArrival}</b><small>{estimatedArrival === "—" ? tr(["Время прибытия уточняется", "Arrival time unconfirmed", "Yetib kelish vaqti aniqlanmoqda", "Етиб келиш вақти аниқланмоқда"]) : tr(["Расчётное время прибытия", "Estimated arrival time", "Taxminiy yetib kelish", "Тахминий етиб келиш"])}</small><strong>{destination}</strong></div>
      </div>
    </div>}
  </section>;
}
