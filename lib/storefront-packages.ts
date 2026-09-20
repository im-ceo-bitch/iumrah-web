import {
  fetchCuratedRecommendations,
  fetchHotelDetail,
  fetchHotelsByCity,
  fetchStorefrontFlightBoard,
  recommendationRole,
  requestHotelStorefrontQuote,
  requestPackageQuote,
  resolveHotelForTier,
  type CuratedFlightRecommendation,
  type HotelSummary,
  type PackageTier,
  type PublishedFlightSelection,
  type StayPlan,
  type StorefrontFlightOption,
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
    arrivalAt: string;
    durationMinutes: number;
    stops: number;
    cabinClass: string;
  };
  inbound: {
    airline: string;
    airlineCode: string;
    flightNumber: string;
    origin: string;
    destination: string;
    departureAt: string;
    arrivalAt: string;
    durationMinutes: number;
    stops: number;
    cabinClass: string;
  };
  providerItineraryId: string;
  outboundOfferId: string;
  inboundOfferId: string;
  imageUrl: string;
  hotelImages: string[];
  hotelName: string;
  hotelSecondaryName: string | null;
  hotelCity?: string | null;
  hotelStars?: number | null;
  hotelRating?: number | null;
  hotelReviewCount?: number | null;
  makkahHotelId: string | null;
  madinahHotelId: string | null;
  routeSummary: string;
  pricePerPerson: number | null;
  totalPackagePrice: number | null;
  currency: string;
  isEstimated: boolean;
  configuration?: {
    adults: number;
    children: number;
    infants: number;
    rooms: number;
    makkahLunch: boolean;
    makkahDinner: boolean;
    madinahDinner: boolean;
    transferVehicle: "malibu" | "carnival" | "yukon" | null;
    haramainEnabled: boolean;
    haramainFareClass: "economy" | "business";
    haramainTicketCount: number;
    makkahRoomId: string | null;
    madinahRoomId: string | null;
  } | null;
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

export function storefrontOriginCity(code: string) {
  const normalized = code.trim().toUpperCase();
  return ORIGIN_CITY_MAP[normalized] ?? normalized;
}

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

function hotelImageUrls(images: Array<{ url: string; isCover: boolean }>, limit = 6) {
  const seen = new Set<string>();
  const ordered = [...images].sort((a, b) => Number(b.isCover) - Number(a.isCover));
  const values: string[] = [];
  for (const image of ordered) {
    const url = image.url?.trim();
    if (!url || seen.has(url)) continue;
    seen.add(url);
    values.push(url);
    if (values.length >= limit) break;
  }
  return values.length ? values : ["/iumrah/hotels-showcase.jpeg"];
}

function coverImage(images: Array<{ url: string; isCover: boolean }>) {
  return hotelImageUrls(images, 1)[0];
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
    arrivalAt: leg.arrival_at,
    durationMinutes: leg.duration_minutes,
    stops: leg.stops,
    cabinClass: leg.cabin_class,
  };
}

function isSaudiAirport(code: string) {
  const value = code.trim().toUpperCase();
  return value === "JED" || value === "MED";
}

function packageKindForLegs(outbound: StorefrontLeg, inbound: StorefrontLeg) {
  const gap = dayDistance(outbound.departure_at, inbound.departure_at);
  if (!isSaudiAirport(outbound.destination) || !isSaudiAirport(inbound.origin)) return null;
  if (outbound.destination.toUpperCase() === "JED" && inbound.origin.toUpperCase() === "JED" && gap >= 2 && gap <= 3) {
    return { kind: "makkah-only" as const, tier: "comfort" as const, gap };
  }
  if (gap >= 4 && gap <= 15) {
    return { kind: "makkah-madinah" as const, tier: "standard" as const, gap };
  }
  return null;
}

function allowedReturnDestination(returnDestination: string, outboundOrigin: string) {
  const destination = returnDestination.trim().toUpperCase();
  const preferred = outboundOrigin.trim().toUpperCase();
  return destination === preferred || (preferred !== "TAS" && destination === "TAS");
}

