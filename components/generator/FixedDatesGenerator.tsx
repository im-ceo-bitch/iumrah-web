"use client";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { localizedDate } from "@/lib/ui-dates";
import { localizeGeneratorText, generatorTemplate, generatorDateLocale } from "@/lib/generator-i18n";

import Image from "next/image";
import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Symbol } from "@/components/design/Symbol";
import { FinalPackageStep } from "./FinalPackageStep";
import type { Airport } from "@/lib/airports/types";
import type { SiteLocale } from "@/lib/site-i18n";
import { parseFlightTicket, type FlightTicket } from "@/lib/flights/ticket-url";
import { dateKey, displayDate, displayMoney } from "@/lib/flights/discovery";
import {
  fetchCuratedRecommendations,
  formatMoney,
  formatTime,
  publishedFlightGroups,
  requestPackageQuote,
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
import {OfficialRateSheet} from "./OfficialRateSheet";
import { officialHotelCatalog, officialRatesForHotel, officialSelectedRooms, officialStayWindows } from "@/lib/journey/official-nuitee";
import { validateSupplierRooms, type NuiteeRoomSelection } from "@/lib/nuitee/web-quote-contract";
import { quoteReadyForBooking } from "@/lib/web-package";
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
  nuiteeRooms: NuiteeRoomSelection[];
  issuedAt: string;
};

const initialTravelers: TravelerSelection = { adults: 2, children: 0, infants: 0, rooms: 1 };
const optionalMealsDefault: MealSelection = { makkahLunch: false, makkahDinner: false, madinahDinner: false };

function mealsForTier(tier: PackageTier, includeMadinah: boolean, selected: MealSelection = optionalMealsDefault): MealSelection {
  if (tier === "economy" || tier === "standard") {
    return { makkahLunch: true, makkahDinner: true, madinahDinner: includeMadinah };
  }
  return { ...selected, madinahDinner: includeMadinah ? selected.madinahDinner : false };
}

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
    bullets: ["Базовый уровень отеля 2★ / 1★", "Мекка — 3-разовое · Медина — 2-разовое питание", "Все основные этапы уже внутри одного пакета"],
    icon: "leaf_arrow_circlepath",
  },
  {
    id: "standard",
    title: "Standard",
    stars: "3★",
    subtitle: "Оптимальный баланс цены, расположения и сервиса.",
    headline: "Сбалансированная база",
    body: "Оптимальный старт для большинства поездок: аккуратный баланс цены, расположения и привычных удобств.",
    bullets: ["3★ отель как основной уровень", "Мекка — 3-разовое · Медина — 2-разовое питание", "Подходит для большинства индивидуальных поездок"],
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
  const { locale } = useSiteLocale();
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
      {localizeGeneratorText(name, locale)}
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

function monthTitle(date: Date, locale: SiteLocale) {
  const value = localizedDate(date, generatorDateLocale(locale), { month: "long", year: "numeric" });
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function shortRussianDate(value: string | null | undefined, locale: SiteLocale) {
  if (!value) return localizeGeneratorText("Не выбрано", locale);
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return localizedDate(date, generatorDateLocale(locale), { day: "numeric", month: "short" }).replace(".", "");
}

function friendlyGeneratorError(error: unknown, fallback: string, locale: SiteLocale) {
  const raw = error instanceof Error ? error.message.trim() : "";
  if (!raw) return fallback;
  if (/D1_ERROR|SQLITE_ERROR|near \"%\"|INTERNAL_SERVER_ERROR|WORKER_EXCEPTION/i.test(raw)) return fallback;
  if (/PRIMARY_HOTEL|HOTEL.*UNAVAILABLE|HOTELS_UNAVAILABLE/i.test(raw)) return localizeGeneratorText("Сейчас не удалось загрузить актуальные отели. Попробуйте ещё раз через несколько секунд.", locale);
  if (/FLIGHT|RECOMMENDATION|PUBLISHED/i.test(raw)) return localizeGeneratorText("Сейчас не удалось обновить опубликованные рейсы. Попробуйте ещё раз.", locale);
  if (/QUOTE|PRICE|PRICING/i.test(raw)) return localizeGeneratorText("Не удалось получить актуальную цену пакета. Попробуйте пересчитать ещё раз.", locale);
  // API diagnostics may arrive in any language, contain internal details or
  // have no public translation. Never put them directly into the UI.
  return fallback;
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

function InlineRoute({ from, to, size = 11 }: { from: string; to: string; size?: number }) {
  const { locale } = useSiteLocale();
  return <span className={styles.inlineRoute}><span>{localizeGeneratorText(from, locale)}</span><Symbol name="arrowRight" size={size} /><span>{localizeGeneratorText(to, locale)}</span></span>;
}

function StarRating({ value, size = 10 }: { value: number; size?: number }) {
  const { locale } = useSiteLocale();
  const count = Math.max(1, Math.min(5, value));
  return (
    <span className={styles.starRating} aria-label={generatorTemplate(locale)`${count} звёзд`}>
      {localizeGeneratorText(Array.from({ length: count }, (_, index) => <Symbol key={index} name="star" size={size} />), locale)}
    </span>
  );
}

function AirlineMark({ name, code, size = 46 }: { name: string; code: string; size?: number }) {
  const { locale } = useSiteLocale();
  const localSrc = localAirlineLogoSrc(code);
  const remoteSrc = remoteAirlineLogoSrc(code);
  const logoSrc = localSrc ?? remoteSrc;
  return (
    <span className={styles.airlineMark} style={{ width: size, height: size }} aria-label={name || code || localizeGeneratorText("Авиакомпания", locale)}>
      <span className={styles.airlineLogoFallback}><CupertinoGlyph name="airplane" size={Math.max(18, Math.round(size * 0.42))} /></span>
      {localizeGeneratorText(logoSrc ? (
        localSrc ? (
          <Image src={localSrc} alt={name || localizeGeneratorText("Логотип авиакомпании", locale)} width={size} height={size} className={styles.airlineLogo} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoSrc} alt={name || localizeGeneratorText("Логотип авиакомпании", locale)} className={styles.airlineLogo} onError={(event) => { event.currentTarget.style.display = "none"; }} />
        )
      ) : null, locale)}
    </span>
  );
}

function GeneratorHeader({ stage, onBack, currentPrice }: { stage: GeneratorStage; onBack: () => void; currentPrice?: string }) {
  const { locale } = useSiteLocale();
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
        <button type="button" className={styles.nativeBackButton} onClick={onBack} aria-label={localizeGeneratorText("Назад", locale)}>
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
          {localizeGeneratorText(visualStages.map((item, index) => {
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
          }), locale)}
        </div>
      </div>
      <div className={styles.progressRow}>
        <div className={styles.progressMeta}>
          <span>{localizeGeneratorText("Шаг ", locale)}{localizeGeneratorText(activeIndex + 1, locale)} / 5</span>
          {localizeGeneratorText(currentPrice ? <strong>{localizeGeneratorText(currentPrice, locale)}</strong> : <strong>{localizeGeneratorText(visualStages[activeIndex].label, locale)}</strong>, locale)}
        </div>
        <div className={styles.progressSegments}>
          {localizeGeneratorText(visualStages.map((item, index) => <span key={item.id} className={index <= activeIndex ? styles.progressDone : ""} />), locale)}
        </div>
      </div>
    </header>
  );
}

function Counter({ label, subtitle, value, min, max, onChange }: { label: string; subtitle?: string; value: number; min: number; max: number; onChange: (next: number) => void }) {
  const { locale } = useSiteLocale();
  return (
    <div className={styles.counterRow}>
      <div><strong>{localizeGeneratorText(label, locale)}</strong>{localizeGeneratorText(subtitle ? <small>{localizeGeneratorText(subtitle, locale)}</small> : null, locale)}</div>
      <div className={styles.counterControl}>
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min}><Symbol name="minus" size={16} /></button>
        <b>{localizeGeneratorText(value, locale)}</b>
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
  const { locale } = useSiteLocale();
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
            <strong>{localizeGeneratorText(leg.airline || localizeGeneratorText("Авиакомпания", locale), locale)}</strong>
            <small>{localizeGeneratorText(leg.flight_number, locale)}</small>
          </span>
        </span>
        <span className={styles.directFlightBadge}>{localizeGeneratorText("ПРЯМОЙ", locale)}</span>
      </span>

      <span className={styles.directFlightRoute}>
        <CupertinoGlyph name={direction === "outbound" ? "airplane" : "airplane"} size={18} />
        <b>{localizeGeneratorText(leg.origin, locale)}</b>
        <CupertinoGlyph name="arrow_right" size={15} />
        <b>{localizeGeneratorText(leg.destination, locale)}</b>
        <em>{localizeGeneratorText(shortRussianDate(recommendation.outboundDate, locale), locale)}</em>
      </span>

      <span className={styles.directFlightTimes}>
        <span><small>{localizeGeneratorText("Вылет", locale)}</small><strong>{localizeGeneratorText(formatTime(leg.departure_at), locale)}</strong></span>
        <span className={styles.directFlightLine}><i /><CupertinoGlyph name="airplane" size={13} /><i /></span>
        <span><small>{localizeGeneratorText("Прилёт", locale)}</small><strong>{localizeGeneratorText(formatTime(leg.arrival_at), locale)}</strong></span>
      </span>

      <span className={styles.directFlightAction}>
        <strong>{localizeGeneratorText(selected ? localizeGeneratorText("Выбрано", locale) : localizeGeneratorText("Выбрать рейс", locale), locale)}</strong>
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
  const { locale } = useSiteLocale();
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
          <span><strong>{localizeGeneratorText(recommendation.outbound.airline || localizeGeneratorText("Авиакомпания", locale), locale)}</strong><small>{localizeGeneratorText(recommendation.flightNumbers.join(" · "), locale)}</small></span>
        </span>
        <span className={styles.directFlightBadge}>{localizeGeneratorText("ТУДА · ОБРАТНО", locale)}</span>
      </span>
      <span className={styles.completeDirectLeg}><small>{localizeGeneratorText("Туда", locale)}</small><b>{localizeGeneratorText(recommendation.outbound.origin, locale)} → {localizeGeneratorText(recommendation.outbound.destination, locale)}</b><em>{localizeGeneratorText(shortRussianDate(recommendation.outboundDate, locale), locale)}</em></span>
      <span className={styles.completeDirectLeg}><small>{localizeGeneratorText("Обратно", locale)}</small><b>{localizeGeneratorText(inbound.origin, locale)} → {localizeGeneratorText(inbound.destination, locale)}</b><em>{localizeGeneratorText(shortRussianDate(recommendation.inboundDate, locale), locale)}</em></span>
      <span className={styles.directFlightAction}>
        <strong>{localizeGeneratorText(selected ? localizeGeneratorText("Даты выбраны", locale) : localizeGeneratorText("Выбрать пару", locale), locale)}</strong>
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
  const { locale } = useSiteLocale();
  const rows: Array<{ key: keyof MealSelection; title: string }> = city === "makkah"
    ? [{ key: "makkahLunch", title: localizeGeneratorText("Обед", locale) }, { key: "makkahDinner", title: localizeGeneratorText("Ужин", locale) }]
    : [{ key: "madinahDinner", title: localizeGeneratorText("Ужин", locale) }];
  const selectable = tier === "comfort" || tier === "luxury";
  return (
    <div className={styles.hotelMealPlan}>
      <div className={styles.hotelMealHeader}>
        <span className={styles.mealIcon}><CupertinoGlyph name="leaf_arrow_circlepath" size={15} /></span>
        <div><strong>{localizeGeneratorText("Питание в отеле", locale)}</strong><small>{localizeGeneratorText(city === "makkah" ? localizeGeneratorText("Мекка · завтрак, обед и ужин", locale) : localizeGeneratorText("Медина · завтрак и ужин", locale), locale)}</small></div>
      </div>
      <div className={styles.hotelMealRow}>
        <div><b><CupertinoGlyph name="sunrise_fill" size={14} /></b><p><strong>{localizeGeneratorText("Завтрак", locale)}</strong><small>{localizeGeneratorText("Включено · без доплаты", locale)}</small></p></div>
        <span className={styles.includedCheck}><CupertinoGlyph name="checkmark" size={11} /></span>
      </div>
      {localizeGeneratorText(!selectable ? rows.map((row) => (
        <div className={styles.hotelMealRow} key={row.key}>
          <div><b><CupertinoGlyph name={row.title === localizeGeneratorText("Ужин", locale) ? "moon_stars_fill" : "sun_max_fill"} size={13} /></b><p><strong>{localizeGeneratorText(row.title, locale)}</strong><small>{localizeGeneratorText("Включено · без доплаты", locale)}</small></p></div>
          <span className={styles.includedCheck}><CupertinoGlyph name="checkmark" size={11} /></span>
        </div>
      )) : null, locale)}
      {localizeGeneratorText(!selectable ? (
        <div className={styles.hotelMealStaticNote}>
          <span className={styles.includedCheck}><CupertinoGlyph name="checkmark_circle_fill" size={12} /></span>
          <p>{localizeGeneratorText(city === "makkah" ? localizeGeneratorText("Для Economy и Standard в пакет включено трёхразовое питание в Мекке: завтрак, обед и ужин.", locale) : localizeGeneratorText("Для Economy и Standard в пакет включено двухразовое питание в Медине: завтрак и ужин.", locale), locale)}</p>
        </div>
      ) : null, locale)}
      {localizeGeneratorText(selectable ? rows.map((row) => (
        <label className={styles.hotelMealRow} key={row.key}>
          <div><b><CupertinoGlyph name={row.title === localizeGeneratorText("Ужин", locale) ? "moon_stars_fill" : "sun_max_fill"} size={13} /></b><p><strong>{localizeGeneratorText(row.title, locale)}</strong><small>${localizeGeneratorText(mealUnit, locale)} {localizeGeneratorText(" · за человека / день", locale)}</small></p></div>
          <input type="checkbox" checked={meals[row.key]} onChange={(event) => onChange({ ...meals, [row.key]: event.target.checked })} />
          <i />
        </label>
      )) : null, locale)}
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
  const { locale } = useSiteLocale();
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
          <span className={styles.recommendBadge}><CupertinoGlyph name="sparkles" size={12} /> {localizeGeneratorText(" Рекомендуем iumrah", locale)}</span>
          <span className={styles.hotelSelectedSeal}><CupertinoGlyph name="checkmark_circle_fill" size={20} /></span>
        </div>
        <div className={styles.hotelIdentity}>
          <small className={styles.hotelMeta}>{localizeGeneratorText("PRIMARY HOTEL", locale)} <StarRating value={hotel.stars ?? 3} size={9} /> <span>· {localizeGeneratorText(city, locale)}</span></small>
          <h2>{localizeGeneratorText(hotel.name, locale)}</h2>
        </div>
        <div className={styles.hotelFacts}>
          <span><CupertinoGlyph name="location_fill" size={13} /> {localizeGeneratorText(hotel.city || city, locale)}</span>
          <span><CupertinoGlyph name="bed_double_fill" size={13} /> {localizeGeneratorText(room?.name ?? localizeGeneratorText("Подходящий номер", locale), locale)}</span>
          <span>{localizeGeneratorText(nights, locale)} {localizeGeneratorText(" ноч.", locale)}</span>
        </div>
        <MealPlan city={role} tier={tier} meals={meals} mealUnit={mealUnit} onChange={onMealsChange} />
        <div className={styles.hotelActions}>
          <button type="button" onClick={onDetails}><CupertinoGlyph name="info_circle" size={15} /> {localizeGeneratorText(" Посмотреть отель", locale)}</button>
          <button type="button" onClick={onChangeHotel}><CupertinoGlyph name="arrow_2_circlepath" size={15} /> {localizeGeneratorText(" Изменить отель", locale)}</button>
        </div>
        <button type="button" className={styles.hotelRefundButton} onClick={onRefundPolicy}>
          <span className={styles.hotelRefundButtonIcon}><CupertinoGlyph name="arrow_uturn_left_circle_fill" size={18} /></span>
          <span className={styles.hotelRefundButtonText}>
            <strong>{localizeGeneratorText("Политика возврата", locale)}</strong>
            <small>{localizeGeneratorText("Условия отмены и возврата по отелю", locale)}</small>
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
  const { locale } = useSiteLocale();
  const city = role === "makkah" ? localizeGeneratorText("Мекка", locale) : localizeGeneratorText("Медина", locale);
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
        <span className={styles.hotelChoiceText}><small>{localizeGeneratorText(hotel.stars ?? "—", locale)} {localizeGeneratorText(" зв. · ", locale)}{localizeGeneratorText(hotel.city || city, locale)}</small><strong>{localizeGeneratorText(hotel.name, locale)}</strong><em>{localizeGeneratorText(hotel.rating ? generatorTemplate(locale)`${hotel.rating.toFixed(1)} рейтинг` : "iumrah Hotels", locale)}</em></span>
        <span className={styles.hotelChoiceAction}>{localizeGeneratorText(selecting === hotel.id ? <span className={styles.spinnerDark} /> : <CupertinoGlyph name={selected ? "checkmark" : "chevron_right"} size={13} />, locale)}</span>
      </button>
    );
  };
  return (
    <div className={styles.sheetBackdrop} role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}>
      <section className={styles.hotelSheet} role="dialog" aria-modal="true" aria-label={mode === "detail" ? current.name : generatorTemplate(locale)`Изменить отель · ${city}`}>
        <div className={styles.sheetHandle} />
        <div className={styles.sheetTopbar}>
          <button type="button" className={styles.sheetClose} onClick={onClose}><CupertinoGlyph name="xmark" size={19} /></button>
          <strong>{localizeGeneratorText(mode === "detail" ? localizeGeneratorText("Отель", locale) : generatorTemplate(locale)`Выбор · ${city}`, locale)}</strong>
          <span />
        </div>
        {localizeGeneratorText(mode === "detail" ? (
          <div className={styles.hotelDetailContent}>
            <div className={styles.hotelGallery}>
              {localizeGeneratorText(images.slice(0, 6).map((image) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={image.id} src={image.url} alt="" />
              )), locale)}
            </div>
            <div className={styles.hotelDetailIdentity}>
              <StarRating value={current.stars ?? 3} size={12} />
              <h2>{localizeGeneratorText(current.name, locale)}</h2>
              <p><CupertinoGlyph name="location_fill" size={13} /> {localizeGeneratorText(current.address || current.city || city, locale)}</p>
            </div>
            <div className={styles.hotelDetailBody}>
              <h3>{localizeGeneratorText("Об отеле", locale)}</h3>
              <p>{localizeGeneratorText(current.description || localizeGeneratorText("Этот отель опубликован в каталоге iumrah и доступен для выбранного уровня поездки.", locale), locale)}</p>
              {localizeGeneratorText(current.amenities.length ? <div className={styles.amenityChips}>{localizeGeneratorText(current.amenities.slice(0, 10).map((item) => <span key={item}>{localizeGeneratorText(item, locale)}</span>), locale)}</div> : null, locale)}
            </div>
            <button type="button" className={styles.sheetPrimary} onClick={onClose}>{localizeGeneratorText("Готово", locale)}</button>
          </div>
        ) : (
          <div className={styles.hotelChoiceContent}>
            <div className={styles.sheetIntro}><span>{localizeGeneratorText(tier.toUpperCase(), locale)} · {localizeGeneratorText(selectableHotelStarsForTier(tier).join(" / "), locale)} {localizeGeneratorText(" зв.", locale)}</span><h2>{localizeGeneratorText("Выберите отель в городе ", locale)}{localizeGeneratorText(city, locale)}</h2><p>{localizeGeneratorText("Показываем только уровень проживания, который соответствует выбранной категории пакета.", locale)}</p></div>
            <button type="button" className={styles.hotelRefundCard} onClick={onRefundOpen}>
              <span><CupertinoGlyph name="building_2_fill" size={18} /></span>
              <p><strong>{localizeGeneratorText("Отель", locale)}</strong><small>{localizeGeneratorText("По умолчанию без возврата · условия конкретного тарифа показываются до оплаты", locale)}</small></p>
              <CupertinoGlyph name="chevron_right" size={14} />
            </button>
            {localizeGeneratorText(loading ? <div className={styles.sheetLoading}><span className={styles.spinnerDark} /> {localizeGeneratorText(" Загружаем каталог…", locale)}</div> : null, locale)}
            {localizeGeneratorText(!loading && !choices.length ? <div className={styles.sheetLoading}>{localizeGeneratorText("Для этой категории сейчас нет опубликованных вариантов.", locale)}</div> : null, locale)}
            {localizeGeneratorText(!loading && primaryChoices.length ? (
              <section className={styles.hotelChoiceSection}>
                {localizeGeneratorText(tier === "economy" ? <div className={styles.hotelChoiceSectionTitle}><strong>{localizeGeneratorText("Эконом · 2★", locale)}</strong><small>{localizeGeneratorText("Основной выбор категории — практичные 2★ отели.", locale)}</small></div> : null, locale)}
                <div className={styles.hotelChoiceList}>{localizeGeneratorText(primaryChoices.map(hotelChoice), locale)}</div>
              </section>
            ) : null, locale)}
            {localizeGeneratorText(!loading && superEconomyChoices.length ? (
              <section className={styles.hotelChoiceSection}>
                <div className={styles.hotelChoiceSectionTitle}><strong>{localizeGeneratorText("Super Economy \u00b7 1\u2605", locale)}</strong><small>{localizeGeneratorText("Если важнее минимальная стоимость пакета — доступны и 1★ варианты.", locale)}</small></div>
                <div className={styles.hotelChoiceList}>{localizeGeneratorText(superEconomyChoices.map(hotelChoice), locale)}</div>
              </section>
            ) : null, locale)}
          </div>
        ), locale)}
      </section>
    </div>
  );
}

