"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Symbol } from "@/components/design/Symbol";
import type { Airport } from "@/lib/airports/types";
import {
  fetchHotelDetail,
  fetchPrimaryHotel,
  fetchRoomCategories,
  fetchStorefrontFlights,
  formatDuration,
  formatMoney,
  formatTime,
  formatTripDate,
  hotelStarsForTier,
  preferredRoomId,
  requestPackageQuote,
  savePackageDraft,
  stayPlanForJourney,
  type DirectJourneyOption,
  type MealSelection,
  type PackageQuote,
  type PackageTier,
  type TravelerSelection,
  type WebPackageDraft,
} from "@/lib/web-package";

const tiers: Array<{ id: PackageTier; title: string; subtitle: string; tone: string }> = [
  { id: "economy", title: "Economy", subtitle: "2★ · разумный минимум", tone: "mint" },
  { id: "standard", title: "Standard", subtitle: "3★ · сбалансированный", tone: "blue" },
  { id: "comfort", title: "Comfort", subtitle: "4★ · больше комфорта", tone: "violet" },
  { id: "luxury", title: "Luxury", subtitle: "5★ · премиальный уровень", tone: "peach" },
];

const initialTravelers: TravelerSelection = { adults: 2, children: 0, infants: 0, rooms: 1 };
const defaultMeals: MealSelection = { makkahLunch: false, makkahDinner: false, madinahDinner: false };

function travelerTotal(value: TravelerSelection) {
  return value.adults + value.children + value.infants;
}


function FlightTimeline({ leg, direction }: { leg: DirectJourneyOption["outbound"]; direction: "out" | "back" }) {
  return (
    <div className="flight-timeline">
      <div className="flight-time-block">
        <strong>{formatTime(leg.departure_at)}</strong>
        <span>{leg.origin}</span>
      </div>
      <div className="flight-line-wrap">
        <div className="flight-line"><span /></div>
        <small>{formatDuration(leg.duration_minutes)} · без пересадок</small>
      </div>
      <div className="flight-time-block align-right">
        <strong>{formatTime(leg.arrival_at)}</strong>
        <span>{leg.destination}</span>
      </div>
      <span className={direction === "out" ? "route-badge route-badge-out" : "route-badge route-badge-back"}>
        {direction === "out" ? "В Медину" : "Домой"}
      </span>
    </div>
  );
}