function oneWayReturnCandidates(
  outbound: StorefrontLeg,
  options: StorefrontFlightOption[],
  returnDestination: string,
) {
  return options.filter((candidate) => {
    if (candidate.inbound) return false;
    if (candidate.currency.toUpperCase() !== "USD") return false;
    if (!Number.isFinite(candidate.perTravelerFare) || candidate.perTravelerFare <= 0) return false;
    if (!isSaudiAirport(candidate.outbound.origin)) return false;
    if (candidate.outbound.destination.toUpperCase() !== returnDestination.toUpperCase()) return false;
    return packageKindForLegs(outbound, candidate.outbound) !== null;
  });
}

function bestReturnOneWay(
  outbound: StorefrontLeg,
  options: StorefrontFlightOption[],
  returnDestination: string,
) {
  const candidates = oneWayReturnCandidates(outbound, options, returnDestination);
  if (!candidates.length) return null;

  if (outbound.destination.toUpperCase() === "JED") {
    const short = candidates.filter((candidate) => {
      const type = packageKindForLegs(outbound, candidate.outbound);
      return type?.kind === "makkah-only";
    });
    if (short.length) {
      return [...short].sort((a, b) => {
        const aGap = packageKindForLegs(outbound, a.outbound)?.gap ?? 99;
        const bGap = packageKindForLegs(outbound, b.outbound)?.gap ?? 99;
        const gapCompare = Math.abs(aGap - 3) - Math.abs(bGap - 3);
        if (gapCompare !== 0) return gapCompare;
        if (a.perTravelerFare !== b.perTravelerFare) return a.perTravelerFare - b.perTravelerFare;
        if (a.priority !== b.priority) return a.priority - b.priority;
        return a.outbound.departure_at.localeCompare(b.outbound.departure_at);
      })[0];
    }
  }

  const complementary = outbound.destination.toUpperCase() === "JED" ? "MED" : "JED";
  const long = candidates.filter((candidate) => packageKindForLegs(outbound, candidate.outbound)?.kind === "makkah-madinah");
  return [...long].sort((a, b) => {
    const aOpenJaw = a.outbound.origin.toUpperCase() === complementary ? 0 : 1;
    const bOpenJaw = b.outbound.origin.toUpperCase() === complementary ? 0 : 1;
    if (aOpenJaw !== bOpenJaw) return aOpenJaw - bOpenJaw;
    const aGap = packageKindForLegs(outbound, a.outbound)?.gap ?? 99;
    const bGap = packageKindForLegs(outbound, b.outbound)?.gap ?? 99;
    const gapCompare = Math.abs(aGap - 7) - Math.abs(bGap - 7);
    if (gapCompare !== 0) return gapCompare;
    if (a.perTravelerFare !== b.perTravelerFare) return a.perTravelerFare - b.perTravelerFare;
    if (a.priority !== b.priority) return a.priority - b.priority;
    return a.outbound.departure_at.localeCompare(b.outbound.departure_at);
  })[0] ?? null;
}

function candidateFromPair(
  outboundOption: StorefrontFlightOption,
  inboundOption: StorefrontFlightOption,
): Candidate | null {
  const type = packageKindForLegs(outboundOption.outbound, inboundOption.outbound);
  if (!type) return null;
  return {
    key: `storefront-pair:${outboundOption.id}:${inboundOption.id}`,
    selection: { completeID: null, outboundID: outboundOption.id, returnID: inboundOption.id },
    originCode: outboundOption.outbound.origin.toUpperCase(),
    destinationCode: outboundOption.outbound.destination.toUpperCase(),
    tier: type.tier,
    kind: type.kind,
    startDate: dateOnly(outboundOption.outbound.departure_at),
    endDate: dateOnly(inboundOption.outbound.departure_at),
    outbound: outboundOption.outbound,
    inbound: inboundOption.outbound,
  };
}

