"use client";

import { useState } from "react";
import type { Airport } from "@/lib/airports/types";
import type {
  GeneratedJourney,
  HotelPreference,
  Language,
  PackageCustomization,
  PackageSelection,
  PackageServiceId,
  PlanId,
  RepricePlanInput,
  Travelers,
  TripInput,
} from "@/lib/domain";
import type { Copy } from "@/lib/i18n";
import { BedIcon, CalendarIcon, CheckIcon, ChevronIcon, PeopleIcon, PinIcon, PlaneIcon, SparkIcon } from "@/components/Icons";
import { DateSheet } from "@/components/DateSheet";
import { TravelerSheet } from "@/components/TravelerSheet";
import { PackageOptionSheet } from "@/components/PackageOptionSheet";
import { CustomizeTripSheet } from "@/components/CustomizeTripSheet";
import { AirportPickerSheet } from "@/components/AirportPickerSheet";

const planIds: PlanId[] = ["economy", "standard", "comfort", "luxury"];
const addDays = (date: string, days: number) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const initialDate = new Date();
initialDate.setUTCDate(initialDate.getUTCDate() + 10);
const INITIAL_START = initialDate.toISOString().slice(0, 10);
const INITIAL_END = addDays(INITIAL_START, 7);
const TAS: Airport = { iata: "TAS", icao: "UTTT", name: "Tashkent International Airport", city: "Tashkent", country: "Uzbekistan", countryCode: "UZ", region: "Tashkent", lat: 41.2579, lon: 69.2812, type: "large", score: 0, aliases: ["Toshkent", "Ташкент"] };

type OptionSheetKind = "flight" | "makkah" | "madinah";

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

function planLabel(id: PlanId, text: Copy) {
  if (id === "economy") return text.economy;
  if (id === "standard") return text.standard;
  if (id === "comfort") return text.comfort;
  return text.luxury;
}

function serviceLabel(id: PackageServiceId, text: Copy) {
  const labels: Record<PackageServiceId, string> = {
    flight: text.flight,
    makkahHotel: `${text.hotel} · ${text.makkah}`,
    madinahHotel: `${text.hotel} · ${text.madinah}`,
    visa: text.visa,
    meals: text.meals,
    transfer: text.transfer,
    accompaniment: text.accompaniment,
    ziyaratMakkah: `${text.ziyarat} · ${text.makkah}`,
    ziyaratMadinah: `${text.ziyarat} · ${text.madinah}`,
    care: text.care,
    esim: text.esim,
  };
  return labels[id];
}

