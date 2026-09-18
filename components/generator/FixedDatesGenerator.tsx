"use client";

import Image from "next/image";
import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import type { Airport } from "@/lib/airports/types";
import {
  fetchCuratedRecommendations,
  fetchHotelDetail,
  fetchHotelsByCity,
  formatDuration,
  formatLongTripDate,
  formatMoney,
  formatTime,
  formatTripDate,
  publishedFlightGroups,
  requestPackageQuote,
  resolveHotelRoom,
  resolveHotelsForTier,
  selectableHotelStarsForTier,
  resolvePublishedSelection,
  savePackageDraft,
  stayPlanForJourney,
  type CuratedFlightRecommendation,
  type DirectJourneyOption,
  type HotelSummary,
  type MealSelection,
  type PackageQuote,
  type PackageTier,
  type PublishedFlightSelection,
  type TravelerSelection,
  type WebPackageDraft,
} from "@/lib/web-package";
import styles from "./FixedDatesGenerator.module.css";

type GeneratorStage = "trip" | "hotel" | "transfer" | "ready";
type FlightPathMode = "direct" | "dates" | "weekend";
type SaudiArrivalAirport = "JED" | "MED";
type TransferVehicle = "malibu" | "carnival" | "yukon";
type HotelBundle = Awaited<ReturnType<typeof resolveHotelsForTier>>;

type ComparisonOption = {
  tier: PackageTier;
  quote: PackageQuote;
  hotels: HotelBundle;
};

const initialTravelers: TravelerSelection = { adults: 2, children: 0, infants: 0, rooms: 1 };
const defaultMeals: MealSelection = { makkahLunch: false, makkahDinner: false, madinahDinner: false };

const visualStages = [
  { id: "trip", icon: "calendar", label: "Поездка", color: "#ff8a2a" },
  { id: "hotel", icon: "building_2_fill", label: "Отели", color: "#6f63e8" },
  { id: "flight", icon: "airplane", label: "Перелёт", color: "#1689f5" },
  { id: "transfer", icon: "car_fill", label: "Трансфер", color: "#2dbfc7" },
  { id: "ready", icon: "checkmark_seal_fill", label: "Готово", color: "#42c879" },
] as const;

const generatorStageIndex: Record<GeneratorStage, number> = { trip: 0, hotel: 1, transfer: 3, ready: 4 };

const tiers: Array<{
  id: PackageTier;
  title: string;
  stars: string;
  subtitle: string;
  headline: string;
  body: string;
  bullets: string[];
  icon: string;
  popular?: boolean;
}> = [
  {
    id: "economy",
    title: "Economy",
    stars: "2★ · 1★",
    subtitle: "Самое необходимое для самостоятельной Умры.",
    headline: "Практичный пакет",
    body: "Для тех, кто хочет сохранить бюджет и собрать полноценную поездку без лишнего. Основная цель — выгодная личная Умра с базовым комфортом.",
    bullets: ["Базовый уровень отеля 2★ / 1★", "Лучше всего, если приоритет — цена", "Все основные этапы уже внутри одного пакета"],
    icon: "leaf_arrow_circlepath",
  },
  {
    id: "standard",
    title: "Standard",
    stars: "3★",
    subtitle: "Оптимальный баланс цены, расположения и сервиса.",
    headline: "Сбалансированная база",
    body: "Оптимальный старт для большинства поездок: аккуратный баланс цены, расположения и привычных удобств.",
    bullets: ["3★ отель как основной уровень", "Хороший баланс цены и повседневного удобства", "Подходит для большинства индивидуальных поездок"],
    icon: "list_bullet",
    popular: true,
  },
  {
    id: "comfort",
    title: "Comfort",
    stars: "4★",
    subtitle: "Комфортные отели и завтрак уже включён.",
    headline: "Больше ежедневного удобства",
    body: "Комфортный вариант для тех, кто хочет меньше бытовой нагрузки и более приятный ежедневный ритм поездки.",
    bullets: ["4★ уровень с более удобным проживанием", "Меньше бытовых компромиссов каждый день", "Хороший выбор для семей и спокойной поездки"],
    icon: "sparkles",
  },
  {
    id: "luxury",
    title: "Luxury",
    stars: "5★",
    subtitle: "Премиальный уровень проживания и сервиса.",
    headline: "Максимально близко к Хараму",
    body: "Премиальный формат для тех, кто хочет самый высокий уровень сервиса и максимально сократить дорогу до Харама.",
    bullets: ["5★ уровень и премиальная подача", "Максимальная близость к Хараму", "Для тех, кто хочет сократить нагрузку в поездке"],
    icon: "star_fill",
  },
];

const vehicles: Array<{
  id: TransferVehicle;
  title: string;
  className: string;
  image: string;
  people: number;
  luggage: number;
  description: string;
  delta: string;
}> = [
  { id: "malibu", title: "Chevrolet Malibu", className: "PRIVATE", image: "/iumrah/transfer-malibu.png", people: 3, luggage: 2, description: "Приватный седан для пары или небольшой семьи.", delta: "Включено" },
  { id: "carnival", title: "Kia Carnival", className: "FAMILY", image: "/iumrah/transfer-carnival.png", people: 7, luggage: 5, description: "Рекомендуем для семьи: больше пространства и багажа.", delta: "Включено" },
  { id: "yukon", title: "GMC Yukon", className: "VIP", image: "/iumrah/transfer-yukon.png", people: 6, luggage: 5, description: "VIP SUV для премиального приватного путешествия.", delta: "+$750" },
];

const defaultAirport: Airport = {
  iata: "TAS", icao: "UTTT", name: "Tashkent International Airport", city: "Tashkent", country: "Uzbekistan", countryCode: "UZ", region: "Tashkent", lat: 41.2579, lon: 69.2812, type: "large", score: 1000, aliases: [],
};

function CupertinoGlyph({ name, size = 20, className }: { name: string; size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={className}
      data-icon-system="flutter-cupertino-icons"
      style={{
        width: size, height: size, flex: `0 0 ${size}px`, display: "inline-flex", alignItems: "center", justifyContent: "center",
        fontFamily: "IumrahCupertinoIcons", fontSize: size, lineHeight: 1, fontStyle: "normal", fontWeight: 400,
        letterSpacing: "normal", whiteSpace: "nowrap", fontFeatureSettings: '"liga"', WebkitFontFeatureSettings: '"liga"',
        WebkitFontSmoothing: "antialiased", textRendering: "optimizeLegibility",
      }}
    >
      {name}
    </span>
  );
}

function totalTravelers(value: TravelerSelection) {
  return value.adults + value.children + value.infants;
}

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function monthGrid(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const mondayOffset = (first.getDay() + 6) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  return [
    ...Array.from({ length: mondayOffset }, () => null as Date | null),
    ...Array.from({ length: days }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index + 1)),
  ];
}

