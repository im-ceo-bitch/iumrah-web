"use client";

import { useState, type ChangeEvent } from "react";
import type { GeneratedJourney, HotelPreference, Language, PlanId, Travelers, TripInput } from "@/lib/domain";
import type { Copy } from "@/lib/i18n";
import { BedIcon, CalendarIcon, CheckIcon, ChevronIcon, PeopleIcon, PinIcon, PlaneIcon, SparkIcon } from "@/components/Icons";
import { DateSheet } from "@/components/DateSheet";
import { TravelerSheet } from "@/components/TravelerSheet";

const planIds: PlanId[] = ["economy", "comfort", "signature"];
const addDays = (date: string, days: number) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const initialDate = new Date();
initialDate.setUTCDate(initialDate.getUTCDate() + 10);
const INITIAL_START = initialDate.toISOString().slice(0, 10);
const INITIAL_END = addDays(INITIAL_START, 7);

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function localeFor(lang: Language) {
  return lang === "uz-cyrl" ? "uz-Cyrl-UZ" : lang === "uz" ? "uz-Latn-UZ" : lang;
}

function humanDate(iso: string, lang: Language) {
  try {
    return new Intl.DateTimeFormat(localeFor(lang), { day: "numeric", month: "short" }).format(new Date(`${iso}T00:00:00Z`));
  } catch {
    return iso;
  }
}

