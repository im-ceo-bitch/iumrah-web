"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Symbol } from "@/components/design/Symbol";
import {
  fetchCuratedRecommendations,
  publishedFlightGroups,
  requestPackageQuote,
  resolveHotelsForTier,
  resolvePublishedSelection,
  stayPlanForJourney,
  type CuratedFlightRecommendation,
  type PackageTier,
  type PublishedFlightSelection,
} from "@/lib/web-package";
import styles from "./HomePage.module.css";

type ReadyFlightLeg = {
  airline: string;
  airlineCode: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureAt: string;
};

type ReadyPackage = {
  id: string;
  tier: PackageTier;
  startDate: string;
  endDate: string;
  totalDays: number;
  totalNights: number;
  outbound: ReadyFlightLeg;
  inbound: ReadyFlightLeg;
  imageUrl: string;
  pricePerPerson: number;
  totalPackagePrice: number;
  currency: string;
  isEstimated: boolean;
};

type SelectionCandidate = {
  key: string;
  selection: PublishedFlightSelection;
  startDate: string;
};

const ORIGIN = "TAS";
const MAX_PACKAGES = 4;

function dayDistance(from: string, to: string) {
  const first = new Date(`${from.slice(0, 10)}T00:00:00Z`).getTime();
  const second = new Date(`${to.slice(0, 10)}T00:00:00Z`).getTime();
  return Math.round((second - first) / 86_400_000);
}

function buildCandidates(
  complete: CuratedFlightRecommendation[],
  outbound: CuratedFlightRecommendation[],
  returns: CuratedFlightRecommendation[],
): SelectionCandidate[] {
  const result: SelectionCandidate[] = complete
    .filter((item) => {
      if (!item.inboundDate) return false;
      const gap = dayDistance(item.outboundDate, item.inboundDate);
      return gap >= 4 && gap <= 15;
    })
    .map((item) => ({
      key: `complete:${item.id}`,
      selection: { completeID: item.id, outboundID: null, returnID: null },
      startDate: item.outboundDate,
    }));

  const usedReturns = new Set<string>();
  for (const outward of outbound) {
    const matchingReturn = returns
      .filter((item) => {
        if (usedReturns.has(item.id)) return false;
        const gap = dayDistance(outward.outboundDate, item.outboundDate);
        return gap >= 4 && gap <= 15;
      })
      .sort((a, b) => {
        const aDistance = Math.abs(dayDistance(outward.outboundDate, a.outboundDate) - 7);
        const bDistance = Math.abs(dayDistance(outward.outboundDate, b.outboundDate) - 7);
        if (aDistance !== bDistance) return aDistance - bDistance;
        return a.outboundDate.localeCompare(b.outboundDate);
      })[0];

    if (!matchingReturn) continue;
    usedReturns.add(matchingReturn.id);
    result.push({
      key: `pair:${outward.id}:${matchingReturn.id}`,
      selection: { completeID: null, outboundID: outward.id, returnID: matchingReturn.id },
      startDate: outward.outboundDate,
    });
  }

  const deduped = new Map<string, SelectionCandidate>();
  for (const item of result.sort((a, b) => a.startDate.localeCompare(b.startDate))) {
    const dateKey = item.startDate.slice(0, 10);
    if (!deduped.has(dateKey)) deduped.set(dateKey, item);
  }
  return Array.from(deduped.values()).slice(0, MAX_PACKAGES);
}

function coverImage(images: Array<{ url: string; isCover: boolean }>) {
  return images.find((item) => item.isCover)?.url || images[0]?.url || "/iumrah/hotels-showcase.jpeg";
}

function money(value: number, currency: string) {
  if ((currency || "USD").toUpperCase() === "USD") return `$${Math.round(value)}`;
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: currency || "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function shortDate(value: string) {
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" })
    .format(new Date(`${value.slice(0, 10)}T00:00:00Z`))
    .replace(".", "");
}

function flightClock(value: string) {
  const direct = value.match(/T(\d{2}:\d{2})/);
  if (direct?.[1]) return direct[1];
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
}

function tierLabel(tier: PackageTier) {
  switch (tier) {
    case "economy": return "ECONOMY";
    case "comfort": return "COMFORT";
    case "luxury": return "LUXURY";
    default: return "STANDARD";
  }
}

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
    <span className={styles.readyPackageAirlineLogo} title={airline} aria-label={airline}>
      <span className={styles.readyPackageAirlineFallback}>{normalized || "AIR"}</span>
      {source ? (
        <span
          aria-hidden="true"
          className={styles.readyPackageAirlineLogoImage}
          style={{ backgroundImage: `url("${source}")` }}
        />
      ) : (
        <Symbol name="airplane" size={20} />
      )}
    </span>
  );
}

