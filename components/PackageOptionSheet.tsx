/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { AlternativeQuote, GeneratedJourney, PackageSelection } from "@/lib/domain";
import type { Copy } from "@/lib/i18n";
import { BedIcon, CheckIcon, PlaneIcon, XIcon } from "@/components/Icons";
import styles from "@/components/PackageOptionSheet.module.css";

type Kind = "flight" | "makkah" | "madinah";

type FlightItem = {
  kind: "flight";
  id: string;
  verified: boolean;
  title: string;
  route: string;
  imageUrl: string | null;
  outbound: {
    date: string;
    from: string;
    to: string;
    meta: string;
  };
  inbound: {
    date: string;
    from: string;
    to: string;
    meta: string;
  };
};

type HotelItem = {
  kind: "hotel";
  id: string;
  verified: boolean;
  title: string;
  facts: string;
  stayDates: string;
  imageUrl: string | null;
};

type OptionItem = FlightItem | HotelItem;

function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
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

function OptionMedia({
  imageUrl,
  title,
  kind,
}: {
  imageUrl: string | null;
  title: string;
  kind: "flight" | "hotel";
}) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(imageUrl && !failed);

  return (
    <span className={`${styles.media} ${kind === "hotel" ? styles.hotelMedia : styles.airlineMedia}`}>
      {showImage ? (
        <img
          src={imageUrl ?? undefined}
          alt={title}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className={styles.mediaFallback} aria-hidden="true">
          {kind === "hotel" ? <BedIcon /> : <PlaneIcon />}
        </span>
      )}
    </span>
  );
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
  const titleId = useId();
  const descriptionId = useId();
  const sheetRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const quoteMap = new Map(quotes.map((quote) => [quote.id, quote]));
  const selectedId = kind === "flight" ? selection.flightId : kind === "makkah" ? selection.makkahHotelId : selection.madinahHotelId;
  const selectedQuote = selectedId ? quoteMap.get(selectedId) : undefined;
  const [pendingId, setPendingId] = useState<string | null>(selectedId ?? null);

  const flightItems: FlightItem[] = journey.catalog.flights.slice(0, 10).map((flight) => ({
    kind: "flight",
    id: flight.id,
    verified: flight.evidence.length > 0,
    title: flight.airline,
    route: `${flight.outboundOrigin} → ${flight.outboundDestination} · ${flight.returnOrigin} → ${flight.returnDestination}`,
    imageUrl: flight.logoUrl ?? null,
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
  }));

  const hotelItems: HotelItem[] = (kind === "makkah" ? journey.catalog.makkahHotels : journey.catalog.madinahHotels)
    .slice(0, 10)
    .map((hotel) => ({
      kind: "hotel",
      id: hotel.id,
      verified: hotel.evidence.length > 0,
      title: hotel.name,
      facts: [
        `${hotel.stars}★`,
        hotel.rating ? hotel.rating.toFixed(1) : "",
        hotel.distanceMeters ? `${new Intl.NumberFormat("en-US").format(hotel.distanceMeters)} m` : "",
      ].filter(Boolean).join(" · "),
      stayDates: `${dateLabel(hotel.checkIn)} — ${dateLabel(hotel.checkOut)}`,
      imageUrl: hotel.imageUrl ?? null,
    }));

  const items: OptionItem[] = kind === "flight" ? flightItems : hotelItems;
  const pendingItem = pendingId ? items.find((item) => item.id === pendingId) : undefined;
  const pendingQuote = pendingId ? quoteMap.get(pendingId) : undefined;
  const pendingDelta = pendingQuote && selectedQuote ? pendingQuote.perPilgrimUsd - selectedQuote.perPilgrimUsd : null;
  const hasPendingChange = Boolean(pendingId && pendingId !== selectedId);

  useEffect(() => {
    const previousActive = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const focusFrame = window.requestAnimationFrame(() => closeRef.current?.focus());

    document.body.style.overflow = "hidden";

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      previousActive?.focus();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !sheetRef.current) return;

      const focusable = Array.from(
        sheetRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);

      if (focusable.length === 0) {
        event.preventDefault();
        sheetRef.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [busy, onClose]);

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <button
        className={styles.scrim}
        type="button"
        tabIndex={-1}
        onClick={busy ? undefined : onClose}
        aria-label={text.close}
      />

      <section ref={sheetRef} className={styles.sheet} tabIndex={-1}>
        <div className={styles.handle} aria-hidden="true" />

        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <span className={styles.eyebrow}>IUMRAH</span>
            <h2 id={titleId}>{title}</h2>
            <p id={descriptionId}>{text.found}: {items.length}</p>
          </div>
          <button
            ref={closeRef}
            className={styles.closeButton}
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label={text.close}
          >
            <XIcon />
          </button>
        </header>

        <div className={styles.optionList}>
          {items.map((item) => {
            const quote = quoteMap.get(item.id);
            const isCurrent = item.id === selectedId;
            const isPending = item.id === pendingId;
            const delta = quote && selectedQuote ? quote.perPilgrimUsd - selectedQuote.perPilgrimUsd : null;
            const cardClassName = [
              styles.optionCard,
              item.kind === "flight" ? styles.flightCard : styles.hotelCard,
              isPending ? styles.pendingCard : "",
              isCurrent ? styles.currentCard : "",
            ].filter(Boolean).join(" ");

            return (
              <button
                key={item.id}
                className={cardClassName}
                type="button"
                disabled={busy}
                aria-pressed={isPending}
                onClick={() => setPendingId(item.id)}
              >
                {item.kind === "hotel" ? (
                  <OptionMedia imageUrl={item.imageUrl} title={item.title} kind="hotel" />
                ) : null}

                <span className={styles.cardBody}>
                  <span className={styles.cardHeading}>
                    {item.kind === "flight" ? (
                      <OptionMedia imageUrl={item.imageUrl} title={item.title} kind="flight" />
                    ) : null}

                    <span className={styles.identity}>
                      <span className={styles.badgeRow}>
                        <span className={styles.sourceBadge}>{item.verified ? text.found : text.estimate}</span>
                        {isCurrent ? <span className={styles.currentBadge}>{text.optionIncluded}</span> : null}
                      </span>
                      <strong className={styles.optionTitle}>{item.title}</strong>
                      <span className={styles.optionMeta}>{item.kind === "flight" ? item.route : item.facts}</span>
                    </span>

                    <span className={`${styles.selectionMark} ${isPending ? styles.selectionMarkActive : ""}`} aria-hidden="true">
                      {isPending ? <CheckIcon /> : null}
                    </span>
                  </span>

                  {item.kind === "flight" ? (
                    <span className={styles.schedule}>
                      <span className={styles.leg}>
                        <span className={styles.legHeader}><b>{text.start}</b><span>{item.outbound.date}</span></span>
                        <span className={styles.times}><b>{item.outbound.from}</b><i>→</i><b>{item.outbound.to}</b></span>
                        <span className={styles.legMeta}>{item.outbound.meta}</span>
                      </span>
                      <span className={styles.leg}>
                        <span className={styles.legHeader}><b>{text.end}</b><span>{item.inbound.date}</span></span>
                        <span className={styles.times}><b>{item.inbound.from}</b><i>→</i><b>{item.inbound.to}</b></span>
                        <span className={styles.legMeta}>{item.inbound.meta}</span>
                      </span>
                    </span>
                  ) : (
                    <span className={styles.stayDates}>{item.stayDates}</span>
                  )}

                  <span className={styles.priceRow}>
                    <span className={styles.totalPrice}>
                      <small>{text.packageAfterChoice}</small>
                      <strong>{quote ? money(quote.totalUsd) : "—"}</strong>
                    </span>
                    <span className={`${styles.delta} ${delta !== null && delta < 0 ? styles.deltaLower : delta !== null && delta > 0 ? styles.deltaHigher : ""}`}>
                      <strong>{isCurrent ? text.optionIncluded : delta === null ? "—" : deltaLabel(delta)}</strong>
                      {!isCurrent ? <small>{text.packageDelta}</small> : null}
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {hasPendingChange ? (
          <footer className={styles.confirmBar} aria-live="polite">
            <div className={styles.confirmSummary}>
              <span>{pendingItem?.title}</span>
              <strong>{pendingQuote ? money(pendingQuote.totalUsd) : "—"}</strong>
            </div>
            <button
              className={styles.confirmButton}
              type="button"
              disabled={busy || !pendingId}
              onClick={() => pendingId && onChoose(pendingId)}
            >
              {busy ? (
                <>
                  <span className={styles.spinner} aria-hidden="true" />
                  <span>{text.recalculating}</span>
                </>
              ) : (
                <>
                  <span>{text.confirmChange}</span>
                  <strong>{pendingDelta === null ? "—" : deltaLabel(pendingDelta)}</strong>
                </>
              )}
            </button>
          </footer>
        ) : busy ? (
          <div className={styles.repricing} role="status">
            <span className={styles.spinner} aria-hidden="true" />
            {text.recalculating}
          </div>
        ) : null}
      </section>
    </div>
  );
}