function Counter({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  return (
    <div className="counter-row">
      <span>{label}</span>
      <div className="counter-controls">
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Уменьшить ${label}`}>
          <Symbol name="minus" size={16} />
        </button>
        <strong>{value}</strong>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`Увеличить ${label}`}>
          <Symbol name="plus" size={16} />
        </button>
      </div>
    </div>
  );
}

export function FixedDatesGenerator() {
  const router = useRouter();
  const [airportQuery, setAirportQuery] = useState("TAS · Ташкент");
  const [origin, setOrigin] = useState<Airport | null>({
    iata: "TAS", icao: "UTTT", name: "Tashkent International Airport", city: "Tashkent", country: "Uzbekistan", countryCode: "UZ", region: "Tashkent", lat: 41.2579, lon: 69.2812, type: "large", score: 1000, aliases: [],
  });
  const [airportResults, setAirportResults] = useState<Airport[]>([]);
  const [journeys, setJourneys] = useState<DirectJourneyOption[]>([]);
  const [selectedJourneyId, setSelectedJourneyId] = useState("");
  const [tier, setTier] = useState<PackageTier>("standard");
  const [travelers, setTravelers] = useState<TravelerSelection>(initialTravelers);
  const [meals, setMeals] = useState<MealSelection>(defaultMeals);
  const [transferVehicle, setTransferVehicle] = useState<"malibu" | "carnival" | "yukon" | null>("malibu");
  const [haramainEnabled, setHaramainEnabled] = useState(true);
  const [loadingFlights, setLoadingFlights] = useState(false);
  const [building, setBuilding] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<WebPackageDraft | null>(null);

  const selectedJourney = useMemo(() => journeys.find((item) => item.id === selectedJourneyId) ?? null, [journeys, selectedJourneyId]);
  const stay = useMemo(() => selectedJourney ? stayPlanForJourney(selectedJourney) : null, [selectedJourney]);
  const people = travelerTotal(travelers);
  const comfortMeals = tier === "comfort" || tier === "luxury";

  const loadFlights = useCallback(async (code: string) => {
    setLoadingFlights(true);
    setError("");
    setDraft(null);
    try {
      const next = await fetchStorefrontFlights(code);
      setJourneys(next);
      setSelectedJourneyId(next[0]?.id ?? "");
      if (!next.length) setError("Для этого города пока нет опубликованной пары прямых рейсов через Медину и Джидду.");
    } catch (requestError) {
      setJourneys([]);
      setSelectedJourneyId("");
      setError(requestError instanceof Error ? requestError.message : "Не удалось загрузить прямые рейсы.");
    } finally {
      setLoadingFlights(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) void loadFlights("TAS");
    });
    return () => { cancelled = true; };
  }, [loadFlights]);

  const shouldSearchAirports = airportQuery.trim().length >= 2 && !(origin?.iata && airportQuery.startsWith(origin.iata));

  useEffect(() => {
    if (!shouldSearchAirports) return;
    const handle = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/airports?q=${encodeURIComponent(airportQuery)}&limit=6`);
        const body = await response.json() as { airports?: Airport[] };
        setAirportResults(body.airports ?? []);
      } catch {
        setAirportResults([]);
      }
    }, 180);
    return () => window.clearTimeout(handle);
  }, [airportQuery, shouldSearchAirports]);

  function chooseAirport(airport: Airport) {
    setOrigin(airport);
    setAirportQuery(`${airport.iata} · ${airport.city}`);
    setAirportResults([]);
    void loadFlights(airport.iata);
  }

  function setTravelerField(field: keyof TravelerSelection, value: number) {
    setTravelers((current) => {
      const next = { ...current, [field]: value };
      const total = travelerTotal(next);
      if (total > 9) return current;
      if (next.infants > next.adults) next.infants = next.adults;
      return next;
    });
    setDraft(null);
  }

  async function buildPackage() {
    if (!origin || !selectedJourney || !stay) return;
    setBuilding(true);
    setError("");
    try {
      const [makkahPrimary, madinahPrimary] = await Promise.all([
        fetchPrimaryHotel(tier, "Makkah"),
        fetchPrimaryHotel(tier, "Madinah"),
      ]);
      const [makkahHotel, madinahHotel, makkahCategories, madinahCategories] = await Promise.all([
        fetchHotelDetail(makkahPrimary.hotelId),
        fetchHotelDetail(madinahPrimary.hotelId),
        fetchRoomCategories(makkahPrimary.hotelId),
        fetchRoomCategories(madinahPrimary.hotelId),
      ]);
      const makkahRoomId = preferredRoomId(makkahCategories, travelers) ?? makkahPrimary.roomId;
      const madinahRoomId = preferredRoomId(madinahCategories, travelers) ?? madinahPrimary.roomId;
      const quote: PackageQuote = await requestPackageQuote({
        tier,
        travelers,
        journey: selectedJourney,
        stay,
        meals: comfortMeals ? meals : defaultMeals,
        transferVehicle,
        haramainEnabled,
        haramainFareClass: "economy",
        haramainTicketCount: Math.min(9, travelers.adults + travelers.children),
        makkahHotelId: makkahHotel.id,
        makkahRoomId,
        madinahHotelId: madinahHotel.id,
        madinahRoomId,
      });
      const result: WebPackageDraft = {
        version: 1,
        createdAt: new Date().toISOString(),
        originCode: origin.iata,
        tier,
        travelers,
        journey: selectedJourney,
        stay,
        meals: comfortMeals ? meals : defaultMeals,
        transferVehicle,
        haramainEnabled,
        haramainFareClass: "economy",
        haramainTicketCount: Math.min(9, travelers.adults + travelers.children),
        makkahHotel,
        madinahHotel,
        makkahRoomId,
        madinahRoomId,
        quote,
      };
      setDraft(result);
      savePackageDraft(result);
      window.setTimeout(() => document.getElementById("package-result")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Не удалось собрать пакет. Попробуйте ещё раз.");
    } finally {
      setBuilding(false);
    }
  }

  return (
    <div className="generator-page page-width">
      <section className="generator-hero">
        <div className="flow-kicker"><span className="flow-dot" /> Fixed Dates · прямые рейсы</div>
        <h1>Соберите Умру.<br /><span>Спокойно и прозрачно.</span></h1>
        <p>Вы выбираете опубликованный прямой маршрут, уровень поездки и детали. iumrah подбирает Primary Hotels и рассчитывает единую стоимость пакета.</p>
      </section>

      <div className="generator-layout">
        <div className="generator-main-column">
          <section className="flow-section">
            <div className="flow-section-head">
              <div><span className="step-number">01</span><h2>Откуда летите</h2></div>
              <span className="section-state">Прямые рейсы</span>
            </div>
            <div className="airport-search-wrap">
              <Symbol name="location" size={18} />
              <input value={airportQuery} onChange={(event) => { setAirportQuery(event.target.value); setOrigin(null); }} placeholder="Город или аэропорт" />
              {origin && <span className="airport-code-pill">{origin.iata}</span>}
              {shouldSearchAirports && airportResults.length > 0 && (
                <div className="airport-results">
                  {airportResults.map((airport) => (
                    <button type="button" key={airport.iata} onClick={() => chooseAirport(airport)}>
                      <strong>{airport.iata}</strong><span>{airport.city} · {airport.country}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="flow-section">
            <div className="flow-section-head">
              <div><span className="step-number">02</span><h2>Выберите даты</h2></div>
              <span className="section-state">MED → Makkah → JED</span>
            </div>
            {loadingFlights ? (
              <div className="loading-card"><span className="spinner" /><strong>Ищем опубликованные прямые рейсы…</strong><small>Без внешнего поиска и скрытых пересадок</small></div>
            ) : journeys.length ? (
              <div className="journey-cards">
                {journeys.map((journey) => {
                  const selected = journey.id === selectedJourneyId;
                  const journeyStay = stayPlanForJourney(journey);
                  return (
                    <button type="button" className={selected ? "journey-card is-selected" : "journey-card"} key={journey.id} onClick={() => { setSelectedJourneyId(journey.id); setDraft(null); }}>
                      <div className="journey-card-top">
                        <div>
                          <span className="journey-dates">{formatTripDate(journey.outbound.departure_at)} — {formatTripDate(journey.inbound.departure_at)}</span>
                          <strong>{journeyStay.totalNights} ночей · {journey.outbound.airline}{journey.inbound.airline !== journey.outbound.airline ? ` + ${journey.inbound.airline}` : ""}</strong>
                        </div>
                        <span className={selected ? "select-mark is-selected" : "select-mark"}><Symbol name="check" size={13} /></span>
                      </div>
                      <FlightTimeline leg={journey.outbound} direction="out" />
                      <FlightTimeline leg={journey.inbound} direction="back" />
                      <div className="journey-card-foot">
                        <span>Published Direct</span>
                        <strong>Прямой маршрут <small>· без пересадок</small></strong>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="empty-card"><Symbol name="airplane" size={24} /><strong>Нет подходящих прямых дат</strong><span>Выберите другой город вылета.</span></div>
            )}
          </section>

          <section className="flow-section">
            <div className="flow-section-head">
              <div><span className="step-number">03</span><h2>Уровень поездки</h2></div>
              <span className="section-state">Primary Hotels</span>
            </div>
            <div className="tier-grid">
              {tiers.map((item) => (
                <button key={item.id} type="button" className={tier === item.id ? "tier-card is-selected" : "tier-card"} onClick={() => { setTier(item.id); setDraft(null); }}>
                  <span className={`tier-orb tone-${item.tone}`}><Symbol name="bed" size={18} /></span>
                  <strong>{item.title}</strong><small>{item.subtitle}</small>
                  <span className="tier-stars">{hotelStarsForTier(item.id)}★</span>
                </button>
              ))}
            </div>
          </section>

          <section className="flow-section split-flow-section">
            <div>
              <div className="flow-section-head compact"><div><span className="step-number">04</span><h2>Путешественники</h2></div></div>
              <div className="counter-card">
                <Counter label="Взрослые" value={travelers.adults} min={1} max={9} onChange={(value) => setTravelerField("adults", value)} />
                <Counter label="Дети" value={travelers.children} min={0} max={8} onChange={(value) => setTravelerField("children", value)} />
                <Counter label="Младенцы" value={travelers.infants} min={0} max={Math.min(8, travelers.adults)} onChange={(value) => setTravelerField("infants", value)} />
                <Counter label="Номера" value={travelers.rooms} min={1} max={9} onChange={(value) => setTravelerField("rooms", value)} />
              </div>
            </div>
            <div>
              <div className="flow-section-head compact"><div><span className="step-number">05</span><h2>Маршрут на месте</h2></div></div>
              <div className="option-stack">
                <button type="button" className={haramainEnabled ? "option-row is-selected" : "option-row"} onClick={() => { setHaramainEnabled((value) => !value); setDraft(null); }}>
                  <span className="option-icon tone-blue"><Symbol name="train" size={18} /></span><span><strong>Haramain</strong><small>Медина → Мекка</small></span><span className="switch-dot" />
                </button>
                <div className="option-row static"><span className="option-icon tone-mint"><Symbol name="car" size={18} /></span><span><strong>Трансфер</strong><small>Местные поездки</small></span>
                  <select value={transferVehicle ?? ""} onChange={(event) => { setTransferVehicle((event.target.value || null) as typeof transferVehicle); setDraft(null); }}>
                    <option value="malibu">Malibu</option><option value="carnival">Carnival</option><option value="yukon">Yukon</option><option value="">Без авто</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          {comfortMeals && (
            <section className="flow-section">
              <div className="flow-section-head"><div><span className="step-number">06</span><h2>Питание</h2></div><span className="section-state">Завтрак включён</span></div>
              <div className="meal-grid">
                {[
                  ["makkahLunch", "Обед в Мекке"],
                  ["makkahDinner", "Ужин в Мекке"],
                  ["madinahDinner", "Ужин в Медине"],
                ].map(([key, label]) => (
                  <button key={key} type="button" className={meals[key as keyof MealSelection] ? "meal-chip is-selected" : "meal-chip"} onClick={() => { setMeals((current) => ({ ...current, [key]: !current[key as keyof MealSelection] })); setDraft(null); }}>
                    <span>{label}</span><span className="select-mark"><Symbol name="check" size={12} /></span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {error && <div className="inline-error">{error}</div>}

          <button type="button" className="build-package-button" disabled={!selectedJourney || building || !origin} onClick={buildPackage}>
            {building ? <><span className="spinner light" /> Собираем пакет…</> : <>Собрать пакет <Symbol name="sparkles" size={18} /></>}
          </button>

          {draft && (
            <section id="package-result" className="package-result">
              <div className="result-price-card">
                <div className="result-heading"><span className="result-kicker">Ваш {draft.tier} пакет</span><span className="secure-badge"><Symbol name="shield" size={14} /> Цена подтверждена</span></div>
                <strong className="result-total">{formatMoney(draft.quote.totalPackagePrice, draft.quote.currency)}</strong>
                <span className="result-per-person">{formatMoney(draft.quote.pricePerPerson, draft.quote.currency)} на человека · {people} чел.</span>
                <div className="result-route-line"><span>{draft.originCode}</span><span className="result-route-dots" /><span>MED</span><span className="result-route-dots" /><span>JED</span><span className="result-route-dots" /><span>{draft.originCode}</span></div>
              </div>
              <div className="result-grid">
                <article className="result-detail-card"><span className="result-icon tone-blue"><Symbol name="airplane" /></span><div><small>Перелёт</small><strong>{draft.journey.outbound.airline}</strong><span>{formatTripDate(draft.journey.outbound.departure_at)} — {formatTripDate(draft.journey.inbound.departure_at)}</span></div></article>
                <article className="result-detail-card"><span className="result-icon tone-violet"><Symbol name="bed" /></span><div><small>Медина</small><strong>{draft.madinahHotel.name}</strong><span>{draft.stay.madinahNights} ноч. · {draft.madinahHotel.stars ?? hotelStarsForTier(draft.tier)}★</span></div></article>
                <article className="result-detail-card"><span className="result-icon tone-peach"><Symbol name="bed" /></span><div><small>Мекка</small><strong>{draft.makkahHotel.name}</strong><span>{draft.stay.makkahNights} ноч. · {draft.makkahHotel.stars ?? hotelStarsForTier(draft.tier)}★</span></div></article>
                <article className="result-detail-card"><span className="result-icon tone-mint"><Symbol name="car" /></span><div><small>На месте</small><strong>{draft.haramainEnabled ? "Haramain + трансфер" : "Трансфер"}</strong><span>Visa · Care · Ziyarat</span></div></article>
              </div>
              <button type="button" className="booking-cta" onClick={() => { savePackageDraft(draft); router.push("/booking"); }}>
                Перейти к бронированию <Symbol name="chevron" size={17} />
              </button>
              <p className="result-note">Итоговая стоимость рассчитана для выбранного маршрута, отелей и параметров поездки.</p>
            </section>
          )}
        </div>

        <aside className="generator-side-card">
          <span className="side-card-kicker">Маршрут</span>
          <div className="route-vertical">
            <div><span className="route-point start" /><div><strong>{origin?.iata ?? "—"}</strong><small>Вылет</small></div></div>
            <div><span className="route-point" /><div><strong>MED</strong><small>Медина · {stay?.madinahNights ?? "—"} ноч.</small></div></div>
            <div><span className="route-point" /><div><strong>Мекка</strong><small>{stay?.makkahNights ?? "—"} ноч.</small></div></div>
            <div><span className="route-point end" /><div><strong>JED → {origin?.iata ?? "—"}</strong><small>Возвращение</small></div></div>
          </div>
          <div className="side-summary">
            <div><span>Категория</span><strong>{tier.charAt(0).toUpperCase() + tier.slice(1)}</strong></div>
            <div><span>Путешественники</span><strong>{people}</strong></div>
            <div><span>Ночей</span><strong>{stay?.totalNights ?? "—"}</strong></div>
          </div>
        </aside>
      </div>
    </div>
  );
}
