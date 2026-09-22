import {
  fetchCuratedRecommendations,
  fetchHotelDetail,
  fetchHotelsByCity,
  fetchStorefrontFlightBoard,
  recommendationRole,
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
  makkahNights?: number;
  madinahNights?: number;
  hotelFirstVariant?: "short" | "balanced" | "extended" | null;
  hotelFirstVariantIndex?: number | null;
  hotelFirstVariantMinDays?: number | null;
  hotelFirstVariantMaxDays?: number | null;
  hotelFirstAnchorCity?: "Makkah" | "Madinah" | null;
  hotelFirstAnchorHotelId?: string | null;
  hotelFirstEngineVersion?: number | null;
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
 * Hotel First is built as three server-owned trip choices around one concrete
 * hotel. All choices for the same hotel reuse the same outbound flight whenever
 * inventory allows; the return flight moves to create short / balanced / extended
 * durations. The selected hotel is immutable inside the snapshot and every
 * choice receives its own public Package ID when the daily cache is persisted.
 */
type HotelFirstVariantSpec = {
  key: "short" | "balanced" | "extended";
  index: number;
  minDays: number;
  maxDays: number;
  targetDays: number;
};

function hotelFirstVariantSpecs(hotel: HotelSummary, anchorCity: "Makkah" | "Madinah"): HotelFirstVariantSpec[] {
  const premium = (hotel.stars ?? 3) >= 4;
  if (anchorCity === "Madinah") {
    return premium
      ? [
          { key: "short", index: 0, minDays: 4, maxDays: 6, targetDays: 4 },
          { key: "balanced", index: 1, minDays: 6, maxDays: 8, targetDays: 7 },
          { key: "extended", index: 2, minDays: 8, maxDays: 10, targetDays: 9 },
        ]
      : [
          { key: "short", index: 0, minDays: 4, maxDays: 6, targetDays: 4 },
          { key: "balanced", index: 1, minDays: 6, maxDays: 10, targetDays: 7 },
          { key: "extended", index: 2, minDays: 10, maxDays: 14, targetDays: 12 },
        ];
  }

  return premium
    ? [
        { key: "short", index: 0, minDays: 2, maxDays: 4, targetDays: 2 },
        { key: "balanced", index: 1, minDays: 4, maxDays: 8, targetDays: 6 },
        { key: "extended", index: 2, minDays: 8, maxDays: 10, targetDays: 9 },
      ]
    : [
        { key: "short", index: 0, minDays: 2, maxDays: 4, targetDays: 2 },
        { key: "balanced", index: 1, minDays: 4, maxDays: 8, targetDays: 6 },
        { key: "extended", index: 2, minDays: 8, maxDays: 14, targetDays: 11 },
      ];
}

function hotelFirstAnchorCity(hotel: HotelSummary): "Makkah" | "Madinah" {
  const city = hotel.city.toLowerCase();
  return city.includes("mad") || city.includes("med") ? "Madinah" : "Makkah";
}

function hotelFirstStay(anchorCity: "Makkah" | "Madinah", outbound: StorefrontLeg, inbound: StorefrontLeg): StayPlan {
  const startDate = dateOnly(outbound.departure_at);
  const endDate = dateOnly(inbound.departure_at);
  const totalNights = Math.max(1, dayDistance(startDate, endDate));

  // 2–3 day Makkah hotel packages stay in Makkah only. From four days onward,
  // Madinah is fixed at two nights and the remaining nights stay in Makkah:
  // 4 = 2+2, 5 = 3+2, 7 = 5+2, etc. Madinah-anchored packages always include
  // Makkah and therefore start at four days.
  const includeMadinah = anchorCity === "Madinah" || totalNights >= 4;
  const madinahNights = includeMadinah ? Math.min(2, Math.max(1, totalNights - 2)) : 0;
  const makkahNights = Math.max(1, totalNights - madinahNights);

  if (anchorCity === "Madinah") {
    const madinahCheckIn = startDate;
    const madinahCheckOut = addDays(startDate, madinahNights);
    return {
      startDate,
      endDate,
      totalNights,
      totalDays: totalNights,
      makkahNights,
      madinahNights,
      makkahCheckIn: madinahCheckOut,
      makkahCheckOut: endDate,
      madinahCheckIn,
      madinahCheckOut,
    };
  }

  const makkahCheckIn = startDate;
  const makkahCheckOut = addDays(startDate, makkahNights);
  return {
    startDate,
    endDate,
    totalNights,
    totalDays: totalNights,
    makkahNights,
    madinahNights,
    makkahCheckIn,
    makkahCheckOut,
    madinahCheckIn: makkahCheckOut,
    madinahCheckOut: endDate,
  };
}

function usableHotelFirstOneWay(option: StorefrontFlightOption) {
  return !option.inbound
    && option.currency.toUpperCase() === "USD"
    && Number.isFinite(option.perTravelerFare)
    && option.perTravelerFare > 0;
}

function hotelFirstReturnPool(
  options: StorefrontFlightOption[],
  origin: string,
  outbound: StorefrontFlightOption,
  spec: HotelFirstVariantSpec,
) {
  return options.filter((option) => {
    if (!usableHotelFirstOneWay(option)) return false;
    if (!isSaudiAirport(option.outbound.origin)) return false;
    if (!allowedReturnDestination(option.outbound.destination, origin)) return false;
    const gap = dayDistance(outbound.outbound.departure_at, option.outbound.departure_at);
    return gap >= spec.minDays && gap <= spec.maxDays;
  });
}

function hotelFirstOutboundCandidates(
  options: StorefrontFlightOption[],
  origin: string,
  anchorCity: "Makkah" | "Madinah",
  specs: HotelFirstVariantSpec[],
  limit = 3,
) {
  const preferredSaudi = anchorCity === "Madinah" ? "MED" : "JED";
  return options
    .filter((option) => usableHotelFirstOneWay(option)
      && option.outbound.origin.toUpperCase() === origin.toUpperCase()
      && isSaudiAirport(option.outbound.destination))
    .map((option) => {
      const pools = specs.map((spec) => hotelFirstReturnPool(options, origin, option, spec));
      const coverage = pools.reduce((count, pool) => count + Number(pool.length > 0), 0);
      const distancePenalty = pools.reduce((sum, pool, index) => {
        if (!pool.length) return sum + 99;
        const target = specs[index].targetDays;
        const best = Math.min(...pool.map((candidate) => Math.abs(dayDistance(option.outbound.departure_at, candidate.outbound.departure_at) - target)));
        return sum + best;
      }, 0);
      return { option, coverage, distancePenalty };
    })
    .filter((row) => row.coverage > 0)
    .sort((a, b) => {
      if (a.coverage !== b.coverage) return b.coverage - a.coverage;
      const aPreferred = a.option.outbound.destination.toUpperCase() === preferredSaudi ? 0 : 1;
      const bPreferred = b.option.outbound.destination.toUpperCase() === preferredSaudi ? 0 : 1;
      if (aPreferred !== bPreferred) return aPreferred - bPreferred;
      if (a.option.outbound.departure_at !== b.option.outbound.departure_at) return a.option.outbound.departure_at.localeCompare(b.option.outbound.departure_at);
      if (a.distancePenalty !== b.distancePenalty) return a.distancePenalty - b.distancePenalty;
      if (a.option.priority !== b.option.priority) return a.option.priority - b.option.priority;
      return a.option.perTravelerFare - b.option.perTravelerFare;
    })
    .slice(0, Math.max(1, limit))
    .map((row) => row.option);
}

function hotelFirstReturnCandidates(
  options: StorefrontFlightOption[],
  origin: string,
  outbound: StorefrontFlightOption,
  anchorCity: "Makkah" | "Madinah",
  spec: HotelFirstVariantSpec,
  usedReturnIDs: Set<string>,
  usedDurations: Set<number>,
  limit = 3,
) {
  const preferredSaudiOrigin = anchorCity === "Madinah" ? "JED" : (spec.key === "short" ? "JED" : "MED");
  return hotelFirstReturnPool(options, origin, outbound, spec)
    .filter((option) => {
      if (usedReturnIDs.has(option.id)) return false;
      const gap = dayDistance(outbound.outbound.departure_at, option.outbound.departure_at);
      return !usedDurations.has(gap);
    })
    .sort((a, b) => {
      const aGap = dayDistance(outbound.outbound.departure_at, a.outbound.departure_at);
      const bGap = dayDistance(outbound.outbound.departure_at, b.outbound.departure_at);
      const aPreferredSaudi = a.outbound.origin.toUpperCase() === preferredSaudiOrigin ? 0 : 1;
      const bPreferredSaudi = b.outbound.origin.toUpperCase() === preferredSaudiOrigin ? 0 : 1;
      if (aPreferredSaudi !== bPreferredSaudi) return aPreferredSaudi - bPreferredSaudi;
      const aPreferredHome = a.outbound.destination.toUpperCase() === origin.toUpperCase() ? 0 : 1;
      const bPreferredHome = b.outbound.destination.toUpperCase() === origin.toUpperCase() ? 0 : 1;
      if (aPreferredHome !== bPreferredHome) return aPreferredHome - bPreferredHome;
      const target = Math.abs(aGap - spec.targetDays) - Math.abs(bGap - spec.targetDays);
      if (target !== 0) return target;
      if (a.perTravelerFare !== b.perTravelerFare) return a.perTravelerFare - b.perTravelerFare;
      return a.outbound.departure_at.localeCompare(b.outbound.departure_at);
    })
    .slice(0, Math.max(1, limit));
}

function fallbackCompanionHotel(hotels: HotelSummary[], tier: PackageTier): StorefrontHotelChoice | null {
  const targetStars = tier === "luxury" ? 5 : tier === "comfort" ? 4 : 3;
  const hotel = [...hotels]
    .filter((candidate) => Boolean(candidate.id) && Boolean(candidate.name))
    .sort((a, b) => {
      const starGap = Math.abs((a.stars ?? 3) - targetStars) - Math.abs((b.stars ?? 3) - targetStars);
      if (starGap !== 0) return starGap;
      const ratingGap = (b.rating ?? 0) - (a.rating ?? 0);
      if (ratingGap !== 0) return ratingGap;
      return a.name.localeCompare(b.name);
    })[0];
  return hotel ? { hotel, roomId: null } : null;
}

async function companionHotel(
  tier: PackageTier,
  city: "Makkah" | "Madinah",
  travelers: { adults: number; children: number; infants: number; rooms: number },
  baseUrl?: string,
) {
  try {
    return await resolveHotelForTier(tier, city, travelers, baseUrl);
  } catch {
    if (tier !== "standard") {
      try { return await resolveHotelForTier("standard", city, travelers, baseUrl); }
      catch { return null; }
    }
    return null;
  }
}

export async function buildHotelFirstStorefrontPackages(options?: {
  maxHotels?: number;
  origins?: string[];
  baseUrl?: string;
}) {
  const baseUrl = options?.baseUrl;
  const origins = (options?.origins?.length ? options.origins : ["TAS"])
    .map((value) => value.trim().toUpperCase())
    .filter((value, index, list) => value && list.indexOf(value) === index);
  const maxHotels = options?.maxHotels ? Math.max(1, options.maxHotels) : null;
  const travelers = { adults: 2, children: 0, infants: 0, rooms: 1 };

  const [makkahResult, madinahResult, boardRows] = await Promise.all([
    fetchHotelsByCity("Makkah", baseUrl).catch(() => [] as HotelSummary[]),
    fetchHotelsByCity("Madinah", baseUrl).catch(() => [] as HotelSummary[]),
    mapWithConcurrency(origins, 4, async (origin) => {
      try { return { origin, board: await fetchStorefrontFlightBoard(origin, baseUrl) }; }
      catch { return null; }
    }),
  ]);
  const allCatalogHotels = [...makkahResult, ...madinahResult]
    .filter((hotel, index, list) => hotel.id && hotel.name && list.findIndex((item) => item.id === hotel.id) === index);
  // Hotel First must never hide a database hotel because of a package-engine cap.
  // `maxHotels` remains available only for explicit diagnostics/tests; production
  // passes no limit and therefore processes the complete catalogue.
  const hotels = maxHotels ? allCatalogHotels.slice(0, maxHotels) : allCatalogHotels;
  if (!hotels.length || !boardRows.length) return [];

  const enriched = await mapWithConcurrency(hotels, 8, async (hotel) => enrichHotelMedia(hotel, baseUrl));
  const companionEntries = await Promise.all(
    (["standard", "comfort", "luxury"] as PackageTier[]).flatMap((tier) =>
      (["Makkah", "Madinah"] as const).map(async (city) => {
        const resolved = await companionHotel(tier, city, travelers, baseUrl);
        const fallbackPool = city === "Makkah" ? makkahResult : madinahResult;
        return [
          `${tier}:${city}`,
          resolved ?? fallbackCompanionHotel(fallbackPool, tier),
        ] as const;
      }),
    ),
  );
  const companions = new Map<string, StorefrontHotelChoice | null>(companionEntries);
  const work = boardRows.flatMap(({ origin, board }) => enriched.map((hotel) => ({ origin, board, hotel })));

  // Flights are reusable components, not inventory "owned" by one hotel package.
  // Hotels with the same origin / city / duration policy intentionally read from
  // the same outbound candidate pool. A TAS → JED flight may therefore appear in
  // every Hotel First package whose dates fit it. Package IDs remain unique;
  // flight IDs do not need to be unique across hotels.
  const reusableOutboundPools = new Map<string, StorefrontFlightOption[]>();

  const quoted = await mapWithConcurrency(work, 6, async ({ origin, board, hotel }): Promise<StorefrontPackage[] | null> => {
    const anchorCity = hotelFirstAnchorCity(hotel);
    const tier = automaticTierForHotel(hotel);
    const specs = hotelFirstVariantSpecs(hotel, anchorCity);
    const poolKey = `${origin}:${anchorCity}:${specs.map((spec) => `${spec.minDays}-${spec.maxDays}-${spec.targetDays}`).join("|")}`;
    let outboundCandidates = reusableOutboundPools.get(poolKey);
    if (!outboundCandidates) {
      outboundCandidates = hotelFirstOutboundCandidates(board.options, origin, anchorCity, specs, 6);
      reusableOutboundPools.set(poolKey, outboundCandidates);
    }
    if (!outboundCandidates.length) return null;

    const companionMakkah = anchorCity === "Madinah" ? (companions.get(`${tier}:Makkah`) ?? null) : null;
    const companionMadinah = anchorCity === "Makkah" ? (companions.get(`${tier}:Madinah`) ?? null) : null;
    const fallbackBySpec = new Map<HotelFirstVariantSpec["key"], StorefrontPackage>();
    let bestVariants: StorefrontPackage[] = [];

    for (const outboundOption of outboundCandidates) {
      // These sets are local to this one hotel only. They prevent duplicate
      // duration cards inside the same carousel, but never reserve a flight
      // against another hotel. The next hotel starts with fresh sets.
      const usedReturnIDs = new Set<string>();
      const usedDurations = new Set<number>();
      const variants: StorefrontPackage[] = [];

      for (const spec of specs) {
        const inboundCandidates = hotelFirstReturnCandidates(
          board.options,
          origin,
          outboundOption,
          anchorCity,
          spec,
          usedReturnIDs,
          usedDurations,
          6,
        );
        if (!inboundCandidates.length) continue;

        for (const inboundOption of inboundCandidates) {
          const stay = hotelFirstStay(anchorCity, outboundOption.outbound, inboundOption.outbound);
          const requiresMadinah = stay.madinahNights > 0;
          const makkahChoice: StorefrontHotelChoice | null = anchorCity === "Makkah"
            ? { hotel, roomId: null }
            : companionMakkah;
          const madinahChoice: StorefrontHotelChoice | null = anchorCity === "Madinah"
            ? { hotel, roomId: null }
            : (requiresMadinah ? companionMadinah : null);
          if (!makkahChoice || (requiresMadinah && !madinahChoice)) continue;

          const providerItineraryId = `curated:${outboundOption.id}+${inboundOption.id}`;
          try {
            const quote = await requestPackageQuote({
              tier,
              travelers,
              journey: {
                id: providerItineraryId,
                providerItineraryId,
                outboundOfferId: outboundOption.id,
                inboundOfferId: inboundOption.id,
                outbound: outboundOption.outbound,
                inbound: inboundOption.outbound,
                currency: "USD",
                observedAt: [outboundOption.observedAt, inboundOption.observedAt].sort().slice(-1)[0] ?? new Date().toISOString(),
              },
              stay,
              meals: { makkahLunch: false, makkahDinner: false, madinahDinner: false },
              transferVehicle: null,
              haramainEnabled: false,
              haramainFareClass: "economy",
              haramainTicketCount: 0,
              makkahHotelId: makkahChoice.hotel.id,
              makkahRoomId: makkahChoice.roomId,
              madinahHotelId: madinahChoice?.hotel.id ?? null,
              madinahRoomId: madinahChoice?.roomId ?? null,
            }, baseUrl);
            if (!(quote.pricePerPerson > 0) || !(quote.totalPackagePrice > 0)) continue;

            const builtVariant: StorefrontPackage = {
              id: `hotel-first:${origin}:${hotel.id}:${spec.key}:${outboundOption.id}:${inboundOption.id}:${quote.quoteId}`,
              entryMode: "hotel-first",
              status: "ready",
              originCode: origin,
              originCity: ORIGIN_CITY_MAP[origin] ?? origin,
              destinationCode: outboundOption.outbound.destination.toUpperCase(),
              tier,
              kind: requiresMadinah ? "makkah-madinah" : "makkah-only",
              startDate: stay.startDate,
              endDate: stay.endDate,
              totalDays: stay.totalDays,
              totalNights: stay.totalNights,
              makkahNights: stay.makkahNights,
              madinahNights: stay.madinahNights,
              hotelFirstVariant: spec.key,
              hotelFirstVariantIndex: spec.index,
              hotelFirstVariantMinDays: spec.minDays,
              hotelFirstVariantMaxDays: spec.maxDays,
              hotelFirstAnchorCity: anchorCity,
              hotelFirstAnchorHotelId: hotel.id,
              hotelFirstEngineVersion: 4,
              outbound: publicFlight(outboundOption.outbound),
              inbound: publicFlight(inboundOption.outbound),
              providerItineraryId,
              outboundOfferId: outboundOption.id,
              inboundOfferId: inboundOption.id,
              imageUrl: coverImage(hotel.images),
              hotelImages: hotelImageUrls(hotel.images),
              hotelName: makkahChoice.hotel.name,
              hotelSecondaryName: madinahChoice?.hotel.name ?? null,
              hotelCity: hotel.city,
              hotelStars: hotel.stars,
              hotelRating: hotel.rating,
              hotelReviewCount: hotel.reviewCount,
              makkahHotelId: makkahChoice.hotel.id,
              madinahHotelId: madinahChoice?.hotel.id ?? null,
              routeSummary: `${outboundOption.outbound.origin} → ${outboundOption.outbound.destination} + ${inboundOption.outbound.origin} → ${inboundOption.outbound.destination} · ${stay.totalDays} d · Hotel First ${spec.key}`,
              pricePerPerson: quote.pricePerPerson,
              totalPackagePrice: quote.totalPackagePrice,
              currency: quote.currency,
              isEstimated: quote.isEstimated,
              configuration: {
                adults: 2,
                children: 0,
                infants: 0,
                rooms: 1,
                makkahLunch: false,
                makkahDinner: false,
                madinahDinner: false,
                transferVehicle: null,
                haramainEnabled: false,
                haramainFareClass: "economy",
                haramainTicketCount: 0,
                makkahRoomId: makkahChoice.roomId,
                madinahRoomId: madinahChoice?.roomId ?? null,
              },
            };
            variants.push(builtVariant);
            if (!fallbackBySpec.has(spec.key)) fallbackBySpec.set(spec.key, builtVariant);
            usedReturnIDs.add(inboundOption.id);
            usedDurations.add(dayDistance(outboundOption.outbound.departure_at, inboundOption.outbound.departure_at));
            break;
          } catch {
            // Try the next return flight for the same duration before giving up.
            // Hotel First must not disappear just because one flight/date pairing
            // has no quotable room inventory.
          }
        }
      }

      if (variants.length > bestVariants.length) bestVariants = variants;
      if (bestVariants.length === specs.length) break;
    }

    if (bestVariants.length < specs.length) {
      const presentKeys = new Set(bestVariants.map((variant) => variant.hotelFirstVariant));
      const presentDurations = new Set(bestVariants.map((variant) => variant.totalDays));
      for (const spec of specs) {
        if (presentKeys.has(spec.key)) continue;
        const fallback = fallbackBySpec.get(spec.key);
        if (!fallback || presentDurations.has(fallback.totalDays)) continue;
        bestVariants.push(fallback);
        presentKeys.add(spec.key);
        presentDurations.add(fallback.totalDays);
      }
      bestVariants.sort((a, b) => (a.hotelFirstVariantIndex ?? 99) - (b.hotelFirstVariantIndex ?? 99));
    }

    return bestVariants.length ? bestVariants : null;
  });

  return quoted.flat();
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

export function storefrontStayForPackage(
  kind: StorefrontPackageKind,
  startDate: string,
  endDate: string,
  exact?: { makkahNights?: number; madinahNights?: number; anchorCity?: "Makkah" | "Madinah" | null },
) {
  if (typeof exact?.makkahNights === "number" && typeof exact?.madinahNights === "number") {
    const totalNights = Math.max(1, exact.makkahNights + exact.madinahNights);
    const anchorCity = exact.anchorCity ?? "Madinah";
    if (anchorCity === "Makkah") {
      const makkahCheckOut = addDays(startDate, exact.makkahNights);
      return {
        startDate, endDate, totalNights, totalDays: totalNights,
        makkahNights: exact.makkahNights, madinahNights: exact.madinahNights,
        makkahCheckIn: startDate, makkahCheckOut,
        madinahCheckIn: makkahCheckOut, madinahCheckOut: endDate,
      };
    }
    const madinahCheckOut = addDays(startDate, exact.madinahNights);
    return {
      startDate, endDate, totalNights, totalDays: totalNights,
      makkahNights: exact.makkahNights, madinahNights: exact.madinahNights,
      makkahCheckIn: madinahCheckOut, makkahCheckOut: endDate,
      madinahCheckIn: startDate, madinahCheckOut,
    };
  }
  return buildStay(kind, startDate, endDate);
}
