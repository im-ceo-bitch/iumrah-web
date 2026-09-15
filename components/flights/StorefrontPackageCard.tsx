"use client";

import Link from "next/link";
import { Symbol } from "@/components/design/Symbol";
import { useSiteDictionary, useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { StorefrontPackage } from "@/lib/storefront-packages";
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
        <Symbol name="airplane" size={20} />
      )}
    </span>
  );
}

function shortDateRange(start: string, end: string, locale: string) {
  const formatter = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
  const startValue = formatter.format(new Date(`${start}T00:00:00Z`)).replace(".", "");
  const endValue = formatter.format(new Date(`${end}T00:00:00Z`)).replace(".", "");
  return `${startValue} — ${endValue}`;
}

function money(value: number, currency: string, locale: string) {
  if ((currency || "USD").toUpperCase() === "USD") return `${Math.round(value)} $`;
  return new Intl.NumberFormat(locale, { style: "currency", currency: currency || "USD", maximumFractionDigits: 0 }).format(value);
}

export function StorefrontPackageCard({ item, variant = "grid" }: { item: StorefrontPackage; variant?: "grid" | "rail" }) {
  const t = useSiteDictionary();
  const { locale } = useSiteLocale();
  const sameAirline = item.outbound.airlineCode.trim().toUpperCase() === item.inbound.airlineCode.trim().toUpperCase();
  const airlineLine = [
    `${item.outbound.airline} ${item.outbound.flightNumber}`.trim(),
    sameAirline && item.outbound.airline === item.inbound.airline
      ? item.inbound.flightNumber
      : `${item.inbound.airline} ${item.inbound.flightNumber}`.trim(),
  ].filter(Boolean).join(" · ");
  const intlLocale = locale === "uz-Cyrl" ? "uz-Cyrl-UZ" : locale === "uz" ? "uz-UZ" : locale === "en" ? "en-US" : "ru-RU";
  const typeLabel = item.kind === "makkah-only" ? t.cards.makkahOnly : t.cards.makkahMadinah;
  const durationLabel = `${item.totalDays} ${t.cards.days} · ${item.totalNights} ${t.cards.nights}`;
  const hotelLine = item.hotelSecondaryName ? `${item.hotelName} · ${item.hotelSecondaryName}` : item.hotelName;
  const isReady = item.status === "ready" && item.pricePerPerson !== null && item.totalPackagePrice !== null;
  const pricePerPerson = item.pricePerPerson ?? 0;
  const totalPackagePrice = item.totalPackagePrice ?? 0;
  const href = `/generator?origin=${item.originCode}&start=${item.startDate}&end=${item.endDate}&entry=${item.entryMode}`;

  return (
    <article className={styles.card} data-variant={variant} data-status={item.status}>
      <div
        className={styles.media}
        style={{ backgroundImage: `linear-gradient(180deg, rgba(6,7,9,.08), rgba(6,7,9,.58)), url("${item.imageUrl.replace(/"/g, "%22")}")` }}
      >
        <span className={styles.datePill}>
          <Symbol name="calendar" size={16} />
          <span>{shortDateRange(item.startDate, item.endDate, intlLocale)}</span>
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
            <strong>{item.outbound.origin} → {item.outbound.destination} · {item.inbound.origin} → {item.inbound.destination}</strong>
            <span>{airlineLine}</span>
          </div>
          {isReady ? (
            <div className={styles.priceBox}>
              <strong>{money(pricePerPerson, item.currency, intlLocale)}</strong>
              <span>{t.cards.perPerson}</span>
            </div>
          ) : (
            <div className={styles.pricePending}>
              <span className={styles.spinner} aria-hidden="true" />
              <span>{t.cards.calculatingPackage}</span>
            </div>
          )}
        </div>

        <div className={styles.specs}>
          <div className={styles.specRow}>
            <span className={styles.specIcon}><Symbol name="airplane" size={22} /></span>
            <span className={styles.specText}>
              <strong>{item.outbound.origin} → {item.outbound.destination} · {item.inbound.origin} → {item.inbound.destination}</strong>
              <span>{item.originCity} · {airlineLine}</span>
            </span>
          </div>

          {item.hotelName ? (
            <div className={styles.specRow}>
              <span className={styles.specIcon}><Symbol name="bed" size={22} /></span>
              <span className={styles.specText}>
                <strong>{item.hotelName}</strong>
                <span>{hotelLine}</span>
              </span>
            </div>
          ) : null}
        </div>

        <div className={styles.divider} />

        <div className={styles.bottom}>
          <div className={styles.bottomText}>
            {isReady ? (
              <>
                <span className={styles.totalLabel}>{t.cards.packageLabel} · 1 {t.cards.personLabel}</span>
                <strong className={styles.totalPrice}>{money(pricePerPerson, item.currency, intlLocale)}</strong>
                <span className={styles.totalMeta}>{money(totalPackagePrice, item.currency, intlLocale)} · {t.cards.forTwo}</span>
              </>
            ) : (
              <>
                <span className={styles.totalLabel}>{t.cards.packageLabel}</span>
                <strong className={styles.calculatingTitle}>{t.cards.calculatingPackage}</strong>
                <span className={styles.totalMeta}>{typeLabel} · {durationLabel}</span>
              </>
            )}
          </div>
          <Link href={href} className={styles.action} aria-label={t.cards.openPackage}>
            <Symbol name="chevronRight" size={26} />
          </Link>
        </div>

        <span className={styles.footerPill} data-loading={isReady ? "false" : "true"}>
          {isReady ? <Symbol name="sparkles" size={16} /> : <span className={styles.spinnerSmall} aria-hidden="true" />}
          <span className={styles.footerPillText}>
            {isReady ? `${item.isEstimated ? t.cards.preCalculated : t.cards.generated} ${t.cards.generatedBy}` : t.cards.calculatingPackage}
          </span>
        </span>
      </div>
    </article>
  );
}
