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
  type StorefrontLeg,
} from "@/lib/web-package";

export type StorefrontPackageKind = "makkah-only" | "makkah-madinah";
export type StorefrontPackageEntryMode = "flight-first" | "hotel-first";
export type StorefrontPackageStatus = "ready" | "calculating";

export type StorefrontPackage = {
  id: string;
  entryMode: StorefrontPackageEntryMode;
  status: StorefrontPackageStatus;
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
  makkahHotelId: string | null;
  madinahHotelId: string | null;
  routeSummary: string;
  pricePerPerson: number | null;
  totalPackagePrice: number | null;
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
  outbound: StorefrontLeg;
  inbound: StorefrontLeg;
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

function publicFlight(leg: StorefrontLeg) {
  return {
    airline: leg.airline,
    airlineCode: leg.airline_code,
    flightNumber: leg.flight_number,
    origin: leg.origin,
    destination: leg.destination,
    departureAt: leg.departure_at,
  };
}

function buildCandidatesForOrigin(originCode: string, recommendations: CuratedFlightRecommendation[]): Candidate[] {
  const complete = recommendations.filter(
    (item) => item.inbound && item.outbound.origin === originCode && item.inbound.destination === originCode,
  );
  const outbound = recommendations.filter(
    (item) => !item.inbound && recommendationRole(item) === "outbound" && item.outbound.origin === originCode,
  );
  const returns = recommendations.filter(
    (item) => !item.inbound && recommendationRole(item) === "return" && item.outbound.destination === originCode,
  );

  const candidates: Candidate[] = [];

  for (const item of [...complete].sort((a, b) => a.outboundDate.localeCompare(b.outboundDate))) {
    if (!item.inboundDate || !item.inbound) continue;
    const gap = dayDistance(item.outboundDate, item.inboundDate);

    if (item.outbound.destination === "JED" && item.inbound.origin === "JED" && gap >= 2 && gap <= 3) {
      candidates.push({
        key: `complete-short:${item.id}`,
        selection: { completeID: item.id, outboundID: null, returnID: null },
        originCode,
        destinationCode: "JED",
        tier: "comfort",
        kind: "makkah-only",
        startDate: item.outboundDate,
        endDate: item.inboundDate,
        outbound: item.outbound,
        inbound: item.inbound,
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
        outbound: item.outbound,
        inbound: item.inbound,
      });
    }
  }

  const usedReturns = new Set<string>();
  for (const outward of [...outbound].sort((a, b) => a.outboundDate.localeCompare(b.outboundDate))) {
    const matchingReturns = returns
      .filter((item) => !usedReturns.has(item.id) && item.outbound.origin === outward.outbound.destination)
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
    usedReturns.add(match.item.id);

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
        outbound: outward.outbound,
        inbound: match.item.outbound,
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
        outbound: outward.outbound,
        inbound: match.item.outbound,
      });
    }
  }

  const deduped = new Map<string, Candidate>();
  for (const item of candidates.sort((a, b) => a.startDate.localeCompare(b.startDate))) {
    const key = `${item.originCode}:${item.kind}:${item.startDate}:${item.outbound.flight_number}:${item.inbound.flight_number}`;
    if (!deduped.has(key)) deduped.set(key, item);
  }
  return Array.from(deduped.values());
}

function pendingPackage(candidate: Candidate): StorefrontPackage {
  const stay = buildStay(candidate.kind, candidate.startDate, candidate.endDate);
  return {
    id: `pending:${candidate.key}`,
    entryMode: "flight-first",
    status: "calculating",
    originCode: candidate.originCode,
    originCity: ORIGIN_CITY_MAP[candidate.originCode] ?? candidate.originCode,
    destinationCode: candidate.destinationCode,
    tier: candidate.tier,
    kind: candidate.kind,
    startDate: stay.startDate,
    endDate: stay.endDate,
    totalDays: stay.totalDays,
    totalNights: stay.totalNights,
    outbound: publicFlight(candidate.outbound),
    inbound: publicFlight(candidate.inbound),
    imageUrl: "/iumrah/hotels-showcase.jpeg",
    hotelName: "",
    hotelSecondaryName: null,
    makkahHotelId: null,
    madinahHotelId: null,
    routeSummary: candidate.kind === "makkah-only"
      ? `${candidate.outbound.origin} → ${candidate.outbound.destination} + ${candidate.inbound.origin} → ${candidate.inbound.destination} · ${stay.totalDays} d · Makkah only`
      : `${candidate.outbound.origin} → ${candidate.outbound.destination} + ${candidate.inbound.origin} → ${candidate.inbound.destination} · ${stay.totalDays} d · Makkah + Madinah`,
    pricePerPerson: null,
    totalPackagePrice: null,
    currency: "USD",
    isEstimated: true,
  };
}

async function candidatesForOrigins(origins: string[], baseUrl?: string) {
  const settled = await Promise.allSettled(
    origins.map(async (originCode) => {
      const recommendations = await fetchCuratedRecommendations(originCode, baseUrl);
      return buildCandidatesForOrigin(originCode, recommendations);
    }),
  );

  return settled
    .flatMap((result) => (result.status === "fulfilled" ? result.value : []))
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}