function HotelRefundModal({ onClose }: { onClose: () => void }) {
  const { locale } = useSiteLocale();
  return (
    <div className={styles.sheetBackdrop} role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}>
      <section className={styles.hotelSheet} role="dialog" aria-modal="true" aria-label={localizeGeneratorText("Политика возврата отеля", locale)}>
        <div className={styles.sheetHandle} />
        <div className={styles.sheetTopbar}>
          <button type="button" className={styles.sheetClose} onClick={onClose}><CupertinoGlyph name="xmark" size={19} /></button>
          <strong>{localizeGeneratorText("Политика возврата", locale)}</strong>
          <span />
        </div>
        <div className={styles.hotelChoiceContent}>
          <div className={styles.sheetIntro}>
            <span>{localizeGeneratorText("ОТЕЛИ · ВОЗВРАТ", locale)}</span>
            <h2>{localizeGeneratorText("Понятные условия отмены по проживанию", locale)}</h2>
            <p>{localizeGeneratorText("Для пакета по умолчанию используется самый доступный опубликованный тариф. Если конкретный вариант поддерживает возврат, точный срок и возможный штраф всегда показываются до оплаты.", locale)}</p>
          </div>

          <div className={styles.refundPolicyStack}>
            <article className={styles.refundPolicyCard}>
              <span className={styles.refundPolicyIcon}><CupertinoGlyph name="clock_fill" size={18} /></span>
              <div>
                <strong>{localizeGeneratorText("До оплаты", locale)}</strong>
                <p>{localizeGeneratorText("Вы свободно выбираете или меняете отель внутри своей категории. Никакие штрафы не применяются, пока пакет не оплачен.", locale)}</p>
              </div>
            </article>
            <article className={styles.refundPolicyCard}>
              <span className={styles.refundPolicyIcon}><CupertinoGlyph name="xmark_circle_fill" size={18} /></span>
              <div>
                <strong>{localizeGeneratorText("Базовый тариф", locale)}</strong>
                <p>{localizeGeneratorText("По умолчанию используется невозвратный тариф отеля. Это позволяет держать итоговую цену вашего пакета ниже.", locale)}</p>
              </div>
            </article>
            <article className={styles.refundPolicyCard}>
              <span className={styles.refundPolicyIcon}><CupertinoGlyph name="checkmark_circle_fill" size={18} /></span>
              <div>
                <strong>{localizeGeneratorText("Если доступен возврат", locale)}</strong>
                <p>{localizeGeneratorText("Когда поставщик или конкретный тариф позволяет бесплатную отмену, точное окно возврата и все условия будут отдельно показаны перед подтверждением бронирования.", locale)}</p>
              </div>
            </article>
          </div>

          <button type="button" className={styles.sheetPrimary} onClick={onClose}>{localizeGeneratorText("Понятно", locale)}</button>
        </div>
      </section>
    </div>
  );
}