export function Generator({ lang, text }: { lang: Language; text: Copy }) {
  const [input, setInput] = useState<TripInput>({
    from: "Tashkent",
    startDate: INITIAL_START,
    endDate: INITIAL_END,
    flexibleDays: 0,
    hotelPreference: "4+",
    travelers: { adults: 2, children: 0, infants: 0, rooms: 1 },
  });
  const [dateOpen, setDateOpen] = useState(false);
  const [travelerOpen, setTravelerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [journey, setJourney] = useState<GeneratedJourney | null>(null);
  const [activePlan, setActivePlan] = useState<PlanId>("comfort");
  const [error, setError] = useState<string | null>(null);

  const count = input.travelers.adults + input.travelers.children + input.travelers.infants;
  const dateLabel = `${humanDate(input.startDate, lang)} — ${humanDate(input.endDate, lang)}${input.flexibleDays ? ` · ±${input.flexibleDays}` : ""}`;

  const errorMessage = (code: string) =>
    code === "GEMINI_AUTH" || code === "GEMINI_NOT_CONFIGURED"
      ? text.errorAuth
      : code === "GEMINI_RATE_LIMIT"
        ? text.errorRate
        : code === "NO_VERIFIED_RESULTS"
          ? text.errorEvidence
          : text.errorGeneric;

  async function generate() {
    setLoading(true);
    setError(null);
    setJourney(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await response.json() as { journey?: GeneratedJourney; error?: string };
      if (!response.ok || !data.journey) throw new Error(data.error || "GENERATION_FAILED");

      setJourney(data.journey);
      setActivePlan("comfort");
      requestAnimationFrame(() =>
        document.getElementById("results")?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "start",
        }),
      );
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
    <section id="build" className="builder-card">
      <p className="eyebrow">{text.cardEyebrow}</p><h2>{text.cardTitle}</h2>
      <div className="trip-group">
        <label className="trip-row"><span className="row-icon"><PinIcon /></span><span className="row-copy"><small>{text.from}</small><input value={input.from} onChange={(event: ChangeEvent<HTMLInputElement>) => setInput({ ...input, from: event.target.value })} /></span></label>
        <button className="trip-row" type="button" onClick={() => setDateOpen(true)}><span className="row-icon"><CalendarIcon /></span><span className="row-copy"><small>{text.dates}</small><strong>{dateLabel}</strong></span><ChevronIcon className="row-chevron" /></button>
        <button className="trip-row" type="button" onClick={() => setTravelerOpen(true)}><span className="row-icon"><PeopleIcon /></span><span className="row-copy"><small>{text.pilgrims}</small><strong>{count} · {input.travelers.rooms} {text.rooms.toLowerCase()}</strong></span><ChevronIcon className="row-chevron" /></button>
      </div>
      <div className="hotel-block"><div className="field-label"><span>{text.hotel}</span><BedIcon /></div><div className="segment-control three">{(["any", "4+", "5"] as HotelPreference[]).map((value) => <button key={value} type="button" className={input.hotelPreference === value ? "selected" : ""} onClick={() => setInput({ ...input, hotelPreference: value })}>{value === "any" ? text.any : value === "4+" ? text.four : text.five}</button>)}</div></div>
      <button className="primary-button build-button" type="button" disabled={loading} onClick={generate}>{loading ? <><span className="spinner" />{text.searching}</> : <><SparkIcon />{text.build}</>}</button>
      {error && <p className="form-error" role="alert">{error}</p>}
      <p className="builder-note">{text.noGroup}</p>
    </section>

    {journey && selected && <section id="results" className="results-section">
      <div className="section-heading"><p className="eyebrow">IUMRAH JOURNEY</p><h2>{text.results}</h2></div>
      <div className="plan-tabs">{planIds.map((id) => <button key={id} type="button" className={activePlan === id ? "active" : ""} onClick={() => setActivePlan(id)}><span>{id === "economy" ? text.economy : id === "comfort" ? text.comfort : text.signature}</span><strong>{money(journey.plans[id].perPilgrimUsd)}</strong></button>)}</div>
      <article className="journey-card">
        <div className="price-hero"><div><p>{activePlan === "economy" ? text.economy : activePlan === "comfort" ? text.comfort : text.signature}</p><strong>{money(selected.perPilgrimUsd)}</strong><span>{text.perPilgrim}</span></div><div className="total-pill">{money(selected.totalUsd)} · {text.total}</div></div>
        <div className="journey-list">
          <div className="journey-row"><span className="color-icon blue"><PlaneIcon /></span><div><small>{text.flight}</small><strong>{selectedFlight?.airline ?? "—"}</strong><span>{selectedFlight?.outboundOrigin} → JED · MED → {selectedFlight?.returnDestination}</span></div><CheckIcon /></div>
          <div className="journey-row"><span className="color-icon purple"><BedIcon /></span><div><small>{text.makkah}</small><strong>{selectedMakkah?.name ?? "—"}</strong><span>{selectedMakkah?.stars}★{selectedMakkah?.distanceMeters ? ` · ${selectedMakkah.distanceMeters} m` : ""}</span></div><CheckIcon /></div>
          <div className="journey-row"><span className="color-icon orange"><BedIcon /></span><div><small>{text.madinah}</small><strong>{selectedMadinah?.name ?? "—"}</strong><span>{selectedMadinah?.stars}★{selectedMadinah?.distanceMeters ? ` · ${selectedMadinah.distanceMeters} m` : ""}</span></div><CheckIcon /></div>
        </div>
        <div className="included-strip"><span>Transfer</span><span>Voice Guide</span><span>eSIM</span><span>Care</span></div>
        {journey.catalog.pricingMode !== "estimate" && <details className="sources"><summary>{text.sources}</summary><div>{[...(selectedFlight?.evidence ?? []), ...(selectedMakkah?.evidence ?? []), ...(selectedMadinah?.evidence ?? [])].slice(0, 8).map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer"><span>{source.title}</span><small>{text.verified}</small></a>)}</div></details>}
      </article>
    </section>}

    {dateOpen && <DateSheet lang={lang} from={input.from} startDate={input.startDate} endDate={input.endDate} flexibleDays={input.flexibleDays} onChange={(value) => setInput({ ...input, ...value })} onClose={() => setDateOpen(false)} />}
    {travelerOpen && <TravelerSheet lang={lang} from={input.from} dateLabel={dateLabel} value={input.travelers} onChange={(travelers: Travelers) => setInput({ ...input, travelers })} onClose={() => setTravelerOpen(false)} />}
  </>;
}