function buildCandidatesFromStorefrontBoard(options: StorefrontFlightOption[], origins: string[]) {
  const allowedOrigins = new Set(origins.map((value) => value.toUpperCase()));
  const candidates: Candidate[] = [];

  const anchors = options
    .filter((option) => {
      const origin = option.outbound.origin.toUpperCase();
      return allowedOrigins.has(origin) && !isSaudiAirport(origin) && isSaudiAirport(option.outbound.destination);
    })
    .sort((a, b) => {
      if (a.outbound.departure_at !== b.outbound.departure_at) return a.outbound.departure_at.localeCompare(b.outbound.departure_at);
      if (a.priority !== b.priority) return a.priority - b.priority;
      return a.perTravelerFare - b.perTravelerFare;
    });

  for (const option of anchors) {
    if (option.currency.toUpperCase() !== "USD") continue;
    if (!Number.isFinite(option.perTravelerFare) || option.perTravelerFare <= 0) continue;

    if (option.inbound) {
      const type = packageKindForLegs(option.outbound, option.inbound);
      if (!type || !allowedReturnDestination(option.inbound.destination, option.outbound.origin)) continue;
      candidates.push({
        key: `storefront-complete:${option.id}`,
        selection: { completeID: option.id, outboundID: null, returnID: null },
        originCode: option.outbound.origin.toUpperCase(),
        destinationCode: option.outbound.destination.toUpperCase(),
        tier: type.tier,
        kind: type.kind,
        startDate: dateOnly(option.outbound.departure_at),
        endDate: dateOnly(option.inbound.departure_at),
        outbound: option.outbound,
        inbound: option.inbound,
      });
      continue;
    }

    const preferredDestination = option.outbound.origin.toUpperCase();
    let returnOption = bestReturnOneWay(option.outbound, options, preferredDestination);
    if (!returnOption && preferredDestination !== "TAS") {
      returnOption = bestReturnOneWay(option.outbound, options, "TAS");
    }
    if (!returnOption) continue;
    const candidate = candidateFromPair(option, returnOption);
    if (candidate) candidates.push(candidate);
  }

  const deduped = new Map<string, Candidate>();
  for (const item of candidates) {
    const selectionKey = item.selection.completeID ?? `${item.selection.outboundID}:${item.selection.returnID}`;
    if (!deduped.has(selectionKey)) deduped.set(selectionKey, item);
  }
  return Array.from(deduped.values()).sort((a, b) => a.startDate.localeCompare(b.startDate));
}

function buildCandidatesForOrigin(originCode: string, recommendations: CuratedFlightRecommendation[]): Candidate[] {
  const complete = recommendations.filter(
    (item) => item.inbound && item.outbound.origin === originCode && allowedReturnDestination(item.inbound.destination, originCode),
  );
  const outbound = recommendations.filter(
    (item) => !item.inbound && recommendationRole(item) === "outbound" && item.outbound.origin === originCode,
  );
  const returns = recommendations.filter(
    (item) => !item.inbound && recommendationRole(item) === "return" && allowedReturnDestination(item.outbound.destination, originCode),
  );

  const candidates: Candidate[] = [];

  for (const item of [...complete].sort((a, b) => a.outboundDate.localeCompare(b.outboundDate))) {
    if (!item.inboundDate || !item.inbound) continue;
    const type = packageKindForLegs(item.outbound, item.inbound);
    if (!type) continue;
    candidates.push({
      key: `complete:${item.id}`,
      selection: { completeID: item.id, outboundID: null, returnID: null },
      originCode,
      destinationCode: item.outbound.destination,
      tier: type.tier,
      kind: type.kind,
      startDate: item.outboundDate,
      endDate: item.inboundDate,
      outbound: item.outbound,
      inbound: item.inbound,
    });
  }

  for (const outward of [...outbound].sort((a, b) => a.outboundDate.localeCompare(b.outboundDate))) {
    const exact = returns.filter((item) => item.outbound.destination.toUpperCase() === originCode.toUpperCase());
    const fallback = originCode.toUpperCase() === "TAS"
      ? []
      : returns.filter((item) => item.outbound.destination.toUpperCase() === "TAS");
    const possible = exact.length ? exact : fallback;
    const matching = possible
      .map((item) => ({ item, type: packageKindForLegs(outward.outbound, item.outbound) }))
      .filter((value): value is { item: CuratedFlightRecommendation; type: NonNullable<ReturnType<typeof packageKindForLegs>> } => value.type !== null)
      .sort((a, b) => {
        if (a.type.kind !== b.type.kind) return a.type.kind === "makkah-only" ? -1 : 1;
        const aTarget = a.type.kind === "makkah-only" ? Math.abs(a.type.gap - 3) : Math.abs(a.type.gap - 7);
        const bTarget = b.type.kind === "makkah-only" ? Math.abs(b.type.gap - 3) : Math.abs(b.type.gap - 7);
        return aTarget - bTarget || a.item.outboundDate.localeCompare(b.item.outboundDate);
      });
    const match = matching[0];
    if (!match) continue;
    candidates.push({
      key: `pair:${outward.id}:${match.item.id}`,
      selection: { completeID: null, outboundID: outward.id, returnID: match.item.id },
      originCode,
      destinationCode: outward.outbound.destination,
      tier: match.type.tier,
      kind: match.type.kind,
      startDate: outward.outboundDate,
      endDate: match.item.outboundDate,
      outbound: outward.outbound,
      inbound: match.item.outbound,
    });
  }

  const deduped = new Map<string, Candidate>();
  for (const item of candidates.sort((a, b) => a.startDate.localeCompare(b.startDate))) {
    const key = item.selection.completeID ?? `${item.selection.outboundID}:${item.selection.returnID}`;
    if (!deduped.has(key)) deduped.set(key, item);
  }
  return Array.from(deduped.values());
}