export async function loadStorefrontCandidatePackages(options?: {
  maxPackages?: number;
  origins?: string[];
  baseUrl?: string;
}) {
  const origins = options?.origins?.length ? options.origins : Array.from(STORE_ORIGINS);
  const maxPackages = options?.maxPackages ?? 60;
  const candidates = await candidatesForOrigins(origins, options?.baseUrl);
  return candidates.slice(0, maxPackages).map(pendingPackage);
}

async function mapWithConcurrency<T, R>(items: T[], concurrency: number, task: (item: T) => Promise<R | null>) {
  const output: Array<R | null> = new Array(items.length).fill(null);
  let cursor = 0;

  async function worker() {
    while (true) {
      const index = cursor;
      cursor += 1;
      if (index >= items.length) return;
      output[index] = await task(items[index]);
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));
  return output.filter((item): item is R => item !== null);
}

export async function buildPricedStorefrontPackages(options?: {
  maxPackages?: number;
  origins?: string[];
  baseUrl?: string;
}) {
  const origins = options?.origins?.length ? options.origins : Array.from(STORE_ORIGINS);
  const maxPackages = options?.maxPackages ?? 60;
  const baseUrl = options?.baseUrl;
  const candidates = (await candidatesForOrigins(origins, baseUrl)).slice(0, maxPackages);
  if (!candidates.length) return [];

  const travelers = { adults: 2, children: 0, infants: 0, rooms: 1 };
  const tiers = Array.from(new Set(candidates.map((candidate) => candidate.tier)));
  const hotelResults = await Promise.allSettled(
    tiers.map(async (tier) => [tier, await resolveHotelsForTier(tier, travelers, baseUrl)] as const),
  );
  const hotelEntries = hotelResults.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);
  const hotelCache = new Map(hotelEntries);

  return mapWithConcurrency(candidates, 4, async (candidate): Promise<StorefrontPackage | null> => {
    try {
      const journey = await resolvePublishedSelection(
        {
          selection: candidate.selection,
          travelerCount: 2,
          origin: candidate.originCode,
        },
        baseUrl,
      );
      const stay = buildStay(candidate.kind, candidate.startDate, candidate.endDate);
      const hotels = hotelCache.get(candidate.tier);
      if (!hotels) return null;

      const quote = await requestPackageQuote(
        {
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
        },
        baseUrl,
      );

      return {
        id: `${candidate.key}:${quote.quoteId}`,
        entryMode: "flight-first",
        status: "ready",
        originCode: candidate.originCode,
        originCity: ORIGIN_CITY_MAP[candidate.originCode] ?? candidate.originCode,
        destinationCode: candidate.destinationCode,
        tier: candidate.tier,
        kind: candidate.kind,
        startDate: stay.startDate,
        endDate: stay.endDate,
        totalDays: stay.totalDays,
        totalNights: stay.totalNights,
        outbound: publicFlight(journey.outbound),
        inbound: publicFlight(journey.inbound),
        imageUrl: coverImage(hotels.makkahHotel.images),
        hotelName: hotels.makkahHotel.name,
        hotelSecondaryName: candidate.kind === "makkah-only" ? null : hotels.madinahHotel.name,
        makkahHotelId: hotels.makkahHotel.id,
        madinahHotelId: candidate.kind === "makkah-only" ? null : hotels.madinahHotel.id,
        routeSummary: candidate.kind === "makkah-only"
          ? `${journey.outbound.origin} → ${journey.outbound.destination} + ${journey.inbound.origin} → ${journey.inbound.destination} · ${stay.totalDays} d · Makkah only`
          : `${journey.outbound.origin} → ${journey.outbound.destination} + ${journey.inbound.origin} → ${journey.inbound.destination} · ${stay.totalDays} d · Makkah + Madinah`,
        pricePerPerson: quote.pricePerPerson,
        totalPackagePrice: quote.totalPackagePrice,
        currency: quote.currency,
        isEstimated: quote.isEstimated,
      };
    } catch {
      return null;
    }
  });
}

export function hotelFirstPackagesFromFlightFirst(items: StorefrontPackage[]) {
  const seen = new Set<string>();
  const hotelFirst: StorefrontPackage[] = [];

  for (const item of items) {
    if (!item.makkahHotelId) continue;
    const key = `${item.makkahHotelId}:${item.startDate}:${item.originCode}`;
    if (seen.has(key)) continue;
    seen.add(key);
    hotelFirst.push({
      ...item,
      id: `hotel-first:${item.makkahHotelId}:${item.id}`,
      entryMode: "hotel-first",
    });
  }

  return hotelFirst;
}

type StorefrontApiResponse = {
  ok?: boolean;
  items?: StorefrontPackage[];
};

export async function loadStorefrontPackages(options?: {
  maxPackages?: number;
  origins?: string[];
  mode?: StorefrontPackageEntryMode;
}) {
  const maxPackages = options?.maxPackages ?? 60;
  const mode = options?.mode ?? "flight-first";
  const params = new URLSearchParams({ mode, limit: String(maxPackages) });
  if (options?.origins?.length) params.set("origins", options.origins.join(","));

  try {
    const response = await fetch(`/api/storefront/packages?${params.toString()}`, { cache: "no-store" });
    const body = await response.json() as StorefrontApiResponse;
    if (response.ok && body.ok && Array.isArray(body.items)) return body.items.slice(0, maxPackages);
  } catch {
    // Direct-flight candidates below keep the storefront useful while cache/API recovers.
  }

  return loadStorefrontCandidatePackages({ maxPackages, origins: options?.origins });
}