function PrimaryCTA({ children, disabled, busy, onClick }: { children: React.ReactNode; disabled?: boolean; busy?: boolean; onClick: () => void }) {
  const { locale } = useSiteLocale();
  return <button type="button" className={styles.primaryCTA} disabled={disabled || busy} onClick={onClick}>{localizeGeneratorText(busy ? <span className={styles.spinner} /> : null, locale)}<span>{localizeGeneratorText(children, locale)}</span>{localizeGeneratorText(!busy ? <span className={styles.ctaArrow}><Symbol name="chevron" size={15} /></span> : null, locale)}</button>;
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
  const { locale } = useSiteLocale();
  const progress = Math.max(0, Math.min(100, Math.round((second / Math.max(duration, 1)) * 100)));
  const status = second < 5
    ? localizeGeneratorText("Сканируем дороги рядом с Харамом", locale)
    : second < 10
      ? localizeGeneratorText("Проверяем доступность водителей", locale)
      : second < 15
        ? localizeGeneratorText("Сопоставляем ваши даты", locale)
        : second < 20
          ? localizeGeneratorText("Учитываем гостей и багаж", locale)
          : second < 25
            ? localizeGeneratorText("Проверяем маршрут Мекка — Медина", locale)
            : localizeGeneratorText("Закрепляем лучший доступный вариант", locale);
  const nearby = Math.min(11, 2 + Math.floor(second / 3));

  return (
    <section className={styles.transferSearchExperience} aria-live="polite">
      <div className={styles.transferMapShell}>
        <iframe
          className={styles.transferMapFrame}
          title={localizeGeneratorText("Поиск трансфера в Мекке", locale)}
          src="https://www.openstreetmap.org/export/embed.html?bbox=39.789%2C21.389%2C39.900%2C21.480&layer=mapnik"
          loading="eager"
          tabIndex={-1}
        />
        <div className={styles.transferMapShade} />
        <span className={`${styles.transferMapPulse} ${styles.transferMapPulseOne}`}><i><CupertinoGlyph name="car_fill" size={15} /></i></span>
        <span className={`${styles.transferMapPulse} ${styles.transferMapPulseTwo}`}><i><CupertinoGlyph name="car_fill" size={13} /></i></span>
        <span className={`${styles.transferMapPulse} ${styles.transferMapPulseThree}`}><i><CupertinoGlyph name="car_fill" size={14} /></i></span>
        <span className={styles.transferMapCenter}><CupertinoGlyph name="location_fill" size={20} /></span>
        <div className={styles.transferSearchRoutePill}><CupertinoGlyph name="map_fill" size={14} /><span>{localizeGeneratorText(route, locale)}</span></div>
      </div>

      <div className={styles.transferSearchSheet}>
        <div className={styles.transferSearchHeader}>
          <span className={styles.transferSearchIcon}><CupertinoGlyph name="car_fill" size={20} /></span>
          <div>
            <strong>{localizeGeneratorText("Ищем свободный трансфер", locale)}</strong>
            <small>{localizeGeneratorText(status, locale)}</small>
          </div>
          <span className={styles.transferSearchTimer}><b>{localizeGeneratorText(second, locale)}s</b><small>{localizeGeneratorText("идёт поиск", locale)}</small></span>
        </div>
        <div className={styles.transferSearchProgress}><i style={{ width: `${progress}%` }} /></div>
        <div className={styles.transferSearchChips}>
          <span><CupertinoGlyph name="location_fill" size={13} /> {localizeGeneratorText(route, locale)}</span>
          <span><CupertinoGlyph name="person_2_fill" size={13} /> {localizeGeneratorText(travelers, locale)}</span>
          <span><CupertinoGlyph name="car_fill" size={13} /> {localizeGeneratorText(nearby, locale)} {localizeGeneratorText(" рядом", locale)}</span>
        </div>
        <p>{localizeGeneratorText("Проверяем автомобили в Мекке, маршрут поездки, количество гостей и багаж. После проверки iumrah предложит подходящий свободный автомобиль.", locale)}</p>
      </div>
    </section>
  );
}