type StorefrontHotelChoice = { hotel: HotelSummary; roomId: string | null };

async function candidatesForOrigins(origins: string[], baseUrl?: string) {
  // The iOS storefront is origin-aware. Fetch each configured Uzbekistan origin
  // so a successful TAS board can never hide SKD/FEG/NMA/etc. from the daily cache.
  const boardResults = await Promise.allSettled(
    origins.map((originCode) => fetchStorefrontFlightBoard(originCode, baseUrl)),
  );
  const mergedOptions = new Map<string, StorefrontFlightOption>();
  for (const result of boardResults) {
    if (result.status !== "fulfilled") continue;
    for (const option of result.value.options) mergedOptions.set(option.id, option);
  }
  const boardCandidates = buildCandidatesFromStorefrontBoard([...mergedOptions.values()], origins);
  if (boardCandidates.length) return boardCandidates;

  // Older PackageEngine deployments can still serve the recommendations projection.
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

function normalizeHotelName(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function fixedStorefrontHotel(
  hotels: HotelSummary[],
  preferredNames: string[],
  requiredTokenGroups: string[][],
): HotelSummary | null {
  const exact = new Set(preferredNames.map(normalizeHotelName));
  const exactHotel = hotels.find((hotel) => exact.has(normalizeHotelName(hotel.name)));
  if (exactHotel) return exactHotel;

  return hotels.find((hotel) => {
    const normalized = normalizeHotelName(hotel.name);
    return requiredTokenGroups.every((alternatives) => alternatives.some((token) => normalized.includes(token)));
  }) ?? null;
}

async function fallbackPrimaryHotel(
  tier: PackageTier,
  city: "Makkah" | "Madinah",
  travelers: { adults: number; children: number; infants: number; rooms: number },
  baseUrl?: string,
): Promise<StorefrontHotelChoice | null> {
  try {
    return await resolveHotelForTier(tier, city, travelers, baseUrl);
  } catch {
    return null;
  }
}

async function enrichHotelMedia(hotel: HotelSummary | null, baseUrl?: string): Promise<HotelSummary | null> {
  if (!hotel || hotel.images.some((image) => Boolean(image.url))) return hotel;
  try {
    const detail = await fetchHotelDetail(hotel.id, baseUrl);
    return detail.images.some((image) => Boolean(image.url)) ? detail : hotel;
  } catch {
    return hotel;
  }
}

async function resolveFlightFirstHotelPolicy(baseUrl?: string) {
  const travelers = { adults: 2, children: 0, infants: 0, rooms: 1 };
  const [makkahResult, madinahResult] = await Promise.allSettled([
    fetchHotelsByCity("Makkah", baseUrl),
    fetchHotelsByCity("Madinah", baseUrl),
  ]);
  const makkahHotels = makkahResult.status === "fulfilled" ? makkahResult.value : [];
  const madinahHotels = madinahResult.status === "fulfilled" ? madinahResult.value : [];

  const standardMakkah = fixedStorefrontHotel(
    makkahHotels,
    ["Nawazi Hotel", "Nawazi Watheer Hotel", "Nawazi Towers Hotel"],
    [["nawazi"]],
  );
  const standardMadinah = fixedStorefrontHotel(
    madinahHotels,
    ["Mihrab Tayyiba", "Mihrab Tayba", "Mihrab Taiba"],
    [["mihrab"], ["tayyiba", "tayba", "taiba"]],
  );
  const comfortMakkah = fixedStorefrontHotel(
    makkahHotels,
    ["Shohada Hotel", "Al Shohada Hotel", "Shuhada Hotel", "Al Shuhada Hotel"],
    [["shohada", "shuhada"]],
  );

  const [standardMakkahWithMedia, standardMadinahWithMedia, comfortMakkahWithMedia] = await Promise.all([
    enrichHotelMedia(standardMakkah, baseUrl),
    enrichHotelMedia(standardMadinah, baseUrl),
    enrichHotelMedia(comfortMakkah, baseUrl),
  ]);

  const [primaryStandardMakkah, primaryStandardMadinah, primaryComfortMakkah] = await Promise.all([
    fallbackPrimaryHotel("standard", "Makkah", travelers, baseUrl),
    fallbackPrimaryHotel("standard", "Madinah", travelers, baseUrl),
    fallbackPrimaryHotel("comfort", "Makkah", travelers, baseUrl),
  ]);

  const uniqueChoices = (values: Array<StorefrontHotelChoice | null>) => {
    const seen = new Set<string>();
    return values.filter((value): value is StorefrontHotelChoice => {
      if (!value || seen.has(value.hotel.id)) return false;
      seen.add(value.hotel.id);
      return true;
    });
  };

  return {
    standard: {
      makkah: uniqueChoices([
        standardMakkahWithMedia ? { hotel: standardMakkahWithMedia, roomId: null } : null,
        primaryStandardMakkah,
      ]),
      madinah: uniqueChoices([
        standardMadinahWithMedia ? { hotel: standardMadinahWithMedia, roomId: null } : null,
        primaryStandardMadinah,
      ]),
    },
    comfort: {
      makkah: uniqueChoices([
        comfortMakkahWithMedia ? { hotel: comfortMakkahWithMedia, roomId: null } : null,
        primaryComfortMakkah,
      ]),
      madinah: [] as StorefrontHotelChoice[],
    },
  };
}

function candidateOfferIds(candidate: Candidate) {
  const completeID = candidate.selection.completeID;
  const outboundID = candidate.selection.outboundID;
  const returnID = candidate.selection.returnID;
  if (completeID) {
    return {
      providerItineraryId: `curated:${completeID}`,
      outboundOfferId: completeID,
      inboundOfferId: completeID,
    };
  }
  if (outboundID && returnID) {
    return {
      providerItineraryId: `curated:${outboundID}+${returnID}`,
      outboundOfferId: outboundID,
      inboundOfferId: returnID,
    };
  }
  return null;
}

function readyFlightFirstPackage(
  candidate: Candidate,
  quote: { quoteId: string; pricePerPerson: number; totalPackagePrice: number; currency: string; isEstimated: boolean },
  makkah: StorefrontHotelChoice,
  madinah: StorefrontHotelChoice | null,
): StorefrontPackage {
  const stay = buildStay(candidate.kind, candidate.startDate, candidate.endDate);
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
    outbound: publicFlight(candidate.outbound),
    inbound: publicFlight(candidate.inbound),
    providerItineraryId: candidateOfferIds(candidate)?.providerItineraryId ?? candidate.key,
    outboundOfferId: candidateOfferIds(candidate)?.outboundOfferId ?? candidate.key,
    inboundOfferId: candidateOfferIds(candidate)?.inboundOfferId ?? candidate.key,
    imageUrl: coverImage(makkah.hotel.images),
    hotelImages: hotelImageUrls(makkah.hotel.images),
    hotelName: makkah.hotel.name,
    hotelSecondaryName: candidate.kind === "makkah-only" ? null : (madinah?.hotel.name ?? null),
    makkahHotelId: makkah.hotel.id,
    madinahHotelId: candidate.kind === "makkah-only" ? null : (madinah?.hotel.id ?? null),
    routeSummary: candidate.kind === "makkah-only"
      ? `${candidate.outbound.origin} → ${candidate.outbound.destination} + ${candidate.inbound.origin} → ${candidate.inbound.destination} · ${stay.totalDays} d · Makkah only`
      : `${candidate.outbound.origin} → ${candidate.outbound.destination} + ${candidate.inbound.origin} → ${candidate.inbound.destination} · ${stay.totalDays} d · Makkah + Madinah`,
    pricePerPerson: quote.pricePerPerson,
    totalPackagePrice: quote.totalPackagePrice,
    currency: quote.currency,
    isEstimated: quote.isEstimated,
  };
}

/**
 * Daily Flight First snapshot.
 * This mirrors the iOS storefront package policy: 2–3 day JED/JED = Comfort
 * with Shohada in Makkah; 4–15 day two-city journeys = Standard with Nawazi in
 * Makkah + Mihrab in Madinah. PackageEngine remains the only pricing authority.
 */
export async function buildPricedStorefrontPackages(options?: {
  maxPackages?: number;
  origins?: string[];
  baseUrl?: string;
}) {
  const origins = options?.origins?.length ? options.origins : Array.from(STORE_ORIGINS);
  const maxPackages = options?.maxPackages ?? 250;
  const baseUrl = options?.baseUrl;
  const candidates = (await candidatesForOrigins(origins, baseUrl)).slice(0, maxPackages);
  if (!candidates.length) return [];

  const policy = await resolveFlightFirstHotelPolicy(baseUrl);
  const travelers = { adults: 2, children: 0, infants: 0, rooms: 1 };

  return mapWithConcurrency(candidates, 12, async (candidate): Promise<StorefrontPackage | null> => {
    const ids = candidateOfferIds(candidate);
    if (!ids) return null;

    const selected = candidate.tier === "comfort" ? policy.comfort : policy.standard;
    const makkahChoices = selected.makkah;
    const madinahChoices = candidate.kind === "makkah-madinah" ? policy.standard.madinah : [null];
    if (!makkahChoices.length || (candidate.kind === "makkah-madinah" && !madinahChoices.length)) return null;

    const stay = buildStay(candidate.kind, candidate.startDate, candidate.endDate);
    for (const makkah of makkahChoices) {
      for (const madinah of madinahChoices) {
        try {
          const quote = await requestPackageQuote(
            {
              tier: candidate.tier,
              travelers,
              journey: {
                id: ids.providerItineraryId,
                providerItineraryId: ids.providerItineraryId,
                outboundOfferId: ids.outboundOfferId,
                inboundOfferId: ids.inboundOfferId,
                outbound: candidate.outbound,
                inbound: candidate.inbound,
                currency: "USD",
                observedAt: new Date().toISOString(),
              },
              stay,
              meals: { makkahLunch: false, makkahDinner: false, madinahDinner: false },
              transferVehicle: null,
              haramainEnabled: false,
              haramainFareClass: "economy",
              haramainTicketCount: 0,
              makkahHotelId: makkah.hotel.id,
              makkahRoomId: makkah.roomId,
              madinahHotelId: madinah?.hotel.id ?? null,
              madinahRoomId: madinah?.roomId ?? null,
            },
            baseUrl,
          );
          if (!(quote.pricePerPerson > 0) || !(quote.totalPackagePrice > 0)) continue;
          return readyFlightFirstPackage(candidate, quote, makkah, madinah);
        } catch {
          // Try the next configured / primary hotel combination. The public cache
          // is written only when a real server quote exists.
        }
      }
    }
    return null;
  });
}

function automaticTierForHotel(hotel: HotelSummary): PackageTier {
  const stars = hotel.stars ?? 3;
  if (stars >= 5) return "luxury";
  if (stars === 4) return "comfort";
  return "standard";
}

/**
 * Daily Hotel First snapshot. Every published Makkah hotel gets the same
 * automatic tier policy as the iOS app (5★ Luxury, 4★ Comfort, everything else
 * Standard) and a server-owned package quote against one published baseline pair.
 */
export async function buildHotelFirstStorefrontPackages(options?: {
  maxHotels?: number;
  origins?: string[];
  baseUrl?: string;
}) {
  const baseUrl = options?.baseUrl;
  const origins = (options?.origins?.length ? options.origins : ["TAS"])
    .map((value) => value.trim().toUpperCase())
    .filter((value, index, list) => value && list.indexOf(value) === index);

  // iOS HotelStorefrontStore prices every hotel against the published flight
  // baseline for the currently selected departure airport. The website mirrors
  // that policy server-side for every supported origin and caches only final
  // package totals. The browser never receives component/supplier arithmetic.
  const baselineRows = await mapWithConcurrency(origins, 4, async (origin) => {
    const candidates = await candidatesForOrigins([origin], baseUrl);
    const baseline = candidates[0];
    if (!baseline) return null;
    const ids = candidateOfferIds(baseline);
    if (!ids) return null;
    return { origin, baseline, ids };
  });
  const baselines = baselineRows.filter((value): value is NonNullable<typeof value> => Boolean(value));
  if (!baselines.length) return [];

  const allHotels = await fetchHotelsByCity("Makkah", baseUrl);
  const hotels = allHotels.filter((hotel) => hotel.id && hotel.name && (hotel.stars ?? 0) >= 1);
  if (!hotels.length) return [];

  const work = baselines.flatMap((row) => hotels.map((hotel) => ({ ...row, hotel })));
  const maxPackages = Math.max(1, options?.maxHotels ?? 500);

  const quoted = await mapWithConcurrency(work.slice(0, maxPackages), 12, async ({ baseline, ids, hotel }): Promise<StorefrontPackage | null> => {
    try {
      const displayHotel = await enrichHotelMedia(hotel, baseUrl) ?? hotel;
      const tier = automaticTierForHotel(displayHotel);
      // Exact parity with iOS HotelStorefrontService.packageNights: hotel nights
      // are counted from Saudi arrival day to return-flight departure day, not
      // from the outbound departure day. Supplier prices remain server-owned.
      const hotelNights = Math.max(1, Math.min(15, dayDistance(
        dateOnly(baseline.outbound.arrival_at),
        dateOnly(baseline.inbound.departure_at),
      )));
      const durationDays = Math.max(1, dayDistance(
        dateOnly(baseline.outbound.departure_at),
        dateOnly(baseline.inbound.departure_at),
      ));
      const quote = await requestHotelStorefrontQuote(
        {
          tier,
          travelers: 2,
          rooms: 1,
          hotelId: displayHotel.id,
          hotelNights,
          outboundOfferId: ids.outboundOfferId,
          inboundOfferId: ids.inboundOfferId,
          outboundOrigin: baseline.outbound.origin,
          outboundDestination: baseline.outbound.destination,
          outboundDate: dateOnly(baseline.outbound.departure_at),
          inboundOrigin: baseline.inbound.origin,
          inboundDestination: baseline.inbound.destination,
          inboundDate: dateOnly(baseline.inbound.departure_at),
        },
        baseUrl,
      );
      if (!(quote.pricePerPerson > 0) || !(quote.totalPackagePrice > 0)) return null;

      return {
        id: `hotel-first:${baseline.originCode}:${displayHotel.id}:${baseline.key}:${quote.quoteId}`,
        entryMode: "hotel-first",
        status: "ready",
        originCode: baseline.originCode,
        originCity: ORIGIN_CITY_MAP[baseline.originCode] ?? baseline.originCode,
        destinationCode: baseline.destinationCode,
        tier,
        kind: "makkah-only",
        startDate: baseline.startDate,
        endDate: baseline.endDate,
        totalDays: durationDays,
        totalNights: hotelNights,
        outbound: publicFlight(baseline.outbound),
        inbound: publicFlight(baseline.inbound),
        providerItineraryId: ids.providerItineraryId,
        outboundOfferId: ids.outboundOfferId,
        inboundOfferId: ids.inboundOfferId,
        imageUrl: coverImage(displayHotel.images),
        hotelImages: hotelImageUrls(displayHotel.images),
        hotelName: displayHotel.name,
        hotelSecondaryName: null,
        hotelCity: displayHotel.city,
        hotelStars: displayHotel.stars,
        hotelRating: displayHotel.rating,
        hotelReviewCount: displayHotel.reviewCount,
        makkahHotelId: displayHotel.id,
        madinahHotelId: null,
        routeSummary: `${baseline.outbound.origin} → ${baseline.outbound.destination} + ${baseline.inbound.origin} → ${baseline.inbound.destination} · ${durationDays} d · Hotel First`,
        pricePerPerson: quote.pricePerPerson,
        totalPackagePrice: quote.totalPackagePrice,
        currency: quote.currency,
        isEstimated: quote.isEstimated,
      };
    } catch {
      return null;
    }
  });

  return quoted.filter((item): item is StorefrontPackage => Boolean(item));
}

export function hotelFirstPackagesFromFlightFirst(items: StorefrontPackage[]) {
  return items
    .filter((item) => item.status === "ready" && item.makkahHotelId)
    .map((item) => ({ ...item, id: `hotel-first:${item.makkahHotelId}:${item.id}`, entryMode: "hotel-first" as const }));
}

type StorefrontApiResponse = {
  ok?: boolean;
  items?: StorefrontPackage[];
  cacheState?: string;
  refreshRecommended?: boolean;
};

export const STOREFRONT_CACHE_REFRESHED_EVENT = "iumrah:storefront-cache-refreshed";

let clientRefreshPromise: Promise<void> | null = null;

function triggerClientDailyRefresh() {
  if (typeof window === "undefined" || clientRefreshPromise) return;
  clientRefreshPromise = fetch("/api/storefront/packages", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ reason: "daily-prewarm" }),
    cache: "no-store",
  })
    .then((response) => {
      if (response.ok) window.dispatchEvent(new Event(STOREFRONT_CACHE_REFRESHED_EVENT));
    })
    .catch(() => undefined)
    .finally(() => {
      clientRefreshPromise = null;
    });
}

