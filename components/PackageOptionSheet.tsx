/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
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

function dateLabel(value: string) {
  const [year, month, day] = value.split("-");
  return year && month && day ? `${day}.${month}.${year}` : value;
}

function timeLabel(value?: string | null) {
  return value?.trim() || "—:—";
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
  const [pendingId, setPendingId] = useState<string | null>(selectedId ?? null);
  const pendingQuote = pendingId ? quoteMap.get(pendingId) : undefined;
  const pendingDelta = pendingQuote && selectedQuote ? pendingQuote.perPilgrimUsd - selectedQuote.perPilgrimUsd : 0;
  const hasPendingChange = Boolean(pendingId && pendingId !== selectedId);

  const items = kind === "flight"
    ? journey.catalog.flights.slice(0, 10).map((flight) => ({
        id: flight.id,
        verified: flight.evidence.length > 0,
        title: flight.airline,
        subtitle: `${flight.outboundOrigin} → ${flight.outboundDestination} · ${flight.returnOrigin} → ${flight.returnDestination}`,
        imageUrl: flight.logoUrl ?? null,
        icon: <PlaneIcon />,
        outbound: {
          date: dateLabel(flight.outboundDate),
          from: timeLabel(flight.outboundDepartureTime),
          to: timeLabel(flight.outboundArrivalTime),
          meta: [
            flight.outboundStops === 0 ? text.direct : `${flight.outboundStops} ${text.stops}`,
            flight.outboundDuration ?? "",
          ].filter(Boolean).join(" · "),
        },
        inbound: {
          date: dateLabel(flight.returnDate),
          from: timeLabel(flight.returnDepartureTime),
          to: timeLabel(flight.returnArrivalTime),
          meta: [
            flight.returnStops === 0 ? text.direct : `${flight.returnStops} ${text.stops}`,
            flight.returnDuration ?? "",
          ].filter(Boolean).join(" · "),
        },
      }))
    : (kind === "makkah" ? journey.catalog.makkahHotels : journey.catalog.madinahHotels).slice(0, 10).map((hotel) => ({
        id: hotel.id,
        verified: hotel.evidence.length > 0,
        title: hotel.name,
        subtitle: `${hotel.stars}★${hotel.rating ? ` · ${hotel.rating.toFixed(1)}` : ""}${hotel.distanceMeters ? ` · ${hotel.distanceMeters} m` : ""}`,
        stayDates: `${dateLabel(hotel.checkIn)} — ${dateLabel(hotel.checkOut)}`,
        imageUrl: hotel.imageUrl ?? null,
        icon: <BedIcon />,
      }));

  return <div className="package-sheet-overlay" role="dialog" aria-modal="true" aria-label={title}>
    <button className="package-sheet-scrim" type="button" onClick={busy ? undefined : onClose} aria-label={text.close} />
    <section className="package-sheet package-sheet-rich package-choice-sheet">
      <div className="sheet-handle" />
      <header className="package-sheet-header">
        <div><small>IUMRAH</small><h2>{title}</h2><p>{items.length} {text.results.toLowerCase()}</p></div>
        <button type="button" onClick={onClose} disabled={busy}>{text.close}</button>
      </header>

      <div className={`package-option-list rich-list ${kind === "flight" ? "flight-options" : "hotel-options"}`}>
        {items.map((item) => {
          const quote = quoteMap.get(item.id);
          const current = item.id === selectedId;
          const pending = item.id === pendingId;
          const delta = quote && selectedQuote ? quote.perPilgrimUsd - selectedQuote.perPilgrimUsd : 0;

          return <button
            key={item.id}
            className={`package-option-row rich package-option-pro${current ? " current" : ""}${pending ? " selected" : ""}`}
            type="button"
            disabled={busy}
            onClick={() => setPendingId(item.id)}
          >
            <span className={`package-option-media ${kind === "flight" ? "airline" : "hotel"}`}>
              {item.imageUrl ? <img src={item.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className={`package-option-icon ${kind === "flight" ? "blue" : kind === "makkah" ? "purple" : "orange"}`}>{item.icon}</span>}
            </span>

            <span className="package-option-copy">
              <span className="package-option-badges">
                <em>{item.verified ? text.found : text.estimate}</em>
                {pending ? <i><CheckIcon /></i> : null}
              </span>
              <strong>{item.title}</strong>
              <small>{item.subtitle}</small>

              {kind === "flight" && "outbound" in item ? <span className="flight-option-schedule">
                <span className="flight-leg">
                  <small>{item.outbound.date}</small>
                  <strong><b>{item.outbound.from}</b><span>→</span><b>{item.outbound.to}</b></strong>
                  <em>{item.outbound.meta}</em>
                </span>
                <span className="flight-leg return">
                  <small>{item.inbound.date}</small>
                  <strong><b>{item.inbound.from}</b><span>→</span><b>{item.inbound.to}</b></strong>
                  <em>{item.inbound.meta}</em>
                </span>
              </span> : null}

              {kind !== "flight" && "stayDates" in item ? <span className="hotel-stay-dates">{item.stayDates}</span> : null}
            </span>

            <span className={`package-delta${delta < 0 ? " lower" : delta > 0 ? " higher" : " selected"}`}>
              <b>{current ? text.optionIncluded : deltaLabel(delta)}</b>
              {!current ? <small>{text.packageDelta}</small> : null}
            </span>
          </button>;
        })}
      </div>

      {hasPendingChange ? <footer className="package-choice-confirm">
        <div><small>{text.packageDelta}</small><strong>{deltaLabel(pendingDelta)}</strong></div>
        <button type="button" disabled={busy || !pendingId} onClick={() => pendingId && onChoose(pendingId)}>
          {busy ? <><span className="spinner" />{text.recalculating}</> : text.confirmChange}
        </button>
      </footer> : null}

      {busy && !hasPendingChange ? <div className="sheet-repricing"><span className="spinner" />{text.recalculating}</div> : null}
    </section>
  </div>;
}
