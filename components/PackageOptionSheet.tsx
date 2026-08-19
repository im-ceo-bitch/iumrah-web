"use client";

import type { AlternativeQuote, GeneratedJourney, PackageSelection } from "@/lib/domain";
import type { Copy } from "@/lib/i18n";
import { BedIcon, CheckIcon, PlaneIcon } from "@/components/Icons";

type Kind = "flight" | "makkah" | "madinah";

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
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

  const items = kind === "flight"
    ? journey.catalog.flights.map((flight) => ({
        id: flight.id,
        verified: flight.evidence.length > 0,
        title: flight.airline,
        subtitle: `${flight.outboundOrigin} → ${flight.outboundDestination} · ${flight.returnOrigin} → ${flight.returnDestination}`,
        meta: (flight.outboundStops + flight.returnStops) === 0 ? text.direct : `${flight.outboundStops + flight.returnStops} ${text.stops}`,
        icon: <PlaneIcon />,
      }))
    : (kind === "makkah" ? journey.catalog.makkahHotels : journey.catalog.madinahHotels).map((hotel) => ({
        id: hotel.id,
        verified: hotel.evidence.length > 0,
        title: hotel.name,
        subtitle: `${hotel.stars}★${hotel.rating ? ` · ${hotel.rating.toFixed(1)}` : ""}`,
        meta: hotel.distanceMeters ? `${hotel.distanceMeters} m` : "",
        icon: <BedIcon />,
      }));

  return (
    <div className="package-sheet-overlay" role="dialog" aria-modal="true" aria-label={title}>
      <button className="package-sheet-scrim" type="button" onClick={busy ? undefined : onClose} aria-label={text.close} />
      <section className="package-sheet">
        <div className="sheet-handle" />
        <header className="package-sheet-header">
          <div><small>IUMRAH PACKAGE</small><h2>{title}</h2></div>
          <button type="button" onClick={onClose} disabled={busy}>{text.close}</button>
        </header>
        <div className="package-option-list">
          {items.map((item) => {
            const quote = quoteMap.get(item.id);
            const selected = item.id === selectedId;
            return (
              <button key={item.id} className={`package-option-row${selected ? " selected" : ""}`} type="button" disabled={busy} onClick={() => onChoose(item.id)}>
                <span className={`package-option-icon ${kind === "flight" ? "blue" : kind === "makkah" ? "purple" : "orange"}`}>{item.icon}</span>
                <span className="package-option-copy">
                  <span className="package-option-badges"><em>{item.verified ? text.found : text.estimate}</em>{selected && <i><CheckIcon /></i>}</span>
                  <strong>{item.title}</strong>
                  <small>{item.subtitle}{item.meta ? ` · ${item.meta}` : ""}</small>
                  {quote && <span className="package-option-price"><small>{text.packageAfterChoice}</small><b>{money(quote.perPilgrimUsd)} <em>{text.perPilgrim}</em></b><span>{money(quote.totalUsd)} · {text.total}</span></span>}
                </span>
              </button>
            );
          })}
        </div>
        {busy && <div className="sheet-repricing"><span className="spinner" />{text.recalculating}</div>}
      </section>
    </div>
  );
}