async function resolveHotelSet() {
  const travelers = { adults: 2, children: 0, infants: 0, rooms: 1 };
  try {
    return { tier: "standard" as PackageTier, travelers, hotels: await resolveHotelsForTier("standard", travelers) };
  } catch {
    return { tier: "comfort" as PackageTier, travelers, hotels: await resolveHotelsForTier("comfort", travelers) };
  }
}

function FlightMoment({ leg }: { leg: ReadyFlightLeg }) {
  return (
    <div className={styles.readyPackageFlightMoment}>
      <strong>{shortDate(leg.departureAt)}</strong>
      <span>{flightClock(leg.departureAt)}&nbsp;&nbsp;{leg.origin} → {leg.destination}</span>
    </div>
  );
}

export function ReadyPackagesSection() {
  const [packages, setPackages] = useState<ReadyPackage[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "empty">("loading");

  useEffect(() => {
    let alive = true;

    async function load() {
      try {
        setState("loading");
        const [recommendations, hotelSet] = await Promise.all([
          fetchCuratedRecommendations(ORIGIN),
          resolveHotelSet(),
        ]);
        const groups = publishedFlightGroups(recommendations, ORIGIN);
        const candidates = buildCandidates(groups.complete, groups.outbound, groups.returns);

        const resolved = await Promise.allSettled(
          candidates.map(async (candidate): Promise<ReadyPackage> => {
            const journey = await resolvePublishedSelection({
              selection: candidate.selection,
              travelerCount: 2,
              origin: ORIGIN,
            });
            const stay = stayPlanForJourney(journey);
            const quote = await requestPackageQuote({
              tier: hotelSet.tier,
              travelers: hotelSet.travelers,
              journey,
              stay,
              meals: { makkahLunch: false, makkahDinner: false, madinahDinner: false },
              transferVehicle: null,
              haramainEnabled: false,
              haramainFareClass: "economy",
              haramainTicketCount: 2,
              makkahHotelId: hotelSet.hotels.makkahHotel.id,
              makkahRoomId: hotelSet.hotels.makkahRoomId,
              madinahHotelId: hotelSet.hotels.madinahHotel.id,
              madinahRoomId: hotelSet.hotels.madinahRoomId,
            });

            return {
              id: `${candidate.key}:${quote.quoteId}`,
              tier: hotelSet.tier,
              startDate: stay.startDate,
              endDate: stay.endDate,
              totalDays: stay.totalDays,
              totalNights: stay.totalNights,
              outbound: {
                airline: journey.outbound.airline,
                airlineCode: journey.outbound.airline_code,
                flightNumber: journey.outbound.flight_number,
                origin: journey.outbound.origin,
                destination: journey.outbound.destination,
                departureAt: journey.outbound.departure_at,
              },
              inbound: {
                airline: journey.inbound.airline,
                airlineCode: journey.inbound.airline_code,
                flightNumber: journey.inbound.flight_number,
                origin: journey.inbound.origin,
                destination: journey.inbound.destination,
                departureAt: journey.inbound.departure_at,
              },
              imageUrl: coverImage(hotelSet.hotels.makkahHotel.images),
              pricePerPerson: quote.pricePerPerson,
              totalPackagePrice: quote.totalPackagePrice,
              currency: quote.currency,
              isEstimated: quote.isEstimated,
            };
          }),
        );

        if (!alive) return;
        const values = resolved
          .filter((item): item is PromiseFulfilledResult<ReadyPackage> => item.status === "fulfilled")
          .map((item) => item.value)
          .sort((a, b) => a.startDate.localeCompare(b.startDate));
        setPackages(values);
        setState(values.length ? "ready" : "empty");
      } catch {
        if (!alive) return;
        setPackages([]);
        setState("empty");
      }
    }

    void load();
    return () => { alive = false; };
  }, []);

  const cardContent = useMemo(() => {
    if (state === "loading") {
      return Array.from({ length: 3 }, (_, index) => (
        <div className={`${styles.readyPackageCard} ${styles.readyPackageSkeleton}`} key={index} aria-hidden="true">
          <div className={styles.readyPackageSkeletonMedia} />
          <div className={styles.readyPackageSkeletonBody}>
            <span />
            <span />
            <span />
          </div>
        </div>
      ));
    }

    return packages.map((item) => {
      const sameAirline = item.outbound.airlineCode.trim().toUpperCase() === item.inbound.airlineCode.trim().toUpperCase();
      const airlineLine = [
        `${item.outbound.airline} ${item.outbound.flightNumber}`.trim(),
        sameAirline && item.outbound.airline === item.inbound.airline
          ? item.inbound.flightNumber
          : `${item.inbound.airline} ${item.inbound.flightNumber}`.trim(),
      ].filter(Boolean).join(" · ");
      const route = `${item.outbound.origin} → ${item.outbound.destination} · ${item.inbound.origin} → ${item.inbound.destination}`;
      const packageRoute = `${item.outbound.origin} → ${item.outbound.destination} + ${item.inbound.origin} → ${item.inbound.destination} · ${item.totalDays} дн. · Мекка + Медина`;

      return (
        <article className={styles.readyPackageCard} key={item.id}>
          <div
            className={styles.readyPackageMedia}
            style={{ backgroundImage: `linear-gradient(180deg, rgba(6,7,9,.02), rgba(6,7,9,.58)), url("${item.imageUrl.replace(/"/g, "%22")}")` }}
          >
            <div className={styles.readyPackageMediaBottom}>
              <div className={styles.readyPackageAirlineLogos} aria-label="Авиакомпания">
                <AirlineLogo code={item.outbound.airlineCode} airline={item.outbound.airline} />
                {!sameAirline ? <AirlineLogo code={item.inbound.airlineCode} airline={item.inbound.airline} /> : null}
              </div>
              <span className={styles.readyPackageTypePill}>Мекка + Медина · {tierLabel(item.tier)}</span>
            </div>
          </div>

          <div className={styles.readyPackageBody}>
            <div className={styles.readyPackageHeadlineRow}>
              <div className={styles.readyPackageRouteCopy}>
                <strong>{route}</strong>
                <span>{airlineLine}</span>
              </div>
              <div className={styles.readyPackagePriceCompact}>
                <strong>{money(item.pricePerPerson, item.currency)}</strong>
                <span>пакет · 1 человек</span>
              </div>
            </div>

            <div className={styles.readyPackageFlightTimes}>
              <FlightMoment leg={item.outbound} />
              <span className={styles.readyPackageFlightDivider} aria-hidden="true" />
              <FlightMoment leg={item.inbound} />
            </div>

            <div className={styles.readyPackageRouteSummary}>
              <Symbol name="bed" size={17} />
              <span>{packageRoute}</span>
            </div>

            <div className={styles.readyPackageCardFooter}>
              <span className={styles.readyPackageGenerated}>
                <Symbol name="sparkles" size={15} />
                <span>{item.isEstimated ? "Предварительно рассчитано" : "Сгенерировано"} iumrah Configurator</span>
              </span>
              <Link
                href={`/generator?origin=${ORIGIN}&start=${item.startDate}&end=${item.endDate}`}
                className={styles.readyPackageChevron}
                aria-label={`Открыть пакет на ${shortDate(item.startDate)}`}
              >
                <Symbol name="chevronRight" size={19} />
              </Link>
            </div>

            <span className={styles.readyPackageGroupTotal}>{money(item.totalPackagePrice, item.currency)} · пакет на двоих</span>
          </div>
        </article>
      );
    });
  }, [packages, state]);

  return (
    <section className={styles.readyPackagesSection} id="ready-packages">
      <div className={styles.sectionInner}>
        <div className={styles.centerIntro}>
          <span className={styles.eyebrow}>ГОТОВЫЕ ДАТЫ · ПРЯМЫЕ РЕЙСЫ</span>
          <h2>Выберите даты.<br />Пакет уже собран.</h2>
          <p>
            iumrah Configurator автоматически собирает индивидуальные пакеты на опубликованные даты прямых рейсов. На карточке показана итоговая цена всей поездки — не отдельная стоимость билета или отеля.
          </p>
        </div>

        {state === "empty" ? (
          <div className={styles.readyPackagesEmpty}>
            <span className={styles.readyPackagesEmptyIcon}><Symbol name="calendar" size={30} /></span>
            <h3>Готовые даты пересчитываются.</h3>
            <p>Можно сразу собрать индивидуальную поездку в конфигураторе — итоговая цена также рассчитывается сервером как единый пакет.</p>
            <Link href="/generator" className={styles.inlineCta}>
              <span>Открыть конфигуратор</span>
              <Symbol name="arrowRight" size={18} />
            </Link>
          </div>
        ) : (
          <div className={styles.readyPackagesRail}>{cardContent}</div>
        )}

        <div className={styles.readyPackagesFootnote}>
          <span><Symbol name="check" size={16} /> Индивидуальный пакет</span>
          <span><Symbol name="airplane" size={16} /> Только опубликованные прямые рейсы</span>
          <span><Symbol name="shield" size={16} /> Компонентные цены скрыты</span>
        </div>
      </div>
    </section>
  );
}
