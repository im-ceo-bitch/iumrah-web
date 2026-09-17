"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
type FlightDisplayMode = "separate" | "complete";
type TransferVehicle = "malibu" | "carnival" | "yukon";
type HotelBundle = Awaited<ReturnType<typeof resolveHotelsForTier>>;

type ComparisonOption = {
  tier: PackageTier;
  quote: PackageQuote;
  hotels: HotelBundle;
};

const initialTravelers: TravelerSelection = { adults: 2, children: 0, infants: 0, rooms: 1 };
const defaultMeals: MealSelection = { makkahLunch: false, makkahDinner: false, madinahDinner: false };

const stages: Array<{ id: GeneratorStage; icon: SymbolName; label: string }> = [
  { id: "trip", icon: "calendar", label: "Поездка" },
  { id: "hotel", icon: "bed", label: "Отели" },
  { id: "transfer", icon: "car", label: "Трансфер" },
  { id: "ready", icon: "check", label: "Готово" },
];

const tiers: Array<{ id: PackageTier; title: string; stars: string; subtitle: string }> = [
  { id: "economy", title: "Economy", stars: "2 зв. · 1 зв.", subtitle: "Самое необходимое для самостоятельной Умры." },
  { id: "standard", title: "Standard", stars: "3 зв.", subtitle: "Оптимальный баланс цены, расположения и сервиса." },
  { id: "comfort", title: "Comfort", stars: "4 зв.", subtitle: "Комфортные отели и завтрак уже включён." },
  { id: "luxury", title: "Luxury", stars: "5 зв.", subtitle: "Премиальный уровень проживания и сервиса." },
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

function totalTravelers(value: TravelerSelection) {
  return value.adults + value.children + value.infants;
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

function GeneratorHeader({ stage, onBack, currentPrice }: { stage: GeneratorStage; onBack?: () => void; currentPrice?: string }) {
  const activeIndex = stages.findIndex((item) => item.id === stage);
  return (
    <header className={styles.generatorHeader}>
      <div className={styles.stageCarousel}>
        {onBack ? (
          <button type="button" className={styles.backButton} onClick={onBack} aria-label="Назад">
            <Symbol name="arrowLeft" size={18} />
          </button>
        ) : <span className={styles.backButtonPlaceholder} />}
        <div className={styles.stageOrbit}>
          {stages.map((item, index) => {
            const distance = index - activeIndex;
            const active = index === activeIndex;
            return (
              <div
                key={item.id}
                className={`${styles.stageTile} ${active ? styles.stageTileActive : ""}`}
                style={{ transform: `translateX(${distance * 58}px) scale(${active ? 1 : Math.max(.72, 1 - Math.abs(distance) * .09)})`, opacity: active ? 1 : Math.max(.22, .68 - Math.abs(distance) * .15), zIndex: active ? 9 : 5 - Math.abs(distance) }}
              >
                <Symbol name={item.icon} size={active ? 25 : 21} />
              </div>
            );
          })}
        </div>
      </div>
      <div className={styles.progressRow}>
        <div className={styles.progressSegments}>
          {stages.map((item, index) => <span key={item.id} className={index <= activeIndex ? styles.progressDone : ""} />)}
        </div>
        <div className={styles.progressMeta}>
          <strong>{stages[activeIndex]?.label}</strong>
          {currentPrice ? <span>{currentPrice}</span> : <span>{activeIndex + 1} / {stages.length}</span>}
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

function FlightCard({ recommendation, selected, kind, onSelect }: { recommendation: CuratedFlightRecommendation; selected: boolean; kind: "outbound" | "return"; onSelect: () => void }) {
  const leg = recommendation.outbound;
  return (
    <button type="button" className={`${styles.flightCard} ${selected ? styles.flightCardSelected : ""}`} onClick={onSelect}>
      <div className={styles.flightCardTop}>
        <div className={styles.airlineIdentity}>
          <AirlineMark name={leg.airline} code={leg.airline_code} />
          <div><strong>{leg.airline || "Авиакомпания"}</strong><span>{leg.flight_number}</span></div>
        </div>
        <span className={styles.directBadge}>ПРЯМОЙ</span>
      </div>
      <div className={styles.flightDate}><Symbol name="calendar" size={17} /><strong>{formatLongTripDate(recommendation.outboundDate)}</strong></div>
      <div className={styles.flightRoute}>
        <div><strong>{formatTime(leg.departure_at)}</strong><span>{leg.origin}</span></div>
        <div className={styles.routeLine}><span className={styles.routeDot} /><i /><span className={styles.routePlane}><Symbol name="airplane" size={15} /></span><i /><span className={styles.routeDot} /><small>{formatDuration(leg.duration_minutes)} · без пересадок</small></div>
        <div className={styles.routeEnd}><strong>{formatTime(leg.arrival_at)}</strong><span>{leg.destination}</span></div>
      </div>
      <div className={styles.flightCardBottom}><span>{kind === "outbound" ? "В Медину" : "Домой"}</span><b>{selected ? "Выбрано" : "Выбрать рейс"}</b><span className={selected ? styles.selectedCheck : styles.arrowCircle}><Symbol name={selected ? "check" : "chevron"} size={13} /></span></div>
    </button>
  );
}

function CompleteFlightCard({ recommendation, selected, onSelect }: { recommendation: CuratedFlightRecommendation; selected: boolean; onSelect: () => void }) {
  const inbound = recommendation.inbound;
  if (!inbound) return null;
  return (
    <button type="button" className={`${styles.completeFlightCard} ${selected ? styles.flightCardSelected : ""}`} onClick={onSelect}>
      <div className={styles.flightCardTop}>
        <div className={styles.airlineIdentity}><AirlineMark name={recommendation.outbound.airline} code={recommendation.outbound.airline_code} /><div><strong>{recommendation.outbound.airline}</strong><span>{recommendation.flightNumbers.join(" · ")}</span></div></div>
        <span className={styles.directBadge}>ТУДА-ОБРАТНО</span>
      </div>
      <div className={styles.completeLeg}><span>Туда</span><strong>{formatTripDate(recommendation.outboundDate)}</strong><b><InlineRoute from={recommendation.outbound.origin} to={recommendation.outbound.destination} /></b></div>
      <div className={styles.completeLeg}><span>Обратно</span><strong>{formatTripDate(recommendation.inboundDate ?? "")}</strong><b><InlineRoute from={inbound.origin} to={inbound.destination} /></b></div>
      <div className={styles.flightCardBottom}><span>Опубликовано iumrah</span><b>{selected ? "Даты выбраны" : "Выбрать эти даты"}</b><span className={selected ? styles.selectedCheck : styles.arrowCircle}><Symbol name={selected ? "check" : "chevron"} size={13} /></span></div>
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
  if (tier !== "comfort" && tier !== "luxury") return null;
  const rows: Array<{ key: keyof MealSelection; title: string }> = city === "makkah"
    ? [{ key: "makkahLunch", title: "Обед" }, { key: "makkahDinner", title: "Ужин" }]
    : [{ key: "madinahDinner", title: "Ужин" }];
  return (
    <div className={styles.hotelMealPlan}>
      <div className={styles.hotelMealHeader}>
        <span className={styles.mealIcon}><Symbol name="sparkles" size={15} /></span>
        <div><strong>Питание в отеле</strong><small>{city === "makkah" ? "Мекка · завтрак, обед и ужин" : "Медина · завтрак и ужин"}</small></div>
      </div>
      <div className={styles.hotelMealRow}>
        <div><b><Symbol name="heart" size={14} /></b><p><strong>Завтрак</strong><small>Включено · без доплаты</small></p></div>
        <span className={styles.includedCheck}><Symbol name="check" size={11} /></span>
      </div>
      {rows.map((row) => (
        <label className={styles.hotelMealRow} key={row.key}>
          <div><b><Symbol name="sparkles" size={13} /></b><p><strong>{row.title}</strong><small>${mealUnit} · за человека / день</small></p></div>
          <input type="checkbox" checked={meals[row.key]} onChange={(event) => onChange({ ...meals, [row.key]: event.target.checked })} />
          <i />
        </label>
      ))}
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
          <span className={styles.recommendBadge}><Symbol name="sparkles" size={11} /> Рекомендуем iumrah</span>
          <span className={styles.hotelSelectedSeal}><Symbol name="check" size={12} /></span>
        </div>
        <div className={styles.hotelIdentity}>
          <small className={styles.hotelMeta}>PRIMARY HOTEL <StarRating value={hotel.stars ?? 3} size={9} /> <span>· {city}</span></small>
          <h2>{hotel.name}</h2>
        </div>
        <div className={styles.hotelFacts}>
          <span><Symbol name="location" size={12} /> {hotel.city || city}</span>
          <span><Symbol name="bed" size={12} /> {room?.name ?? "Подходящий номер"}</span>
          <span>{nights} ноч.</span>
        </div>
        <MealPlan city={role} tier={tier} meals={meals} mealUnit={mealUnit} onChange={onMealsChange} />
        <div className={styles.hotelActions}>
          <button type="button" onClick={onDetails}><Symbol name="globe" size={13} /> Подробнее</button>
          <button type="button" onClick={onChangeHotel}><Symbol name="sparkles" size={13} /> Изменить отель</button>
        </div>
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
}) {
  const city = role === "makkah" ? "Мекка" : "Медина";
  const images = current.images.length ? current.images : [{ id: "fallback", url: "/iumrah/hotels-showcase.jpeg", isCover: true, position: 0 }];
  return (
    <div className={styles.sheetBackdrop} role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}>
      <section className={styles.hotelSheet} role="dialog" aria-modal="true" aria-label={mode === "detail" ? current.name : `Изменить отель · ${city}`}>
        <div className={styles.sheetHandle} />
        <div className={styles.sheetTopbar}>
          <button type="button" className={styles.sheetClose} onClick={onClose}><Symbol name="close" size={17} /></button>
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
              <p><Symbol name="location" size={12} /> {current.address || current.city || city}</p>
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
            <div className={styles.sheetIntro}><span>{tier.toUpperCase()} · {selectableHotelStarsForTier(tier).join(" / ")} зв.</span><h2>Выберите отель в городе {city}.</h2><p>Как в приложении: показываем только уровень проживания, допустимый выбранной категорией пакета.</p></div>
            {loading ? <div className={styles.sheetLoading}><span className={styles.spinnerDark} /> Загружаем каталог…</div> : null}
            {!loading && !choices.length ? <div className={styles.sheetLoading}>Для этой категории сейчас нет опубликованных вариантов.</div> : null}
            <div className={styles.hotelChoiceList}>
              {choices.map((hotel) => {
                const cover = hotel.images.find((image) => image.isCover)?.url ?? hotel.images[0]?.url ?? "/iumrah/hotels-showcase.jpeg";
                const selected = hotel.id === current.id;
                return (
                  <button type="button" key={hotel.id} className={`${styles.hotelChoiceCard} ${selected ? styles.hotelChoiceSelected : ""}`} disabled={Boolean(selecting)} onClick={() => onSelect(hotel)}>
                    <span className={styles.hotelChoicePhoto}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={cover} alt="" />
                    </span>
                    <span className={styles.hotelChoiceText}><small>{hotel.stars ?? "—"} зв. · {hotel.city || city}</small><strong>{hotel.name}</strong><em>{hotel.rating ? `${hotel.rating.toFixed(1)} рейтинг` : "iumrah Hotels"}</em></span>
                    <span className={styles.hotelChoiceAction}>{selecting === hotel.id ? <span className={styles.spinnerDark} /> : <Symbol name={selected ? "check" : "chevron"} size={12} />}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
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

export function FixedDatesGenerator() {
  const router = useRouter();
  const comparisonScrollerRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<GeneratorStage>("trip");
  const [origin, setOrigin] = useState<Airport>(defaultAirport);
  const [airportQuery, setAirportQuery] = useState("TAS · Ташкент");
  const [airportResults, setAirportResults] = useState<Airport[]>([]);
  const [recommendations, setRecommendations] = useState<CuratedFlightRecommendation[]>([]);
  const [flightMode, setFlightMode] = useState<FlightDisplayMode>("separate");
  const [selection, setSelection] = useState<PublishedFlightSelection>({ completeID: null, outboundID: null, returnID: null });
  const [tier, setTier] = useState<PackageTier>("standard");
  const [travelers, setTravelers] = useState<TravelerSelection>(initialTravelers);
  const [journey, setJourney] = useState<DirectJourneyOption | null>(null);
  const [hotels, setHotels] = useState<HotelBundle | null>(null);
  const [meals, setMeals] = useState<MealSelection>(defaultMeals);
  const [hotelSheet, setHotelSheet] = useState<{ mode: "detail" | "select"; role: "makkah" | "madinah" } | null>(null);
  const [hotelChoices, setHotelChoices] = useState<HotelSummary[]>([]);
  const [hotelChoicesLoading, setHotelChoicesLoading] = useState(false);
  const [selectingHotel, setSelectingHotel] = useState<string | null>(null);
  const [transferVehicle, setTransferVehicle] = useState<TransferVehicle>("carnival");
  const [haramainEnabled, setHaramainEnabled] = useState(true);
  const [haramainFareClass, setHaramainFareClass] = useState<"economy" | "business">("economy");
  const [quote, setQuote] = useState<PackageQuote | null>(null);
  const [matching, setMatching] = useState(false);
  const [loadingFlights, setLoadingFlights] = useState(false);
  const [loadingStage, setLoadingStage] = useState(false);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [comparisons, setComparisons] = useState<Partial<Record<PackageTier, ComparisonOption>>>({});
  const [comparisonLoading, setComparisonLoading] = useState(false);
  const [expandedReady, setExpandedReady] = useState<"flight" | "madinah" | "makkah" | "transfer" | null>(null);
  const [error, setError] = useState("");

  const groups = useMemo(() => publishedFlightGroups(recommendations, origin.iata), [recommendations, origin.iata]);
  const selectedOutbound = useMemo(() => groups.outbound.find((item) => item.id === selection.outboundID) ?? null, [groups.outbound, selection.outboundID]);
  const returnFlights = useMemo(() => groups.returns.filter((item) => !selectedOutbound || item.outboundDate >= selectedOutbound.outboundDate), [groups.returns, selectedOutbound]);
  const travelerCount = totalTravelers(travelers);
  const stay = useMemo(() => journey ? stayPlanForJourney(journey) : null, [journey]);
  const selectableMeals = tier === "comfort" || tier === "luxury";
  const mealUnit = tier === "luxury" ? 50 : 30;
  const currentVehicle = vehicles.find((item) => item.id === transferVehicle) ?? vehicles[1];
  const haramainTicketCount = Math.min(9, travelers.adults + travelers.children);

  const loadRecommendations = useCallback(async (code: string) => {
    setLoadingFlights(true);
    setError("");
    try {
      const next = await fetchCuratedRecommendations(code);
      setRecommendations(next);
      const nextGroups = publishedFlightGroups(next, code);
      setFlightMode(nextGroups.complete.length && !nextGroups.outbound.length ? "complete" : "separate");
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

  const shouldSearchAirports = airportQuery.trim().length >= 2 && !airportQuery.startsWith(`${origin.iata} ·`);
  useEffect(() => {
    if (!shouldSearchAirports) return;
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/airports?q=${encodeURIComponent(airportQuery)}&limit=6`);
        const body = await response.json() as { airports?: Airport[] };
        setAirportResults(body.airports ?? []);
      } catch { setAirportResults([]); }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [airportQuery, shouldSearchAirports]);

  function resetAfterTripChange() {
    setJourney(null);
    setHotels(null);
    setQuote(null);
    setComparisons({});
    setMeals(defaultMeals);
  }

  function chooseAirport(airport: Airport) {
    setOrigin(airport);
    setAirportQuery(`${airport.iata} · ${airport.city}`);
    setAirportResults([]);
    setSelection({ completeID: null, outboundID: null, returnID: null });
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

  const tripComplete = flightMode === "complete" ? Boolean(selection.completeID) : Boolean(selection.outboundID && selection.returnID);

  async function continueToHotels() {
    if (!tripComplete) return;
    setLoadingStage(true);
    setError("");
    try {
      const [resolvedJourney, hotelBundle] = await Promise.all([
        resolvePublishedSelection({ selection, travelerCount, origin: origin.iata }),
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
    setMatching(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.setTimeout(() => setMatching(false), 1250);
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
        <GeneratorHeader stage={stage} onBack={stage === "trip" ? undefined : back} currentPrice={quote ? formatMoney(quote.totalPackagePrice, quote.currency) : undefined} />

        {stage === "trip" ? (
          <div className={styles.stageContent}>
            <section className={styles.intro}><span>IUMRAH CONFIGURATOR</span><h1>Соберите свою Умру.</h1><p>Сначала выберите прямые опубликованные рейсы. Авиабилет не показывается отдельной ценой — он войдёт в итог вашего приватного пакета.</p></section>

            <section className={styles.card}>
              <div className={styles.sectionTitle}><span className={styles.iconBadge}><Symbol name="airplane" size={19} /></span><div><h2>Маршрут</h2><p>Откуда вы начинаете путешествие</p></div></div>
              <div className={styles.airportField}>
                <Symbol name="location" size={21} />
                <input value={airportQuery} onChange={(event) => { setAirportQuery(event.target.value); setAirportResults([]); }} aria-label="Аэропорт вылета" />
                <b>{origin.iata}</b>
                {airportResults.length ? <div className={styles.airportResults}>{airportResults.map((airport) => <button key={`${airport.iata}-${airport.name}`} type="button" onClick={() => chooseAirport(airport)}><strong>{airport.iata}</strong><span>{airport.city}<small>{airport.name}</small></span></button>)}</div> : null}
              </div>
              <div className={styles.routeSummary}><div><small>Вылет</small><b>{origin.iata}</b></div><span><Symbol name="arrowRight" size={12} /></span><div><small>Сначала</small><b>MED</b></div><span>·</span><div><small>Домой</small><b><InlineRoute from="JED" to={origin.iata} size={10} /></b></div></div>
            </section>

            <section className={`${styles.card} ${styles.directSection}`}>
              <div className={styles.sectionTitleRow}>
                <div className={styles.sectionTitle}><span className={`${styles.iconBadge} ${styles.orangeBadge}`}><Symbol name="airplane" size={19} /></span><div><h2>Актуальные прямые рейсы</h2><p>Выберите удобные даты по опубликованным рейсам</p></div></div>
                <span className={styles.iumrahPill}>iumrah</span>
              </div>
              <div className={styles.segmented}>
                <button type="button" className={flightMode === "separate" ? styles.segmentActive : ""} onClick={() => { setFlightMode("separate"); setSelection({ completeID: null, outboundID: null, returnID: null }); }}>В одну сторону</button>
                <button type="button" className={flightMode === "complete" ? styles.segmentActive : ""} disabled={!groups.complete.length} onClick={() => { setFlightMode("complete"); setSelection({ completeID: null, outboundID: null, returnID: null }); }}>Туда-обратно</button>
              </div>
              {loadingFlights ? <div className={styles.loadingPanel}><span className={styles.spinnerDark} /> Загружаем опубликованные рейсы…</div> : null}
              {!loadingFlights && flightMode === "separate" ? (
                <div className={styles.flightRows}>
                  <div className={styles.flightRowBlock}><div className={styles.rowHeading}><div><b>Туда</b><InlineRoute from={origin.iata} to="MED" size={9} /></div><em>{groups.outbound.length}</em></div><div className={styles.horizontalScroller}>{groups.outbound.map((item) => <FlightCard key={item.id} recommendation={item} kind="outbound" selected={selection.outboundID === item.id} onSelect={() => { setSelection({ completeID: null, outboundID: item.id, returnID: null }); resetAfterTripChange(); }} />)}</div></div>
                  <div className={styles.softDivider} />
                  <div className={styles.flightRowBlock}><div className={styles.rowHeading}><div><b>Обратно</b><InlineRoute from="JED" to={origin.iata} size={9} /></div><em>{returnFlights.length}</em></div>{returnFlights.length ? <div className={styles.horizontalScroller}>{returnFlights.map((item) => <FlightCard key={item.id} recommendation={item} kind="return" selected={selection.returnID === item.id} onSelect={() => { setSelection((current) => ({ ...current, completeID: null, returnID: item.id })); resetAfterTripChange(); }} />)}</div> : <div className={styles.hintPanel}>Нет совместимых опубликованных рейсов обратно для выбранной даты.</div>}</div>
                </div>
              ) : null}
              {!loadingFlights && flightMode === "complete" ? <div className={styles.horizontalScroller}>{groups.complete.map((item) => <CompleteFlightCard key={item.id} recommendation={item} selected={selection.completeID === item.id} onSelect={() => { setSelection({ completeID: item.id, outboundID: null, returnID: null }); resetAfterTripChange(); }} />)}</div> : null}
              {!loadingFlights && !recommendations.length ? <div className={styles.hintPanel}>Для этого города пока нет опубликованных прямых рейсов.</div> : null}
            </section>

            <section className={styles.card}>
              <div className={styles.sectionTitle}><span className={styles.iconBadge}><Symbol name="person" size={19} /></span><div><h2>Путешественники</h2><p>До 9 человек в одном приватном пакете</p></div></div>
              <div className={styles.counterList}>
                <Counter label="Взрослые" value={travelers.adults} min={1} max={9 - travelers.children - travelers.infants} onChange={(value) => updateTraveler("adults", value)} />
                <Counter label="Дети" subtitle="2–11 лет" value={travelers.children} min={0} max={9 - travelers.adults - travelers.infants} onChange={(value) => updateTraveler("children", value)} />
                <Counter label="Младенцы" subtitle="до 2 лет" value={travelers.infants} min={0} max={Math.min(4, travelers.adults, 9 - travelers.adults - travelers.children)} onChange={(value) => updateTraveler("infants", value)} />
                <Counter label="Номера" value={travelers.rooms} min={1} max={6} onChange={(value) => updateTraveler("rooms", value)} />
              </div>
            </section>

            <section className={styles.card}>
              <div className={styles.sectionTitle}><span className={styles.iconBadge}><Symbol name="sparkles" size={19} /></span><div><h2>Формат пакета</h2><p>Уровень отелей и сервиса</p></div></div>
              <div className={styles.tierList}>{tiers.map((item) => { const selected = tier === item.id; return <button key={item.id} type="button" className={`${styles.tierRow} ${selected ? styles.tierSelected : ""}`} onClick={() => { setTier(item.id); setMeals(defaultMeals); resetAfterTripChange(); }}><span className={selected ? styles.radioOn : styles.radioOff}>{selected ? <Symbol name="check" size={10} /> : null}</span><div><strong>{item.title}{item.id === "standard" ? <em>Популярно</em> : null}</strong>{selected ? <p>{item.subtitle}</p> : null}</div><b>{item.stars}</b></button>; })}</div>
            </section>

            {error ? <div className={styles.errorCard}>{error}</div> : null}
            <PrimaryCTA onClick={() => void continueToHotels()} disabled={!tripComplete} busy={loadingStage}>Продолжить к отелям</PrimaryCTA>
          </div>
        ) : null}

        {stage === "hotel" && journey && hotels && stay ? (
          <div className={styles.stageContent}>
            <section className={styles.intro}><span>PRIMARY HOTELS</span><h1>Ваши отели.</h1><p>Как в приложении: iumrah сразу показывает рекомендованные отели в Медине и Мекке. Вы можете открыть карточку или заменить любой из них до расчёта пакета.</p></section>
            <div className={styles.hotelStack}>
              <HotelCard
                role="madinah" city="Медина" hotel={hotels.madinahHotel} nights={stay.madinahNights} roomId={hotels.madinahRoomId}
                tier={tier} meals={meals} mealUnit={mealUnit} onMealsChange={setMeals}
                onDetails={() => void openHotelSheet("detail", "madinah")} onChangeHotel={() => void openHotelSheet("select", "madinah")}
              />
              <HotelCard
                role="makkah" city="Мекка" hotel={hotels.makkahHotel} nights={stay.makkahNights} roomId={hotels.makkahRoomId}
                tier={tier} meals={meals} mealUnit={mealUnit} onMealsChange={setMeals}
                onDetails={() => void openHotelSheet("detail", "makkah")} onChangeHotel={() => void openHotelSheet("select", "makkah")}
              />
            </div>

            {!selectableMeals ? <section className={styles.miniInfoCard}><span className={styles.iconBadge}><Symbol name="check" size={16} /></span><div><strong>Питание соответствует выбранной категории</strong><p>Для Economy и Standard дополнительные платные приёмы пищи не добавляются. В Comfort и Luxury завтрак включён, а обед и ужин можно выбрать отдельно.</p></div></section> : null}

            <section className={styles.tripRecap}><div><span>Прямые рейсы</span><strong>{journey.outbound.airline} · {journey.outbound.flight_number}</strong><small><InlineRoute from={formatTripDate(journey.outbound.departure_at)} to={formatTripDate(journey.inbound.departure_at)} size={9} /></small></div><div><span>Размещение</span><strong>{stay.totalDays} дней · {stay.totalNights} ночей</strong><small>{stay.madinahNights} Медина · {stay.makkahNights} Мекка</small></div></section>
            {error ? <div className={styles.errorCard}>{error}</div> : null}
            <PrimaryCTA onClick={() => void continueToTransfer()}>Продолжить к трансферу</PrimaryCTA>
          </div>
        ) : null}

        {stage === "transfer" && journey && hotels && stay ? (
          <div className={styles.stageContent}>
            {matching ? <section className={styles.matchingCard}><div className={styles.matchRings}><span /><span /><span /><Symbol name="car" size={30} /></div><span>IUMRAH TRANSFER</span><h2>Подбираем транспорт для вашей группы</h2><p>{travelerCount} паломн. · {travelers.rooms} номер.</p></section> : null}
            <section className={styles.intro}><span>IUMRAH TRANSFER</span><h1>Ваш маршрут на месте.</h1><p>Выберите автомобиль. Локальные поездки, встреча и трансферы остаются частью одного пакета.</p></section>

            <div className={styles.vehicleScroller}>{vehicles.map((vehicle) => { const selected = vehicle.id === transferVehicle; return <button type="button" key={vehicle.id} className={`${styles.vehicleCard} ${selected ? styles.vehicleSelected : ""} ${vehicle.id === "yukon" ? styles.vehicleVip : ""}`} onClick={() => setTransferVehicle(vehicle.id)}><div className={styles.vehicleBackdrop}><span>{vehicle.className}</span><b>{String(vehicles.findIndex((item) => item.id === vehicle.id) + 1).padStart(2, "0")}</b><Image src={vehicle.image} alt={vehicle.title} width={680} height={420} className={styles.vehicleImage} /></div><div className={styles.vehicleInfo}><div><small>{vehicle.className}</small><h3>{vehicle.title}</h3></div><span className={selected ? styles.vehicleAvailable : styles.vehicleChoice}>{selected ? <><Symbol name="check" size={11} /> Выбрано</> : <>Выбрать <Symbol name="chevron" size={10} /></>}</span><p>{vehicle.description}</p><div className={styles.vehicleMetrics}><span><Symbol name="person" size={15} /> до {vehicle.people}</span><span><Symbol name="globe" size={13} /> {vehicle.luggage} багажа</span><strong>{vehicle.delta}</strong></div></div></button>; })}</div>

            <section className={styles.haramainCard}>
              <div className={styles.haramainHero}><Image src="/iumrah/haramain-hero.jpg" alt="Haramain High Speed Railway" fill sizes="(max-width: 760px) 100vw, 760px" className={styles.haramainPhoto} /><div className={styles.haramainShade} /><Image src="/iumrah/haramain-mark.png" alt="" width={52} height={52} className={styles.haramainMark} /><div><span><InlineRoute from="Медина" to="Мекка" size={9} /></span><h2>Haramain High Speed Railway</h2></div></div>
              <div className={styles.haramainBody}><div className={styles.switchRow}><div><strong>Междугородний участок поездом</strong><span>Автомобиль до станции и после прибытия остаётся в iumrah Transfer.</span></div><button type="button" aria-pressed={haramainEnabled} onClick={() => setHaramainEnabled((value) => !value)} className={`${styles.switch} ${haramainEnabled ? styles.switchOn : ""}`}><i /></button></div>{haramainEnabled ? <><div className={styles.trainFacts}><span>300 km/h</span><span>≈ 2 ч 20 мин</span><span>Wi‑Fi</span></div><div className={styles.fareSegment}><button type="button" className={haramainFareClass === "economy" ? styles.segmentActive : ""} onClick={() => setHaramainFareClass("economy")}>Standard · $150</button><button type="button" className={haramainFareClass === "business" ? styles.segmentActive : ""} onClick={() => setHaramainFareClass("business")}>Business · $200</button></div><p className={styles.trainPriceNote}>{haramainTicketCount} билет(а) · +${haramainTicketCount * (haramainFareClass === "business" ? 200 : 150)} к пакету</p></> : null}</div>
            </section>

            <section className={styles.liveTotal}><div><span>Текущий пакет</span><strong>{quoteLoading ? "Пересчитываем…" : quote ? formatMoney(quote.totalPackagePrice, quote.currency) : "—"}</strong><small>{quote ? `${formatMoney(quote.pricePerPerson, quote.currency)} / человек` : "Цена приходит с PackageEngine"}</small></div><span className={styles.verifiedPill}><Symbol name="shield" size={15} /> Server price</span></section>
            {error ? <div className={styles.errorCard}>{error}</div> : null}
            <PrimaryCTA onClick={() => void finishPackage()} disabled={!quote || quoteLoading} busy={loadingStage}>Подтвердить и собрать пакет</PrimaryCTA>
          </div>
        ) : null}

        {stage === "ready" && journey && hotels && stay && quote ? (
          <div className={styles.stageContent}>
            <section className={styles.readyIntro}><span className={styles.readySeal}><Symbol name="check" size={20} /></span><span>ПАКЕТ ГОТОВ</span><h1>Ваша приватная Умра собрана.</h1><p>Все компоненты проверены сервером. Вы можете сравнить категории и закрепить выбранный пакет бронированием.</p></section>

            <div className={styles.comparisonScroller} ref={comparisonScrollerRef}>{tiers.map((item) => { const option = comparisons[item.id]; const isCurrent = item.id === tier; return <article key={item.id} data-tier={item.id} className={`${styles.packageComparison} ${styles[`tier_${item.id}`]} ${isCurrent ? styles.packageCurrent : ""}`}><div className={styles.packageTop}><span>{item.title.toUpperCase()}</span>{isCurrent ? <b>Текущий</b> : null}<em>{travelerCount} чел.</em></div>{option ? <><strong className={styles.packagePrice}>{formatMoney(option.quote.totalPackagePrice, option.quote.currency)}</strong><span className={styles.packagePer}>{formatMoney(option.quote.pricePerPerson, option.quote.currency)} / человек</span><h3>{item.stars} · {item.title}</h3><p>{item.subtitle}</p><ul><li><span className={styles.comparisonCheck}><Symbol name="check" size={10} /></span>Прямые опубликованные рейсы</li><li><span className={styles.comparisonCheck}><Symbol name="check" size={10} /></span>Primary Hotels в Мекке и Медине</li><li><span className={styles.comparisonCheck}><Symbol name="check" size={10} /></span>Visa · Transfer · Ziyarat · Care</li></ul>{!isCurrent ? <button type="button" onClick={() => selectComparison(option)}>Выбрать {item.title}<span><Symbol name="chevron" size={12} /></span></button> : <button type="button" onClick={() => router.push("/booking")}>Продолжить бронирование<span><Symbol name="chevron" size={12} /></span></button>}</> : <div className={styles.comparisonPending}>{comparisonLoading ? "Считаем серверную цену…" : "Категория временно недоступна"}</div>}</article>; })}</div>

            <section className={styles.readySummary}>
              <div className={styles.summaryRoute}><div><span>{journey.outbound.origin}</span><strong>{formatTime(journey.outbound.departure_at)}</strong><small>{formatTripDate(journey.outbound.departure_at)}</small></div><i className={styles.summaryRouteIcons}><Symbol name="arrowRight" size={10} /><span>MED · JED</span><Symbol name="arrowRight" size={10} /></i><div><span>{journey.inbound.destination}</span><strong>{formatTime(journey.inbound.arrival_at)}</strong><small>{formatTripDate(journey.inbound.departure_at)}</small></div></div>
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
          />
        ) : null}
      </div>
    </div>
  );
}
