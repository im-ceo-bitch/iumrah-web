import {
  fetchCuratedRecommendations,
  recommendationRole,
  requestPackageQuote,
  resolveHotelsForTier,
  resolvePublishedSelection,
  type CuratedFlightRecommendation,
  type PackageTier,
  type PublishedFlightSelection,
  type StayPlan,
} from "@/lib/web-package";

export type StorefrontPackageKind = "makkah-only" | "makkah-madinah";

export type StorefrontPackage = {
  id: string;
  originCode: string;
  originCity: string;
  destinationCode: string;
  tier: PackageTier;
  kind: StorefrontPackageKind;
  startDate: string;
  endDate: string;
  totalDays: number;
  totalNights: number;
  outbound: {
    airline: string;
    airlineCode: string;
    flightNumber: string;
    origin: string;
    destination: string;
    departureAt: string;
  };
  inbound: {
    airline: string;
    airlineCode: string;
    flightNumber: string;
    origin: string;
    destination: string;
    departureAt: string;
  };
  imageUrl: string;
  hotelName: string;
  hotelSecondaryName: string | null;
  routeSummary: string;
  pricePerPerson: number;
  totalPackagePrice: number;
  currency: string;
  isEstimated: boolean;
};

type Candidate = {
  key: string;
  selection: PublishedFlightSelection;
  originCode: string;
  destinationCode: string;
  tier: PackageTier;
  kind: StorefrontPackageKind;
  startDate: string;
  endDate: string;
};

export const STORE_ORIGINS = ["TAS", "SKD", "FEG", "NMA", "UGC", "BHK", "NCU", "TMJ", "KSQ", "AZN"] as const;

const ORIGIN_CITY_MAP: Record<string, string> = {
  TAS: "Tashkent",
  SKD: "Samarkand",
  FEG: "Fergana",
  NMA: "Namangan",
  UGC: "Urgench",
  BHK: "Bukhara",
  NCU: "Nukus",
  TMJ: "Termez",
  KSQ: "Karshi",
  AZN: "Andijan",
};

function dateOnly(value: string) {
  return value.slice(0, 10);
}

function utcDate(value: string) {
  return new Date(`${dateOnly(value)}T00:00:00Z`);
}