function monthTitle(date: Date) {
  const value = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(date);
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function shortRussianDate(value: string | null | undefined) {
  if (!value) return "Не выбрано";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" }).format(date).replace(".", "");
}

type EstimatedSavings = {
  percent: number;
  totalSavings: number;
  perPersonSavings: number;
};

function estimatedSoloBasePrice(tier: PackageTier, routeScope: "makkah" | "both") {
  const both = routeScope === "both";
  if (tier === "economy") return both ? 980 : 860;
  if (tier === "standard") return both ? 1210 : 1080;
  if (tier === "comfort") return both ? 1480 : 1320;
  return both ? 1880 : 1690;
}

function estimatedTripNights(departure?: string | null, returnDate?: string | null) {
  if (!departure || !returnDate) return 6;
  const start = new Date(`${departure.slice(0, 10)}T12:00:00`);
  const end = new Date(`${returnDate.slice(0, 10)}T12:00:00`);
  const diff = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  return Number.isFinite(diff) ? Math.max(3, diff) : 6;
}

function estimatedSavings({
  people,
  tier,
  routeScope,
  departure,
  returnDate,
}: {
  people: number;
  tier: PackageTier;
  routeScope: "makkah" | "both";
  departure?: string | null;
  returnDate?: string | null;
}): EstimatedSavings | null {
  const count = Math.max(1, people);
  if (count <= 1) return null;

  // Exact parity with TripBuilderView.swift.
  const sharedWeight = 0.24;
  const occupancyFactor = (count - 1) / count;
  const rawPercent = sharedWeight * occupancyFactor * 100;
  const percent = Math.max(6, Math.round(rawPercent));
  const nights = estimatedTripNights(departure, returnDate);
  const soloPerPilgrim = estimatedSoloBasePrice(tier, routeScope) + Math.max(0, nights - 5) * 42;
  const soloTotal = soloPerPilgrim * count;
  const totalSavings = Math.max(0, soloTotal * percent / 100);
  return { percent, totalSavings, perPersonSavings: totalSavings / count };
}

function savingsMoney(value: number) {
  return new Intl.NumberFormat("ru-RU", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function friendlyGeneratorError(error: unknown, fallback: string) {
  const raw = error instanceof Error ? error.message.trim() : "";
  if (!raw) return fallback;
  if (/D1_ERROR|SQLITE_ERROR|near \"%\"|INTERNAL_SERVER_ERROR|WORKER_EXCEPTION/i.test(raw)) return fallback;
  if (/PRIMARY_HOTEL|HOTEL.*UNAVAILABLE|HOTELS_UNAVAILABLE/i.test(raw)) return "Сейчас не удалось загрузить актуальные отели. Попробуйте ещё раз через несколько секунд.";
  if (/FLIGHT|RECOMMENDATION|PUBLISHED/i.test(raw)) return "Сейчас не удалось обновить опубликованные рейсы. Попробуйте ещё раз.";
  if (/QUOTE|PRICE|PRICING/i.test(raw)) return "Не удалось получить актуальную цену пакета. Попробуйте пересчитать ещё раз.";
  return raw;
}

function localAirlineLogoSrc(code: string) {
  return code.trim().toUpperCase() === "C6" ? "/iumrah/centrum-air-logo.png" : null;
}

function remoteAirlineLogoSrc(code: string) {
  const normalized = code.trim().toUpperCase();
  return /^[A-Z0-9]{2}$/.test(normalized)
    ? `https://www.gstatic.com/flights/airline_logos/70px/${normalized}.png`
    : null;
}

function airlineInitials(name: string, code: string) {
  const normalized = name.trim().split(/\s+/).filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return normalized || code.trim().slice(0, 2).toUpperCase() || "IA";
}

function InlineRoute({ from, to, size = 11 }: { from: string; to: string; size?: number }) {
  return <span className={styles.inlineRoute}><span>{from}</span><Symbol name="arrowRight" size={size} /><span>{to}</span></span>;
}

function StarRating({ value, size = 10 }: { value: number; size?: number }) {
  const count = Math.max(1, Math.min(5, value));
  return (
    <span className={styles.starRating} aria-label={`${count} звёзд`}>
      {Array.from({ length: count }, (_, index) => <Symbol key={index} name="star" size={size} />)}
    </span>
  );
}

function AirlineMark({ name, code, size = 46 }: { name: string; code: string; size?: number }) {
  const localSrc = localAirlineLogoSrc(code);
  const remoteSrc = remoteAirlineLogoSrc(code);
  return (
    <span className={styles.airlineMark} style={{ width: size, height: size }}>
      <b>{airlineInitials(name, code)}</b>
      {localSrc ? (
        <Image src={localSrc} alt="" width={size} height={size} className={styles.airlineLogo} />
      ) : remoteSrc ? (
        <>
          {/* Match iOS AirlineLogoView: verified IATA carriers use the Google Flights mark. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={remoteSrc} alt="" className={styles.airlineLogo} onError={(event) => { event.currentTarget.style.display = "none"; }} />
        </>
      ) : null}
    </span>
  );
}

function GeneratorHeader({ stage, onBack, currentPrice }: { stage: GeneratorStage; onBack: () => void; currentPrice?: string }) {
  const activeIndex = generatorStageIndex[stage];
  const [lapOffset, setLapOffset] = useState(0);
  const [manualOffset, setManualOffset] = useState(0);
  const [dragTranslation, setDragTranslation] = useState(0);
  const dragStartXRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let frame = 0;
    let cancelled = false;
    const delay = window.setTimeout(() => {
      const started = performance.now();
      const duration = 1550;
      const tick = (now: number) => {
        if (cancelled) return;
        const progress = Math.min(1, (now - started) / duration);
        const eased = 0.5 - (Math.cos(Math.PI * progress) / 2);
        setLapOffset(eased * visualStages.length);
        if (progress < 1) frame = window.requestAnimationFrame(tick);
        else setLapOffset(0);
      };
      frame = window.requestAnimationFrame(tick);
    }, 260);
    return () => { cancelled = true; window.clearTimeout(delay); if (frame) window.cancelAnimationFrame(frame); };
  }, [stage]);

  useEffect(() => () => {
    if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
  }, []);

  function onCarouselPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    dragStartXRef.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onCarouselPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (dragStartXRef.current === null) return;
    setDragTranslation(event.clientX - dragStartXRef.current);
  }

  function onCarouselPointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    if (dragStartXRef.current === null) return;
    const steps = Math.max(-2, Math.min(2, Math.round(-dragTranslation / 68)));
    setManualOffset((value) => value + steps);
    setDragTranslation(0);
    dragStartXRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    resetTimerRef.current = window.setTimeout(() => setManualOffset(0), 1000);
  }

  const carouselPosition = activeIndex + lapOffset + manualOffset - (dragTranslation / 68);

  return (
    <header className={styles.generatorHeader}>
      <div className={styles.generatorHeaderTop}>
        <button type="button" className={styles.nativeBackButton} onClick={onBack} aria-label="Назад">
          <CupertinoGlyph name="chevron_left" size={25} />
        </button>
        <div
          className={styles.stageCarousel}
          aria-hidden="true"
          onPointerDown={onCarouselPointerDown}
          onPointerMove={onCarouselPointerMove}
          onPointerUp={onCarouselPointerEnd}
          onPointerCancel={onCarouselPointerEnd}
        >
          <span className={styles.stageAmbient} style={{ background: visualStages[activeIndex].color }} />
          {visualStages.map((item, index) => {
            const angle = ((index - carouselPosition) * Math.PI * 2) / visualStages.length;
            const depth = Math.cos(angle);
            const frontness = (depth + 1) / 2;
            const x = Math.sin(angle) * 90;
            const y = 6 * (1 - frontness);
            const scale = 0.56 + (0.46 * frontness);
            const opacity = 0.14 + (0.86 * Math.pow(frontness, 0.9));
            const blur = 5.5 * (1 - frontness);
            return (
              <span
                key={item.id}
                className={styles.stageTile}
                style={{
                  transform: `translate3d(${x}px, ${y}px, 0) scale(${scale}) rotateY(${-Math.sin(angle) * 18}deg)`,
                  opacity, filter: `blur(${blur}px)`, zIndex: Math.round(depth * 10 + 20), color: item.color,
                  boxShadow: `0 ${Math.round(7 * frontness)}px ${Math.round(14 * frontness)}px color-mix(in srgb, ${item.color} ${Math.round(13 * frontness)}%, transparent)`,
                }}
              >
                <CupertinoGlyph name={item.icon} size={30} />
              </span>
            );
          })}
        </div>
      </div>
      <div className={styles.progressRow}>
        <div className={styles.progressMeta}>
          <span>Шаг {activeIndex + 1} / 5</span>
          {currentPrice ? <strong>{currentPrice}</strong> : <strong>{visualStages[activeIndex].label}</strong>}
        </div>
        <div className={styles.progressSegments}>
          {visualStages.map((item, index) => <span key={item.id} className={index <= activeIndex ? styles.progressDone : ""} />)}
        </div>
      </div>
    </header>
  );
}

function Counter({ label, subtitle, value, min, max, onChange }: { label: string; subtitle?: string; value: number; min: number; max: number; onChange: (next: number) => void }) {
  return (
    <div className={styles.counterRow}>
      <div><strong>{label}</strong>{subtitle ? <small>{subtitle}</small> : null}</div>
      <div className={styles.counterControl}>
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min}><Symbol name="minus" size={16} /></button>
        <b>{value}</b>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max}><Symbol name="plus" size={16} /></button>
      </div>
    </div>
  );
}


function DirectFlightCard({
  recommendation,
  selected,
  direction,
  onSelect,
}: {
  recommendation: CuratedFlightRecommendation;
  selected: boolean;
  direction: "outbound" | "return";
  onSelect: () => void;
}) {
  const leg = recommendation.outbound;
  return (
    <button
      type="button"
      className={`${styles.directFlightCard} ${selected ? styles.directFlightCardSelected : ""}`}
      onClick={onSelect}
      aria-pressed={selected}
    >
      <span className={styles.directFlightTop}>
        <span className={styles.directFlightIdentity}>
          <AirlineMark name={leg.airline} code={leg.airline_code} size={42} />
          <span>
            <strong>{leg.airline || "Авиакомпания"}</strong>
            <small>{leg.flight_number}</small>
          </span>
        </span>
        <span className={styles.directFlightBadge}>ПРЯМОЙ</span>
      </span>

      <span className={styles.directFlightRoute}>
        <CupertinoGlyph name={direction === "outbound" ? "airplane" : "airplane"} size={18} />
        <b>{leg.origin}</b>
        <CupertinoGlyph name="arrow_right" size={15} />
        <b>{leg.destination}</b>
        <em>{shortRussianDate(recommendation.outboundDate)}</em>
      </span>

      <span className={styles.directFlightTimes}>
        <span><small>Вылет</small><strong>{formatTime(leg.departure_at)}</strong></span>
        <span className={styles.directFlightLine}><i /><CupertinoGlyph name="airplane" size={13} /><i /></span>
        <span><small>Прилёт</small><strong>{formatTime(leg.arrival_at)}</strong></span>
      </span>

      <span className={styles.directFlightAction}>
        <strong>{selected ? "Выбрано" : "Выбрать рейс"}</strong>
        <span data-selected={selected ? "true" : "false"}>
          <CupertinoGlyph name={selected ? "checkmark" : "arrow_right"} size={15} />
        </span>
      </span>
    </button>
  );
}

function CompleteDirectFlightCard({
  recommendation,
  selected,
  onSelect,
}: {
  recommendation: CuratedFlightRecommendation;
  selected: boolean;
  onSelect: () => void;
}) {
  const inbound = recommendation.inbound;
  if (!inbound) return null;
  return (
    <button
      type="button"
      className={`${styles.directFlightCard} ${styles.completeDirectFlightCard} ${selected ? styles.directFlightCardSelected : ""}`}
      onClick={onSelect}
      aria-pressed={selected}
    >
      <span className={styles.directFlightTop}>
        <span className={styles.directFlightIdentity}>
          <AirlineMark name={recommendation.outbound.airline} code={recommendation.outbound.airline_code} size={42} />
          <span><strong>{recommendation.outbound.airline || "Авиакомпания"}</strong><small>{recommendation.flightNumbers.join(" · ")}</small></span>
        </span>
        <span className={styles.directFlightBadge}>ТУДА · ОБРАТНО</span>
      </span>
      <span className={styles.completeDirectLeg}><small>Туда</small><b>{recommendation.outbound.origin} → {recommendation.outbound.destination}</b><em>{shortRussianDate(recommendation.outboundDate)}</em></span>
      <span className={styles.completeDirectLeg}><small>Обратно</small><b>{inbound.origin} → {inbound.destination}</b><em>{shortRussianDate(recommendation.inboundDate)}</em></span>
      <span className={styles.directFlightAction}>
        <strong>{selected ? "Даты выбраны" : "Выбрать пару"}</strong>
        <span data-selected={selected ? "true" : "false"}><CupertinoGlyph name={selected ? "checkmark" : "arrow_right"} size={15} /></span>
      </span>
    </button>
  );
}

function MealPlan({
  city,
  tier,
  meals,
  mealUnit,
  onChange,
}: {
  city: "makkah" | "madinah";
  tier: PackageTier;
  meals: MealSelection;
  mealUnit: number;
  onChange: (next: MealSelection) => void;
}) {
  const rows: Array<{ key: keyof MealSelection; title: string }> = city === "makkah"
    ? [{ key: "makkahLunch", title: "Обед" }, { key: "makkahDinner", title: "Ужин" }]
    : [{ key: "madinahDinner", title: "Ужин" }];
  const selectable = tier === "comfort" || tier === "luxury";
  return (
    <div className={styles.hotelMealPlan}>
      <div className={styles.hotelMealHeader}>
        <span className={styles.mealIcon}><CupertinoGlyph name="leaf_arrow_circlepath" size={15} /></span>
        <div><strong>Питание в отеле</strong><small>{city === "makkah" ? "Мекка · завтрак, обед и ужин" : "Медина · завтрак и ужин"}</small></div>
      </div>
      <div className={styles.hotelMealRow}>
        <div><b><CupertinoGlyph name="sunrise_fill" size={14} /></b><p><strong>Завтрак</strong><small>Включено · без доплаты</small></p></div>
        <span className={styles.includedCheck}><CupertinoGlyph name="checkmark" size={11} /></span>
      </div>
      {!selectable ? (
        <div className={styles.hotelMealStaticNote}>
          <span className={styles.includedCheck}><CupertinoGlyph name="info_circle" size={12} /></span>
          <p>{tier === "economy" || tier === "standard" ? "Для этой категории дополнительные приёмы пищи не добавляются. Завтрак включён только если он уже есть у выбранного опубликованного тарифа." : "Состав питания зависит от выбранного отеля и категории пакета."}</p>
        </div>
      ) : null}
      {selectable ? rows.map((row) => (
        <label className={styles.hotelMealRow} key={row.key}>
          <div><b><CupertinoGlyph name={row.title === "Ужин" ? "moon_stars_fill" : "sun_max_fill"} size={13} /></b><p><strong>{row.title}</strong><small>${mealUnit} · за человека / день</small></p></div>
          <input type="checkbox" checked={meals[row.key]} onChange={(event) => onChange({ ...meals, [row.key]: event.target.checked })} />
          <i />
        </label>
      )) : null}
    </div>
  );
}

function HotelCard({
  role,
  city,
  hotel,
  nights,
  roomId,
  tier,
  meals,
  mealUnit,
  onMealsChange,
  onDetails,
  onChangeHotel,
  onRefundPolicy,
}: {
  role: "makkah" | "madinah";
  city: string;
  hotel: HotelSummary;
  nights: number;
  roomId: string | null;
  tier: PackageTier;
  meals: MealSelection;
  mealUnit: number;
  onMealsChange: (next: MealSelection) => void;
  onDetails: () => void;
  onChangeHotel: () => void;
  onRefundPolicy: () => void;
}) {
  const cover = hotel.images.find((image) => image.isCover)?.url ?? hotel.images[0]?.url ?? "/iumrah/hotels-showcase.jpeg";
  const room = hotel.rooms.find((item) => item.id === roomId);
  return (
    <article className={styles.hotelCard}>
      <div className={styles.hotelPhotoShell}>
        <div className={styles.hotelPhotoWrap}>
          {/* External hotel URLs are intentionally not coupled to next/image host allowlists. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt={hotel.name} className={styles.hotelPhoto} />
        </div>
      </div>
      <div className={styles.hotelInfo}>
        <div className={styles.hotelRecommendationRow}>
          <span className={styles.recommendBadge}><CupertinoGlyph name="sparkles" size={12} /> Рекомендуем iumrah</span>
          <span className={styles.hotelSelectedSeal}><CupertinoGlyph name="checkmark_circle_fill" size={20} /></span>
        </div>
        <div className={styles.hotelIdentity}>
          <small className={styles.hotelMeta}>PRIMARY HOTEL <StarRating value={hotel.stars ?? 3} size={9} /> <span>· {city}</span></small>
          <h2>{hotel.name}</h2>
        </div>
        <div className={styles.hotelFacts}>
          <span><CupertinoGlyph name="location_fill" size={13} /> {hotel.city || city}</span>
          <span><CupertinoGlyph name="bed_double_fill" size={13} /> {room?.name ?? "Подходящий номер"}</span>
          <span>{nights} ноч.</span>
        </div>
        <MealPlan city={role} tier={tier} meals={meals} mealUnit={mealUnit} onChange={onMealsChange} />
        <div className={styles.hotelActions}>
          <button type="button" onClick={onDetails}><CupertinoGlyph name="info_circle" size={15} /> Посмотреть отель</button>
          <button type="button" onClick={onChangeHotel}><CupertinoGlyph name="arrow_2_circlepath" size={15} /> Изменить отель</button>
        </div>
        <button type="button" className={styles.hotelRefundButton} onClick={onRefundPolicy}>
          <span className={styles.hotelRefundButtonIcon}><CupertinoGlyph name="arrow_uturn_left_circle_fill" size={18} /></span>
          <span className={styles.hotelRefundButtonText}>
            <strong>Политика возврата</strong>
            <small>Условия отмены и возврата по отелю</small>
          </span>
          <CupertinoGlyph name="chevron_right" size={15} />
        </button>
      </div>
    </article>
  );
}

function HotelSheet({
  mode,
  role,
  current,
  choices,
  tier,
  loading,
  selecting,
  onClose,
  onSelect,
  onRefundOpen,
}: {
  mode: "detail" | "select";
  role: "makkah" | "madinah";
  current: HotelSummary;
  choices: HotelSummary[];
  tier: PackageTier;
  loading: boolean;
  selecting: string | null;
  onClose: () => void;
  onSelect: (hotel: HotelSummary) => void;
  onRefundOpen: () => void;
}) {
  const city = role === "makkah" ? "Мекка" : "Медина";
  const images = current.images.length ? current.images : [{ id: "fallback", url: "/iumrah/hotels-showcase.jpeg", isCover: true, position: 0 }];
  const primaryStars = selectableHotelStarsForTier(tier)[0];
  const primaryChoices = choices.filter((hotel) => hotel.stars === primaryStars);
  const superEconomyChoices = tier === "economy" ? choices.filter((hotel) => hotel.stars === 1) : [];
  const hotelChoice = (hotel: HotelSummary) => {
    const cover = hotel.images.find((image) => image.isCover)?.url ?? hotel.images[0]?.url ?? "/iumrah/hotels-showcase.jpeg";
    const selected = hotel.id === current.id;
    return (
      <button type="button" key={hotel.id} className={`${styles.hotelChoiceCard} ${selected ? styles.hotelChoiceSelected : ""}`} disabled={Boolean(selecting)} onClick={() => onSelect(hotel)}>
        <span className={styles.hotelChoicePhoto}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt="" />
        </span>
        <span className={styles.hotelChoiceText}><small>{hotel.stars ?? "—"} зв. · {hotel.city || city}</small><strong>{hotel.name}</strong><em>{hotel.rating ? `${hotel.rating.toFixed(1)} рейтинг` : "iumrah Hotels"}</em></span>
        <span className={styles.hotelChoiceAction}>{selecting === hotel.id ? <span className={styles.spinnerDark} /> : <CupertinoGlyph name={selected ? "checkmark" : "chevron_right"} size={13} />}</span>
      </button>
    );
  };
  return (
    <div className={styles.sheetBackdrop} role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}>
      <section className={styles.hotelSheet} role="dialog" aria-modal="true" aria-label={mode === "detail" ? current.name : `Изменить отель · ${city}`}>
        <div className={styles.sheetHandle} />
        <div className={styles.sheetTopbar}>
          <button type="button" className={styles.sheetClose} onClick={onClose}><CupertinoGlyph name="xmark" size={19} /></button>
          <strong>{mode === "detail" ? "Отель" : `Выбор · ${city}`}</strong>
          <span />
        </div>
        {mode === "detail" ? (
          <div className={styles.hotelDetailContent}>
            <div className={styles.hotelGallery}>
              {images.slice(0, 6).map((image) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={image.id} src={image.url} alt="" />
              ))}
            </div>
            <div className={styles.hotelDetailIdentity}>
              <StarRating value={current.stars ?? 3} size={12} />
              <h2>{current.name}</h2>
              <p><CupertinoGlyph name="location_fill" size={13} /> {current.address || current.city || city}</p>
            </div>
            <div className={styles.hotelDetailBody}>
              <h3>Об отеле</h3>
              <p>{current.description || "Этот отель опубликован в каталоге iumrah и доступен для выбранного уровня поездки."}</p>
              {current.amenities.length ? <div className={styles.amenityChips}>{current.amenities.slice(0, 10).map((item) => <span key={item}>{item}</span>)}</div> : null}
            </div>
            <button type="button" className={styles.sheetPrimary} onClick={onClose}>Готово</button>
          </div>
        ) : (
          <div className={styles.hotelChoiceContent}>
            <div className={styles.sheetIntro}><span>{tier.toUpperCase()} · {selectableHotelStarsForTier(tier).join(" / ")} зв.</span><h2>Выберите отель в городе {city}</h2><p>Показываем только уровень проживания, который соответствует выбранной категории пакета.</p></div>
            <button type="button" className={styles.hotelRefundCard} onClick={onRefundOpen}>
              <span><CupertinoGlyph name="building_2_fill" size={18} /></span>
              <p><strong>Отель</strong><small>По умолчанию без возврата · условия конкретного тарифа показываются до оплаты</small></p>
              <CupertinoGlyph name="chevron_right" size={14} />
            </button>
            {loading ? <div className={styles.sheetLoading}><span className={styles.spinnerDark} /> Загружаем каталог…</div> : null}
            {!loading && !choices.length ? <div className={styles.sheetLoading}>Для этой категории сейчас нет опубликованных вариантов.</div> : null}
            {!loading && primaryChoices.length ? (
              <section className={styles.hotelChoiceSection}>
                {tier === "economy" ? <div className={styles.hotelChoiceSectionTitle}><strong>Эконом · 2★</strong><small>Основной выбор категории — практичные 2★ отели.</small></div> : null}
                <div className={styles.hotelChoiceList}>{primaryChoices.map(hotelChoice)}</div>
              </section>
            ) : null}
            {!loading && superEconomyChoices.length ? (
              <section className={styles.hotelChoiceSection}>
                <div className={styles.hotelChoiceSectionTitle}><strong>Super Economy · 1★</strong><small>Если важнее минимальная стоимость пакета — доступны и 1★ варианты.</small></div>
                <div className={styles.hotelChoiceList}>{superEconomyChoices.map(hotelChoice)}</div>
              </section>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}

function HotelRefundModal({ onClose }: { onClose: () => void }) {
  return (
    <div className={styles.sheetBackdrop} role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}>
      <section className={styles.hotelSheet} role="dialog" aria-modal="true" aria-label="Политика возврата отеля">
        <div className={styles.sheetHandle} />
        <div className={styles.sheetTopbar}>
          <button type="button" className={styles.sheetClose} onClick={onClose}><CupertinoGlyph name="xmark" size={19} /></button>
          <strong>Политика возврата</strong>
          <span />
        </div>
        <div className={styles.hotelChoiceContent}>
          <div className={styles.sheetIntro}>
            <span>ОТЕЛИ · ВОЗВРАТ</span>
            <h2>Понятные условия отмены по проживанию</h2>
            <p>Для пакета по умолчанию используется самый доступный опубликованный тариф. Если конкретный вариант поддерживает возврат, точный срок и возможный штраф всегда показываются до оплаты.</p>
          </div>

          <div className={styles.refundPolicyStack}>
            <article className={styles.refundPolicyCard}>
              <span className={styles.refundPolicyIcon}><CupertinoGlyph name="clock_fill" size={18} /></span>
              <div>
                <strong>До оплаты</strong>
                <p>Вы свободно выбираете или меняете отель внутри своей категории. Никакие штрафы не применяются, пока пакет не оплачен.</p>
              </div>
            </article>
            <article className={styles.refundPolicyCard}>
              <span className={styles.refundPolicyIcon}><CupertinoGlyph name="xmark_circle_fill" size={18} /></span>
              <div>
                <strong>Базовый тариф</strong>
                <p>По умолчанию используется невозвратный тариф отеля. Это позволяет держать итоговую цену вашего пакета ниже.</p>
              </div>
            </article>
            <article className={styles.refundPolicyCard}>
              <span className={styles.refundPolicyIcon}><CupertinoGlyph name="checkmark_circle_fill" size={18} /></span>
              <div>
                <strong>Если доступен возврат</strong>
                <p>Когда поставщик или конкретный тариф позволяет бесплатную отмену, точное окно возврата и все условия будут отдельно показаны перед подтверждением бронирования.</p>
              </div>
            </article>
          </div>

          <button type="button" className={styles.sheetPrimary} onClick={onClose}>Понятно</button>
        </div>
      </section>
    </div>
  );
}

function ReadyDetailRow({ icon, title, subtitle, expanded, onToggle, children }: {
  icon: SymbolName;
  title: string;
  subtitle: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className={`${styles.readyDetailRow} ${expanded ? styles.readyDetailExpanded : ""}`}>
      <button type="button" onClick={onToggle}>
        <span className={styles.readyDetailIcon}><Symbol name={icon} size={18} /></span>
        <span className={styles.readyDetailText}><small>{title}</small><strong>{subtitle}</strong></span>
        <span className={styles.readyDetailChevron}><Symbol name={expanded ? "minus" : "plus"} size={13} /></span>
      </button>
      {expanded ? <div className={styles.readyDetailBody}>{children}</div> : null}
    </div>
  );
}

function PrimaryCTA({ children, disabled, busy, onClick }: { children: React.ReactNode; disabled?: boolean; busy?: boolean; onClick: () => void }) {
  return <button type="button" className={styles.primaryCTA} disabled={disabled || busy} onClick={onClick}>{busy ? <span className={styles.spinner} /> : null}<span>{children}</span>{!busy ? <span className={styles.ctaArrow}><Symbol name="chevron" size={15} /></span> : null}</button>;
}

function TransferSearchExperience({
  second,
  duration,
  travelers,
  route,
}: {
  second: number;
  duration: number;
  travelers: number;
  route: string;
}) {
  const progress = Math.max(0, Math.min(100, Math.round((second / Math.max(duration, 1)) * 100)));
  const status = second < 5
    ? "Сканируем дороги рядом с Харамом"
    : second < 10
      ? "Проверяем доступность водителей"
      : second < 15
        ? "Сопоставляем ваши даты"
        : second < 20
          ? "Учитываем гостей и багаж"
          : second < 25
            ? "Проверяем маршрут Мекка — Медина"
            : "Закрепляем лучший доступный вариант";
  const nearby = Math.min(11, 2 + Math.floor(second / 3));

  return (
    <section className={styles.transferSearchExperience} aria-live="polite">
      <div className={styles.transferMapShell}>
        <iframe
          className={styles.transferMapFrame}
          title="Поиск трансфера в Мекке"
          src="https://www.openstreetmap.org/export/embed.html?bbox=39.789%2C21.389%2C39.900%2C21.480&layer=mapnik"
          loading="eager"
          tabIndex={-1}
        />
        <div className={styles.transferMapShade} />
        <span className={`${styles.transferMapPulse} ${styles.transferMapPulseOne}`}><i><CupertinoGlyph name="car_fill" size={15} /></i></span>
        <span className={`${styles.transferMapPulse} ${styles.transferMapPulseTwo}`}><i><CupertinoGlyph name="car_fill" size={13} /></i></span>
        <span className={`${styles.transferMapPulse} ${styles.transferMapPulseThree}`}><i><CupertinoGlyph name="car_fill" size={14} /></i></span>
        <span className={styles.transferMapCenter}><CupertinoGlyph name="location_fill" size={20} /></span>
        <div className={styles.transferSearchRoutePill}><CupertinoGlyph name="map_fill" size={14} /><span>{route}</span></div>
      </div>

      <div className={styles.transferSearchSheet}>
        <div className={styles.transferSearchHeader}>
          <span className={styles.transferSearchIcon}><CupertinoGlyph name="car_fill" size={20} /></span>
          <div>
            <strong>Ищем свободный трансфер</strong>
            <small>{status}</small>
          </div>
          <span className={styles.transferSearchTimer}><b>{second}s</b><small>идёт поиск</small></span>
        </div>
        <div className={styles.transferSearchProgress}><i style={{ width: `${progress}%` }} /></div>
        <div className={styles.transferSearchChips}>
          <span><CupertinoGlyph name="location_fill" size={13} /> {route}</span>
          <span><CupertinoGlyph name="person_2_fill" size={13} /> {travelers}</span>
          <span><CupertinoGlyph name="car_fill" size={13} /> {nearby} рядом</span>
        </div>
        <p>Проверяем автомобили в Мекке, маршрут поездки, количество гостей и багаж. После проверки iumrah предложит подходящий свободный автомобиль.</p>
      </div>
    </section>
  );
}

export function FixedDatesGenerator() {
  const router = useRouter();
  const comparisonScrollerRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<GeneratorStage>("trip");
  const [origin, setOrigin] = useState<Airport>(defaultAirport);
  const [airportQuery, setAirportQuery] = useState("TAS");
  const [airportResults, setAirportResults] = useState<Airport[]>([]);
  const [airportSheetOpen, setAirportSheetOpen] = useState(false);
  const [calendarSheetOpen, setCalendarSheetOpen] = useState(false);
  const [routeScope, setRouteScope] = useState<"makkah" | "both">("both");
  const [arrivalAirport, setArrivalAirport] = useState<SaudiArrivalAirport>("JED");
  const [flightPathMode, setFlightPathMode] = useState<FlightPathMode>("direct");
  const [calendarDeparture, setCalendarDeparture] = useState<string | null>(null);
  const [calendarReturn, setCalendarReturn] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<CuratedFlightRecommendation[]>([]);
  const [selection, setSelection] = useState<PublishedFlightSelection>({ completeID: null, outboundID: null, returnID: null });
  const [tier, setTier] = useState<PackageTier>("standard");
  const [travelers, setTravelers] = useState<TravelerSelection>(initialTravelers);
  const [journey, setJourney] = useState<DirectJourneyOption | null>(null);
  const [hotels, setHotels] = useState<HotelBundle | null>(null);
  const [meals, setMeals] = useState<MealSelection>(defaultMeals);
  const [hotelSheet, setHotelSheet] = useState<{ mode: "detail" | "select"; role: "makkah" | "madinah" } | null>(null);
  const [hotelRefundOpen, setHotelRefundOpen] = useState(false);
  const [hotelChoices, setHotelChoices] = useState<HotelSummary[]>([]);
  const [hotelChoicesLoading, setHotelChoicesLoading] = useState(false);
  const [selectingHotel, setSelectingHotel] = useState<string | null>(null);
  const [transferVehicle, setTransferVehicle] = useState<TransferVehicle>("carnival");
  const [haramainEnabled, setHaramainEnabled] = useState(false);
  const [haramainFareClass, setHaramainFareClass] = useState<"economy" | "business">("economy");
  const [quote, setQuote] = useState<PackageQuote | null>(null);
  const [matching, setMatching] = useState(false);
  const [transferSearchSecond, setTransferSearchSecond] = useState(0);
  const [transferSearchDuration, setTransferSearchDuration] = useState(24);
  const [loadingFlights, setLoadingFlights] = useState(false);
  const [loadingStage, setLoadingStage] = useState(false);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [comparisons, setComparisons] = useState<Partial<Record<PackageTier, ComparisonOption>>>({});
  const [comparisonLoading, setComparisonLoading] = useState(false);
  const [expandedReady, setExpandedReady] = useState<"flight" | "madinah" | "makkah" | "transfer" | null>(null);
  const [error, setError] = useState("");

  const outboundDestination: SaudiArrivalAirport = routeScope === "makkah" ? "JED" : arrivalAirport;
  const returnOrigin: SaudiArrivalAirport = routeScope === "makkah" ? "JED" : (arrivalAirport === "JED" ? "MED" : "JED");
  const groups = useMemo(
    () => publishedFlightGroups(recommendations, origin.iata, outboundDestination, returnOrigin),
    [recommendations, origin.iata, outboundDestination, returnOrigin],
  );
  const selectedOutbound = useMemo(() => groups.outbound.find((item) => item.id === selection.outboundID) ?? null, [groups.outbound, selection.outboundID]);
  const selectedReturn = useMemo(() => groups.returns.find((item) => item.id === selection.returnID) ?? null, [groups.returns, selection.returnID]);
  const availableReturnFlights = useMemo(() => {
    if (!selectedOutbound) return groups.returns;
    const departure = selectedOutbound.outboundDate.slice(0, 10);
    return groups.returns.filter((item) => item.outboundDate.slice(0, 10) > departure);
  }, [groups.returns, selectedOutbound]);
  const travelerCount = totalTravelers(travelers);
  const stay = useMemo(() => journey ? stayPlanForJourney(journey) : null, [journey]);
  const selectableMeals = tier === "comfort" || tier === "luxury";
  const mealUnit = tier === "luxury" ? 50 : 30;
  const currentVehicle = vehicles.find((item) => item.id === transferVehicle) ?? vehicles[1];
  const haramainTicketCount = Math.min(9, travelers.adults + travelers.children);
  const transferRouteTitle = routeScope === "makkah"
    ? "JED → Makkah"
    : arrivalAirport === "MED"
      ? "MED → Madinah → Makkah → JED"
      : "JED → Makkah → Madinah → MED";
  const transferVehicleDelta = (vehicle: TransferVehicle) => vehicle === "yukon" && routeScope === "both" ? 750 : 0;

  const loadRecommendations = useCallback(async (code: string) => {
    setLoadingFlights(true);
    setError("");
    try {
      const next = await fetchCuratedRecommendations(code);
      setRecommendations(next);
      setSelection({ completeID: null, outboundID: null, returnID: null });
    } catch (requestError) {
      setRecommendations([]);
      setError(friendlyGeneratorError(requestError, "Не удалось загрузить опубликованные рейсы. Попробуйте ещё раз."));
    } finally {
      setLoadingFlights(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => { if (!cancelled) void loadRecommendations("TAS"); });
    return () => { cancelled = true; };
  }, [loadRecommendations]);

  const shouldSearchAirports = airportSheetOpen && airportQuery.trim().length >= 2;
  useEffect(() => {
    if (!shouldSearchAirports) return;
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/airports?q=${encodeURIComponent(airportQuery.trim())}&limit=10`);
        const body = await response.json() as { airports?: Airport[] };
        setAirportResults(body.airports ?? []);
      } catch { setAirportResults([]); }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [airportQuery, shouldSearchAirports]);

  useEffect(() => {
    if (!airportSheetOpen && !calendarSheetOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [airportSheetOpen, calendarSheetOpen]);

  function resetAfterTripChange() {
    setJourney(null);
    setHotels(null);
    setQuote(null);
    setComparisons({});
    setMeals(defaultMeals);
  }

  function chooseAirport(airport: Airport) {
    setOrigin(airport);
    setAirportQuery(airport.iata);
    setAirportResults([]);
    setAirportSheetOpen(false);
    setSelection({ completeID: null, outboundID: null, returnID: null });
    setCalendarDeparture(null);
    setCalendarReturn(null);
    resetAfterTripChange();
    void loadRecommendations(airport.iata);
  }

  function updateTraveler(field: keyof TravelerSelection, value: number) {
    setTravelers((current) => {
      const next = { ...current, [field]: value };
      if (totalTravelers(next) > 9) return current;
      if (next.infants > next.adults) next.infants = next.adults;
      return next;
    });
    resetAfterTripChange();
  }

  function resetFlightSelection() {
    setSelection({ completeID: null, outboundID: null, returnID: null });
    setCalendarDeparture(null);
    setCalendarReturn(null);
    resetAfterTripChange();
  }

  function chooseRouteScope(next: "makkah" | "both") {
    if (next === routeScope) return;
    setRouteScope(next);
    resetFlightSelection();
  }

  function chooseArrivalAirport(next: SaudiArrivalAirport) {
    if (next === arrivalAirport) return;
    setArrivalAirport(next);
    resetFlightSelection();
  }

  function selectDirectOutbound(recommendation: CuratedFlightRecommendation) {
    const departure = recommendation.outboundDate.slice(0, 10);
    const currentReturn = groups.returns.find((item) => item.id === selection.returnID);
    setSelection({
      completeID: null,
      outboundID: recommendation.id,
      returnID: currentReturn && currentReturn.outboundDate.slice(0, 10) > departure ? currentReturn.id : null,
    });
    setCalendarDeparture(departure);
    if (currentReturn && currentReturn.outboundDate.slice(0, 10) > departure) setCalendarReturn(currentReturn.outboundDate.slice(0, 10));
    else setCalendarReturn(null);
    resetAfterTripChange();
  }

  function selectDirectReturn(recommendation: CuratedFlightRecommendation) {
    setSelection((current) => ({ ...current, completeID: null, returnID: recommendation.id }));
    setCalendarReturn(recommendation.outboundDate.slice(0, 10));
    resetAfterTripChange();
  }

  function selectCompleteDirect(recommendation: CuratedFlightRecommendation) {
    setSelection({ completeID: recommendation.id, outboundID: null, returnID: null });
    setCalendarDeparture(recommendation.outboundDate.slice(0, 10));
    setCalendarReturn(recommendation.inboundDate?.slice(0, 10) ?? null);
    resetAfterTripChange();
  }

  const selectedComplete = groups.complete.find((item) => item.id === selection.completeID) ?? null;
  const selectedDepartureDate = selectedComplete?.outboundDate ?? selectedOutbound?.outboundDate ?? calendarDeparture;
  const selectedReturnDate = selectedComplete?.inboundDate ?? selectedReturn?.outboundDate ?? calendarReturn;
  const groupSavings = useMemo(() => estimatedSavings({
    people: travelerCount,
    tier,
    routeScope,
    departure: selectedDepartureDate,
    returnDate: selectedReturnDate,
  }), [travelerCount, tier, routeScope, selectedDepartureDate, selectedReturnDate]);
  const twoPersonSavings = useMemo(() => estimatedSavings({
    people: 2,
    tier,
    routeScope,
    departure: selectedDepartureDate,
    returnDate: selectedReturnDate,
  }), [tier, routeScope, selectedDepartureDate, selectedReturnDate]);
  const recommendedOutboundDates = useMemo(() => new Set([
    ...groups.outbound.map((item) => item.outboundDate.slice(0, 10)),
    ...groups.complete.map((item) => item.outboundDate.slice(0, 10)),
  ]), [groups.outbound, groups.complete]);
  const recommendedReturnDates = useMemo(() => {
    const dates = new Set<string>();
    if (!calendarDeparture) return dates;
    for (const item of groups.complete) {
      if (item.outboundDate.slice(0, 10) === calendarDeparture && item.inboundDate) dates.add(item.inboundDate.slice(0, 10));
    }
    if (groups.outbound.some((item) => item.outboundDate.slice(0, 10) === calendarDeparture)) {
      for (const item of groups.returns) {
        const date = item.outboundDate.slice(0, 10);
        if (date > calendarDeparture) dates.add(date);
      }
    }
    return dates;
  }, [calendarDeparture, groups.complete, groups.outbound, groups.returns]);

  const calendarMonths = useMemo(() => {
    const routeDates = [
      ...groups.outbound.map((item) => item.outboundDate.slice(0, 10)),
      ...groups.returns.map((item) => item.outboundDate.slice(0, 10)),
      ...groups.complete.flatMap((item) => [item.outboundDate.slice(0, 10), item.inboundDate?.slice(0, 10) ?? ""]),
    ].filter(Boolean).sort();
    const now = new Date();
    const firstRelevant = routeDates[0] ? new Date(`${routeDates[0]}T12:00:00`) : now;
    const anchor = firstRelevant.getTime() < now.getTime() ? now : firstRelevant;
    const base = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    return Array.from({ length: 6 }, (_, index) => new Date(base.getFullYear(), base.getMonth() + index, 1));
  }, [groups.complete, groups.outbound, groups.returns]);

  const todayKey = localDateKey(new Date());

  function openAirportSheet() {
    setAirportQuery(origin.iata);
    setAirportResults([]);
    setAirportSheetOpen(true);
  }

  function openCalendarSheet() {
    setFlightPathMode("dates");
    setCalendarDeparture(selectedDepartureDate?.slice(0, 10) ?? null);
    setCalendarReturn(selectedReturnDate?.slice(0, 10) ?? null);
    setCalendarSheetOpen(true);
  }

  function chooseCalendarDay(day: string) {
    if (!calendarDeparture || calendarReturn || day <= calendarDeparture) {
      setCalendarDeparture(day);
      setCalendarReturn(null);
      return;
    }
    setCalendarReturn(day);
  }

  function applyCalendarSelection() {
    if (!calendarDeparture || !calendarReturn) return;
    const complete = groups.complete.find((item) => item.outboundDate.slice(0, 10) === calendarDeparture && (item.inboundDate ?? "").slice(0, 10) === calendarReturn);
    if (complete) {
        setSelection({ completeID: complete.id, outboundID: null, returnID: null });
      setFlightPathMode("direct");
      setCalendarSheetOpen(false);
      resetAfterTripChange();
      return;
    }
    const outbound = groups.outbound.find((item) => item.outboundDate.slice(0, 10) === calendarDeparture);
    const inbound = groups.returns.find((item) => item.outboundDate.slice(0, 10) === calendarReturn && item.outboundDate.slice(0, 10) > calendarDeparture);
    if (outbound && inbound) {
      setSelection({ completeID: null, outboundID: outbound.id, returnID: inbound.id });
      setFlightPathMode("direct");
      setCalendarSheetOpen(false);
      resetAfterTripChange();
    }
  }

  const calendarPairIsDirect = Boolean(
    calendarDeparture && calendarReturn && (
      groups.complete.some((item) => item.outboundDate.slice(0, 10) === calendarDeparture && (item.inboundDate ?? "").slice(0, 10) === calendarReturn) ||
      (groups.outbound.some((item) => item.outboundDate.slice(0, 10) === calendarDeparture)
        && groups.returns.some((item) => item.outboundDate.slice(0, 10) === calendarReturn && item.outboundDate.slice(0, 10) > calendarDeparture))
    )
  );
  const calendarSelectionNeedsFlexible = Boolean(
    calendarDeparture && (calendarReturn ? !calendarPairIsDirect : !recommendedOutboundDates.has(calendarDeparture))
  );

  const tripComplete = Boolean(selection.completeID || (selection.outboundID && selection.returnID));

  async function continueToHotels() {
    if (!tripComplete) return;
    setLoadingStage(true);
    setError("");
    try {
      const [resolvedJourney, hotelBundle] = await Promise.all([
        resolvePublishedSelection({ selection, travelerCount, origin: origin.iata, outboundDestination, returnOrigin }),
        resolveHotelsForTier(tier, travelers),
      ]);
      setJourney(resolvedJourney);
      setHotels(hotelBundle);
      setQuote(null);
      setStage("hotel");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (requestError) {
      setError(friendlyGeneratorError(requestError, "Не удалось подготовить следующий шаг. Попробуйте ещё раз."));
    } finally { setLoadingStage(false); }
  }

  async function openHotelSheet(mode: "detail" | "select", role: "makkah" | "madinah") {
    setHotelSheet({ mode, role });
    if (mode !== "select") return;
    setHotelChoicesLoading(true);
    setHotelChoices([]);
    try {
      const city = role === "makkah" ? "Makkah" : "Madinah";
      const allowed = new Set(selectableHotelStarsForTier(tier));
      const all = await fetchHotelsByCity(city);
      const primaryStars = selectableHotelStarsForTier(tier)[0];
      const filtered = all
        .filter((hotel) => hotel.stars != null && allowed.has(hotel.stars))
        .sort((a, b) => {
          const aPrimary = a.stars === primaryStars ? 1 : 0;
          const bPrimary = b.stars === primaryStars ? 1 : 0;
          if (aPrimary !== bPrimary) return bPrimary - aPrimary;
          const rating = (b.rating ?? 0) - (a.rating ?? 0);
          return rating || a.name.localeCompare(b.name);
        });
      setHotelChoices(filtered);
    } catch (requestError) {
      setError(friendlyGeneratorError(requestError, "Не удалось загрузить каталог отелей. Попробуйте ещё раз."));
    } finally {
      setHotelChoicesLoading(false);
    }
  }

  async function selectHotel(role: "makkah" | "madinah", hotel: HotelSummary) {
    if (!hotels || selectingHotel) return;
    setSelectingHotel(hotel.id);
    setError("");
    try {
      const [detail, roomId] = await Promise.all([
        fetchHotelDetail(hotel.id),
        resolveHotelRoom(hotel.id, travelers),
      ]);
      setHotels((current) => {
        if (!current) return current;
        return role === "makkah"
          ? { ...current, makkahHotel: detail, makkahRoomId: roomId }
          : { ...current, madinahHotel: detail, madinahRoomId: roomId };
      });
      setQuote(null);
      setComparisons({});
      setHotelSheet(null);
    } catch (requestError) {
      setError(friendlyGeneratorError(requestError, "Не удалось выбрать этот отель. Попробуйте ещё раз."));
    } finally {
      setSelectingHotel(null);
    }
  }

  async function continueToTransfer() {
    if (!journey || !hotels || !stay) return;
    setError("");
    setStage("transfer");
    setTransferVehicle("carnival");
    setTransferSearchSecond(0);
    setTransferSearchDuration(20 + Math.floor(Math.random() * 21));
    setMatching(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setQuoteLoading(true);
    try {
      const nextQuote = await requestPackageQuote({
        tier, travelers, journey, stay,
        meals: selectableMeals ? meals : defaultMeals,
        transferVehicle, haramainEnabled, haramainFareClass, haramainTicketCount,
        makkahHotelId: hotels.makkahHotel.id, makkahRoomId: hotels.makkahRoomId,
        madinahHotelId: hotels.madinahHotel.id, madinahRoomId: hotels.madinahRoomId,
      });
      setQuote(nextQuote);
    } catch (requestError) {
      setError(friendlyGeneratorError(requestError, "Не удалось обновить пакет. Попробуйте ещё раз."));
    } finally { setQuoteLoading(false); }
  }

  useEffect(() => {
    if (stage !== "transfer" || !matching) return;
    let elapsed = 0;
    const timer = window.setInterval(() => {
      elapsed += 1;
      setTransferSearchSecond(Math.min(elapsed, transferSearchDuration));
      if (elapsed >= transferSearchDuration) {
        window.clearInterval(timer);
        window.setTimeout(() => setMatching(false), 260);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage, matching, transferSearchDuration]);

  const refreshTransferQuote = useCallback(async () => {
    if (!journey || !hotels || !stay || stage !== "transfer") return;
    setQuoteLoading(true);
    setError("");
    try {
      const nextQuote = await requestPackageQuote({
        tier, travelers, journey, stay,
        meals: selectableMeals ? meals : defaultMeals,
        transferVehicle, haramainEnabled, haramainFareClass, haramainTicketCount,
        makkahHotelId: hotels.makkahHotel.id, makkahRoomId: hotels.makkahRoomId,
        madinahHotelId: hotels.madinahHotel.id, madinahRoomId: hotels.madinahRoomId,
      });
      setQuote(nextQuote);
    } catch (requestError) { setError(friendlyGeneratorError(requestError, "Не удалось пересчитать пакет. Попробуйте ещё раз.")); }
    finally { setQuoteLoading(false); }
  }, [journey, hotels, stay, stage, tier, travelers, selectableMeals, meals, transferVehicle, haramainEnabled, haramainFareClass, haramainTicketCount]);

  useEffect(() => {
    if (stage !== "ready") return;
    const frame = window.requestAnimationFrame(() => {
      const target = comparisonScrollerRef.current?.querySelector<HTMLElement>(`[data-tier="${tier}"]`);
      target?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [stage, tier]);

  useEffect(() => {
    if (stage !== "transfer" || !journey || !hotels || !stay) return;
    let cancelled = false;
    const timer = window.setTimeout(() => { if (!cancelled) void refreshTransferQuote(); }, 180);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [stage, journey, hotels, stay, transferVehicle, haramainEnabled, haramainFareClass, refreshTransferQuote]);

  function makeDraft(optionTier: PackageTier, optionHotels: HotelBundle, optionQuote: PackageQuote): WebPackageDraft | null {
    if (!journey || !stay) return null;
    const optionMeals = optionTier === "comfort" || optionTier === "luxury" ? meals : defaultMeals;
    return {
      version: 1,
      createdAt: new Date().toISOString(),
      originCode: origin.iata,
      tier: optionTier,
      travelers,
      journey,
      stay,
      meals: optionMeals,
      transferVehicle,
      haramainEnabled,
      haramainFareClass,
      haramainTicketCount,
      makkahHotel: optionHotels.makkahHotel,
      madinahHotel: optionHotels.madinahHotel,
      makkahRoomId: optionHotels.makkahRoomId,
      madinahRoomId: optionHotels.madinahRoomId,
      quote: optionQuote,
    };
  }

  async function loadComparisons(currentDraft: WebPackageDraft) {
    if (!journey || !stay) return;
    setComparisonLoading(true);
    const initial: Partial<Record<PackageTier, ComparisonOption>> = {
      [currentDraft.tier]: { tier: currentDraft.tier, quote: currentDraft.quote, hotels: { makkahHotel: currentDraft.makkahHotel, madinahHotel: currentDraft.madinahHotel, makkahRoomId: currentDraft.makkahRoomId, madinahRoomId: currentDraft.madinahRoomId } },
    };
    setComparisons(initial);
    const otherTiers = tiers.map((item) => item.id).filter((value) => value !== currentDraft.tier);
    const results = await Promise.allSettled(otherTiers.map(async (otherTier) => {
      const optionHotels = await resolveHotelsForTier(otherTier, travelers);
      const optionQuote = await requestPackageQuote({
        tier: otherTier, travelers, journey, stay,
        meals: otherTier === "comfort" || otherTier === "luxury" ? meals : defaultMeals,
        transferVehicle, haramainEnabled, haramainFareClass, haramainTicketCount,
        makkahHotelId: optionHotels.makkahHotel.id, makkahRoomId: optionHotels.makkahRoomId,
        madinahHotelId: optionHotels.madinahHotel.id, madinahRoomId: optionHotels.madinahRoomId,
      });
      return { tier: otherTier, quote: optionQuote, hotels: optionHotels } satisfies ComparisonOption;
    }));
    const merged = { ...initial };
    for (const result of results) if (result.status === "fulfilled") merged[result.value.tier] = result.value;
    setComparisons(merged);
    setComparisonLoading(false);
  }

  async function finishPackage() {
    if (!journey || !hotels || !stay) return;
    setLoadingStage(true);
    setError("");
    try {
      const finalQuote = await requestPackageQuote({
        tier, travelers, journey, stay,
        meals: selectableMeals ? meals : defaultMeals,
        transferVehicle, haramainEnabled, haramainFareClass, haramainTicketCount,
        makkahHotelId: hotels.makkahHotel.id, makkahRoomId: hotels.makkahRoomId,
        madinahHotelId: hotels.madinahHotel.id, madinahRoomId: hotels.madinahRoomId,
      });
      const draft = makeDraft(tier, hotels, finalQuote);
      if (!draft) return;
      setQuote(finalQuote);
      savePackageDraft(draft);
      setStage("ready");
      window.scrollTo({ top: 0, behavior: "smooth" });
      void loadComparisons(draft);
    } catch (requestError) { setError(friendlyGeneratorError(requestError, "Не удалось собрать пакет. Попробуйте ещё раз.")); }
    finally { setLoadingStage(false); }
  }

  function selectComparison(option: ComparisonOption) {
    const draft = makeDraft(option.tier, option.hotels, option.quote);
    if (!draft) return;
    setTier(option.tier);
    setHotels(option.hotels);
    setQuote(option.quote);
    if (option.tier !== "comfort" && option.tier !== "luxury") setMeals(defaultMeals);
    savePackageDraft(draft);
  }

  function back() {
    setError("");
    if (stage === "ready") setStage("transfer");
    else if (stage === "transfer") setStage("hotel");
    else if (stage === "hotel") setStage("trip");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <GeneratorHeader key={stage} stage={stage} onBack={stage === "trip" ? () => router.push("/") : back} currentPrice={quote ? formatMoney(quote.totalPackagePrice, quote.currency) : undefined} />

        {stage === "trip" ? (
          <div className={`${styles.stageContent} ${styles.tripStage}`}>
            <section className={styles.tripIntro}>
              <span>СОБЕРИТЕ СВОЮ УМРУ</span>
              <h1>Соберите свою Умру</h1>
              <p>Личный пакет только для вас и ваших близких — без группы из 30–50 человек и без турфирмы. Вы выбираете удобный рейс и уровень поездки, а iumrah Services и персональный гид организуют остальное.</p>
            </section>

            <section className={`${styles.card} ${styles.tripNativeCard}`}>
              <div className={styles.tripCardHeading}>
                <CupertinoGlyph name="airplane" size={25} />
                <h2>Откуда начинается поездка</h2>
              </div>

              <button type="button" className={styles.airportTrigger} onClick={openAirportSheet}>
                <span className={styles.airportIconCircle}><CupertinoGlyph name="airplane" size={21} /></span>
                <span className={styles.airportTriggerCopy}>
                  <small>Аэропорт вылета</small>
                  <strong>{origin.iata} · {origin.city}</strong>
                  <em>{origin.name}</em>
                </span>
                <span className={styles.locateButton}><CupertinoGlyph name="location_fill" size={19} /></span>
              </button>

              <div className={styles.destinationBlock}>
                <span>Куда хотите отправиться</span>
                <div className={styles.tripSegmented}>
                  <button type="button" data-active={routeScope === "makkah" ? "true" : "false"} onClick={() => chooseRouteScope("makkah")}>Только Мекка</button>
                  <button type="button" data-active={routeScope === "both" ? "true" : "false"} onClick={() => chooseRouteScope("both")}>Мекка + Медина</button>
                </div>
              </div>

              {routeScope === "both" ? (
                <div className={styles.arrivalBlock}>
                  <span>Куда прилететь сначала</span>
                  <div className={styles.tripSegmented}>
                    <button type="button" data-active={arrivalAirport === "JED" ? "true" : "false"} onClick={() => chooseArrivalAirport("JED")}>Джидда</button>
                    <button type="button" data-active={arrivalAirport === "MED" ? "true" : "false"} onClick={() => chooseArrivalAirport("MED")}>Медина</button>
                  </div>
                  <p>{arrivalAirport === "JED" ? "Сначала Мекка через Джидду. Обратный перелёт будем искать из Медины." : "Сначала Медина. После неё — Мекка, обратный перелёт будем искать из Джидды."}</p>
                </div>
              ) : null}
            </section>

            <section className={`${styles.card} ${styles.tripNativeCard}`}>
              <div className={styles.tripCardHeading}>
                <CupertinoGlyph name="airplane" size={25} />
                <h2>Сначала выберите перелёт</h2>
              </div>
              <p className={styles.tripCardBody}>Выберите прямой рейс с подходящими датами. Если даты важнее конкретного рейса, используйте календарь.</p>

              <div className={styles.flightModeTabs} role="tablist" aria-label="Способ выбора перелёта">
                <button
                  type="button"
                  role="tab"
                  aria-selected={flightPathMode === "direct"}
                  data-active={flightPathMode === "direct" ? "true" : "false"}
                  onClick={() => setFlightPathMode("direct")}
                >
                  <CupertinoGlyph name="airplane" size={16} /><span>Прямые</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={flightPathMode === "dates"}
                  data-active={flightPathMode === "dates" ? "true" : "false"}
                  onClick={openCalendarSheet}
                >
                  <CupertinoGlyph name="calendar_badge_plus" size={16} /><span>Гибкие даты</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={flightPathMode === "weekend"}
                  data-active={flightPathMode === "weekend" ? "true" : "false"}
                  onClick={() => { setFlightPathMode("weekend"); resetFlightSelection(); }}
                >
                  <CupertinoGlyph name="calendar" size={15} /><span>Выходные</span>
                </button>
              </div>

              {flightPathMode === "direct" ? (
                <div className={`${styles.directStatus} ${styles.directScannerStatus}`}>
                  <CupertinoGlyph name="checkmark_seal_fill" size={19} />
                  <span>Рейсы ниже найдены iumrah Scanner. Выберите билет туда и обратно — цена войдёт в итоговую стоимость личного пакета.</span>
                </div>
              ) : null}

              {flightPathMode === "dates" ? (
                <>
                  <button type="button" className={styles.flightDateTrigger} onClick={openCalendarSheet}>
                    <span>
                      <small>Вылет</small>
                      <strong>{shortRussianDate(selectedDepartureDate)}</strong>
                      <em>{origin.iata} → {outboundDestination}</em>
                    </span>
                    <CupertinoGlyph name="arrow_right" size={18} />
                    <span>
                      <small>Обратно</small>
                      <strong>{shortRussianDate(selectedReturnDate)}</strong>
                      <em>{returnOrigin} → {origin.iata}</em>
                    </span>
                    <span className={styles.dateChevron}><CupertinoGlyph name="chevron_right" size={17} /></span>
                  </button>

                  {loadingFlights ? (
                    <div className={styles.directStatus}><span className={styles.spinnerDark} /><span>Проверяем опубликованные прямые рейсы…</span></div>
                  ) : tripComplete ? (
                    <div className={`${styles.directStatus} ${styles.directStatusOk}`}><CupertinoGlyph name="checkmark_seal_fill" size={19} /><span>Прямой перелёт выбран. Стоимость войдёт в итоговую цену личного пакета.</span></div>
                  ) : (
                    <button type="button" className={styles.directStatus} onClick={openCalendarSheet}><CupertinoGlyph name="calendar" size={19} /><span>Откройте календарь и выберите зелёные даты прямого перелёта.</span></button>
                  )}
                </>
              ) : null}

              {flightPathMode === "weekend" ? (
                <div className={styles.weekendPlaceholder}>
                  <span><CupertinoGlyph name="calendar" size={20} /></span>
                  <div><strong>Умра на выходные</strong><small>Режим уже заложен в интерфейс. Подбор выходных маршрутов подключим следующим этапом.</small></div>
                </div>
              ) : null}
            </section>

            {flightPathMode === "direct" ? (
              <section className={styles.directFlightsPanel}>
                <div className={styles.directFlightsHeader}>
                  <span className={styles.directFlightsIcon}><CupertinoGlyph name="airplane" size={21} /></span>
                  <span><strong>Найденные прямые рейсы</strong><small>Найдено с помощью iumrah Scanner</small></span>
                  <b>iumrah</b>
                </div>

                {loadingFlights ? (
                  <div className={styles.directFlightsLoading}><span className={styles.spinnerDark} /> Ищем прямые рейсы через iumrah Scanner…</div>
                ) : groups.outbound.length || groups.returns.length ? (
                  <div className={styles.directFlightsRows}>
                    <div className={styles.directFlightsRow}>
                      <div className={styles.directFlightsRowTitle}>
                        <span><strong>Туда</strong><small>{origin.iata} → {outboundDestination}</small></span>
                        <b>{groups.outbound.length}</b>
                      </div>
                      {groups.outbound.length ? (
                        <div className={styles.directFlightsRail}>
                          {groups.outbound.map((recommendation) => (
                            <DirectFlightCard
                              key={recommendation.id}
                              recommendation={recommendation}
                              direction="outbound"
                              selected={selection.outboundID === recommendation.id}
                              onSelect={() => selectDirectOutbound(recommendation)}
                            />
                          ))}
                        </div>
                      ) : <div className={styles.directFlightsEmpty}>Пока нет опубликованных прямых рейсов туда.</div>}
                    </div>

                    <div className={styles.directFlightsDivider} />

                    <div className={styles.directFlightsRow}>
                      <div className={styles.directFlightsRowTitle}>
                        <span><strong>Обратно</strong><small>{returnOrigin} → {origin.iata}</small></span>
                        <b>{availableReturnFlights.length}</b>
                      </div>
                      {availableReturnFlights.length ? (
                        <div className={styles.directFlightsRail}>
                          {availableReturnFlights.map((recommendation) => (
                            <DirectFlightCard
                              key={recommendation.id}
                              recommendation={recommendation}
                              direction="return"
                              selected={selection.returnID === recommendation.id}
                              onSelect={() => selectDirectReturn(recommendation)}
                            />
                          ))}
                        </div>
                      ) : <div className={styles.directFlightsEmpty}>{selectedOutbound ? "На даты после выбранного вылета пока нет опубликованных обратных рейсов." : "Сначала выберите рейс туда или дождитесь публикации обратных рейсов."}</div>}
                    </div>
                  </div>
                ) : groups.complete.length ? (
                  <div className={styles.directFlightsRow}>
                    <div className={styles.directFlightsRowTitle}>
                      <span><strong>Готовые пары</strong><small>{origin.iata} → {outboundDestination} · {returnOrigin} → {origin.iata}</small></span>
                      <b>{groups.complete.length}</b>
                    </div>
                    <div className={styles.directFlightsRail}>
                      {groups.complete.map((recommendation) => (
                        <CompleteDirectFlightCard
                          key={recommendation.id}
                          recommendation={recommendation}
                          selected={selection.completeID === recommendation.id}
                          onSelect={() => selectCompleteDirect(recommendation)}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className={styles.directFlightsEmpty}>Для выбранного маршрута пока нет опубликованных прямых рейсов. Можно открыть «Гибкие даты» и проверить календарь.</div>
                )}
              </section>
            ) : null}

            <section className={`${styles.card} ${styles.tripNativeCard}`}>
              <div className={styles.tripCardHeading}>
                <CupertinoGlyph name="person_2" size={25} />
                <h2>Кто путешествует</h2>
              </div>
              <p className={styles.tripCardBody}>Добавьте взрослых, детей и младенцев. До 9 паломников можно собрать в один личный пакет.</p>
              {travelerCount === 1 ? (
                <div className={`${styles.savingsCard} ${styles.savingsSolo}`}>
                  <div className={styles.savingsSoloHeading}>
                    <CupertinoGlyph name="person_2_fill" size={19} />
                    <strong>Для одного человека пакет дороже</strong>
                  </div>
                  <p>{twoPersonSavings ? `Если ехать вдвоём, цена на человека сейчас ниже примерно на ${twoPersonSavings.percent}%. Вместе двое экономят ${savingsMoney(twoPersonSavings.totalSavings)} по сравнению с двумя отдельными такими поездками.` : "Совместная поездка обычно снижает цену на человека, потому что номер, трансфер, сопровождение и часть сервисов распределяются на группу."}</p>
                </div>
              ) : groupSavings ? (
                <div className={`${styles.savingsCard} ${travelerCount === 2 ? styles.savingsFamily : styles.savingsFriends}`}>
                  <div className={styles.savingsTopRow}>
                    <span>
                      <strong>{travelerCount === 2 ? "iumrah Family Package" : "iumrah Friends Package"}</strong>
                      <small>Сравнение с таким же пакетом для 1 паломника</small>
                    </span>
                    <b>−{groupSavings.percent}%</b>
                  </div>
                  <div className={styles.savingsBottomRow}>
                    <strong>Экономия группы {savingsMoney(groupSavings.totalSavings)}</strong>
                    <small>{savingsMoney(groupSavings.perPersonSavings)} на человека</small>
                  </div>
                </div>
              ) : null}
              <div className={styles.nativeCounterList}>
                <Counter label="Взрослые" value={travelers.adults} min={1} max={9 - travelers.children - travelers.infants} onChange={(value) => updateTraveler("adults", value)} />
                <Counter label="Дети" subtitle="2–11 лет" value={travelers.children} min={0} max={9 - travelers.adults - travelers.infants} onChange={(value) => updateTraveler("children", value)} />
                <Counter label="Младенцы" subtitle="до 2 лет" value={travelers.infants} min={0} max={Math.min(4, travelers.adults, 9 - travelers.adults - travelers.children)} onChange={(value) => updateTraveler("infants", value)} />
                <Counter label="Номера" value={travelers.rooms} min={1} max={6} onChange={(value) => updateTraveler("rooms", value)} />
              </div>
            </section>

            <section className={`${styles.card} ${styles.tripNativeCard}`}>
              <div className={styles.tripCardHeading}>
                <CupertinoGlyph name="square_grid_2x2" size={25} />
                <h2>Уровень поездки</h2>
              </div>
              <div className={styles.nativeTierList}>
                {tiers.map((item) => {
                  const selected = tier === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.packageTierCard} ${styles[`packageTier_${item.id}`]}`}
                      data-active={selected ? "true" : "false"}
                      onClick={() => { setTier(item.id); setMeals(defaultMeals); resetAfterTripChange(); }}
                    >
                      <span className={styles.packageTierTop}>
                        <span className={styles.packageTierIcon}><CupertinoGlyph name={selected ? "checkmark_circle_fill" : item.icon} size={19} /></span>
                        <span className={styles.packageTierIdentity}>
                          <span className={styles.packageTierTitleLine}>
                            <strong>{item.title}</strong>
                            {item.popular ? <em>Популярный</em> : null}
                          </span>
                          <small>{item.headline}</small>
                        </span>
                        <span className={styles.packageTierMeta}>
                          <b>{item.stars}</b>
                          {selected ? <small>Текущий</small> : null}
                        </span>
                      </span>
                      <span className={styles.packageTierBody}>{item.body}</span>
                      <span className={styles.packageTierBullets}>
                        {item.bullets.map((benefit) => <span key={benefit}><CupertinoGlyph name="checkmark_circle_fill" size={13} /><span>{benefit}</span></span>)}
                      </span>
                      <span className={styles.packageTierFooter}>
                        <span>{selected ? "Этот уровень уже выбран" : "Выбрать этот уровень"}</span>
                        <CupertinoGlyph name={selected ? "checkmark" : "arrow_right"} size={13} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {error ? <div className={styles.errorCard}>{error}</div> : null}
            <PrimaryCTA onClick={() => void continueToHotels()} disabled={!tripComplete} busy={loadingStage}>Продолжить</PrimaryCTA>
          </div>
        ) : null}

        {stage === "hotel" && journey && hotels && stay ? (
          <div className={`${styles.stageContent} ${styles.hotelStage}`}>
            <section className={`${styles.intro} ${styles.hotelIntro}`}>
              <span>ВАШИ ОТЕЛИ</span>
              <h1>Отели для вашей поездки</h1>
              <p>iumrah уже подобрал основные варианты. Проверьте Мекку{routeScope === "both" ? " и Медину" : ""} — любой отель можно заменить до бронирования.</p>
            </section>

            <div className={styles.hotelStack}>
              <HotelCard
                role="makkah" city="Мекка" hotel={hotels.makkahHotel} nights={stay.makkahNights} roomId={hotels.makkahRoomId}
                tier={tier} meals={meals} mealUnit={mealUnit} onMealsChange={setMeals}
                onDetails={() => void openHotelSheet("detail", "makkah")} onChangeHotel={() => void openHotelSheet("select", "makkah")} onRefundPolicy={() => setHotelRefundOpen(true)}
              />
              {routeScope === "both" ? (
                <HotelCard
                  role="madinah" city="Медина" hotel={hotels.madinahHotel} nights={stay.madinahNights} roomId={hotels.madinahRoomId}
                  tier={tier} meals={meals} mealUnit={mealUnit} onMealsChange={setMeals}
                  onDetails={() => void openHotelSheet("detail", "madinah")} onChangeHotel={() => void openHotelSheet("select", "madinah")} onRefundPolicy={() => setHotelRefundOpen(true)}
                />
              ) : null}
            </div>
            {error ? <div className={styles.errorCard}>{error}</div> : null}
            <PrimaryCTA onClick={() => void continueToTransfer()}>Продолжить к трансферу</PrimaryCTA>
          </div>
        ) : null}

        {stage === "transfer" && journey && hotels && stay ? (
          <div className={`${styles.stageContent} ${styles.transferStage}`}>
            {matching ? (
              <TransferSearchExperience second={transferSearchSecond} duration={transferSearchDuration} travelers={travelerCount} route={transferRouteTitle} />
            ) : (
              <>
                <section className={`${styles.intro} ${styles.transferIntro}`}>
                  <span>ТРАНСФЕР НАЙДЕН · {vehicles.findIndex((item) => item.id === transferVehicle) + 1} / {vehicles.length}</span>
                  <h1>{transferVehicle === "yukon" ? "VIP трансфер" : "Мы нашли свободный автомобиль"}</h1>
                  <p>{transferRouteTitle}. Выберите подходящий автомобиль — базовый iumrah Transfer уже входит в пакет.</p>
                </section>

                <div className={styles.vehicleScroller}>{vehicles.map((vehicle) => { const selected = vehicle.id === transferVehicle; return <button type="button" key={vehicle.id} className={`${styles.vehicleCard} ${selected ? styles.vehicleSelected : ""} ${vehicle.id === "yukon" ? styles.vehicleVip : ""}`} onClick={() => setTransferVehicle(vehicle.id)}><div className={styles.vehicleBackdrop}><span>{vehicle.className}</span><b>{String(vehicles.findIndex((item) => item.id === vehicle.id) + 1).padStart(2, "0")}</b><Image src={vehicle.image} alt={vehicle.title} width={680} height={420} className={styles.vehicleImage} /></div><div className={styles.vehicleInfo}><div><small>{vehicle.className}</small><h3>{vehicle.title}</h3></div><span className={selected ? styles.vehicleAvailable : styles.vehicleChoice}>{selected ? <><Symbol name="check" size={11} /> Выбрано</> : <>Выбрать <Symbol name="chevron" size={10} /></>}</span><p>{vehicle.description}</p><div className={styles.vehicleMetrics}><span><Symbol name="person" size={15} /> до {vehicle.people}</span><span><CupertinoGlyph name="bag_fill" size={13} /> {vehicle.luggage} багажа</span><strong>{transferVehicleDelta(vehicle.id) ? `+$${transferVehicleDelta(vehicle.id)}` : "+$0"}</strong></div></div></button>; })}</div>

                <section className={styles.transferPriceRail} aria-label="Доплата за класс автомобиля">
                  {vehicles.map((vehicle) => { const selected = vehicle.id === transferVehicle; const delta = transferVehicleDelta(vehicle.id); return <button type="button" key={vehicle.id} data-selected={selected ? "true" : "false"} onClick={() => setTransferVehicle(vehicle.id)}><span>{vehicle.className}</span><strong>{delta > 0 ? `+$${delta}` : "+$0"}</strong><small>{vehicle.title}</small></button>; })}
                </section>

                <section className={`${styles.transferVehicleSummary} ${transferVehicle === "yukon" ? styles.transferVehicleSummaryVip : ""}`}>
                  <div className={styles.transferVehicleSummaryTop}>
                    <div><span>{currentVehicle.className}</span><h2>{currentVehicle.title}</h2></div>
                    <span className={styles.vehicleAvailable}><CupertinoGlyph name="checkmark_circle_fill" size={14} /> Свободен на ваши даты</span>
                  </div>
                  <p>{currentVehicle.description}</p>
                  <div className={styles.transferCoverage}>
                    <span><CupertinoGlyph name="person_2_fill" size={14} /> до {currentVehicle.people}</span>
                    <span><CupertinoGlyph name="bag_fill" size={14} /> ≤ {currentVehicle.luggage}</span>
                    <span><CupertinoGlyph name="map_fill" size={14} /> весь маршрут</span>
                  </div>
                  <div className={styles.transferPricingRow}>
                    <div><small>Изменение пакета</small><strong>{transferVehicleDelta(transferVehicle) ? `+$${transferVehicleDelta(transferVehicle)}` : "+$0"}</strong></div>
                    <div><small>Итог сейчас</small><strong>{quoteLoading ? "Пересчитываем…" : quote ? formatMoney(quote.totalPackagePrice, quote.currency) : "—"}</strong></div>
                  </div>
                </section>

                {routeScope === "both" ? (
                  <section className={styles.haramainCard}>
                    <div className={styles.haramainHero}><Image src="/iumrah/haramain-hero.jpg" alt="Haramain High Speed Railway" fill sizes="(max-width: 760px) 100vw, 760px" className={styles.haramainPhoto} /><div className={styles.haramainShade} /><Image src="/iumrah/haramain-mark.png" alt="" width={52} height={52} className={styles.haramainMark} /><div><span><InlineRoute from="Медина" to="Мекка" size={9} /></span><h2>Haramain High Speed Railway</h2></div></div>
                    <div className={styles.haramainBody}>
                      <div className={styles.switchRow}><div><strong>Междугородний участок поездом</strong><span>По умолчанию выключен и не входит в стоимость. Добавьте поезд только если хотите заменить участок Мекка ↔ Медина.</span></div><button type="button" aria-pressed={haramainEnabled} onClick={() => setHaramainEnabled((value) => !value)} className={`${styles.switch} ${haramainEnabled ? styles.switchOn : ""}`}><i /></button></div>
                      {haramainEnabled ? <><div className={styles.trainFacts}><span>300 km/h</span><span>≈ 2 ч 20 мин</span><span>Wi‑Fi</span></div><div className={styles.fareSegment}><button type="button" className={haramainFareClass === "economy" ? styles.segmentActive : ""} onClick={() => setHaramainFareClass("economy")}>Standard · $150</button><button type="button" className={haramainFareClass === "business" ? styles.segmentActive : ""} onClick={() => setHaramainFareClass("business")}>Business · $200</button></div><p className={styles.trainPriceNote}>{haramainTicketCount} билет(а) · +${haramainTicketCount * (haramainFareClass === "business" ? 200 : 150)} к пакету</p></> : <button type="button" className={styles.addTrainButton} onClick={() => setHaramainEnabled(true)}><CupertinoGlyph name="plus_circle_fill" size={19} /><span><strong>Добавить поезд к поездке</strong><small>+${haramainTicketCount * 150} · Standard для вашей группы</small></span><CupertinoGlyph name="arrow_right" size={15} /></button>}
                    </div>
                  </section>
                ) : null}

                <section className={styles.liveTotal}><div><span>Текущий пакет</span><strong>{quoteLoading ? "Пересчитываем…" : quote ? formatMoney(quote.totalPackagePrice, quote.currency) : "—"}</strong><small>{quote ? `${formatMoney(quote.pricePerPerson, quote.currency)} / человек` : "Цена приходит с PackageEngine"}</small></div><span className={styles.verifiedPill}><Symbol name="shield" size={15} /> Server price</span></section>
                {error ? <div className={styles.errorCard}>{error}</div> : null}
                <PrimaryCTA onClick={() => void finishPackage()} disabled={!quote || quoteLoading} busy={loadingStage}>Подтвердить и собрать пакет</PrimaryCTA>
              </>
            )}
          </div>
        ) : null}

        {stage === "ready" && journey && hotels && stay && quote ? (
          <div className={styles.stageContent}>
            <section className={styles.readyIntro}><span className={styles.readySeal}><Symbol name="check" size={20} /></span><span>ПАКЕТ ГОТОВ</span><h1>Ваша приватная Умра собрана.</h1><p>Все компоненты проверены сервером. Вы можете сравнить категории и закрепить выбранный пакет бронированием.</p></section>

            <div className={styles.comparisonScroller} ref={comparisonScrollerRef}>{tiers.map((item) => { const option = comparisons[item.id]; const isCurrent = item.id === tier; return <article key={item.id} data-tier={item.id} className={`${styles.packageComparison} ${styles[`tier_${item.id}`]} ${isCurrent ? styles.packageCurrent : ""}`}><div className={styles.packageTop}><span>{item.title.toUpperCase()}</span>{isCurrent ? <b>Текущий</b> : null}<em>{travelerCount} чел.</em></div>{option ? <><strong className={styles.packagePrice}>{formatMoney(option.quote.totalPackagePrice, option.quote.currency)}</strong><span className={styles.packagePer}>{formatMoney(option.quote.pricePerPerson, option.quote.currency)} / человек</span><h3>{item.stars} · {item.title}</h3><p>{item.subtitle}</p><ul><li><span className={styles.comparisonCheck}><Symbol name="check" size={10} /></span>Прямые опубликованные рейсы</li><li><span className={styles.comparisonCheck}><Symbol name="check" size={10} /></span>Primary Hotels в Мекке и Медине</li><li><span className={styles.comparisonCheck}><Symbol name="check" size={10} /></span>Visa · Transfer · Ziyarat · Care</li></ul>{!isCurrent ? <button type="button" onClick={() => selectComparison(option)}>Выбрать {item.title}<span><Symbol name="chevron" size={12} /></span></button> : <button type="button" onClick={() => router.push("/booking")}>Продолжить бронирование<span><Symbol name="chevron" size={12} /></span></button>}</> : <div className={styles.comparisonPending}>{comparisonLoading ? "Считаем серверную цену…" : "Категория временно недоступна"}</div>}</article>; })}</div>

            <section className={styles.readySummary}>
              <div className={styles.summaryRoute}><div><span>{journey.outbound.origin}</span><strong>{formatTime(journey.outbound.departure_at)}</strong><small>{formatTripDate(journey.outbound.departure_at)}</small></div><i className={styles.summaryRouteIcons}><Symbol name="arrowRight" size={10} /><span>{outboundDestination} · {returnOrigin}</span><Symbol name="arrowRight" size={10} /></i><div><span>{journey.inbound.destination}</span><strong>{formatTime(journey.inbound.arrival_at)}</strong><small>{formatTripDate(journey.inbound.departure_at)}</small></div></div>
              <div className={styles.readyDetailList}>
                <ReadyDetailRow icon="airplane" title="Прямые рейсы" subtitle={`${journey.outbound.airline} · ${journey.inbound.airline}`} expanded={expandedReady === "flight"} onToggle={() => setExpandedReady((value) => value === "flight" ? null : "flight")}>
                  <div className={styles.flightDetailPair}><div><small>Туда</small><strong>{journey.outbound.flight_number}</strong><span><InlineRoute from={journey.outbound.origin} to={journey.outbound.destination} size={9} /> · {formatTime(journey.outbound.departure_at)}–{formatTime(journey.outbound.arrival_at)}</span></div><div><small>Обратно</small><strong>{journey.inbound.flight_number}</strong><span><InlineRoute from={journey.inbound.origin} to={journey.inbound.destination} size={9} /> · {formatTime(journey.inbound.departure_at)}–{formatTime(journey.inbound.arrival_at)}</span></div></div>
                </ReadyDetailRow>
                <ReadyDetailRow icon="bed" title="Медина" subtitle={hotels.madinahHotel.name} expanded={expandedReady === "madinah"} onToggle={() => setExpandedReady((value) => value === "madinah" ? null : "madinah")}>
                  <p>{hotels.madinahHotel.stars ?? "—"} зв. · {stay.madinahNights} ноч. · {hotels.madinahHotel.rooms.find((room) => room.id === hotels.madinahRoomId)?.name ?? "Подходящий номер"}</p>
                </ReadyDetailRow>
                <ReadyDetailRow icon="bed" title="Мекка" subtitle={hotels.makkahHotel.name} expanded={expandedReady === "makkah"} onToggle={() => setExpandedReady((value) => value === "makkah" ? null : "makkah")}>
                  <p>{hotels.makkahHotel.stars ?? "—"} зв. · {stay.makkahNights} ноч. · {hotels.makkahHotel.rooms.find((room) => room.id === hotels.makkahRoomId)?.name ?? "Подходящий номер"}</p>
                </ReadyDetailRow>
                <ReadyDetailRow icon="car" title="На месте" subtitle={`${currentVehicle.title}${haramainEnabled ? " + Haramain" : ""}`} expanded={expandedReady === "transfer"} onToggle={() => setExpandedReady((value) => value === "transfer" ? null : "transfer")}>
                  <p>Приватный iumrah Transfer по маршруту поездки. {haramainEnabled ? `Между Мединой и Меккой — Haramain ${haramainFareClass === "business" ? "Business" : "Standard"}.` : "Междугородний участок выполняется автомобилем."}</p>
                </ReadyDetailRow>
              </div>
            </section>
            {error ? <div className={styles.errorCard}>{error}</div> : null}
            <PrimaryCTA onClick={() => router.push("/booking")}>Забронировать пакет</PrimaryCTA>
          </div>
        ) : null}

        {airportSheetOpen ? (
          <div className={styles.nativeSheetBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setAirportSheetOpen(false); }}>
            <section className={`${styles.nativeSheet} ${styles.airportSheet}`} role="dialog" aria-modal="true" aria-label="Аэропорт вылета">
              <div className={styles.airportSheetHeader}>
                <button type="button" className={styles.globeButton} aria-label="Выбрать на карте"><CupertinoGlyph name="globe" size={25} /></button>
                <h2>Аэропорт вылета</h2>
                <button type="button" className={styles.closeTextButton} onClick={() => setAirportSheetOpen(false)}>Закрыть</button>
              </div>
              <div className={styles.airportSearch}>
                <CupertinoGlyph name="search" size={24} />
                <input autoFocus value={airportQuery} onChange={(event) => setAirportQuery(event.target.value.toUpperCase())} placeholder="Город или код аэропорта" aria-label="Поиск аэропорта" />
                {airportQuery ? <button type="button" onClick={() => { setAirportQuery(""); setAirportResults([]); }} aria-label="Очистить"><CupertinoGlyph name="xmark_circle_fill" size={22} /></button> : null}
              </div>
              <div className={styles.airportList}>
                {airportResults.map((airport) => (
                  <button key={`${airport.iata}-${airport.name}`} type="button" className={styles.airportResultRow} onClick={() => chooseAirport(airport)}>
                    <strong>{airport.iata}</strong>
                    <span><b>{airport.city}</b><small>{airport.name} · {airport.country}</small></span>
                  </button>
                ))}
                {!airportResults.length && airportQuery.trim().length >= 2 ? <div className={styles.sheetEmpty}>Ищем аэропорты…</div> : null}
              </div>
            </section>
          </div>
        ) : null}

        {calendarSheetOpen ? (
          <div className={styles.nativeSheetBackdrop} role="presentation">
            <section className={`${styles.nativeSheet} ${styles.calendarSheet}`} role="dialog" aria-modal="true" aria-label="Выберите даты">
              <div className={styles.calendarTopbar}>
                <button type="button" className={styles.calendarClose} onClick={() => setCalendarSheetOpen(false)} aria-label="Закрыть"><CupertinoGlyph name="xmark" size={27} /></button>
                <Image src="/iumrah/generator/iumrah-flights-calendar-logo.png" alt="iumrah Flights" width={180} height={46} className={styles.calendarLogo} />
                <span />
              </div>
              <div className={styles.calendarScroll}>
                <header className={styles.calendarIntro}>
                  <h2>Выберите даты</h2>
                  <p>Зелёные дни — опубликованные прямые рейсы iumrah</p>
                </header>

                <div className={styles.calendarRoute}>
                  <b>{origin.iata}</b><CupertinoGlyph name="arrow_right" size={19} /><b>{outboundDestination}</b>
                  <CupertinoGlyph name="arrow_left_right" size={21} />
                  <b>{returnOrigin}</b><CupertinoGlyph name="arrow_right" size={19} /><b>{origin.iata}</b>
                </div>

                <div className={styles.calendarLegend}>
                  <span className={styles.legendIcon}><CupertinoGlyph name="sparkles" size={20} /></span>
                  <span><strong>Рекомендует AI Umra</strong><small>{loadingFlights ? "Проверяем опубликованные рейсы…" : "Прямые даты отмечены зелёным."}</small></span>
                </div>

                {calendarSelectionNeedsFlexible ? (
                  <div className={styles.calendarWarning}>
                    <CupertinoGlyph name="exclamationmark_triangle_fill" size={22} />
                    <span><strong>На эти даты нет прямых рейсов</strong><small>Выберите зелёные даты, чтобы продолжить с опубликованным прямым перелётом.</small></span>
                  </div>
                ) : null}

                <div className={styles.calendarSelectionSummary}>
                  <span><small>Вылет</small><strong>{shortRussianDate(calendarDeparture)}</strong></span>
                  <CupertinoGlyph name="arrow_right" size={17} />
                  <span><small>Обратно</small><strong>{shortRussianDate(calendarReturn)}</strong></span>
                </div>

                <div className={styles.calendarMonths}>
                  {calendarMonths.map((month) => (
                    <section key={`${month.getFullYear()}-${month.getMonth()}`} className={styles.calendarMonth}>
                      <h3>{monthTitle(month)}</h3>
                      <div className={styles.weekdays}>{["П", "В", "С", "Ч", "П", "С", "В"].map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}</div>
                      <div className={styles.monthGrid}>
                        {monthGrid(month).map((date, index) => {
                          if (!date) return <span key={`blank-${index}`} className={styles.dayBlank} />;
                          const key = localDateKey(date);
                          const disabled = key < todayKey;
                          const selectedStart = calendarDeparture === key;
                          const selectedEnd = calendarReturn === key;
                          const inRange = Boolean(calendarDeparture && calendarReturn && key > calendarDeparture && key < calendarReturn);
                          const direct = calendarDeparture && !calendarReturn ? recommendedReturnDates.has(key) : recommendedOutboundDates.has(key);
                          return (
                            <button
                              key={key}
                              type="button"
                              className={styles.calendarDay}
                              data-direct={direct ? "true" : "false"}
                              data-selected={selectedStart || selectedEnd ? "true" : "false"}
                              data-range={inRange ? "true" : "false"}
                              disabled={disabled}
                              onClick={() => chooseCalendarDay(key)}
                            >
                              {date.getDate()}
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  ))}
                </div>
              </div>
              <div className={styles.calendarBottomBar}>
                <button type="button" className={styles.resetDates} onClick={() => { setCalendarDeparture(null); setCalendarReturn(null); }}>Сбросить</button>
                <button type="button" className={styles.applyDates} disabled={!calendarPairIsDirect} onClick={applyCalendarSelection}>Продолжить</button>
              </div>
            </section>
          </div>
        ) : null}

        {hotelSheet && hotels ? (
          <HotelSheet
            mode={hotelSheet.mode}
            role={hotelSheet.role}
            current={hotelSheet.role === "makkah" ? hotels.makkahHotel : hotels.madinahHotel}
            choices={hotelChoices}
            tier={tier}
            loading={hotelChoicesLoading}
            selecting={selectingHotel}
            onClose={() => setHotelSheet(null)}
            onSelect={(hotel) => void selectHotel(hotelSheet.role, hotel)}
            onRefundOpen={() => setHotelRefundOpen(true)}
          />
        ) : null}

        {hotelRefundOpen ? <HotelRefundModal onClose={() => setHotelRefundOpen(false)} /> : null}
      </div>
    </div>
  );
}
