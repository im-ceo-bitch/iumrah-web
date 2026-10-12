"use client";

import Link from "next/link";
import { Symbol } from "@/components/design/Symbol";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { StorefrontPackage } from "@/lib/storefront-packages";
import { getDictionary, type SiteLocale } from "@/lib/site-i18n";
import styles from "./StorefrontPackageCard.module.css";

function airlineLogoSource(code: string) {
  const normalized = code.trim().toUpperCase();
  if (normalized === "C6") return "/iumrah/centrum-air-logo.png";
  if (!/^[A-Z0-9]{2}$/.test(normalized)) return null;
  return `https://www.gstatic.com/flights/airline_logos/70px/${normalized}.png`;
}

function AirlineLogo({ code, airline }: { code: string; airline: string }) {
  const normalized = code.trim().toUpperCase();
  const source = airlineLogoSource(normalized);
  return (
    <span className={styles.airlineLogo} title={airline} aria-label={airline}>
      <span className={styles.airlineFallback}>{normalized || "AIR"}</span>
      {source ? (
        <span aria-hidden="true" className={styles.airlineLogoImage} style={{ backgroundImage: `url("${source}")` }} />
      ) : (
        <Symbol name="airplane" size={19} />
      )}
    </span>
  );
}

function intlLocale(locale: string) {
  if (locale === "uz-Cyrl") return "uz-Cyrl-UZ";
  if (locale === "uz") return "uz-UZ";
  if (locale === "en") return "en-US";
  if (locale === "tr") return "tr-TR";
  if (locale === "id") return "id-ID";
  if (locale === "ms") return "ms-MY";
  return "ru-RU";
}

function shortDateRange(start: string, end: string, locale: string) {
  const formatter = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
  return `${formatter.format(new Date(`${start}T00:00:00Z`)).replace(".", "")} — ${formatter.format(new Date(`${end}T00:00:00Z`)).replace(".", "")}`;
}

function flightTime(value: string, locale: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const datePart = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(date).replace(".", "");
  const timePart = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
  return `${datePart} · ${timePart}`;
}

function money(value: number, currency: string, locale: string) {
  if ((currency || "USD").toUpperCase() === "USD") return `${Math.round(value)} $`;
  return new Intl.NumberFormat(locale, { style: "currency", currency: currency || "USD", maximumFractionDigits: 0 }).format(value);
}

export function StorefrontPackageCard({ item, variant = "grid", localeOverride }: { item: StorefrontPackage; variant?: "grid" | "rail"; localeOverride?: SiteLocale }) {
  const { locale: contextLocale } = useSiteLocale();
  const locale = localeOverride ?? contextLocale;
  const t = getDictionary(locale);
  const formatLocale = intlLocale(locale);
  const sameAirline = item.outbound.airlineCode.trim().toUpperCase() === item.inbound.airlineCode.trim().toUpperCase();
  const airlineLine = [
    `${item.outbound.airline} ${item.outbound.flightNumber}`.trim(),
    sameAirline && item.outbound.airline === item.inbound.airline
      ? item.inbound.flightNumber
      : `${item.inbound.airline} ${item.inbound.flightNumber}`.trim(),
  ].filter(Boolean).join(" · ");
  const typeLabel = item.kind === "makkah-only" ? t.cards.makkahOnly : t.cards.makkahMadinah;
  const durationLabel = `${item.totalDays} ${t.cards.days} · ${item.totalNights} ${t.cards.nights}`;
  const hotelLine = item.hotelSecondaryName ? `${item.hotelName} · ${item.hotelSecondaryName}` : item.hotelName;
  const isReady = item.status === "ready" && item.pricePerPerson !== null && item.totalPackagePrice !== null;
  const href = `/flights/package/${encodeURIComponent(item.id)}`;

  return (
    <Link href={href} className={styles.cardLink} aria-label={t.cards.openPackage}>
      <article className={styles.card} data-variant={variant}>
        <div
          className={styles.media}
          style={{ backgroundImage: `linear-gradient(180deg, rgba(6,7,9,.06), rgba(6,7,9,.52)), url("${item.imageUrl.replace(/"/g, "%22")}")` }}
        >
          <span className={styles.datePill}>
            <Symbol name="calendar" size={15} />
            <span>{shortDateRange(item.startDate, item.endDate, formatLocale)}</span>
          </span>
          <div className={styles.topLogos} aria-label="Airlines">
            <AirlineLogo code={item.outbound.airlineCode} airline={item.outbound.airline} />
            {!sameAirline ? <AirlineLogo code={item.inbound.airlineCode} airline={item.inbound.airline} /> : null}
          </div>
          <span className={styles.typePill}>{typeLabel} · {durationLabel}</span>
        </div>

        <div className={styles.body}>
          <div className={styles.routeRow}>
            <div className={styles.routeText}>
              <strong className={styles.routeWithIcons}><span>{item.outbound.origin}</span><Symbol name="arrowRight" size={13} /><span>{item.outbound.destination}</span><span>·</span><span>{item.inbound.origin}</span><Symbol name="arrowRight" size={13} /><span>{item.inbound.destination}</span></strong>
              <span>{airlineLine}</span>
            </div>
            {isReady ? (
              <div className={styles.priceBox}>
                <strong>{money(item.pricePerPerson ?? 0, item.currency, formatLocale)}</strong>
                <span>{t.cards.perPerson}</span>
              </div>
            ) : null}
          </div>

          <div className={styles.tripFacts}>
            <div className={styles.fact}>
              <span className={styles.factIcon}><Symbol name="airplane" size={19} /></span>
              <span className={styles.factText}>
                <strong className={styles.routeWithIcons}><span>{flightTime(item.outbound.departureAt, formatLocale)}</span><Symbol name="arrowRight" size={13} /><span>{flightTime(item.inbound.departureAt, formatLocale)}</span></strong>
                <span className={styles.routeWithIcons}><span>{item.outbound.origin}</span><Symbol name="arrowRight" size={12} /><span>{item.outbound.destination}</span><span>·</span><span>{item.inbound.origin}</span><Symbol name="arrowRight" size={12} /><span>{item.inbound.destination}</span></span>
              </span>
            </div>
            <div className={styles.fact}>
              <span className={styles.factIcon}><Symbol name="bed" size={19} /></span>
              <span className={styles.factText}>
                <strong>{item.hotelName}</strong>
                <span>{hotelLine}</span>
              </span>
            </div>
          </div>

          <div className={styles.cardFooter}>
            <div className={styles.footerMeta}>
              <span>{typeLabel} · {durationLabel}</span>
              {isReady ? <small>{money(item.totalPackagePrice ?? 0, item.currency, formatLocale)} · {t.cards.forTwo}</small> : null}
            </div>
            <span className={styles.openButton}>
              <span>{t.cards.openPackage}</span>
              <Symbol name="chevronRight" size={17} />
            </span>
          </div>

          <span className={styles.generatedPill}>
            <Symbol name="sparkles" size={15} />
            <span>{t.cards.generated} {t.cards.generatedBy}</span>
          </span>
        </div>
      </article>
    </Link>
  );
}