export function FixedDatesGenerator() {
  const { locale } = useSiteLocale();
  const router = useRouter();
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
  const [nuiteeRooms,setNuiteeRooms] = useState<NuiteeRoomSelection[]>([]);
  const [officialRoomCity,setOfficialRoomCity] = useState<"makkah"|"madinah"|null>(null);
  const [childAges,setChildAges]=useState<number[]>([]);
  const [infantAges,setInfantAges]=useState<number[]>([]);
  const supplierAges=useMemo(()=>[...childAges,...infantAges],[childAges,infantAges]);
  const completeAges=childAges.length===travelers.children && infantAges.length===travelers.infants &&
    childAges.every(age=>Number.isInteger(age)&&age>=2&&age<=11) && infantAges.every(age=>Number.isInteger(age)&&age>=0&&age<=1);
  const [meals, setMeals] = useState<MealSelection>(() => mealsForTier("standard", true));
  const [hotelSheet, setHotelSheet] = useState<{ mode: "detail" | "select"; role: "makkah" | "madinah" } | null>(null);
  const [hotelRefundOpen, setHotelRefundOpen] = useState(false);
  const [hotelChoices, setHotelChoices] = useState<HotelSummary[]>([]);
  const [hotelChoicesLoading, setHotelChoicesLoading] = useState(false);
  const [selectingHotel, setSelectingHotel] = useState<string | null>(null);
  const [transferVehicle, setTransferVehicle] = useState<TransferVehicle>("carnival");
  const [haramainEnabled, setHaramainEnabled] = useState(false);
  const [haramainFareClass, setHaramainFareClass] = useState<"economy" | "business">("economy");
  const [quote, setQuote] = useState<PackageQuote | null>(null);
  const [quoteIssuedAt,setQuoteIssuedAt]=useState("");
  const [confirmedQuoteSignature,setConfirmedQuoteSignature]=useState("");
  const quoteRequestRef=useRef(0);
  const [matching, setMatching] = useState(false);
  const [transferSearchSecond, setTransferSearchSecond] = useState(0);
  const [transferSearchDuration, setTransferSearchDuration] = useState(24);
  const [loadingFlights, setLoadingFlights] = useState(true);
  const [flightLoadError, setFlightLoadError] = useState(false);
  const [loadingStage, setLoadingStage] = useState(false);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [comparisons, setComparisons] = useState<Partial<Record<PackageTier, ComparisonOption>>>({});
  const [comparisonLoading, setComparisonLoading] = useState(false);
  const [error, setError] = useState("");
  const [importedDiscovery, setImportedDiscovery] = useState<FlightTicket | null>(null);
  const initialLinkLoaded = useRef(false);
  const smartPreselectionDone = useRef(false);
  const flightRequestSequence = useRef(0);

  const outboundDestination: SaudiArrivalAirport = routeScope === "makkah" ? "JED" : arrivalAirport;
  const returnOrigin: SaudiArrivalAirport = routeScope === "makkah" ? "JED" : (arrivalAirport === "JED" ? "MED" : "JED");
  const groups = useMemo(
    () => publishedFlightGroups(recommendations, origin.iata, outboundDestination, returnOrigin),
    [recommendations, origin.iata, outboundDestination, returnOrigin],
  );
  // A cached Aviasales fare is informative, not a server-published flight.
  // Show the chosen fare and dates, but never insert an unverified price into
  // package quotes or silently substitute it for a confirmed published flight.
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      let raw: string | null = null;
      try { raw = sessionStorage.getItem("iumrah.flights.selected.offer.v1"); } catch { return; }
      if (!raw) return;
      try {
        const ticket = parseFlightTicket(JSON.stringify(JSON.parse(raw)));
        if (ticket) {
          setImportedDiscovery(ticket);
          // Transfer the actual form choices, but do not treat a cached
          // Aviasales quote as a confirmed seat or a published package flight.
          setCalendarDeparture(dateKey(ticket.offer.departureAt));
          setCalendarReturn(ticket.offer.returnAt ? dateKey(ticket.offer.returnAt) : null);
          setFlightPathMode("dates");
          setTravelers(prev => ({ ...prev, adults: ticket.adults, children: ticket.children, infants: ticket.infants }));
        }
      } catch { /* discard stale or malformed browser data */ }
    });
    return () => { cancelled = true; };
  }, []);
  // Carry published-flight selections from the native-style /flights screen
  // into the existing package builder. Only accept IDs that the server returned
  // for the current origin; never trust a selection saved in browser storage.
  useEffect(() => {
    if (!recommendations.length) return;
    if (new URLSearchParams(window.location.search).has("shared") ||
        new URLSearchParams(window.location.search).has("outboundId") ||
        new URLSearchParams(window.location.search).has("completeId")) return;
    // Browser storage is asynchronous relative to React's effect setup.
    // Cancellation also prevents stale recommendations from applying selection.
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      let raw: string | null = null;
      try { raw = sessionStorage.getItem("iumrah.flights.generator.selection.v1"); } catch { return; }
      if (!raw) return;
      let saved: Record<string, unknown>;
      try { saved = JSON.parse(raw) as Record<string, unknown>; } catch { return; }
      if (saved.origin !== origin.iata) return;
      const destination = saved.destination === "MED" ? "MED" : "JED";
      const scope = saved.scope === "makkah" ? "makkah" : "both";
      const desiredReturnOrigin = scope === "makkah" ? "JED" : destination === "MED" ? "JED" : "MED";
      const importedGroups = publishedFlightGroups(recommendations, origin.iata, destination, desiredReturnOrigin);
      const outbound = importedGroups.outbound.find(item => item.id === saved.outbound) ?? null;
      const inbound = importedGroups.returns.find(item => item.id === saved.return) ?? null;
      if (!outbound && !inbound) return;
      setRouteScope(scope);
      setArrivalAirport(destination);
      setFlightPathMode("direct");
      setSelection({ completeID: null, outboundID: outbound?.id ?? null, returnID: inbound?.id ?? null });
      setCalendarDeparture(outbound?.outboundDate ?? null);
      setCalendarReturn(inbound?.outboundDate ?? null);
      const adults = Math.max(1, Math.min(9, Number(saved.adults) || 1));
      const children = Math.max(0, Math.min(8, Number(saved.children) || 0));
      const infants = Math.max(0, Math.min(adults, Number(saved.infants) || 0));
      setTravelers(current => ({ ...current, adults, children, infants }));
      try { sessionStorage.removeItem("iumrah.flights.generator.selection.v1"); } catch { /* optional storage */ }
    });
    return () => { cancelled = true; };
    // Preselection is processed when the server-loaded flight list changes.
  }, [recommendations, origin.iata]);
  const selectedOutbound = useMemo(() => groups.outbound.find((item) => item.id === selection.outboundID) ?? null, [groups.outbound, selection.outboundID]);
  const selectedReturn = useMemo(() => groups.returns.find((item) => item.id === selection.returnID) ?? null, [groups.returns, selection.returnID]);
  const availableReturnFlights = useMemo(() => {
    if (!selectedOutbound) return groups.returns;
    const departure = selectedOutbound.outboundDate.slice(0, 10);
    return groups.returns.filter((item) => item.outboundDate.slice(0, 10) > departure);
  }, [groups.returns, selectedOutbound]);
  const travelerCount = totalTravelers(travelers);
  const stay = useMemo(() => journey ? officialStayWindows(stayPlanForJourney(journey),routeScope,arrivalAirport) : null, [journey,routeScope,arrivalAirport]);
  const supplierRoomsReady=Boolean(stay && completeAges && validateSupplierRooms(nuiteeRooms,{...travelers,includeMadinah:routeScope==="both",stays:stay}));
  const effectiveMeals = useMemo(() => mealsForTier(tier, routeScope === "both", meals), [tier, routeScope, meals]);
  const mealUnit = tier === "luxury" ? 50 : 30;
  const currentVehicle = vehicles.find((item) => item.id === transferVehicle) ?? vehicles[1];
  const haramainTicketCount = Math.min(9, travelers.adults + travelers.children);
  const quoteSignature=JSON.stringify({journey:journey?.id,rooms:nuiteeRooms.map(r=>[r.city,r.hotelId,r.offerId,r.roomId,r.checkin,r.checkout,r.adults,r.children]),
    tier,travelers,meals:effectiveMeals,transferVehicle,haramainEnabled,haramainFareClass,haramainTicketCount});
  const verifiedQuote=confirmedQuoteSignature===quoteSignature&&quote?.bookingAllowed===true&&quote.quoteId?.startsWith("server-")&&!!quote.quoteProof?.trim()?quote:null;
  const transferRouteTitle = routeScope === "makkah"
    ? "JED → Makkah"
    : arrivalAirport === "MED"
      ? "MED → Madinah → Makkah → JED"
      : "JED → Makkah → Madinah → MED";
  const transferVehicleDelta = (vehicle: TransferVehicle) => vehicle === "yukon" && routeScope === "both" ? 750 : 0;

  const loadRecommendations = useCallback(async (code: string) => {
    const requestSequence = ++flightRequestSequence.current;
    setLoadingFlights(true);
    setFlightLoadError(false);
    setError("");
    try {
      const next = await fetchCuratedRecommendations(code);
      if (requestSequence !== flightRequestSequence.current) return;
      setRecommendations(next);
      setSelection({ completeID: null, outboundID: null, returnID: null });
    } catch (requestError) {
      if (requestSequence !== flightRequestSequence.current) return;
      setFlightLoadError(true);
      setRecommendations([]);
      setError(friendlyGeneratorError(requestError, localizeGeneratorText("Не удалось загрузить опубликованные рейсы. Попробуйте ещё раз.", locale), locale));
    } finally {
      if (requestSequence === flightRequestSequence.current) setLoadingFlights(false);
    }
  }, [locale]);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => { if (!cancelled) void loadRecommendations("TAS"); });
    return () => { cancelled = true; };
  }, [loadRecommendations]);

  // Public shared trips and Smart results are a *new* trip draft, never a
  // pointer to the original booking. Selected IDs are revalidated against the
  // latest published inventory and prices must be requoted by PackageEngine.
  useEffect(() => {
    if (initialLinkLoaded.current) return;
    initialLinkLoaded.current = true;
    const query = new URLSearchParams(window.location.search);
    const share = query.get("shared");
    const mode = query.get("mode");
    let cancelled = false;
    const apply = async (input: {origin: string|null; start:string|null; end:string|null; scope:string|null; arrival:string|null}) => {
      if (cancelled) return;
      // The Smart flow supplies exact guest composition and hotel tier. These
      // values are inputs only; supplier prices and availability are never reused.
      const tierHint = query.get("tier");
      if (tierHint && ["economy", "standard", "comfort", "luxury"].includes(tierHint)) setTier(tierHint as PackageTier);
      const numberHint = (key: string, fallback: number, min: number, max: number) => {
        const raw = query.get(key);
        if (!raw || !/^\d{1,2}$/.test(raw)) return fallback;
        return Math.min(max, Math.max(min, Number(raw)));
      };
      if (mode === "smart") {
        const adults = numberHint("adults", 2, 1, 9);
        setTravelers({ adults, children: numberHint("children", 0, 0, 8), infants: numberHint("infants", 0, 0, adults), rooms: Math.max(Math.ceil(adults/5),Math.min(adults,numberHint("rooms", 1, 1, 6))) });
      }
      if (input.scope === "makkah" || input.scope === "both") setRouteScope(input.scope);
      if (input.arrival === "JED" || input.arrival === "MED") setArrivalAirport(input.arrival);
      if (input.start && /^\d{4}-\d{2}-\d{2}$/.test(input.start)) setCalendarDeparture(input.start);
      if (input.end && /^\d{4}-\d{2}-\d{2}$/.test(input.end)) setCalendarReturn(input.end);
      setFlightPathMode(mode === "smart" ? "direct" : "dates");
      setSelection({ completeID: null, outboundID: null, returnID: null });
      setJourney(null); setHotels(null); setQuote(null);
      const code = input.origin?.toUpperCase() ?? "TAS";
      if (/^[A-Z]{3}$/.test(code) && code !== "TAS") {
        try {
          const response = await fetch(`/api/airports?q=${encodeURIComponent(code)}&limit=10`, {cache:"no-store"});
          const body = await response.json() as {airports?:Airport[]};
          const airport = (body.airports??[]).find(item => item.iata === code);
          if (!cancelled && airport) {
            setOrigin(airport); setAirportQuery(airport.iata);
            void loadRecommendations(code);
          }
        } catch { /* The user can still select a departure airport manually. */ }
      }
    };
    if (share && /^[A-Za-z0-9_-]{43}$/.test(share)) {
      void fetch(`/api/package/shares/${share}`, {cache:"no-store"}).then(async r => r.ok ? await r.json() as {
        ok?:boolean;trip?:{dates?:{start?:string|null;end?:string|null};route?:{origin?:string|null;arrival?:string|null};hotels?:{city:string}[];permissions?:{viewer?:boolean;canManage?:boolean}};
      }:null).then(body => {
        if (cancelled || !body?.ok || body.trip?.permissions?.viewer !== true || body.trip?.permissions?.canManage !== false) return;
        const trip = body.trip;
        void apply({
          origin: trip.route?.origin ?? null,
          start: trip.dates?.start?.slice(0,10) ?? null,
          end: trip.dates?.end?.slice(0,10) ?? null,
          scope: trip.hotels?.some(item => item.city === "madinah") ? "both" : "makkah",
          arrival: trip.route?.arrival ?? null,
        });
      }).catch(() => {});
    } else if (mode === "smart" || mode === "manual") {
      void apply({origin:query.get("origin"),start:query.get("start"),end:query.get("end"),scope:query.get("scope"),arrival:query.get("arrival")});
    }
    return () => { cancelled = true; };
  }, [loadRecommendations]);

  useEffect(() => {
    if (!recommendations.length || smartPreselectionDone.current) return;
    const query = new URLSearchParams(window.location.search);
    if (query.get("mode") !== "smart" || query.get("origin") !== origin.iata) return;
    const groups = publishedFlightGroups(recommendations, origin.iata,
      routeScope === "makkah" ? "JED" : arrivalAirport,
      routeScope === "makkah" ? "JED" : arrivalAirport === "MED" ? "JED" : "MED");
    const complete = groups.complete.find(item => item.id === query.get("completeId"));
    const outbound = groups.outbound.find(item => item.id === query.get("outboundId"));
    const inbound = groups.returns.find(item => item.id === query.get("returnId"));
    // Recommendations arrive asynchronously. Defer the initial choice to a
    // cancellable callback instead of synchronously setting React state in an
    // effect (react-hooks/set-state-in-effect). Revalidate on dependency change.
    const preselection = complete && complete.inboundDate
      ? {
          selection: {completeID:complete.id,outboundID:null,returnID:null},
          departure: complete.outboundDate.slice(0,10),
          arrival: complete.inboundDate.slice(0,10),
        }
      : outbound && inbound && inbound.outboundDate > outbound.outboundDate
        ? {
            selection: {completeID:null,outboundID:outbound.id,returnID:inbound.id},
            departure: outbound.outboundDate.slice(0,10),
            arrival: inbound.outboundDate.slice(0,10),
          }
        : null;
    if (!preselection) return;
    const timer = window.setTimeout(() => {
      if (smartPreselectionDone.current) return;
      smartPreselectionDone.current = true;
      setSelection(preselection.selection);
      setCalendarDeparture(preselection.departure);
      setCalendarReturn(preselection.arrival);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [recommendations,origin.iata,routeScope,arrivalAirport]);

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
    quoteRequestRef.current+=1;setConfirmedQuoteSignature("");setQuoteIssuedAt("");setQuote(null);
    setNuiteeRooms([]);setOfficialRoomCity(null);
    setJourney(null);
    setHotels(null);
    setQuote(null);
    setComparisons({});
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
      // The supplier quote cannot authorize a room without an adult or with
      // more than five adults. Enforce this at selection, not only on checkout.
      next.rooms = Math.max(Math.ceil(next.adults / 5), Math.min(next.rooms, next.adults));
      return next;
    });
    if(field==="children")setChildAges(a=>a.slice(0,value).concat(Array(Math.max(0,value-a.length)).fill(-1)));
    if(field==="infants")setInfantAges(a=>a.slice(0,value).concat(Array(Math.max(0,value-a.length)).fill(-1)));
    setNuiteeRooms([]);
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
      if(!completeAges)throw Error("OFFICIAL_GUEST_AGES_REQUIRED");
      const resolvedJourney=await resolvePublishedSelection({ selection, travelerCount, origin: origin.iata, outboundDestination, returnOrigin });
      const windows=officialStayWindows(stayPlanForJourney(resolvedJourney),routeScope,arrivalAirport);
      const [makkah,madinah]=await Promise.all([
        officialHotelCatalog("makkah",tier,windows,travelers),
        routeScope==="both"?officialHotelCatalog("madinah",tier,windows,travelers):Promise.resolve([]),
      ]);
      if(!makkah[0]||(routeScope==="both"&&!madinah[0]))throw Error("OFFICIAL_NUITEE_HOTELS_UNAVAILABLE");
      setJourney(resolvedJourney);
      setHotels({makkahHotel:makkah[0],madinahHotel:madinah[0]??makkah[0],makkahRoomId:null,madinahRoomId:null});
      setNuiteeRooms([]);
      setQuote(null);
      setStage("hotel");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (requestError) {
      setError(friendlyGeneratorError(requestError, localizeGeneratorText("Не удалось подготовить следующий шаг. Попробуйте ещё раз.", locale), locale));
    } finally { setLoadingStage(false); }
  }

  async function openHotelSheet(mode: "detail" | "select", role: "makkah" | "madinah") {
    setHotelSheet({ mode, role });
    if (mode !== "select") return;
    setHotelChoicesLoading(true);
    setHotelChoices([]);
    try {
      if(!stay)throw Error("OFFICIAL_INVALID_STAY");
      setHotelChoices(await officialHotelCatalog(role,tier,stay,travelers));
    } catch (requestError) {
      setError(friendlyGeneratorError(requestError, localizeGeneratorText("Не удалось загрузить каталог отелей. Попробуйте ещё раз.", locale), locale));
    } finally {
      setHotelChoicesLoading(false);
    }
  }

  async function selectHotel(role: "makkah" | "madinah", hotel: HotelSummary) {
    if (!hotels || selectingHotel) return;
    setSelectingHotel(hotel.id);
    setError("");
    try {
      // Update only the hotel identity. Rates must be explicitly selected per
      // occupied room and revalidated; never silently reuse another offerId.
      setHotels((current) => current ? role === "makkah"
        ? {...current,makkahHotel:hotel,makkahRoomId:null}
        : {...current,madinahHotel:hotel,madinahRoomId:null} : current);
      setNuiteeRooms(current=>current.filter(room=>room.city!==role));
      setQuote(null);setComparisons({});setHotelSheet(null);setOfficialRoomCity(role);
    } catch (requestError) {
      setError(friendlyGeneratorError(requestError, localizeGeneratorText("Не удалось выбрать этот отель. Попробуйте ещё раз.", locale), locale));
    } finally {
      setSelectingHotel(null);
    }
  }

  function confirmOfficialRates(city:"makkah"|"madinah", selected:NuiteeRoomSelection[]) {
    setNuiteeRooms(current=>[...current.filter(room=>room.city!==city),...selected]);
    setHotels(current=>current ? city==="makkah" ? {...current,makkahRoomId:selected[0]?.roomId??null} : {...current,madinahRoomId:selected[0]?.roomId??null} : current);
    setQuote(null);setComparisons({});setOfficialRoomCity(null);
  }

  async function continueToTransfer() {
    if (!journey || !hotels || !stay || !supplierRoomsReady) return;
    setError("");
    setStage("transfer");
    setTransferVehicle("carnival");
    setTransferSearchSecond(0);
    setTransferSearchDuration(20 + Math.floor(Math.random() * 21));
    setMatching(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setQuoteLoading(true);setQuote(null);setConfirmedQuoteSignature("");
    const sequence=++quoteRequestRef.current;
    const signature=quoteSignature;
    try {
      const nextQuote = await requestPackageQuote({
        tier, travelers, journey, stay,
        meals: effectiveMeals,
        transferVehicle, haramainEnabled, haramainFareClass, haramainTicketCount,
        makkahHotelId: hotels.makkahHotel.id, makkahRoomId: hotels.makkahRoomId,
        madinahHotelId: routeScope==="both"?hotels.madinahHotel.id:null, madinahRoomId: routeScope==="both"?hotels.madinahRoomId:null,nuiteeRooms,
      });
      if(sequence===quoteRequestRef.current){setQuote(nextQuote);setQuoteIssuedAt(new Date().toISOString());setConfirmedQuoteSignature(signature);}
    } catch (requestError) {
      if(sequence===quoteRequestRef.current)setError(friendlyGeneratorError(requestError, localizeGeneratorText("Не удалось обновить пакет. Попробуйте ещё раз.", locale), locale));
    } finally { if(sequence===quoteRequestRef.current)setQuoteLoading(false); }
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
    const signature=quoteSignature;
    const sequence=++quoteRequestRef.current;
    setQuoteLoading(true);setQuote(null);setConfirmedQuoteSignature("");
    setError("");
    try {
      const nextQuote = await requestPackageQuote({
        tier, travelers, journey, stay,
        meals: effectiveMeals,
        transferVehicle, haramainEnabled, haramainFareClass, haramainTicketCount,
        makkahHotelId: hotels.makkahHotel.id, makkahRoomId: hotels.makkahRoomId,
        madinahHotelId: routeScope==="both"?hotels.madinahHotel.id:null, madinahRoomId: routeScope==="both"?hotels.madinahRoomId:null,nuiteeRooms,
      });
      if(sequence===quoteRequestRef.current){setQuote(nextQuote);setQuoteIssuedAt(new Date().toISOString());setConfirmedQuoteSignature(signature);}
    } catch (requestError) { if(sequence===quoteRequestRef.current)setError(friendlyGeneratorError(requestError, localizeGeneratorText("Не удалось пересчитать пакет. Попробуйте ещё раз.", locale), locale)); }
    finally { if(sequence===quoteRequestRef.current)setQuoteLoading(false); }
  }, [journey, hotels, stay, stage, tier, travelers, effectiveMeals, transferVehicle, haramainEnabled, haramainFareClass, haramainTicketCount, locale, nuiteeRooms,routeScope,quoteSignature]);

  useEffect(() => {
    if (stage !== "transfer" || !journey || !hotels || !stay || !supplierRoomsReady) return;
    let cancelled = false;
    const timer = window.setTimeout(() => { if (!cancelled) void refreshTransferQuote(); }, 180);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [stage, journey, hotels, stay, transferVehicle, haramainEnabled, haramainFareClass, refreshTransferQuote,supplierRoomsReady]);

  function makeDraft(optionTier: PackageTier, optionHotels: HotelBundle, optionQuote: PackageQuote, optionRooms:NuiteeRoomSelection[]=nuiteeRooms,issuedAt=quoteIssuedAt): WebPackageDraft | null {
    if (!journey || !stay || !validateSupplierRooms(optionRooms,{...travelers,includeMadinah:routeScope==="both",stays:stay})) return null;
    const optionMeals = mealsForTier(optionTier, routeScope === "both", meals);
    return {
      version: 1,
      createdAt: issuedAt || "",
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
      quote: optionQuote,nuiteeRooms:optionRooms,
    };
  }

  async function loadComparisons(currentDraft: WebPackageDraft) {
    if (!journey || !stay || !completeAges) return;
    setComparisonLoading(true);
    const initial:Partial<Record<PackageTier,ComparisonOption>>={
      [currentDraft.tier]:{tier:currentDraft.tier,quote:currentDraft.quote,
        hotels:{makkahHotel:currentDraft.makkahHotel,madinahHotel:currentDraft.madinahHotel,makkahRoomId:currentDraft.makkahRoomId,madinahRoomId:currentDraft.madinahRoomId},
        nuiteeRooms:currentDraft.nuiteeRooms??[],issuedAt:currentDraft.createdAt}
    };
    setComparisons(initial);
    const merged={...initial};
    // Each comparison gets its own *live* Nuitee offerIds and authoritative
    // PackageEngine quote. The old catalogue-room fallback is prohibited.
    for(const otherTier of tiers.map(item=>item.id).filter(value=>value!==currentDraft.tier)){
      try{
        const [makkah,medinah]=await Promise.all([
          officialHotelCatalog("makkah",otherTier,stay,travelers),
          routeScope==="both"?officialHotelCatalog("madinah",otherTier,stay,travelers):Promise.resolve([]),
        ]);
        if(!makkah[0]||(routeScope==="both"&&!medinah[0]))continue;
        const mkOptions=await officialRatesForHotel("makkah",makkah[0].id,stay,travelers,supplierAges);
        const medOptions=routeScope==="both"?await officialRatesForHotel("madinah",medinah[0].id,stay,travelers,supplierAges):[];
        const otherRooms=[...officialSelectedRooms("makkah",makkah[0].id,stay,mkOptions,mkOptions.map(()=>0)),
          ...(routeScope==="both"?officialSelectedRooms("madinah",medinah[0].id,stay,medOptions,medOptions.map(()=>0)):[])];
        const otherHotels:HotelBundle={makkahHotel:makkah[0],madinahHotel:medinah[0]??makkah[0],
          makkahRoomId:otherRooms.find(room=>room.city==="makkah")?.roomId??null,
          madinahRoomId:otherRooms.find(room=>room.city==="madinah")?.roomId??null};
        const otherQuote=await requestPackageQuote({
          tier:otherTier,travelers,journey,stay,meals:mealsForTier(otherTier,routeScope==="both",meals),
          transferVehicle,haramainEnabled,haramainFareClass,haramainTicketCount,
          makkahHotelId:otherHotels.makkahHotel.id,makkahRoomId:otherHotels.makkahRoomId,
          madinahHotelId:routeScope==="both"?otherHotels.madinahHotel.id:null,
          madinahRoomId:routeScope==="both"?otherHotels.madinahRoomId:null,nuiteeRooms:otherRooms,
        });
        if(otherQuote.bookingAllowed!==true||!otherQuote.quoteProof?.trim()||!otherQuote.quoteId?.startsWith("server-"))continue;
        merged[otherTier]={tier:otherTier,hotels:otherHotels,quote:otherQuote,nuiteeRooms:otherRooms,issuedAt:new Date().toISOString()};
        setComparisons({...merged});
      }catch{ /* Supplier unavailability is not represented as a real quote. */ }
    }
    setComparisonLoading(false);
  }

  async function finishPackage() {
    if (!journey || !hotels || !stay || !supplierRoomsReady) return;
    setLoadingStage(true);
    setError("");
    try {
      const finalQuote = await requestPackageQuote({
        tier, travelers, journey, stay,
        meals: effectiveMeals,
        transferVehicle, haramainEnabled, haramainFareClass, haramainTicketCount,
        makkahHotelId: hotels.makkahHotel.id, makkahRoomId: hotels.makkahRoomId,
        madinahHotelId: routeScope==="both"?hotels.madinahHotel.id:null, madinahRoomId: routeScope==="both"?hotels.madinahRoomId:null,nuiteeRooms,
      });
      if(finalQuote.bookingAllowed!==true||!finalQuote.quoteProof?.trim()||!finalQuote.quoteId?.startsWith("server-")) throw Error("UNVERIFIED_QUOTE");
      const issuedAt=new Date().toISOString();
      const draft = makeDraft(tier, hotels, finalQuote,nuiteeRooms,issuedAt);
      if (!draft) return;
      setQuote(finalQuote);setQuoteIssuedAt(issuedAt);setConfirmedQuoteSignature(quoteSignature);
      savePackageDraft(draft);
      setStage("ready");
      window.scrollTo({ top: 0, behavior: "smooth" });
      void loadComparisons(draft);
    } catch (requestError) { setError(friendlyGeneratorError(requestError, localizeGeneratorText("Не удалось собрать пакет. Попробуйте ещё раз.", locale), locale)); }
    finally { setLoadingStage(false); }
  }

  function selectComparison(option: ComparisonOption) {
    const draft = makeDraft(option.tier, option.hotels, option.quote, option.nuiteeRooms, option.issuedAt);
    if (!draft || !quoteReadyForBooking(draft)) {setError("Подтверждение цены истекло. Обновите предложение.");return;}
    setTier(option.tier);
    setHotels(option.hotels);
    setNuiteeRooms(option.nuiteeRooms);
    setQuote(option.quote);setQuoteIssuedAt(option.issuedAt);
    setConfirmedQuoteSignature(JSON.stringify({journey:journey?.id,rooms:option.nuiteeRooms.map(r=>[r.city,r.hotelId,r.offerId,r.roomId,r.checkin,r.checkout,r.adults,r.children]),
      tier:option.tier,travelers,meals:mealsForTier(option.tier,routeScope==="both",meals),transferVehicle,haramainEnabled,haramainFareClass,haramainTicketCount}));
    setMeals(mealsForTier(option.tier, routeScope === "both", meals));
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
        <GeneratorHeader key={stage} stage={stage} onBack={stage === "trip" ? () => router.push("/") : back} currentPrice={verifiedQuote ? formatMoney(verifiedQuote.totalPackagePrice, verifiedQuote.currency) : undefined} />

        {localizeGeneratorText(stage === "trip" ? (
          <div className={`${styles.stageContent} ${styles.tripStage}`}>
            <section className={styles.tripIntro}>
              <span>{localizeGeneratorText("СОБЕРИТЕ СВОЮ УМРУ", locale)}</span>
              <h1>{localizeGeneratorText("Соберите свою Умру", locale)}</h1>
              <p>{localizeGeneratorText("Личный пакет только для вас и ваших близких — без группы из 30–50 человек и без турфирмы. Вы выбираете удобный рейс и уровень поездки, а iumrah Services и персональный гид организуют остальное.", locale)}</p>
            </section>

            <section className={`${styles.card} ${styles.tripNativeCard}`}>
              <div className={styles.tripCardHeading}>
                <CupertinoGlyph name="airplane" size={25} />
                <h2>{localizeGeneratorText("Откуда начинается поездка", locale)}</h2>
              </div>

              <button type="button" className={styles.airportTrigger} onClick={openAirportSheet}>
                <span className={styles.airportIconCircle}><CupertinoGlyph name="airplane" size={21} /></span>
                <span className={styles.airportTriggerCopy}>
                  <small>{localizeGeneratorText("Аэропорт вылета", locale)}</small>
                  <strong>{localizeGeneratorText(origin.iata, locale)} · {localizeGeneratorText(origin.city, locale)}</strong>
                  <em>{localizeGeneratorText(origin.name, locale)}</em>
                </span>
                <span className={styles.locateButton}><CupertinoGlyph name="location_fill" size={19} /></span>
              </button>

              <div className={styles.destinationBlock}>
                <span>{localizeGeneratorText("Куда хотите отправиться", locale)}</span>
                <div className={styles.tripSegmented}>
                  <button type="button" data-active={routeScope === "makkah" ? "true" : "false"} onClick={() => chooseRouteScope("makkah")}>{localizeGeneratorText("Только Мекка", locale)}</button>
                  <button type="button" data-active={routeScope === "both" ? "true" : "false"} onClick={() => chooseRouteScope("both")}>{localizeGeneratorText("Мекка + Медина", locale)}</button>
                </div>
              </div>

              {localizeGeneratorText(routeScope === "both" ? (
                <div className={styles.arrivalBlock}>
                  <span>{localizeGeneratorText("Куда прилететь сначала", locale)}</span>
                  <div className={styles.tripSegmented}>
                    <button type="button" data-active={arrivalAirport === "JED" ? "true" : "false"} onClick={() => chooseArrivalAirport("JED")}>{localizeGeneratorText("Джидда", locale)}</button>
                    <button type="button" data-active={arrivalAirport === "MED" ? "true" : "false"} onClick={() => chooseArrivalAirport("MED")}>{localizeGeneratorText("Медина", locale)}</button>
                  </div>
                  <p>{localizeGeneratorText(arrivalAirport === "JED" ? localizeGeneratorText("Сначала Мекка через Джидду. Обратный перелёт будем искать из Медины.", locale) : localizeGeneratorText("Сначала Медина. После неё — Мекка, обратный перелёт будем искать из Джидды.", locale), locale)}</p>
                </div>
              ) : null, locale)}
            </section>

            {localizeGeneratorText(importedDiscovery && <section className={styles.card} style={{ borderRadius: 23, padding: 17 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 9 }}><CupertinoGlyph name="airplane" size={21} /><b>{localizeGeneratorText("Сохранённый авиабилет Aviasales", locale)}</b></div>
              <p style={{ fontSize: 14, fontWeight: 740, marginBottom: 5 }}>{localizeGeneratorText(importedDiscovery.offer.origin, locale)} → {localizeGeneratorText(importedDiscovery.offer.destination, locale)} · {localizeGeneratorText(displayDate(importedDiscovery.offer.departureAt, generatorDateLocale(locale)), locale)}</p>
              <p style={{ fontSize: 15, fontWeight: 750, marginBottom: 8 }}>{localizeGeneratorText(displayMoney(importedDiscovery.offer.price, importedDiscovery.currency), locale)} {localizeGeneratorText(" · ориентировочная цена", locale)}</p>
              <p style={{ fontSize: 12, color: "#7b808b", lineHeight: 1.5 }}>{localizeGeneratorText("Это недавно найденное предложение, а не подтверждённый рейс iumrah Scanner. Для расчёта пакета ниже выберите опубликованный рейс или гибкие даты. Цена Aviasales не добавляется в смету автоматически.", locale)}</p>
              <button type="button" style={{ marginTop: 10, background: "#f5f5f7", border: 0, borderRadius: 99, padding: "9px 15px", fontWeight: 700, cursor: "pointer" }} onClick={() => { setImportedDiscovery(null); try { sessionStorage.removeItem("iumrah.flights.selected.offer.v1"); } catch { /* optional */ } }}>{localizeGeneratorText("Убрать из подборки", locale)}</button>
            </section>, locale)}

            <section className={`${styles.card} ${styles.tripNativeCard}`}>
              <div className={styles.tripCardHeading}>
                <CupertinoGlyph name="airplane" size={25} />
                <h2>{localizeGeneratorText("Сначала выберите перелёт", locale)}</h2>
              </div>
              <p className={styles.tripCardBody}>{localizeGeneratorText("Выберите прямой рейс с подходящими датами. Если даты важнее конкретного рейса, используйте календарь.", locale)}</p>

              <div className={styles.flightModeTabs} role="tablist" aria-label={localizeGeneratorText("Способ выбора перелёта", locale)}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={flightPathMode === "direct"}
                  data-active={flightPathMode === "direct" ? "true" : "false"}
                  onClick={() => setFlightPathMode("direct")}
                >
                  <CupertinoGlyph name="airplane" size={16} /><span>{localizeGeneratorText("Прямые", locale)}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={flightPathMode === "dates"}
                  data-active={flightPathMode === "dates" ? "true" : "false"}
                  onClick={openCalendarSheet}
                >
                  <CupertinoGlyph name="calendar_badge_plus" size={16} /><span>{localizeGeneratorText("Гибкие даты", locale)}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={flightPathMode === "weekend"}
                  data-active={flightPathMode === "weekend" ? "true" : "false"}
                  onClick={() => { setFlightPathMode("weekend"); resetFlightSelection(); }}
                >
                  <CupertinoGlyph name="calendar" size={15} /><span>{localizeGeneratorText("Выходные", locale)}</span>
                </button>
              </div>

              {localizeGeneratorText(flightPathMode === "direct" ? (
                <div className={`${styles.directStatus} ${styles.directScannerStatus}`}>
                  <CupertinoGlyph name="checkmark_seal_fill" size={19} />
                  <span>{localizeGeneratorText("Рейсы ниже найдены iumrah Scanner. Выберите билет туда и обратно — цена войдёт в итоговую стоимость личного пакета.", locale)}</span>
                </div>
              ) : null, locale)}

              {localizeGeneratorText(flightPathMode === "dates" ? (
                <>
                  <button type="button" className={styles.flightDateTrigger} onClick={openCalendarSheet}>
                    <span>
                      <small>{localizeGeneratorText("Вылет", locale)}</small>
                      <strong>{localizeGeneratorText(shortRussianDate(selectedDepartureDate, locale), locale)}</strong>
                      <em>{localizeGeneratorText(origin.iata, locale)} → {localizeGeneratorText(outboundDestination, locale)}</em>
                    </span>
                    <CupertinoGlyph name="arrow_right" size={18} />
                    <span>
                      <small>{localizeGeneratorText("Обратно", locale)}</small>
                      <strong>{localizeGeneratorText(shortRussianDate(selectedReturnDate, locale), locale)}</strong>
                      <em>{localizeGeneratorText(returnOrigin, locale)} → {localizeGeneratorText(origin.iata, locale)}</em>
                    </span>
                    <span className={styles.dateChevron}><CupertinoGlyph name="chevron_right" size={17} /></span>
                  </button>

                  {localizeGeneratorText(loadingFlights ? (
                    <div className={styles.directStatus}><span className={styles.spinnerDark} /><span>{localizeGeneratorText("Проверяем опубликованные прямые рейсы…", locale)}</span></div>
                  ) : tripComplete ? (
                    <div className={`${styles.directStatus} ${styles.directStatusOk}`}><CupertinoGlyph name="checkmark_seal_fill" size={19} /><span>{localizeGeneratorText("Прямой перелёт выбран. Стоимость войдёт в итоговую цену личного пакета.", locale)}</span></div>
                  ) : (
                    <button type="button" className={styles.directStatus} onClick={openCalendarSheet}><CupertinoGlyph name="calendar" size={19} /><span>{localizeGeneratorText("Откройте календарь и выберите зелёные даты прямого перелёта.", locale)}</span></button>
                  ), locale)}
                </>
              ) : null, locale)}

              {localizeGeneratorText(flightPathMode === "weekend" ? (
                <div className={styles.weekendPlaceholder}>
                  <span><CupertinoGlyph name="calendar" size={20} /></span>
                  <div><strong>{localizeGeneratorText("Умра на выходные", locale)}</strong><small>{localizeGeneratorText("Режим уже заложен в интерфейс. Подбор выходных маршрутов подключим следующим этапом.", locale)}</small></div>
                </div>
              ) : null, locale)}
            </section>

            {localizeGeneratorText(flightPathMode === "direct" ? (
              <section className={styles.directFlightsPanel}>
                <div className={styles.directFlightsHeader}>
                  <span className={styles.directFlightsIcon}><CupertinoGlyph name="airplane" size={21} /></span>
                  <span><strong>{localizeGeneratorText("Найденные прямые рейсы", locale)}</strong><small>{localizeGeneratorText("Найдено с помощью iumrah Scanner", locale)}</small></span>
                  <b>iumrah</b>
                </div>

                {localizeGeneratorText(loadingFlights ? (
                  <div className={styles.directFlightsLoading}><span className={styles.spinnerDark} /> {localizeGeneratorText(" Ищем прямые рейсы через iumrah Scanner…", locale)}</div>
                ) : groups.outbound.length || groups.returns.length ? (
                  <div className={styles.directFlightsRows}>
                    <div className={styles.directFlightsRow}>
                      <div className={styles.directFlightsRowTitle}>
                        <span><strong>{localizeGeneratorText("Туда", locale)}</strong><small>{localizeGeneratorText(origin.iata, locale)} → {localizeGeneratorText(outboundDestination, locale)}</small></span>
                        <b>{localizeGeneratorText(groups.outbound.length, locale)}</b>
                      </div>
                      {localizeGeneratorText(groups.outbound.length ? (
                        <div className={styles.directFlightsRail}>
                          {localizeGeneratorText(groups.outbound.map((recommendation) => (
                            <DirectFlightCard
                              key={recommendation.id}
                              recommendation={recommendation}
                              direction="outbound"
                              selected={selection.outboundID === recommendation.id}
                              onSelect={() => selectDirectOutbound(recommendation)}
                            />
                          )), locale)}
                        </div>
                      ) : <div className={styles.directFlightsEmpty}>{localizeGeneratorText("Пока нет опубликованных прямых рейсов туда.", locale)}</div>, locale)}
                    </div>

                    <div className={styles.directFlightsDivider} />

                    <div className={styles.directFlightsRow}>
                      <div className={styles.directFlightsRowTitle}>
                        <span><strong>{localizeGeneratorText("Обратно", locale)}</strong><small>{localizeGeneratorText(returnOrigin, locale)} → {localizeGeneratorText(origin.iata, locale)}</small></span>
                        <b>{localizeGeneratorText(availableReturnFlights.length, locale)}</b>
                      </div>
                      {localizeGeneratorText(availableReturnFlights.length ? (
                        <div className={styles.directFlightsRail}>
                          {localizeGeneratorText(availableReturnFlights.map((recommendation) => (
                            <DirectFlightCard
                              key={recommendation.id}
                              recommendation={recommendation}
                              direction="return"
                              selected={selection.returnID === recommendation.id}
                              onSelect={() => selectDirectReturn(recommendation)}
                            />
                          )), locale)}
                        </div>
                      ) : <div className={styles.directFlightsEmpty}>{localizeGeneratorText(selectedOutbound ? localizeGeneratorText("На даты после выбранного вылета пока нет опубликованных обратных рейсов.", locale) : localizeGeneratorText("Сначала выберите рейс туда или дождитесь публикации обратных рейсов.", locale), locale)}</div>, locale)}
                    </div>
                  </div>
                ) : groups.complete.length ? (
                  <div className={styles.directFlightsRow}>
                    <div className={styles.directFlightsRowTitle}>
                      <span><strong>{localizeGeneratorText("Готовые пары", locale)}</strong><small>{localizeGeneratorText(origin.iata, locale)} → {localizeGeneratorText(outboundDestination, locale)} · {localizeGeneratorText(returnOrigin, locale)} → {localizeGeneratorText(origin.iata, locale)}</small></span>
                      <b>{localizeGeneratorText(groups.complete.length, locale)}</b>
                    </div>
                    <div className={styles.directFlightsRail}>
                      {localizeGeneratorText(groups.complete.map((recommendation) => (
                        <CompleteDirectFlightCard
                          key={recommendation.id}
                          recommendation={recommendation}
                          selected={selection.completeID === recommendation.id}
                          onSelect={() => selectCompleteDirect(recommendation)}
                        />
                      )), locale)}
                    </div>
                  </div>
                ) : (
                  <div className={styles.directFlightsEmpty}>{flightLoadError ? localizeGeneratorText("Не удалось загрузить опубликованные рейсы. Попробуйте ещё раз.", locale) : localizeGeneratorText("Для выбранного маршрута пока нет опубликованных прямых рейсов. Можно открыть «Гибкие даты» и проверить календарь.", locale)}</div>
                ), locale)}
              </section>
            ) : null, locale)}

            <section className={`${styles.card} ${styles.tripNativeCard}`}>
              <div className={styles.tripCardHeading}>
                <CupertinoGlyph name="person_2" size={25} />
                <h2>{localizeGeneratorText("Кто путешествует", locale)}</h2>
              </div>
              <p className={styles.tripCardBody}>{localizeGeneratorText("Добавьте взрослых, детей и младенцев. До 9 паломников можно собрать в один личный пакет.", locale)}</p>
              {travelerCount > 1 ? <div className={`${styles.savingsCard} ${styles.savingsFamily}`}>
                <p>{localizeGeneratorText("Совместная поездка обычно снижает цену на человека, потому что номер, трансфер, сопровождение и часть сервисов распределяются на группу.", locale)}</p>
              </div> : null}
              <div className={styles.nativeCounterList}>
                <Counter label={localizeGeneratorText("Взрослые", locale)} value={travelers.adults} min={1} max={9 - travelers.children - travelers.infants} onChange={(value) => updateTraveler("adults", value)} />
                <Counter label={localizeGeneratorText("Дети", locale)} subtitle={localizeGeneratorText("2–11 лет", locale)} value={travelers.children} min={0} max={9 - travelers.adults - travelers.infants} onChange={(value) => updateTraveler("children", value)} />
                <Counter label={localizeGeneratorText("Младенцы", locale)} subtitle={localizeGeneratorText("до 2 лет", locale)} value={travelers.infants} min={0} max={Math.min(4, travelers.adults, 9 - travelers.adults - travelers.children)} onChange={(value) => updateTraveler("infants", value)} />
                <Counter label={localizeGeneratorText("Номера", locale)} value={travelers.rooms} min={Math.max(1,Math.ceil(travelers.adults/5))} max={Math.min(6,travelers.adults)} onChange={(value) => updateTraveler("rooms", value)} />
              </div>
              {(travelers.children>0||travelers.infants>0)&&<div className={styles.officialAgePanel} data-guest-ages="required">
                <strong>{localizeGeneratorText("Возраст детей для тарифа отеля",locale)}</strong>
                <p>{localizeGeneratorText("Nuitee рассчитывает доступность каждого номера по точному возрасту ребёнка. Без возраста стоимость нельзя подтвердить.",locale)}</p>
                {[...childAges.map((age,i)=>({age,i,infant:false})),...infantAges.map((age,i)=>({age,i,infant:true}))].map(item=><label key={`${item.infant?"infant":"child"}-${item.i}`}>
                  {item.infant?generatorTemplate(locale)`Младенец ${item.i+1}`:generatorTemplate(locale)`Ребёнок ${item.i+1}`}
                  <select value={item.age} onChange={e=>{const age=Number(e.target.value);if(item.infant)setInfantAges(a=>a.map((value,i)=>i===item.i?age:value));else setChildAges(a=>a.map((value,i)=>i===item.i?age:value));setNuiteeRooms([]);}}>
                    <option value={-1}>{localizeGeneratorText("Указать возраст",locale)}</option>
                    {(item.infant?[0,1]:Array.from({length:10},(_,i)=>i+2)).map(age=><option value={age} key={age}>{age}</option>)}
                  </select>
                </label>)}
              </div>}
            </section>

            <section className={`${styles.card} ${styles.tripNativeCard}`}>
              <div className={styles.tripCardHeading}>
                <CupertinoGlyph name="square_grid_2x2" size={25} />
                <h2>{localizeGeneratorText("Уровень поездки", locale)}</h2>
              </div>
              <div className={styles.nativeTierList}>
                {localizeGeneratorText(tiers.map((item) => {
                  const selected = tier === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.packageTierCard} ${styles[`packageTier_${item.id}`]}`}
                      data-active={selected ? "true" : "false"}
                      onClick={() => { setTier(item.id); setMeals(mealsForTier(item.id, routeScope === "both")); resetAfterTripChange(); }}
                    >
                      <span className={styles.packageTierTop}>
                        <span className={styles.packageTierIcon}><CupertinoGlyph name={selected ? "checkmark_circle_fill" : item.icon} size={19} /></span>
                        <span className={styles.packageTierIdentity}>
                          <span className={styles.packageTierTitleLine}>
                            <strong>{localizeGeneratorText(item.title, locale)}</strong>
                            {localizeGeneratorText(item.popular ? <em>{localizeGeneratorText("Популярный", locale)}</em> : null, locale)}
                          </span>
                          <small>{localizeGeneratorText(item.headline, locale)}</small>
                        </span>
                        <span className={styles.packageTierMeta}>
                          <b>{localizeGeneratorText(item.stars, locale)}</b>
                          {localizeGeneratorText(selected ? <small>{localizeGeneratorText("Текущий", locale)}</small> : null, locale)}
                        </span>
                      </span>
                      <span className={styles.packageTierBody}>{localizeGeneratorText(item.body, locale)}</span>
                      <span className={styles.packageTierBullets}>
                        {localizeGeneratorText(item.bullets.map((benefit) => <span key={benefit}><CupertinoGlyph name="checkmark_circle_fill" size={13} /><span>{localizeGeneratorText(benefit, locale)}</span></span>), locale)}
                      </span>
                      <span className={styles.packageTierFooter}>
                        <span>{localizeGeneratorText(selected ? localizeGeneratorText("Этот уровень уже выбран", locale) : localizeGeneratorText("Выбрать этот уровень", locale), locale)}</span>
                        <CupertinoGlyph name={selected ? "checkmark" : "arrow_right"} size={13} />
                      </span>
                    </button>
                  );
                }), locale)}
              </div>
            </section>

            {localizeGeneratorText(error ? <div className={styles.errorCard}>{localizeGeneratorText(error, locale)}</div> : null, locale)}
            <PrimaryCTA onClick={() => void continueToHotels()} disabled={!tripComplete} busy={loadingStage}>{localizeGeneratorText("Продолжить", locale)}</PrimaryCTA>
          </div>
        ) : null, locale)}

        {localizeGeneratorText(stage === "hotel" && journey && hotels && stay ? (
          <div className={`${styles.stageContent} ${styles.hotelStage}`}>
            <section className={`${styles.intro} ${styles.hotelIntro}`}>
              <span>{localizeGeneratorText("ВАШИ ОТЕЛИ", locale)}</span>
              <h1>{localizeGeneratorText("Отели для вашей поездки", locale)}</h1>
              <p>{localizeGeneratorText("iumrah уже подобрал основные варианты. Проверьте Мекку", locale)}{localizeGeneratorText(routeScope === "both" ? localizeGeneratorText(" и Медину", locale) : "", locale)} {localizeGeneratorText(" — любой отель можно заменить до бронирования.", locale)}</p>
            </section>

            <div className={styles.hotelStack}>
              <HotelCard
                role="makkah" city={localizeGeneratorText("Мекка", locale)} hotel={hotels.makkahHotel} nights={stay.makkahNights} roomId={hotels.makkahRoomId}
                tier={tier} meals={meals} mealUnit={mealUnit} onMealsChange={setMeals}
                onDetails={() => void openHotelSheet("detail", "makkah")} onChangeHotel={() => void openHotelSheet("select", "makkah")} onRefundPolicy={() => setHotelRefundOpen(true)}
              />
              {localizeGeneratorText(routeScope === "both" ? (
                <HotelCard
                  role="madinah" city={localizeGeneratorText("Медина", locale)} hotel={hotels.madinahHotel} nights={stay.madinahNights} roomId={hotels.madinahRoomId}
                  tier={tier} meals={meals} mealUnit={mealUnit} onMealsChange={setMeals}
                  onDetails={() => void openHotelSheet("detail", "madinah")} onChangeHotel={() => void openHotelSheet("select", "madinah")} onRefundPolicy={() => setHotelRefundOpen(true)}
                />
              ) : null, locale)}
            </div>
            <div className={styles.officialRoomActions} data-supplier-offers="nuitee">
              {(["makkah",...(routeScope==="both"?["madinah"]:[])] as ("makkah"|"madinah")[]).map(city=>{
                const selected=nuiteeRooms.filter(room=>room.city===city);
                return <button type="button" key={city} onClick={()=>setOfficialRoomCity(city)}>
                  <CupertinoGlyph name={selected.length===travelers.rooms?"checkmark_seal_fill":"bed_double_fill"} size={20}/>
                  <span><strong>{city==="makkah"?localizeGeneratorText("Номера в Мекке",locale):localizeGeneratorText("Номера в Медине",locale)}</strong>
                  <small>{selected.length===travelers.rooms?generatorTemplate(locale)`Выбрано ${selected.length} · подтверждение Nuitee`:localizeGeneratorText("Выберите реальные номера и тарифы Nuitee",locale)}</small></span>
                  <CupertinoGlyph name="chevron_right" size={18}/>
                </button>;
              })}
            </div>
            {!supplierRoomsReady?<div className={styles.officialRoomHint}>{localizeGeneratorText("Для продолжения подтвердите тариф каждого номера в обоих городах. Непроверенные цены не используются.",locale)}</div>:null}

            {localizeGeneratorText(error ? <div className={styles.errorCard}>{localizeGeneratorText(error, locale)}</div> : null, locale)}
            <PrimaryCTA disabled={!supplierRoomsReady} onClick={() => void continueToTransfer()}>{localizeGeneratorText("Продолжить к трансферу", locale)}</PrimaryCTA>
          </div>
        ) : null, locale)}

        {localizeGeneratorText(stage === "transfer" && journey && hotels && stay ? (
          <div className={`${styles.stageContent} ${styles.transferStage}`}>
            {localizeGeneratorText(matching ? (
              <TransferSearchExperience second={transferSearchSecond} duration={transferSearchDuration} travelers={travelerCount} route={transferRouteTitle} />
            ) : (
              <>
                <section className={`${styles.intro} ${styles.transferIntro}`}>
                  <span>{localizeGeneratorText("ТРАНСФЕР НАЙДЕН · ", locale)}{localizeGeneratorText(vehicles.findIndex((item) => item.id === transferVehicle) + 1, locale)} / {localizeGeneratorText(vehicles.length, locale)}</span>
                  <h1>{localizeGeneratorText(transferVehicle === "yukon" ? localizeGeneratorText("VIP трансфер", locale) : localizeGeneratorText("Мы нашли свободный автомобиль", locale), locale)}</h1>
                  <p>{localizeGeneratorText(transferRouteTitle, locale)}{localizeGeneratorText(". Выберите подходящий автомобиль — базовый iumrah Transfer уже входит в пакет.", locale)}</p>
                </section>

                <div className={styles.vehicleScroller}>{localizeGeneratorText(vehicles.map((vehicle) => { const selected = vehicle.id === transferVehicle; return <button type="button" key={vehicle.id} className={`${styles.vehicleCard} ${selected ? styles.vehicleSelected : ""} ${vehicle.id === "yukon" ? styles.vehicleVip : ""}`} onClick={() => setTransferVehicle(vehicle.id)}><div className={styles.vehicleBackdrop}><span>{localizeGeneratorText(vehicle.className, locale)}</span><b>{localizeGeneratorText(String(vehicles.findIndex((item) => item.id === vehicle.id) + 1).padStart(2, "0"), locale)}</b><Image src={vehicle.image} alt={vehicle.title} width={680} height={420} className={styles.vehicleImage} /></div><div className={styles.vehicleInfo}><div><small>{localizeGeneratorText(vehicle.className, locale)}</small><h3>{localizeGeneratorText(vehicle.title, locale)}</h3></div><span className={selected ? styles.vehicleAvailable : styles.vehicleChoice}>{localizeGeneratorText(selected ? <><Symbol name="check" size={11} /> {localizeGeneratorText(" Выбрано", locale)}</> : <>{localizeGeneratorText("Выбрать ", locale)}<Symbol name="chevron" size={10} /></>, locale)}</span><p>{localizeGeneratorText(vehicle.description, locale)}</p><div className={styles.vehicleMetrics}><span><Symbol name="person" size={15} /> {localizeGeneratorText(" до ", locale)}{localizeGeneratorText(vehicle.people, locale)}</span><span><CupertinoGlyph name="bag_fill" size={13} /> {localizeGeneratorText(vehicle.luggage, locale)} {localizeGeneratorText(" багажа", locale)}</span><strong>{localizeGeneratorText(transferVehicleDelta(vehicle.id) ? `+$${transferVehicleDelta(vehicle.id)}` : "+$0", locale)}</strong></div></div></button>; }), locale)}</div>

                <section className={styles.transferPriceRail} aria-label={localizeGeneratorText("Доплата за класс автомобиля", locale)}>
                  {localizeGeneratorText(vehicles.map((vehicle) => { const selected = vehicle.id === transferVehicle; const delta = transferVehicleDelta(vehicle.id); return <button type="button" key={vehicle.id} data-selected={selected ? "true" : "false"} onClick={() => setTransferVehicle(vehicle.id)}><span>{localizeGeneratorText(vehicle.className, locale)}</span><strong>{localizeGeneratorText(delta > 0 ? `+$${delta}` : "+$0", locale)}</strong><small>{localizeGeneratorText(vehicle.title, locale)}</small></button>; }), locale)}
                </section>

                <section className={`${styles.transferVehicleSummary} ${transferVehicle === "yukon" ? styles.transferVehicleSummaryVip : ""}`}>
                  <div className={styles.transferVehicleSummaryTop}>
                    <div><span>{localizeGeneratorText(currentVehicle.className, locale)}</span><h2>{localizeGeneratorText(currentVehicle.title, locale)}</h2></div>
                    <span className={styles.vehicleAvailable}><CupertinoGlyph name="checkmark_circle_fill" size={14} /> {localizeGeneratorText(" Свободен на ваши даты", locale)}</span>
                  </div>
                  <p>{localizeGeneratorText(currentVehicle.description, locale)}</p>
                  <div className={styles.transferCoverage}>
                    <span><CupertinoGlyph name="person_2_fill" size={14} /> {localizeGeneratorText(" до ", locale)}{localizeGeneratorText(currentVehicle.people, locale)}</span>
                    <span><CupertinoGlyph name="bag_fill" size={14} /> ≤ {localizeGeneratorText(currentVehicle.luggage, locale)}</span>
                    <span><CupertinoGlyph name="map_fill" size={14} /> {localizeGeneratorText(" весь маршрут", locale)}</span>
                  </div>
                  <div className={styles.transferPricingRow}>
                    <div><small>{localizeGeneratorText("Изменение пакета", locale)}</small><strong>{localizeGeneratorText(transferVehicleDelta(transferVehicle) ? `+$${transferVehicleDelta(transferVehicle)}` : "+$0", locale)}</strong></div>
                    <div><small>{localizeGeneratorText("Итог сейчас", locale)}</small><strong>{localizeGeneratorText(quoteLoading ? localizeGeneratorText("Пересчитываем…", locale) : verifiedQuote ? formatMoney(verifiedQuote.totalPackagePrice, verifiedQuote.currency) : "—", locale)}</strong></div>
                  </div>
                </section>

                {localizeGeneratorText(routeScope === "both" ? (
                  <section className={styles.haramainCard}>
                    <div className={styles.haramainHero}><Image src="/iumrah/haramain-hero.jpg" alt="Haramain High Speed Railway" fill sizes="(max-width: 760px) 100vw, 760px" className={styles.haramainPhoto} /><div className={styles.haramainShade} /><Image src="/iumrah/haramain-mark.png" alt="" width={52} height={52} className={styles.haramainMark} /><div><span><InlineRoute from={localizeGeneratorText("Медина", locale)} to={localizeGeneratorText("Мекка", locale)} size={9} /></span><h2>Haramain High Speed Railway</h2></div></div>
                    <div className={styles.haramainBody}>
                      <div className={styles.switchRow}><div><strong>{localizeGeneratorText("Междугородний участок поездом", locale)}</strong><span>{localizeGeneratorText("По умолчанию выключен и не входит в стоимость. Добавьте поезд только если хотите заменить участок Мекка ↔ Медина.", locale)}</span></div><button type="button" aria-pressed={haramainEnabled} onClick={() => setHaramainEnabled((value) => !value)} className={`${styles.switch} ${haramainEnabled ? styles.switchOn : ""}`}><i /></button></div>
                      {localizeGeneratorText(haramainEnabled ? <><div className={styles.trainFacts}><span>300 km/h</span><span>{localizeGeneratorText("≈ 2 ч 20 мин", locale)}</span><span>Wi‑Fi</span></div><div className={styles.fareSegment}><button type="button" className={haramainFareClass === "economy" ? styles.segmentActive : ""} onClick={() => setHaramainFareClass("economy")}>{localizeGeneratorText("Standard \u00b7 $150", locale)}</button><button type="button" className={haramainFareClass === "business" ? styles.segmentActive : ""} onClick={() => setHaramainFareClass("business")}>{localizeGeneratorText("Business \u00b7 $200", locale)}</button></div><p className={styles.trainPriceNote}>{localizeGeneratorText(haramainTicketCount, locale)} {localizeGeneratorText(" билет(а) · +$", locale)}{localizeGeneratorText(haramainTicketCount * (haramainFareClass === "business" ? 200 : 150), locale)} {localizeGeneratorText(" к пакету", locale)}</p></> : <button type="button" className={styles.addTrainButton} onClick={() => setHaramainEnabled(true)}><CupertinoGlyph name="plus_circle_fill" size={19} /><span><strong>{localizeGeneratorText("Добавить поезд к поездке", locale)}</strong><small>+${localizeGeneratorText(haramainTicketCount * 150, locale)} {localizeGeneratorText(" · Standard для вашей группы", locale)}</small></span><CupertinoGlyph name="arrow_right" size={15} /></button>, locale)}
                    </div>
                  </section>
                ) : null, locale)}

                <section className={styles.liveTotal}><div><span>{localizeGeneratorText("Текущий пакет", locale)}</span><strong>{localizeGeneratorText(quoteLoading ? localizeGeneratorText("Пересчитываем…", locale) : verifiedQuote ? formatMoney(verifiedQuote.totalPackagePrice, verifiedQuote.currency) : "—", locale)}</strong><small>{localizeGeneratorText(verifiedQuote ? generatorTemplate(locale)`${formatMoney(verifiedQuote.pricePerPerson, verifiedQuote.currency)} / человек` : localizeGeneratorText("Цена приходит с PackageEngine", locale), locale)}</small></div><span className={styles.verifiedPill}><Symbol name="shield" size={15} /> {localizeGeneratorText("Server price", locale)}</span></section>
                {localizeGeneratorText(error ? <div className={styles.errorCard}>{localizeGeneratorText(error, locale)}</div> : null, locale)}
                <PrimaryCTA onClick={() => void finishPackage()} disabled={!supplierRoomsReady || !verifiedQuote || quoteLoading} busy={loadingStage}>{localizeGeneratorText("Подтвердить и собрать пакет", locale)}</PrimaryCTA>
              </>
            ), locale)}
          </div>
        ) : null, locale)}

        {localizeGeneratorText(stage === "ready" && journey && hotels && stay && verifiedQuote && supplierRoomsReady ? (
          <FinalPackageStep
            draft={makeDraft(tier, hotels, verifiedQuote)!}
            comparisons={comparisons}
            comparisonLoading={comparisonLoading}
            currentTier={tier}
            onSelectComparison={selectComparison}
          />
        ) : null, locale)}

        {localizeGeneratorText(airportSheetOpen ? (
          <div className={styles.nativeSheetBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setAirportSheetOpen(false); }}>
            <section className={`${styles.nativeSheet} ${styles.airportSheet}`} role="dialog" aria-modal="true" aria-label={localizeGeneratorText("Аэропорт вылета", locale)}>
              <div className={styles.airportSheetHeader}>
                <button type="button" className={styles.globeButton} aria-label={localizeGeneratorText("Выбрать на карте", locale)}><CupertinoGlyph name="globe" size={25} /></button>
                <h2>{localizeGeneratorText("Аэропорт вылета", locale)}</h2>
                <button type="button" className={styles.closeTextButton} onClick={() => setAirportSheetOpen(false)}>{localizeGeneratorText("Закрыть", locale)}</button>
              </div>
              <div className={styles.airportSearch}>
                <CupertinoGlyph name="search" size={24} />
                <input autoFocus value={airportQuery} onChange={(event) => setAirportQuery(event.target.value.toUpperCase())} placeholder={localizeGeneratorText("Город или код аэропорта", locale)} aria-label={localizeGeneratorText("Поиск аэропорта", locale)} />
                {localizeGeneratorText(airportQuery ? <button type="button" onClick={() => { setAirportQuery(""); setAirportResults([]); }} aria-label={localizeGeneratorText("Очистить", locale)}><CupertinoGlyph name="xmark_circle_fill" size={22} /></button> : null, locale)}
              </div>
              <div className={styles.airportList}>
                {localizeGeneratorText(airportResults.map((airport) => (
                  <button key={`${airport.iata}-${airport.name}`} type="button" className={styles.airportResultRow} onClick={() => chooseAirport(airport)}>
                    <strong>{localizeGeneratorText(airport.iata, locale)}</strong>
                    <span><b>{localizeGeneratorText(airport.city, locale)}</b><small>{localizeGeneratorText(airport.name, locale)} · {localizeGeneratorText(airport.country, locale)}</small></span>
                  </button>
                )), locale)}
                {localizeGeneratorText(!airportResults.length && airportQuery.trim().length >= 2 ? <div className={styles.sheetEmpty}>{localizeGeneratorText("Ищем аэропорты…", locale)}</div> : null, locale)}
              </div>
            </section>
          </div>
        ) : null, locale)}

        {localizeGeneratorText(calendarSheetOpen ? (
          <div className={styles.nativeSheetBackdrop} role="presentation">
            <section className={`${styles.nativeSheet} ${styles.calendarSheet}`} role="dialog" aria-modal="true" aria-label={localizeGeneratorText("Выберите даты", locale)}>
              <div className={styles.calendarTopbar}>
                <button type="button" className={styles.calendarClose} onClick={() => setCalendarSheetOpen(false)} aria-label={localizeGeneratorText("Закрыть", locale)}><CupertinoGlyph name="xmark" size={27} /></button>
                <Image src="/iumrah/generator/iumrah-flights-calendar-logo.png" alt="iumrah Flights" width={180} height={46} className={styles.calendarLogo} />
                <span />
              </div>
              <div className={styles.calendarScroll}>
                <header className={styles.calendarIntro}>
                  <h2>{localizeGeneratorText("Выберите даты", locale)}</h2>
                  <p>{localizeGeneratorText("Зелёные дни — опубликованные прямые рейсы iumrah", locale)}</p>
                </header>

                <div className={styles.calendarRoute}>
                  <b>{localizeGeneratorText(origin.iata, locale)}</b><CupertinoGlyph name="arrow_right" size={19} /><b>{localizeGeneratorText(outboundDestination, locale)}</b>
                  <CupertinoGlyph name="arrow_left_right" size={21} />
                  <b>{localizeGeneratorText(returnOrigin, locale)}</b><CupertinoGlyph name="arrow_right" size={19} /><b>{localizeGeneratorText(origin.iata, locale)}</b>
                </div>

                <div className={styles.calendarLegend}>
                  <span className={styles.legendIcon}><CupertinoGlyph name="sparkles" size={20} /></span>
                  <span><strong>{localizeGeneratorText("Рекомендует AI Umra", locale)}</strong><small>{localizeGeneratorText(loadingFlights ? localizeGeneratorText("Проверяем опубликованные рейсы…", locale) : localizeGeneratorText("Прямые даты отмечены зелёным.", locale), locale)}</small></span>
                </div>

                {localizeGeneratorText((!loadingFlights && !flightLoadError && calendarSelectionNeedsFlexible) ? (
                  <div className={styles.calendarWarning}>
                    <CupertinoGlyph name="exclamationmark_triangle_fill" size={22} />
                    <span><strong>{localizeGeneratorText("На эти даты нет прямых рейсов", locale)}</strong><small>{localizeGeneratorText("Выберите зелёные даты, чтобы продолжить с опубликованным прямым перелётом.", locale)}</small></span>
                  </div>
                ) : null, locale)}

                <div className={styles.calendarSelectionSummary}>
                  <span><small>{localizeGeneratorText("Вылет", locale)}</small><strong>{localizeGeneratorText(shortRussianDate(calendarDeparture, locale), locale)}</strong></span>
                  <CupertinoGlyph name="arrow_right" size={17} />
                  <span><small>{localizeGeneratorText("Обратно", locale)}</small><strong>{localizeGeneratorText(shortRussianDate(calendarReturn, locale), locale)}</strong></span>
                </div>

                <div className={styles.calendarMonths}>
                  {localizeGeneratorText(calendarMonths.map((month) => (
                    <section key={`${month.getFullYear()}-${month.getMonth()}`} className={styles.calendarMonth}>
                      <h3>{localizeGeneratorText(monthTitle(month, locale), locale)}</h3>
                      <div className={styles.weekdays}>{localizeGeneratorText(Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat(generatorDateLocale(locale), { weekday: "narrow" }).format(new Date(2026, 10, 2 + index))).map((day, index) => <span key={`${day}-${index}`}>{localizeGeneratorText(day, locale)}</span>), locale)}</div>
                      <div className={styles.monthGrid}>
                        {localizeGeneratorText(monthGrid(month).map((date, index) => {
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
                              {localizeGeneratorText(date.getDate(), locale)}
                            </button>
                          );
                        }), locale)}
                      </div>
                    </section>
                  )), locale)}
                </div>
              </div>
              <div className={styles.calendarBottomBar}>
                <button type="button" className={styles.resetDates} onClick={() => { setCalendarDeparture(null); setCalendarReturn(null); }}>{localizeGeneratorText("Сбросить", locale)}</button>
                <button type="button" className={styles.applyDates} disabled={!calendarPairIsDirect} onClick={applyCalendarSelection}>{localizeGeneratorText("Продолжить", locale)}</button>
              </div>
            </section>
          </div>
        ) : null, locale)}

        {localizeGeneratorText(hotelSheet && hotels ? (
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
        ) : null, locale)}

        {officialRoomCity && stay && hotels && completeAges ? <OfficialRateSheet
          city={officialRoomCity}
          hotel={officialRoomCity==="makkah"?hotels.makkahHotel:hotels.madinahHotel}
          stay={stay} travelers={travelers} childAges={supplierAges}
          onClose={()=>setOfficialRoomCity(null)}
          onConfirm={selected=>confirmOfficialRates(officialRoomCity,selected)}
        /> : null}

        {localizeGeneratorText(hotelRefundOpen ? <HotelRefundModal onClose={() => setHotelRefundOpen(false)} /> : null, locale)}
      </div>
    </div>
  );
}