export async function loadStorefrontPackages(options?: {
  maxPackages?: number;
  origins?: string[];
  mode?: StorefrontPackageEntryMode;
}) {
  const maxPackages = options?.maxPackages ?? 250;
  const mode = options?.mode ?? "flight-first";
  const params = new URLSearchParams({ mode, limit: String(maxPackages) });
  if (options?.origins?.length) params.set("origins", options.origins.join(","));

  try {
    const response = await fetch(`/api/storefront/packages?${params.toString()}`, { cache: "no-store" });
    const body = await response.json() as StorefrontApiResponse;
    if (body.refreshRecommended) triggerClientDailyRefresh();
    if (response.ok && body.ok && Array.isArray(body.items)) {
      return body.items
        .filter((item) => item.status === "ready" && item.pricePerPerson !== null && item.totalPackagePrice !== null)
        .slice(0, maxPackages);
    }
  } catch {
    // A failed cache request must never leak supplier fares or create endless
    // client-side "calculating" cards. The next request retries the server cache.
  }

  return [];
}


export async function loadStorefrontPackageById(packageId: string): Promise<StorefrontPackage | null> {
  if (!/^\d{10}$/.test(packageId.trim())) return null;
  try {
    const response = await fetch(`/api/storefront/packages/${encodeURIComponent(packageId)}`, { cache: "no-store" });
    if (!response.ok) return null;
    const body = await response.json() as { ok?: boolean; package?: StorefrontPackage };
    return body.ok && body.package ? body.package : null;
  } catch {
    return null;
  }
}

export function storefrontPublicFlight(leg: StorefrontLeg): StorefrontPackage["outbound"] {
  return publicFlight(leg);
}

export function storefrontStayForPackage(kind: StorefrontPackageKind, startDate: string, endDate: string) {
  return buildStay(kind, startDate, endDate);
}
