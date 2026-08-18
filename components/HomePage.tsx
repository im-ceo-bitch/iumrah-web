"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { CupertinoIcon } from "@/components/CupertinoIcon";
import { DateRangePicker } from "@/components/DateRangePicker";
import { TravelersPicker, type TravelerCounts } from "@/components/TravelersPicker";
import type { Dictionary, Language } from "@/lib/i18n";
import {
  optionDeltaPerPilgrim,
  pricePackage,
  type GeneratedJourney,
  type TripInput,
} from "@/lib/package-engine";
import {
  formatMoney,
  planOrder,
  type FlightId,
  type HotelPreference,
  type MadinahHotelId,
  type MakkahHotelId,
  type PackageSelections,
  type PlanId,
} from "@/lib/packages";

type HomePageProps = {
  lang: Language;
  dictionary: Dictionary;
};

type SheetType = "flight" | "makkah" | "madinah" | null;
type SearchPanel = "dates" | "travelers" | null;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function offsetIsoDate(days: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function parseIso(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}

function selectionsFromJourney(journey: GeneratedJourney) {
  return Object.fromEntries(
    planOrder.map((planId) => [planId, { ...journey.packages[planId].selections }]),
  ) as Record<PlanId, PackageSelections>;
}

export function HomePage({ lang, dictionary: d }: HomePageProps) {
  const [from, setFrom] = useState("Tashkent");
  const [startDate, setStartDate] = useState(() => offsetIsoDate(7));
  const [endDate, setEndDate] = useState(() => offsetIsoDate(12));
  const [flexibleDays, setFlexibleDays] = useState<0 | 1 | 2>(0);
  const [travelers, setTravelers] = useState<TravelerCounts>({ adults: 2, children: 0, infants: 0, rooms: 1 });
  const [hotelLevel, setHotelLevel] = useState<HotelPreference>("4+");
  const [journey, setJourney] = useState<GeneratedJourney | null>(null);
  const [selections, setSelections] = useState<Record<PlanId, PackageSelections> | null>(null);
  const [loading, setLoading] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [activePlan, setActivePlan] = useState<PlanId>("comfort");
  const [sheet, setSheet] = useState<SheetType>(null);
  const [searchPanel, setSearchPanel] = useState<SearchPanel>(null);
  const resultsRef = useRef<HTMLElement | null>(null);

  const totalPilgrims = travelers.adults + travelers.children + travelers.infants;

  useEffect(() => {
    const locked = Boolean(searchPanel || sheet);
    document.body.style.overflow = locked ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [searchPanel, sheet]);

  const dateLabel = useMemo(() => {
    const locale = lang === "ru" ? "ru-RU" : lang.startsWith("uz") ? "uz-UZ" : "en-US";
    const formatter = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
    const suffix = flexibleDays ? ` · ±${flexibleDays}` : "";
    return `${formatter.format(parseIso(startDate))} — ${formatter.format(parseIso(endDate))}${suffix}`;
  }, [startDate, endDate, flexibleDays, lang]);

  const travelerLabel = useMemo(
    () => `${totalPilgrims} ${d.picker.travelers} · ${travelers.rooms} ${d.picker.room}`,
    [d.picker.room, d.picker.travelers, totalPilgrims, travelers.rooms],
  );

  const currentInput = (): TripInput => ({
    from: from.trim() || d.form.fromPlaceholder,
    startDate,
    endDate,
    flexibleDays,
    hotelPreference: hotelLevel,
    travelers,
  });

  const invalidateJourney = () => {
    if (!journey) return;
    setJourney(null);
    setSelections(null);
  };

  const generate = async () => {
    setLoading(true);
    setGenerationError(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentInput()),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        setGenerationError(payload.error ?? "GENERATION_FAILED");
        return;
      }

      const payload = (await response.json()) as { journey: GeneratedJourney };
      const nextJourney = payload.journey;
      setJourney(nextJourney);
      setSelections(selectionsFromJourney(nextJourney));
      setActivePlan("comfort");
      window.setTimeout(() => {
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        resultsRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }, 80);
    } catch {
      setGenerationError("GENERATION_FAILED");
    } finally {
      setLoading(false);
    }
  };

  const generationErrorMessage = () => {
    switch (generationError) {
      case "GROUNDING_BILLING_REQUIRED":
        return d.form.errorBilling;
      case "GEMINI_AUTH_FAILED":
      case "SEARCH_NOT_CONFIGURED":
        return d.form.errorAuth;
      case "GEMINI_RATE_LIMITED":
        return d.form.errorRate;
      case "GEMINI_TIMEOUT":
        return d.form.errorTimeout;
      case "INSUFFICIENT_EVIDENCE":
        return d.form.errorEvidence;
      default:
        return d.form.error;
    }
  };

  const currentSelections = journey && selections ? selections[activePlan] : null;
  const currentQuote = journey && currentSelections
    ? pricePackage(journey.input, activePlan, currentSelections, journey.catalog)
    : null;
  const currentFlight = journey && currentSelections ? journey.catalog.flightOptions[currentSelections.flight] : null;
  const currentMakkah = journey && currentSelections ? journey.catalog.makkahOptions[currentSelections.makkah] : null;
  const currentMadinah = journey && currentSelections ? journey.catalog.madinahOptions[currentSelections.madinah] : null;

  const updateSelection = (kind: Exclude<SheetType, null>, value: string) => {
    if (!selections) return;
    setSelections((previous) => {
      if (!previous) return previous;
      return {
        ...previous,
        [activePlan]: {
          ...previous[activePlan],
          ...(kind === "flight" ? { flight: value as FlightId } : {}),
          ...(kind === "makkah" ? { makkah: value as MakkahHotelId } : {}),
          ...(kind === "madinah" ? { madinah: value as MadinahHotelId } : {}),
        },
      };
    });
  };

  const deltaLabel = (delta: number) => {
    if (delta === 0) return d.customize.included;
    if (delta < 0) return `${d.customize.save} ${formatMoney(Math.abs(delta))}`;
    return `${d.customize.add} ${formatMoney(delta)}`;
  };

  const relativeDelta = (kind: Exclude<SheetType, null>, id: string) => {
    if (!journey) return 0;
    const baseline = journey.packages[activePlan].selections;
    return optionDeltaPerPilgrim(journey.input, activePlan, baseline, kind, id, journey.catalog);
  };

  const activePlanDescription =
    activePlan === "economy"
      ? d.plans.economyText
      : activePlan === "comfort"
        ? d.plans.comfortText
        : d.plans.signatureText;

  const uniqueFlightOptions = journey
    ? (Object.entries(journey.catalog.flightOptions) as Array<[FlightId, (typeof journey.catalog.flightOptions)[FlightId]]>).filter(
        ([, option], index, entries) =>
          entries.findIndex(([, candidate]) =>
            candidate.name === option.name &&
            candidate.departure === option.departure &&
            candidate.returnDeparture === option.returnDeparture &&
            (candidate.groupFareTotal ?? candidate.adultFare) === (option.groupFareTotal ?? option.adultFare),
          ) === index,
      )
    : [];

  const filteredMakkahOptions = journey
    ? ((Object.entries(journey.catalog.makkahOptions) as Array<[MakkahHotelId, (typeof journey.catalog.makkahOptions)[MakkahHotelId]]>)
        .filter(([, option]) => (journey.input.hotelPreference === "5" ? option.stars === 5 : true))
        .filter(([, option], index, entries) =>
          entries.findIndex(([, candidate]) => candidate.name === option.name && (candidate.stayTotal ?? candidate.roomNight) === (option.stayTotal ?? option.roomNight)) === index,
        ))
    : [];

  const filteredMadinahOptions = journey
    ? ((Object.entries(journey.catalog.madinahOptions) as Array<[MadinahHotelId, (typeof journey.catalog.madinahOptions)[MadinahHotelId]]>)
        .filter(([, option]) => (journey.input.hotelPreference === "5" ? option.stars === 5 : true))
        .filter(([, option], index, entries) =>
          entries.findIndex(([, candidate]) => candidate.name === option.name && (candidate.stayTotal ?? candidate.roomNight) === (option.stayTotal ?? option.roomNight)) === index,
        ))
    : [];

  return (
    <main className="home-page">
      <section className="hero-section" id="build">
        <div className="hero-copy">
          <p className="eyebrow">{d.hero.eyebrow}</p>
          <h1>{d.hero.title}</h1>
          <p className="hero-subtitle">{d.hero.subtitle}</p>
        </div>

        <div className="builder-shell">
          <div className="builder-header">
            <div>
              <span className="native-label">IUMRAH</span>
              <h2>{d.form.title}</h2>
            </div>
          </div>

          <div className="native-group search-group">
            <label className="native-row origin-row">
              <span className="native-icon"><CupertinoIcon name="location" size={18} /></span>
              <span className="native-row-copy">
                <small>{d.form.from}</small>
                <input
                  value={from}
                  onChange={(event: ChangeEvent<HTMLInputElement>) => {
                    setFrom(event.target.value);
                    invalidateJourney();
                  }}
                  placeholder={d.form.fromPlaceholder}
                  aria-label={d.form.from}
                />
              </span>
            </label>

            <button type="button" className="native-row" onClick={() => setSearchPanel("dates")}>
              <span className="native-icon"><CupertinoIcon name="calendar" size={18} /></span>
              <span className="native-row-copy">
                <small>{d.form.dates}</small>
                <strong>{dateLabel || d.picker.selectDates}</strong>
              </span>
              <CupertinoIcon className="row-chevron" name="chevronRight" size={15} />
            </button>

            <button type="button" className="native-row" onClick={() => setSearchPanel("travelers")}>
              <span className="native-icon"><CupertinoIcon name="people" size={18} /></span>
              <span className="native-row-copy">
                <small>{d.form.pilgrims}</small>
                <strong>{travelerLabel}</strong>
              </span>
              <CupertinoIcon className="row-chevron" name="chevronRight" size={15} />
            </button>
          </div>

          <div className="preference-block">
            <div className="preference-title">
              <span>{d.form.hotel}</span>
              <CupertinoIcon name="hotel" size={15} />
            </div>
            <div className="native-segmented" role="group" aria-label={d.form.hotel}>
              {([
                ["any", d.form.hotelAny],
                ["4+", d.form.hotel4],
                ["5", d.form.hotel5],
              ] as Array<[HotelPreference, string]>).map(([value, label]) => (
                <button
                  type="button"
                  key={value}
                  className={hotelLevel === value ? "active" : ""}
                  onClick={() => {
                    setHotelLevel(value);
                    invalidateJourney();
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <button type="button" className="ios-primary-action builder-action" onClick={generate} disabled={loading}>
            {loading ? <span className="apple-spinner" aria-hidden="true" /> : null}
            <span>{loading ? d.form.searching : d.form.build}</span>
          </button>
          {generationError ? <p className="generator-error" role="alert">{generationErrorMessage()}</p> : null}
          <p className="builder-note">{d.hero.note}</p>
        </div>
      </section>

      {journey && selections && currentQuote && currentSelections && currentFlight && currentMakkah && currentMadinah && (
        <section className="results-section" id="packages" ref={resultsRef}>
          <div className="section-heading">
            <p className="eyebrow">{d.result.eyebrow}</p>
            <h2>{d.result.title}</h2>
            <p>{d.result.subtitle}</p>
            {journey.search.mode === "LIVE" ? (
              <div className="live-search-badge">
                <CupertinoIcon name="checkCircle" size={15} />
                <span>{d.result.currentFound}</span>
                <small>{journey.search.sourceCount} {d.result.sources}</small>
              </div>
            ) : null}
          </div>

          <div className="journey-route-card">
            <div className="route-card-top">
              <div>
                <span>{journey.input.from}</span>
                <strong>{journey.originCode} → {journey.destinationCode}</strong>
              </div>
              <span className="route-date">{dateLabel}</span>
            </div>
            <div className="route-track" aria-hidden="true">
              <span className="route-node active"><CupertinoIcon name="plane" size={14} /></span>
              <i />
              <span className="route-node active"><CupertinoIcon name="kaaba" size={14} /></span>
              <i />
              <span className="route-node"><CupertinoIcon name="mosque" size={14} /></span>
            </div>
            <div className="route-labels"><span>{d.result.flight}</span><span>{d.result.makkah}</span><span>{d.result.madinah}</span></div>
          </div>

          <div className="plan-tabs native-segmented plan-segmented">
            {planOrder.map((planId) => {
              const quote = pricePackage(journey.input, planId, selections[planId], journey.catalog);
              const active = planId === activePlan;
              return (
                <button key={planId} type="button" className={active ? "active" : ""} onClick={() => setActivePlan(planId)}>
                  <span>{d.plans[planId]}</span>
                  <small>{formatMoney(quote.perPilgrim)}</small>
                </button>
              );
            })}
          </div>

          <article className="package-card">
            <div className="package-balance">
              <div className="package-balance-top">
                <span>{d.plans[activePlan]}</span>
                {activePlan === "comfort" ? <em>{d.result.recommended}</em> : <span className="package-dots">•••</span>}
              </div>
              <div className="package-price-line">
                <strong>{formatMoney(currentQuote.perPilgrim)}</strong>
                <span>{d.result.perPilgrim}</span>
                <CupertinoIcon name="arrowUpRight" size={20} />
              </div>
              <p>{activePlanDescription}</p>
            </div>

            <div className="package-total-native">
              <span>{d.result.total}</span>
              <strong>{formatMoney(currentQuote.totalPrice)}</strong>
            </div>

            <div className="native-group package-list">
              <button type="button" className="native-row component-row" onClick={() => setSheet("flight")}>
                <span className="native-icon"><CupertinoIcon name="plane" size={18} /></span>
                <span className="native-row-copy">
                  <small>{d.result.flight}</small>
                  <strong>{currentFlight.name}</strong>
                  <em>{journey.originCode} → {journey.destinationCode} · {journey.returnOriginCode} → {journey.originCode} · {currentFlight.stops === 0 && (currentFlight.returnStops ?? 0) === 0 ? d.result.direct : d.result.oneStop}</em>
                </span>
                <CupertinoIcon className="row-chevron" name="chevronRight" size={15} />
              </button>

              <button type="button" className="native-row component-row" onClick={() => setSheet("makkah")}>
                <span className="native-icon"><CupertinoIcon name="building" size={18} /></span>
                <span className="native-row-copy">
                  <small>{d.result.makkah} · {currentQuote.makkahNights} {d.result.nights}</small>
                  <strong>{currentMakkah.name}</strong>
                  <em>{currentMakkah.rating} · {currentMakkah.distance} m {d.result.fromHaram}</em>
                </span>
                <CupertinoIcon className="row-chevron" name="chevronRight" size={15} />
              </button>

              <button type="button" className="native-row component-row" onClick={() => setSheet("madinah")}>
                <span className="native-icon"><CupertinoIcon name="building" size={18} /></span>
                <span className="native-row-copy">
                  <small>{d.result.madinah} · {currentQuote.madinahNights} {d.result.nights}</small>
                  <strong>{currentMadinah.name}</strong>
                  <em>{currentMadinah.rating} · {currentMadinah.distance} m {d.result.fromNabawi}</em>
                </span>
                <CupertinoIcon className="row-chevron" name="chevronRight" size={15} />
              </button>
            </div>

            <div className="service-strip">
              {[d.result.transfer, d.result.guide, d.result.voice, d.result.esim, d.result.care].map((item) => (
                <span key={item}><CupertinoIcon name="checkCircle" size={14} />{item}</span>
              ))}
            </div>

            <button type="button" className="ios-primary-action package-cta">
              <span>{d.result.select}</span>
            </button>
          </article>
        </section>
      )}

      <section className="experience-section" id="how">
        <article className="experience-card experience-dark">
          <div className="experience-head">
            <div>
              <p className="eyebrow light">{d.story.eyebrow}</p>
              <h2>{d.story.title}</h2>
            </div>
            <span className="experience-icon"><CupertinoIcon name="route" size={20} /></span>
          </div>
          <p>{d.story.text}</p>
          <div className="mini-status-track">
            <span className="mini-node active"><CupertinoIcon name="plane" size={13} /></span><i />
            <span className="mini-node active"><CupertinoIcon name="kaaba" size={13} /></span><i />
            <span className="mini-node"><CupertinoIcon name="mosque" size={13} /></span>
          </div>
          <div className="mini-status-labels"><span>{d.story.chip1}</span><span>{d.result.makkah}</span><span>{d.result.madinah}</span></div>
        </article>

        <article className="experience-card care-native-card" id="care">
          <div className="experience-head">
            <div>
              <p className="eyebrow">{d.care.eyebrow}</p>
              <h2>{d.care.title}</h2>
            </div>
            <span className="experience-icon light"><CupertinoIcon name="message" size={20} /></span>
          </div>
          <p>{d.care.text}</p>
          <div className="care-list native-group">
            <div className="native-row static-row"><span className="native-icon blue"><CupertinoIcon name="document" size={17} /></span><span className="native-row-copy"><strong>{d.result.flight}</strong><small>{d.story.chip1}</small></span><CupertinoIcon className="row-chevron" name="check" size={15} /></div>
            <div className="native-row static-row"><span className="native-icon green"><CupertinoIcon name="car" size={17} /></span><span className="native-row-copy"><strong>{d.result.transfer}</strong><small>{d.care.badge}</small></span><CupertinoIcon className="row-chevron" name="check" size={15} /></div>
            <div className="native-row static-row"><span className="native-icon purple"><CupertinoIcon name="message" size={17} /></span><span className="native-row-copy"><strong>{d.result.care}</strong><small>{d.result.guide} · {d.result.voice}</small></span><CupertinoIcon className="row-chevron" name="chevronRight" size={15} /></div>
          </div>
        </article>
      </section>

      <section className="trust-section">
        <p className="eyebrow">{d.trust.eyebrow}</p>
        <h2>{d.trust.title}</h2>
        <p>{d.trust.text}</p>
      </section>

      <footer className="site-footer">
        <div className="footer-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/iumrah-logo-wide.png" alt="iumrah Project" />
        </div>
        <p>{d.footer.line}</p>
        <span>© 2026 iumrah Project</span>
      </footer>

      <DateRangePicker
        key={`${searchPanel === "dates" ? "open" : "closed"}-${startDate}-${endDate}-${flexibleDays}`}
        open={searchPanel === "dates"}
        lang={lang}
        dictionary={d}
        startDate={startDate}
        endDate={endDate}
        flexibleDays={flexibleDays}
        onApply={(nextStart, nextEnd, nextFlexible) => {
          setStartDate(nextStart);
          setEndDate(nextEnd);
          setFlexibleDays(nextFlexible);
          invalidateJourney();
        }}
        onClose={() => setSearchPanel(null)}
      />

      <TravelersPicker
        open={searchPanel === "travelers"}
        dictionary={d}
        counts={travelers}
        onChange={(next) => {
          setTravelers(next);
          invalidateJourney();
        }}
        onClose={() => setSearchPanel(null)}
      />

      <div className={`bottom-sheet-layer ${sheet ? "is-open" : ""}`} aria-hidden={!sheet}>
        <button type="button" className="sheet-backdrop" onClick={() => setSheet(null)} aria-label="Close" />
        <div className="bottom-sheet">
          <div className="sheet-head">
            <div>
              <p className="eyebrow">CUSTOMIZE</p>
              <h3>{sheet === "flight" ? d.customize.flightTitle : sheet === "makkah" ? d.customize.makkahTitle : d.customize.madinahTitle}</h3>
            </div>
            <button type="button" className="cupertino-circle-button" onClick={() => setSheet(null)} aria-label="Close">
              <CupertinoIcon name="close" size={18} />
            </button>
          </div>

          <div className="option-list">
            {sheet === "flight" && journey && uniqueFlightOptions.map(([id, option]) => (
              <button key={id} type="button" className={currentSelections?.flight === id ? "option-card active" : "option-card"} onClick={() => updateSelection("flight", id)}>
                <span className="option-radio" />
                <span className="option-main"><small>{journey.originCode} → JED · MED → {journey.originCode}</small><strong>{option.name}</strong><em>{option.departure} — {option.arrival} · {option.stops === 0 && (option.returnStops ?? 0) === 0 ? d.result.direct : d.result.oneStop}</em>{option.evidenceStatus === "GROUNDED" ? <span className="evidence-note">{d.result.currentFound}</span> : null}</span>
                <span className={`option-price ${relativeDelta("flight", id) < 0 ? "save" : ""}`}>{deltaLabel(relativeDelta("flight", id))}</span>
              </button>
            ))}

            {sheet === "makkah" && filteredMakkahOptions.map(([id, option]) => (
              <button key={id} type="button" className={currentSelections?.makkah === id ? "option-card active" : "option-card"} onClick={() => updateSelection("makkah", id)}>
                <span className="option-radio" />
                <span className="option-main"><small>{option.stars}★ · {option.rating}{option.reviews ? ` · ${option.reviews.toLocaleString()}` : ""}</small><strong>{option.name}</strong><em>{option.distance} m {d.result.fromHaram}</em>{option.evidenceStatus === "GROUNDED" ? <span className="evidence-note">{d.result.currentFound}</span> : null}</span>
                <span className={`option-price ${relativeDelta("makkah", id) < 0 ? "save" : ""}`}>{deltaLabel(relativeDelta("makkah", id))}</span>
              </button>
            ))}

            {sheet === "madinah" && filteredMadinahOptions.map(([id, option]) => (
              <button key={id} type="button" className={currentSelections?.madinah === id ? "option-card active" : "option-card"} onClick={() => updateSelection("madinah", id)}>
                <span className="option-radio" />
                <span className="option-main"><small>{option.stars}★ · {option.rating}{option.reviews ? ` · ${option.reviews.toLocaleString()}` : ""}</small><strong>{option.name}</strong><em>{option.distance} m {d.result.fromNabawi}</em>{option.evidenceStatus === "GROUNDED" ? <span className="evidence-note">{d.result.currentFound}</span> : null}</span>
                <span className={`option-price ${relativeDelta("madinah", id) < 0 ? "save" : ""}`}>{deltaLabel(relativeDelta("madinah", id))}</span>
              </button>
            ))}
          </div>

          <div className="sheet-price-bar">
            <div><small>{d.result.total}</small><strong>{currentQuote ? formatMoney(currentQuote.totalPrice) : "—"}</strong></div>
            <button type="button" className="ios-primary-action ios-primary-action--compact" onClick={() => setSheet(null)}>
              {d.customize.close}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
