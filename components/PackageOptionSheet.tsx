/* eslint-disable @next/next/no-img-element */
"use client";

import type { AlternativeQuote, GeneratedJourney, PackageSelection } from "@/lib/domain";
import type { Copy } from "@/lib/i18n";
import { BedIcon, CheckIcon, PlaneIcon } from "@/components/Icons";

type Kind = "flight" | "makkah" | "madinah";

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function deltaLabel(delta: number) {
  if (delta === 0) return "±$0";
  const sign = delta > 0 ? "+" : "−";
  return `${sign}${money(Math.abs(delta))}`;
}

export function PackageOptionSheet({
  kind,
  journey,
  selection,
  quotes,
  text,
  busy,
  onChoose,
  onClose,
}: {
  kind: Kind;
  journey: GeneratedJourney;
  selection: PackageSelection;
  quotes: AlternativeQuote[];
  text: Copy;
  busy: boolean;
  onChoose: (id: string) => void;
  onClose: () => void;
}) {
  const title = kind === "flight" ? text.chooseFlight : kind === "makkah" ? text.chooseMakkah : text.chooseMadinah;
  const quoteMap = new Map(quotes.map((quote) => [quote.id, quote]));
  const selectedId = kind === "flight" ? selection.flightId : kind === "makkah" ? selection.makkahHotelId : selection.madinahHotelId;
  const selectedQuote = selectedId ? quoteMap.get(selectedId) : undefined;

  const items = kind === "flight"
    ? journey.catalog.flights.slice(0, 10).map((flight) => ({
        id: flight.id,
        verified: flight.evidence.length > 0,
        title: flight.evidence.length > 0 ? flight.airline : text.estimatedFlight,
        subtitle: `${flight.outboundOrigin} → ${flight.outboundDestination} · ${flight.returnOrigin} → ${flight.returnDestination}`,
        meta: [
          (flight.outboundStops + flight.returnStops) === 0 ? text.direct : `${flight.outboundStops + flight.returnStops} ${text.stops}`,
          flight.outboundDepartureTime && flight.outboundArrivalTime ? `${flight.outboundDepartureTime}–${flight.outboundArrivalTime}` : "",
          flight.outboundDuration ?? "",
        ].filter(Boolean).join(" · "),
        imageUrl: flight.logoUrl ?? null,
        icon: <PlaneIcon />,
      }))
    : (kind === "makkah" ? journey.catalog.makkahHotels : journey.catalog.madinahHotels).slice(0, 10).map((hotel) => ({
        id: hotel.id,
        verified: hotel.evidence.length > 0,
        title: hotel.evidence.length > 0 ? hotel.name : `${text.estimatedHotel} · ${hotel.stars}★`,
        subtitle: `${hotel.stars}★${hotel.rating ? ` · ${hotel.rating.toFixed(1)}` : ""}`,
        meta: hotel.distanceMeters ? `${hotel.distanceMeters} m` : "",
        imageUrl: hotel.imageUrl ?? null,
        icon: <BedIcon />,
      }));

  return <div className="package-sheet-overlay" role="dialog" aria-modal="true" aria-label={title}>
    <button className="package-sheet-scrim" type="button" onClick={busy ? undefined : onClose} aria-label={text.close} />
    <section className="package-sheet package-sheet-rich">
      <div className="sheet-handle" />
      <header className="package-sheet-header">
        <div><small>IUMRAH</small><h2>{title}</h2><p>{items.length} {text.results.toLowerCase()}</p></div>
        <button type="button" onClick={onClose} disabled={busy}>{text.close}</button>
      </header>
      <div className="package-option-list rich-list">
        {items.map((item) => {
          const quote = quoteMap.get(item.id);
          const selected = item.id === selectedId;
          const delta = quote && selectedQuote ? quote.perPilgrimUsd - selectedQuote.perPilgrimUsd : 0;
          return <button key={item.id} className={`package-option-row rich${selected ? " selected" : ""}`} type="button" disabled={busy} onClick={() => onChoose(item.id)}>
            <span className={`package-option-media ${kind === "flight" ? "airline" : "hotel"}`}>
              <span className={`package-option-icon ${kind === "flight" ? "blue" : kind === "makkah" ? "purple" : "orange"}`}>{item.icon}</span>
              {item.imageUrl ? <img src={item.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" /> : null}
            </span>
            <span className="package-option-copy">
              <span className="package-option-badges"><em>{item.verified ? text.found : text.estimate}</em>{selected ? <i><CheckIcon /></i> : null}</span>
              <strong>{item.title}</strong>
              <small>{item.subtitle}{item.meta ? ` · ${item.meta}` : ""}</small>
            </span>
            <span className={`package-delta${delta < 0 ? " lower" : delta > 0 ? " higher" : " selected"}`}>
              <b>{selected ? text.optionIncluded : deltaLabel(delta)}</b>
              {!selected ? <small>{text.packageDelta}</small> : null}
            </span>
          </button>;
        })}
      </div>
      {busy ? <div className="sheet-repricing"><span className="spinner" />{text.recalculating}</div> : null}
    </section>
  </div>;
}
