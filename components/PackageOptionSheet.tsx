/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import type { AlternativeQuote, GeneratedJourney, PackageSelection } from "@/lib/domain";
import type { Copy } from "@/lib/i18n";
import { PRICING_CONFIG } from "@/lib/pricing/config";

type Kind = "flight" | "makkah" | "madinah";

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}
function toUsd(value: number, currency: "USD" | "SAR") { return currency === "SAR" ? value / 3.75 : value; }
function deltaLabel(delta: number) {
  const rounded = Math.round(delta / 5) * 5;
  if (Math.abs(rounded) < 2.5) return "±$0";
  return `${rounded > 0 ? "+" : "−"}${money(Math.abs(rounded))}`;
}
function initials(value: string) {
  const words = value.split(/[\s/]+/).filter(Boolean);
  return words.slice(0, 2).map((word) => word[0]?.toUpperCase() ?? "").join("") || "AIR";
}

export function PackageOptionSheet({ kind, journey, selection, quotes: _quotes, text, busy, onChoose, onClose }: {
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
  const selectedId = kind === "flight" ? selection.flightId : kind === "makkah" ? selection.makkahHotelId : selection.madinahHotelId;
  const requestedStars = Number(journey.input.hotelPreference);
  const count = Math.max(1, journey.input.travelers.adults + journey.input.travelers.children + journey.input.travelers.infants);
  const rooms = Math.max(1, journey.input.travelers.rooms);
  const priceFactor = (1 + PRICING_CONFIG.packageMarkupRate) / (1 - PRICING_CONFIG.paymentFeeRate);

  const selectedFlight = journey.catalog.flights.find((item) => item.id === selectedId) ?? null;
  const hotels = kind === "makkah" ? journey.catalog.makkahHotels : journey.catalog.madinahHotels;
  const selectedHotel = kind === "flight" ? null : hotels.find((item) => item.id === selectedId) ?? null;

  function componentDelta(id: string) {
    if (kind === "flight") {
      const candidate = journey.catalog.flights.find((item) => item.id === id);
      if (!candidate || !selectedFlight) return 0;
      const candidateFare = toUsd(candidate.outboundPrice, candidate.outboundCurrency) + toUsd(candidate.returnPrice, candidate.returnCurrency);
      const selectedFare = toUsd(selectedFlight.outboundPrice, selectedFlight.outboundCurrency) + toUsd(selectedFlight.returnPrice, selectedFlight.returnCurrency);
      return (candidateFare - selectedFare) * priceFactor;
    }
    const candidate = hotels.find((item) => item.id === id);
    if (!candidate || !selectedHotel) return 0;
    const candidateRoom = toUsd(candidate.totalPrice, candidate.currency);
    const selectedRoom = toUsd(selectedHotel.totalPrice, selectedHotel.currency);
    return ((candidateRoom - selectedRoom) * rooms / count) * priceFactor;
  }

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
    : hotels.filter((hotel) => hotel.stars === requestedStars).slice(0, 10).map((hotel, index) => ({
        id: hotel.id,
        verified: hotel.evidence.length > 0,
        title: hotel.evidence.length > 0 ? hotel.name : `${text.estimatedHotel} · ${index + 1}`,
        subtitle: `${hotel.stars}★${hotel.rating ? ` · ${hotel.rating.toFixed(1)}` : ""}`,
        meta: hotel.distanceMeters ? `${Math.round(hotel.distanceMeters)} m` : "",
        imageUrl: hotel.imageUrl ?? null,
        fallback: `${hotel.stars}★`,
      }));

  const [pendingId, setPendingId] = useState(selectedId ?? items[0]?.id ?? "");
  const pendingDelta = pendingId ? componentDelta(pendingId) : 0;
  const noChange = pendingId === selectedId;

  return <div className="package-sheet-overlay package-sheet-v14-overlay" role="dialog" aria-modal="true" aria-label={title}>
    <button className="package-sheet-scrim" type="button" onClick={busy ? undefined : onClose} aria-label={text.close} />
    <section className="package-sheet package-sheet-v14">
      <div className="sheet-handle" />
      <header className="package-sheet-v14-header">
        <div><small>IUMRAH</small><h2>{title}</h2><p>{kind === "flight" ? `${items.length} ${text.results.toLowerCase()}` : `${requestedStars}★ · ${items.length} ${text.results.toLowerCase()}`}</p></div>
        <button className="package-sheet-v14-close" type="button" onClick={onClose} disabled={busy} aria-label={text.close}>×</button>
      </header>

      <div className="package-option-list-v14">
        {items.map((item) => {
          const chosen = item.id === pendingId;
          const delta = componentDelta(item.id);
          return <button key={item.id} className={`package-option-card-v14${chosen ? " selected" : ""}`} type="button" disabled={busy} aria-pressed={chosen} onClick={() => setPendingId(item.id)}>
            <span className="package-option-media-v14">{item.imageUrl ? <img src={item.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span>{item.fallback}</span>}</span>
            <span className="package-option-main-v14">
              <span className="package-option-state-v14">{item.verified ? text.found : text.estimate}{item.id === selectedId ? <i>{text.optionIncluded}</i> : null}</span>
              <strong>{item.title}</strong>
              <small>{item.subtitle}</small>
              {item.meta ? <em>{item.meta}</em> : null}
            </span>
            <span className="package-option-choice-v14"><i className={chosen ? "selected" : ""}>{chosen ? "✓" : ""}</i><b className={delta < 0 ? "lower" : delta > 0 ? "higher" : ""}>{deltaLabel(delta)}</b></span>
          </button>;
        })}
      </div>

      <footer className="package-sheet-footer-v14">
        <div><small>Δ</small><strong className={pendingDelta < 0 ? "lower" : pendingDelta > 0 ? "higher" : ""}>{deltaLabel(pendingDelta)}</strong><span>{text.perPilgrim}</span></div>
        <button type="button" disabled={busy || !pendingId || noChange} onClick={() => pendingId && onChoose(pendingId)}>{busy ? text.recalculating : noChange ? text.optionIncluded : text.confirmChoice}</button>
      </footer>
      {busy ? <div className="sheet-repricing"><span className="spinner" />{text.recalculating}</div> : null}
    </section>
  </div>;
}
