/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import type { AlternativeQuote, GeneratedJourney, PackageSelection } from "@/lib/domain";
import type { Copy } from "@/lib/i18n";

type Kind = "flight" | "makkah" | "madinah";

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function deltaLabel(delta: number) {
  if (Math.abs(delta) < 0.5) return "±$0";
  const sign = delta > 0 ? "+" : "−";
  return `${sign}${money(Math.abs(delta))}`;
}

function initials(value: string) {
  const words = value.split(/[\s/]+/).filter(Boolean);
  return words.slice(0, 2).map((word) => word[0]?.toUpperCase() ?? "").join("") || "AIR";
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
  const requestedStars = Number(journey.input.hotelPreference);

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
        fallback: initials(flight.airline),
      }))
    : (kind === "makkah" ? journey.catalog.makkahHotels : journey.catalog.madinahHotels)
        .filter((hotel) => hotel.stars === requestedStars)
        .slice(0, 10)
        .map((hotel) => ({
          id: hotel.id,
          verified: hotel.evidence.length > 0,
          title: hotel.evidence.length > 0 ? hotel.name : hotel.name,
          subtitle: `${hotel.stars}★${hotel.rating ? ` · ${hotel.rating.toFixed(1)}` : ""}`,
          meta: hotel.distanceMeters ? `${hotel.distanceMeters} m` : "",
          imageUrl: hotel.imageUrl ?? null,
          fallback: `${hotel.stars}★`,
        }));

  const [pendingId, setPendingId] = useState(selectedId ?? items[0]?.id ?? "");
  const pendingQuote = pendingId ? quoteMap.get(pendingId) : undefined;
  const pendingDelta = pendingQuote && selectedQuote ? pendingQuote.perPilgrimUsd - selectedQuote.perPilgrimUsd : 0;
  const noChange = pendingId === selectedId;

  return <div className="package-sheet-overlay package-sheet-v13-overlay" role="dialog" aria-modal="true" aria-label={title}>
    <button className="package-sheet-scrim" type="button" onClick={busy ? undefined : onClose} aria-label={text.close} />
    <section className="package-sheet package-sheet-rich package-sheet-v13">
      <div className="sheet-handle" />
      <header className="package-sheet-header package-sheet-v13-header">
        <div>
          <small>IUMRAH</small>
          <h2>{title}</h2>
          <p>{kind === "flight" ? `${items.length} ${text.results.toLowerCase()}` : `${requestedStars}★ · ${items.length} ${text.results.toLowerCase()}`}</p>
        </div>
        <button className="package-sheet-close-v13" type="button" onClick={onClose} disabled={busy} aria-label={text.close}>×</button>
      </header>

      <div className="package-option-list package-option-list-v13">
        {items.map((item) => {
          const quote = quoteMap.get(item.id);
          const chosen = item.id === pendingId;
          const delta = quote && selectedQuote ? quote.perPilgrimUsd - selectedQuote.perPilgrimUsd : 0;
          return <button
            key={item.id}
            className={`package-option-row-v13${chosen ? " selected" : ""}`}
            type="button"
            disabled={busy}
            aria-pressed={chosen}
            onClick={() => setPendingId(item.id)}
          >
            <span className="package-option-media-v13">
              {item.imageUrl
                ? <img src={item.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" />
                : <span className="package-option-fallback-v13">{item.fallback}</span>}
            </span>

            <span className="package-option-copy-v13">
              <span className="package-option-badges-v13">
                <em>{item.verified ? text.found : text.estimate}</em>
                {item.id === selectedId ? <i>{text.optionIncluded}</i> : null}
              </span>
              <strong>{item.title}</strong>
              <small>{item.subtitle}</small>
              {item.meta ? <span>{item.meta}</span> : null}
            </span>

            <span className="package-option-side-v13">
              <span className={`package-option-radio-v13${chosen ? " selected" : ""}`}>{chosen ? "✓" : ""}</span>
              <b className={delta < 0 ? "lower" : delta > 0 ? "higher" : ""}>{deltaLabel(delta)}</b>
            </span>
          </button>;
        })}
      </div>

      <footer className="package-sheet-confirm-v13">
        <div className="package-sheet-delta-v13">
          <small>{text.packageDelta}</small>
          <strong className={pendingDelta < 0 ? "lower" : pendingDelta > 0 ? "higher" : ""}>{deltaLabel(pendingDelta)}</strong>
        </div>
        <button
          type="button"
          className="package-sheet-confirm-button-v13"
          disabled={busy || !pendingId || noChange}
          onClick={() => pendingId && onChoose(pendingId)}
        >
          {busy ? text.recalculating : noChange ? text.optionIncluded : text.confirmChoice}
        </button>
      </footer>

      {busy ? <div className="sheet-repricing"><span className="spinner" />{text.recalculating}</div> : null}
    </section>
  </div>;
}
