"use client";

import { useState, type ChangeEvent } from "react";
import type { GeneratedJourney, HotelPreference, Language, PlanId, Travelers, TripInput } from "@/lib/domain";
import type { Copy } from "@/lib/i18n";
import {
  ArrowUpRightIcon,
  BedIcon,
  CalendarIcon,
  CheckIcon,
  ChevronIcon,
  PeopleIcon,
  PinIcon,
  PlaneIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparkIcon,
} from "@/components/Icons";
import { DateSheet } from "@/components/DateSheet";
import { TravelerSheet } from "@/components/TravelerSheet";

const planIds: PlanId[] = ["economy", "comfort", "signature"];
const addDays = (date: string, days: number) => { const d = new Date(`${date}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };
const initialDate = new Date();
initialDate.setUTCDate(initialDate.getUTCDate() + 10);
const INITIAL_START = initialDate.toISOString().slice(0, 10);
const INITIAL_END = addDays(INITIAL_START, 7);

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function humanDate(iso: string, lang: Language) {
  try {
    return new Intl.DateTimeFormat(lang === "uz-cyrl" ? "uz-Cyrl-UZ" : lang === "uz" ? "uz-Latn-UZ" : lang, { day: "numeric", month: "short" }).format(new Date(`${iso}T00:00:00Z`));
  } catch {
    return iso;
  }
}

function planName(id: PlanId, text: Copy) {
  return id === "economy" ? text.economy : id === "comfort" ? text.comfort : text.signature;
}

export function Generator({ lang, text }: { lang: Language; text: Copy }) {
  const [input, setInput] = useState<TripInput>({ from: "Tashkent", startDate: INITIAL_START, endDate: INITIAL_END, flexibleDays: 0, hotelPreference: "4+", travelers: { adults: 2, children: 0, infants: 0, rooms: 1 } });
  const [dateOpen, setDateOpen] = useState(false);
  const [travelerOpen, setTravelerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [journey, setJourney] = useState<GeneratedJourney | null>(null);
  const [activePlan, setActivePlan] = useState<PlanId>("comfort");
  const [error, setError] = useState<string | null>(null);

  const count = input.travelers.adults + input.travelers.children + input.travelers.infants;
  const errorMessage = (code: string) => code === "GEMINI_AUTH" || code === "GEMINI_NOT_CONFIGURED" ? text.errorAuth : code === "TAVILY_AUTH" ? text.errorSearchAuth : code === "GEMINI_RATE_LIMIT" || code === "TAVILY_RATE_LIMIT" || code === "TAVILY_LIMIT" ? text.errorRate : code === "NO_VERIFIED_RESULTS" ? text.errorEvidence : text.errorGeneric;

  async function generate() {
    setLoading(true);
    setError(null);
    setJourney(null);
    try {
      const response = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
      const data = await response.json() as { journey?: GeneratedJourney; error?: string };
      if (!response.ok || !data.journey) throw new Error(data.error || "GENERATION_FAILED");
      setJourney(data.journey);
      setActivePlan("comfort");
      requestAnimationFrame(() => document.getElementById("results")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
    } catch (cause) {
      setError(errorMessage(cause instanceof Error ? cause.message : "GENERATION_FAILED"));
    } finally {
      setLoading(false);
    }
  }

  const selected = journey?.plans[activePlan];
  const selectedFlight = selected ? journey?.catalog.flights.find((x) => x.id === selected.selection.flightId) : null;
  const selectedMakkah = selected ? journey?.catalog.makkahHotels.find((x) => x.id === selected.selection.makkahHotelId) : null;
  const selectedMadinah = selected ? journey?.catalog.madinahHotels.find((x) => x.id === selected.selection.madinahHotelId) : null;

  return <>
    <section id="build" className="builder-shell">
      <div className="builder-heading">
        <div>
          <div className="builder-badge"><SparkIcon />{text.cardEyebrow}</div>
          <h2>{text.cardTitle}</h2>
        </div>
        <div className="builder-trust"><ShieldCheckIcon /><span>{text.livePublicSources}</span></div>
      </div>

      <div className="search-dock">
        <label className="search-field origin-field">
          <span className="search-field-icon"><PinIcon /></span>
          <span className="search-field-copy">
            <small>{text.from}</small>
            <input value={input.from} onChange={(event: ChangeEvent<HTMLInputElement>) => setInput({ ...input, from: event.target.value })} aria-label={text.from} />
          </span>
        </label>

        <button className="search-field" type="button" onClick={() => setDateOpen(true)}>
          <span className="search-field-icon"><CalendarIcon /></span>
          <span className="search-field-copy">
            <small>{text.dates}</small>
            <strong>{humanDate(input.startDate, lang)} — {humanDate(input.endDate, lang)}{input.flexibleDays ? ` · ±${input.flexibleDays}` : ""}</strong>
          </span>
          <ChevronIcon className="search-chevron" />
        </button>

        <button className="search-field" type="button" onClick={() => setTravelerOpen(true)}>
          <span className="search-field-icon"><PeopleIcon /></span>
          <span className="search-field-copy">
            <small>{text.pilgrims}</small>
            <strong>{count} · {input.travelers.rooms} {text.rooms.toLowerCase()}</strong>
          </span>
          <ChevronIcon className="search-chevron" />
        </button>

        <button className="search-button" type="button" disabled={loading} onClick={generate} aria-label={text.build}>
          {loading ? <span className="spinner" /> : <SearchIcon />}
          <span>{loading ? text.searching : text.build}</span>
        </button>
      </div>

      <div className="filter-row">
        <span className="filter-label"><BedIcon />{text.hotel}</span>
        <div className="filter-chips">
          {(["any", "4+", "5"] as HotelPreference[]).map((value) => (
            <button key={value} type="button" className={input.hotelPreference === value ? "selected" : ""} onClick={() => setInput({ ...input, hotelPreference: value })}>
              {value === "any" ? text.any : value === "4+" ? text.four : text.five}
            </button>
          ))}
        </div>
        <span className="builder-note">{text.noGroup}</span>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}
    </section>

    {journey && selected && <section id="results" className="results-section">
      <div className="results-heading">
        <div><p className="section-label">IUMRAH JOURNEY</p><h2>{text.results}</h2></div>
        <span className="results-status"><span className="status-dot" />{text.livePackage}</span>
      </div>

      <div className="plan-grid">
        {planIds.map((id) => (
          <button key={id} type="button" className={`plan-card ${activePlan === id ? "active" : ""}`} onClick={() => setActivePlan(id)}>
            <span className="plan-card-top"><span>{planName(id, text)}</span>{id === "comfort" && <small>{text.popular}</small>}</span>
            <strong>{money(journey.plans[id].perPilgrimUsd)}</strong>
            <span className="plan-card-bottom">{text.perPilgrim}<ChevronIcon /></span>
          </button>
        ))}
      </div>

      <article className="journey-panel">
        <div className="journey-summary">
          <div className="journey-summary-copy">
            <span className="summary-label">{planName(activePlan, text)}</span>
            <strong>{money(selected.perPilgrimUsd)}</strong>
            <span>{text.perPilgrim}</span>
          </div>
          <div className="summary-total"><small>{text.total}</small><strong>{money(selected.totalUsd)}</strong></div>
        </div>

        <div className="journey-layout">
          <div className="journey-timeline">
            <div className="timeline-row">
              <span className="timeline-icon blue"><PlaneIcon /></span>
              <div><small>{text.flight}</small><strong>{selectedFlight?.airline || "—"}</strong><span>{selectedFlight?.outboundOrigin} → JED · MED → {selectedFlight?.returnDestination}</span></div>
              <span className="verified-check"><CheckIcon /></span>
            </div>
            <div className="timeline-row">
              <span className="timeline-icon sand"><BedIcon /></span>
              <div><small>{text.makkah}</small><strong>{selectedMakkah?.name || "—"}</strong><span>{selectedMakkah?.stars}★{selectedMakkah?.distanceMeters ? ` · ${selectedMakkah.distanceMeters} m` : ""}</span></div>
              <span className="verified-check"><CheckIcon /></span>
            </div>
            <div className="timeline-row">
              <span className="timeline-icon mint"><BedIcon /></span>
              <div><small>{text.madinah}</small><strong>{selectedMadinah?.name || "—"}</strong><span>{selectedMadinah?.stars}★{selectedMadinah?.distanceMeters ? ` · ${selectedMadinah.distanceMeters} m` : ""}</span></div>
              <span className="verified-check"><CheckIcon /></span>
            </div>
          </div>

          <aside className="package-aside">
            <div className="aside-head"><span>{text.included}</span><ShieldCheckIcon /></div>
            <div className="included-list">
              <span><CheckIcon />Transfer</span>
              <span><CheckIcon />Voice Guide</span>
              <span><CheckIcon />eSIM</span>
              <span><CheckIcon />24/7 Care</span>
            </div>
          </aside>
        </div>

        <details className="sources">
          <summary><span><ShieldCheckIcon />{text.sources}</span><ChevronIcon /></summary>
          <div className="source-grid">
            {[...(selectedFlight?.evidence ?? []), ...(selectedMakkah?.evidence ?? []), ...(selectedMadinah?.evidence ?? [])].slice(0, 8).map((source) => (
              <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                <div><strong>{source.title}</strong><small>{text.verified}</small></div>
                <ArrowUpRightIcon />
              </a>
            ))}
          </div>
        </details>
      </article>
    </section>}

    <DateSheet open={dateOpen} text={text} startDate={input.startDate} endDate={input.endDate} flexibleDays={input.flexibleDays} onChange={(value) => setInput({ ...input, ...value })} onClose={() => setDateOpen(false)} />
    <TravelerSheet open={travelerOpen} text={text} value={input.travelers} onChange={(travelers: Travelers) => setInput({ ...input, travelers })} onClose={() => setTravelerOpen(false)} />
  </>;
}