function addDays(value: string, days: number) {
  const date = utcDate(value);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function dayDistance(from: string, to: string) {
  const first = utcDate(from).getTime();
  const second = utcDate(to).getTime();
  return Math.round((second - first) / 86_400_000);
}

function coverImage(images: Array<{ url: string; isCover: boolean }>) {
  return images.find((item) => item.isCover)?.url || images[0]?.url || "/iumrah/hotels-showcase.jpeg";
}

function buildStay(kind: StorefrontPackageKind, startDate: string, endDate: string): StayPlan {
  const totalNights = Math.max(1, dayDistance(startDate, endDate));
  if (kind === "makkah-only") {
    return {
      startDate,
      endDate,
      totalNights,
      totalDays: totalNights + 1,
      makkahNights: totalNights,
      madinahNights: 0,
      makkahCheckIn: startDate,
      makkahCheckOut: endDate,
      madinahCheckIn: startDate,
      madinahCheckOut: startDate,
    };
  }
  const madinahNights = totalNights > 1 ? Math.max(1, Math.min(totalNights - 1, Math.floor(totalNights * 0.42))) : 0;
  const makkahNights = Math.max(1, totalNights - madinahNights);
  const madinahCheckIn = startDate;
  const madinahCheckOut = addDays(startDate, madinahNights);
  return {
    startDate,
    endDate,
    totalNights,
    totalDays: totalNights + 1,
    makkahNights,
    madinahNights,
    makkahCheckIn: madinahCheckOut,
    makkahCheckOut: endDate,
    madinahCheckIn,
    madinahCheckOut,
  };
}

function sortByStartDate<T extends { startDate: string }>(items: T[]) {
  return [...items].sort((a, b) => a.startDate.localeCompare(b.startDate));
}

function buildCandidatesForOrigin(originCode: string, recommendations: CuratedFlightRecommendation[]): Candidate[] {
  const complete = recommendations.filter((item) => item.inbound && item.outbound.origin === originCode && item.inbound?.destination === originCode);
  const outbound = recommendations.filter((item) => !item.inbound && recommendationRole(item) === "outbound" && item.outbound.origin === originCode);
  const returns = recommendations.filter((item) => !item.inbound && recommendationRole(item) === "return" && item.outbound.destination === originCode);

  const candidates: Candidate[] = [];

  for (const item of [...complete].sort((a, b) => a.outboundDate.localeCompare(b.outboundDate))) {
    if (!item.inboundDate) continue;
    const gap = dayDistance(item.outboundDate, item.inboundDate);
    if (item.outbound.destination === "JED" && item.inbound?.origin === "JED" && gap >= 2 && gap <= 3) {
      candidates.push({
        key: `complete-short:${item.id}`,
        selection: { completeID: item.id, outboundID: null, returnID: null },
        originCode,
        destinationCode: "JED",
        tier: "comfort",
        kind: "makkah-only",
        startDate: item.outboundDate,
        endDate: item.inboundDate,
      });
    }
    if (gap >= 4 && gap <= 15) {
      candidates.push({
        key: `complete-long:${item.id}`,
        selection: { completeID: item.id, outboundID: null, returnID: null },
        originCode,
        destinationCode: item.outbound.destination,
        tier: "standard",
        kind: "makkah-madinah",
        startDate: item.outboundDate,
        endDate: item.inboundDate,
      });
    }
  }

  const unusedReturns = new Set<string>();
  for (const outward of sortByStartDate(outbound.map((item) => ({ ...item, startDate: item.outboundDate })))) {
    const matchingReturns = returns
      .filter((item) => !unusedReturns.has(item.id) && item.outbound.origin === outward.outbound.destination)
      .map((item) => ({ item, gap: dayDistance(outward.outboundDate, item.outboundDate) }))
      .filter(({ gap }) => gap >= 2 && gap <= 15)
      .sort((a, b) => {
        const aTarget = a.gap <= 3 ? Math.abs(a.gap - 3) : Math.abs(a.gap - 7);
        const bTarget = b.gap <= 3 ? Math.abs(b.gap - 3) : Math.abs(b.gap - 7);
        if (aTarget !== bTarget) return aTarget - bTarget;
        return a.item.outboundDate.localeCompare(b.item.outboundDate);
      });

    const match = matchingReturns[0];
    if (!match) continue;
    unusedReturns.add(match.item.id);

    if (outward.outbound.destination === "JED" && match.gap >= 2 && match.gap <= 3) {
      candidates.push({
        key: `pair-short:${outward.id}:${match.item.id}`,
        selection: { completeID: null, outboundID: outward.id, returnID: match.item.id },
        originCode,
        destinationCode: "JED",
        tier: "comfort",
        kind: "makkah-only",
        startDate: outward.outboundDate,
        endDate: match.item.outboundDate,
      });
    }

    if (match.gap >= 4 && match.gap <= 15) {
      candidates.push({
        key: `pair-long:${outward.id}:${match.item.id}`,
        selection: { completeID: null, outboundID: outward.id, returnID: match.item.id },
        originCode,
        destinationCode: outward.outbound.destination,
        tier: "standard",
        kind: "makkah-madinah",
        startDate: outward.outboundDate,
        endDate: match.item.outboundDate,
      });
    }
  }

  const deduped = new Map<string, Candidate>();
  for (const item of candidates.sort((a, b) => a.startDate.localeCompare(b.startDate))) {
    const key = `${item.originCode}:${item.kind}:${item.startDate}`;
    if (!deduped.has(key)) deduped.set(key, item);
  }
  return Array.from(deduped.values());
}

export async function loadStorefrontPackages(options?: { maxPackages?: number; origins?: string[] }) {
  const origins = options?.origins && options.origins.length ? options.origins : Array.from(STORE_ORIGINS);
  const maxPackages = options?.maxPackages ?? 12;
  const travelers = { adults: 2, children: 0, infants: 0, rooms: 1 };
  const hotelCache = {
    standard: await resolveHotelsForTier("standard", travelers),
    comfort: await resolveHotelsForTier("comfort", travelers),
  };

  const packages: StorefrontPackage[] = [];

  for (const originCode of origins) {
    if (packages.length >= maxPackages) break;

    try {
      const recommendations = await fetchCuratedRecommendations(originCode);
      const candidates = buildCandidatesForOrigin(originCode, recommendations);
      for (const candidate of candidates) {
        if (packages.length >= maxPackages) break;
        try {
          const journey = await resolvePublishedSelection({
            selection: candidate.selection,
            travelerCount: 2,
            origin: originCode,
          });
          const stay = buildStay(candidate.kind, candidate.startDate, candidate.endDate);
          const hotels = hotelCache[candidate.tier as "standard" | "comfort"];
          const quote = await requestPackageQuote({
            tier: candidate.tier,
            travelers,
            journey,
            stay,
            meals: { makkahLunch: false, makkahDinner: false, madinahDinner: false },
            transferVehicle: null,
            haramainEnabled: false,
            haramainFareClass: "economy",
            haramainTicketCount: 2,
            makkahHotelId: hotels.makkahHotel.id,
            makkahRoomId: hotels.makkahRoomId,
            madinahHotelId: hotels.madinahHotel.id,
            madinahRoomId: hotels.madinahRoomId,
          });

          packages.push({
            id: `${candidate.key}:${quote.quoteId}`,
            originCode,
            originCity: ORIGIN_CITY_MAP[originCode] ?? originCode,
            destinationCode: candidate.destinationCode,
            tier: candidate.tier,
            kind: candidate.kind,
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
            imageUrl: coverImage(hotels.makkahHotel.images),
            hotelName: hotels.makkahHotel.name,
            hotelSecondaryName: candidate.kind === "makkah-only" ? null : hotels.madinahHotel.name,
            routeSummary: candidate.kind === "makkah-only"
              ? `${journey.outbound.origin} → ${journey.outbound.destination} + ${journey.inbound.origin} → ${journey.inbound.destination} · ${stay.totalDays} d · Makkah only`
              : `${journey.outbound.origin} → ${journey.outbound.destination} + ${journey.inbound.origin} → ${journey.inbound.destination} · ${stay.totalDays} d · Makkah + Madinah`,
            pricePerPerson: quote.pricePerPerson,
            totalPackagePrice: quote.totalPackagePrice,
            currency: quote.currency,
            isEstimated: quote.isEstimated,
          });
        } catch {
          continue;
        }
      }
    } catch {
      continue;
    }
  }

  return packages.sort((a, b) => a.startDate.localeCompare(b.startDate));
}