export function Generator({ lang, text }: { lang: Language; text: Copy }) {
  const [origin, setOrigin] = useState<Airport>(TAS);
  const [airportOpen, setAirportOpen] = useState(false);
  const [input, setInput] = useState<TripInput>({
    from: "Tashkent",
    originCode: "TAS",
    startDate: INITIAL_START,
    endDate: INITIAL_END,
    flexibleDays: 0,
    hotelPreference: "4+",
    includeMadinah: true,
    travelers: { adults: 2, children: 0, infants: 0, rooms: 1 },
  });
  const [dateOpen, setDateOpen] = useState(false);
  const [travelerOpen, setTravelerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recalculating, setRecalculating] = useState(false);
  const [journey, setJourney] = useState<GeneratedJourney | null>(null);
  const [activePlan, setActivePlan] = useState<PlanId>("comfort");
  const [optionSheet, setOptionSheet] = useState<OptionSheetKind | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);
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
    setOptionSheet(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await response.json() as { journey?: GeneratedJourney; error?: string };
      if (!response.ok || !data.journey) throw new Error(data.error || "GENERATION_FAILED");

      const preferred: PlanId = input.hotelPreference === "5" ? "luxury" : input.hotelPreference === "any" ? "standard" : "comfort";
      setJourney(data.journey);
      setActivePlan(preferred);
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

  async function reprice(nextInput: TripInput, override?: Partial<Record<PlanId, RepricePlanInput>>) {
    if (!journey) return false;
    setRecalculating(true);
    setError(null);
    try {
      const plans = Object.fromEntries(planIds.map((id) => [id, override?.[id] ?? {
        selection: journey.plans[id].selection,
        customization: journey.plans[id].customization,
      }])) as Record<PlanId, RepricePlanInput>;

      const response = await fetch("/api/reprice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: nextInput, catalog: journey.catalog, plans }),
      });
      const data = await response.json() as { plans?: GeneratedJourney["plans"]; error?: string };
      if (!response.ok || !data.plans) throw new Error(data.error || "REPRICE_FAILED");

      setInput(nextInput);
      setJourney({ ...journey, input: nextInput, plans: data.plans });
      return true;
    } catch (cause) {
      setError(errorMessage(cause instanceof Error ? cause.message : "REPRICE_FAILED"));
      return false;
    } finally {
      setRecalculating(false);
    }
  }

  const selectedPlan = journey?.plans[activePlan] ?? null;
  const selection = selectedPlan?.selection ?? null;
  const selectedFlight = selection ? journey?.catalog.flights.find((item) => item.id === selection.flightId) ?? null : null;
  const selectedMakkah = selection ? journey?.catalog.makkahHotels.find((item) => item.id === selection.makkahHotelId) ?? null : null;
  const selectedMadinah = selection?.madinahHotelId ? journey?.catalog.madinahHotels.find((item) => item.id === selection.madinahHotelId) ?? null : null;

  const searchModeLabel = journey?.catalog.pricingMode === "search"
    ? text.liveResults
    : journey?.catalog.pricingMode === "mixed"
      ? text.mixedResults
      : text.estimateResults;

  async function chooseOption(id: string) {
    if (!selectedPlan || !selection || !optionSheet) return;
    const nextSelection: PackageSelection = optionSheet === "flight"
      ? { ...selection, flightId: id }
      : optionSheet === "makkah"
        ? { ...selection, makkahHotelId: id }
        : { ...selection, madinahHotelId: id };

    const ok = await reprice(input, {
      [activePlan]: { selection: nextSelection, customization: selectedPlan.customization },
    });
    if (ok) setOptionSheet(null);
  }

  async function applyCustomization(customization: PackageCustomization) {
    if (!selectedPlan) return;
    const ok = await reprice(input, {
      [activePlan]: { selection: selectedPlan.selection, customization },
    });
    if (ok) setCustomizeOpen(false);
  }

  async function addPilgrim() {
    if (input.travelers.adults >= 10) return;
    const adults = input.travelers.adults + 1;
    const bedOccupants = adults + input.travelers.children;
    const rooms = Math.max(input.travelers.rooms, Math.ceil(bedOccupants / 4));
    await reprice({ ...input, travelers: { ...input.travelers, adults, rooms } });
  }

  const previewLabels = [text.previewSolo, text.previewTwo, text.previewThree, text.previewFour];
  const currentSources = [...(selectedFlight?.evidence ?? []), ...(selectedMakkah?.evidence ?? []), ...(selectedMadinah?.evidence ?? [])];

  return <>
    <section id="build" className="builder-card">
      <p className="eyebrow">{text.cardEyebrow}</p><h2>{text.cardTitle}</h2>
      <div className="trip-group">
        <button className="trip-row" type="button" onClick={() => setAirportOpen(true)}><span className="row-icon"><PinIcon /></span><span className="row-copy"><small>{text.from}</small><strong>{origin.city || origin.name} ({origin.iata})</strong></span><ChevronIcon className="row-chevron" /></button>
        <button className="trip-row" type="button" onClick={() => setDateOpen(true)}><span className="row-icon"><CalendarIcon /></span><span className="row-copy"><small>{text.dates}</small><strong>{dateLabel}</strong></span><ChevronIcon className="row-chevron" /></button>
        <button className="trip-row" type="button" onClick={() => setTravelerOpen(true)}><span className="row-icon"><PeopleIcon /></span><span className="row-copy"><small>{text.pilgrims}</small><strong>{count} · {input.travelers.rooms} {text.rooms.toLowerCase()}</strong></span><ChevronIcon className="row-chevron" /></button>
      </div>

      <div className="hotel-block"><div className="field-label"><span>{text.route}</span><PinIcon /></div><div className="segment-control two"><button type="button" className={!input.includeMadinah ? "selected" : ""} onClick={() => setInput({ ...input, includeMadinah: false })}>{text.makkahOnly}</button><button type="button" className={input.includeMadinah ? "selected" : ""} onClick={() => setInput({ ...input, includeMadinah: true })}>{text.makkahMadinah}</button></div></div>
      <div className="hotel-block"><div className="field-label"><span>{text.hotel}</span><BedIcon /></div><div className="segment-control three">{(["any", "4+", "5"] as HotelPreference[]).map((value) => <button key={value} type="button" className={input.hotelPreference === value ? "selected" : ""} onClick={() => setInput({ ...input, hotelPreference: value })}>{value === "any" ? text.any : value === "4+" ? text.four : text.five}</button>)}</div></div>
      <button className="primary-button build-button" type="button" disabled={loading} onClick={generate}>{loading ? <><span className="spinner" />{text.searching}</> : <><SparkIcon />{text.build}</>}</button>
      {error && <p className="form-error" role="alert">{error}</p>}
      <p className="builder-note">{text.noGroup}</p>
    </section>

    {journey && selectedPlan && selection && <section id="results" className="results-section">
      <div className="section-heading"><p className="eyebrow">IUMRAH JOURNEY</p><h2>{text.results}</h2></div>
      <div className="plan-tabs four">{planIds.map((id) => <button key={id} type="button" className={activePlan === id ? "active" : ""} onClick={() => setActivePlan(id)}><span>{planLabel(id, text)}</span><strong>{money(journey.plans[id].perPilgrimUsd)}</strong></button>)}</div>

      <article className={`journey-card${recalculating ? " repricing" : ""}`}>
        <div className="price-hero"><div><p>{planLabel(activePlan, text)}</p><strong>{money(selectedPlan.perPilgrimUsd)}</strong><span>{text.perPilgrim}</span></div><div className="total-pill">{money(selectedPlan.totalUsd)} · {text.total}</div></div>

        <div className="research-state" data-mode={journey.catalog.pricingMode}><span className="research-dot" /><div><strong>{searchModeLabel}</strong><small>{journey.catalog.pricingNote}</small></div></div>

        <div className="journey-list package-summary-list">
          <div className="journey-row"><span className="color-icon blue"><PlaneIcon /></span><div><small>{text.flight}</small><strong>{selectedFlight?.airline ?? "—"}</strong><span>{selectedFlight?.outboundOrigin} → JED · {selectedFlight?.returnOrigin} → {selectedFlight?.returnDestination}</span></div><button type="button" className="change-link" onClick={() => setOptionSheet("flight")}>{text.change}</button></div>
          <div className="journey-row"><span className="color-icon purple"><BedIcon /></span><div><small>{text.makkah}</small><strong>{selectedMakkah?.name ?? "—"}</strong><span>{selectedMakkah?.stars}★{selectedMakkah?.distanceMeters ? ` · ${selectedMakkah.distanceMeters} m` : ""}</span></div><button type="button" className="change-link" onClick={() => setOptionSheet("makkah")}>{text.change}</button></div>
          {input.includeMadinah && <div className="journey-row"><span className="color-icon orange"><BedIcon /></span><div><small>{text.madinah}</small><strong>{selectedMadinah?.name ?? "—"}</strong><span>{selectedMadinah?.stars}★{selectedMadinah?.distanceMeters ? ` · ${selectedMadinah.distanceMeters} m` : ""}</span></div><button type="button" className="change-link" onClick={() => setOptionSheet("madinah")}>{text.change}</button></div>}
        </div>

        <div className="package-meta-grid">
          <div><small>{text.room}</small><strong>{selectedPlan.roomConfiguration.label}</strong></div>
          <div><small>{text.vehicle}</small><strong>{selectedPlan.vehicleConfiguration.vehicles} × {selectedPlan.vehicleConfiguration.type}</strong></div>
        </div>

        <section className="included-block">
          <h3>{text.included}</h3>
          <ul className="included-services included-services-list">{selectedPlan.includedServices.map((service) => <li key={service}><span className="included-check"><CheckIcon /></span><strong>{serviceLabel(service, text)}</strong></li>)}</ul>
          <p className="care-copy"><strong>{text.care}</strong>{text.careText}</p>
        </section>

        {(selectedPlan.partyPreviews.length > 0 || selectedPlan.groupSavingsUsd > 0) && <section className="together-card">
          <div className="together-heading"><div><small>IUMRAH SHARED COST</small><h3>{text.togetherTitle}</h3></div><PeopleIcon /></div>
          <p>{text.togetherText}</p>
          {selectedPlan.partyPreviews.length > 0 && <div className="party-preview-grid">{selectedPlan.partyPreviews.map((preview, index) => <div key={preview.travellers} className={preview.travellers === count ? "current" : ""}><small>{previewLabels[index]}</small><strong>{money(preview.perPilgrimUsd)}</strong><span>{text.perPilgrim}</span></div>)}</div>}
          {selectedPlan.groupSavingsUsd > 0 && <div className="savings-line"><strong>{text.savingsPrefix} {money(selectedPlan.groupSavingsUsd)}</strong><span>{text.savingsSuffix}</span></div>}
          <button className="secondary-cta" type="button" disabled={recalculating || input.travelers.adults >= 10} onClick={addPilgrim}>{recalculating ? text.recalculating : text.addPilgrim}</button>
        </section>}

        <button className="customize-cta" type="button" onClick={() => setCustomizeOpen(true)} disabled={recalculating}><SparkIcon />{text.customize}<ChevronIcon /></button>

        {currentSources.length > 0 && <details className="sources"><summary>{text.sources}</summary><div>{currentSources.slice(0, 8).map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer"><span>{source.title}</span><small>{text.verified}</small></a>)}</div></details>}
        {recalculating && <div className="reprice-mask"><span className="spinner" /><strong>{text.recalculating}</strong></div>}
      </article>
    </section>}

    {dateOpen && <DateSheet lang={lang} from={input.from} startDate={input.startDate} endDate={input.endDate} flexibleDays={input.flexibleDays} onChange={(value) => setInput({ ...input, ...value })} onClose={() => setDateOpen(false)} />}
    {travelerOpen && <TravelerSheet lang={lang} from={input.from} dateLabel={dateLabel} value={input.travelers} onChange={(travelers: Travelers) => setInput({ ...input, travelers })} onClose={() => setTravelerOpen(false)} />}
    {airportOpen && <AirportPickerSheet open title={text.from} initialText={origin.city} onClose={() => setAirportOpen(false)} onSelect={(airport) => { setOrigin(airport); setInput({ ...input, from: airport.city || airport.name, originCode: airport.iata }); setAirportOpen(false); }} />}

    {journey && selectedPlan && selection && optionSheet && <PackageOptionSheet
      kind={optionSheet}
      journey={journey}
      selection={selection}
      quotes={optionSheet === "flight" ? selectedPlan.alternativeQuotes.flights : optionSheet === "makkah" ? selectedPlan.alternativeQuotes.makkahHotels : selectedPlan.alternativeQuotes.madinahHotels}
      text={text}
      busy={recalculating}
      onChoose={chooseOption}
      onClose={() => setOptionSheet(null)}
    />}

    {selectedPlan && customizeOpen && <CustomizeTripSheet
      value={selectedPlan.customization}
      includeMadinah={input.includeMadinah}
      text={text}
      busy={recalculating}
      onApply={applyCustomization}
      onClose={() => setCustomizeOpen(false)}
    />}
  </>;
}
