import {
  defaultCandidateCatalog,
  planOrder,
  type CandidateCatalog,
  type FlightId,
  type HotelPreference,
  type MadinahHotelId,
  type MakkahHotelId,
  type PackageSelections,
  type PlanId,
} from "@/lib/packages";

export type TripTravelers = {
  adults: number;
  children: number;
  infants: number;
  rooms: number;
};

export type TripInput = {
  from: string;
  startDate: string;
  endDate: string;
  flexibleDays: 0 | 1 | 2;
  hotelPreference: HotelPreference;
  travelers: TripTravelers;
};

export type PriceBreakdown = {
  flight: number;
  makkahHotel: number;
  madinahHotel: number;
  transfers: number;
  guide: number;
  voiceGuide: number;
  esim: number;
  care: number;
  service: number;
};

export type PackageQuote = {
  id: PlanId;
  selections: PackageSelections;
  totalPrice: number;
  perPilgrim: number;
  totalNights: number;
  makkahNights: number;
  madinahNights: number;
  breakdown: PriceBreakdown;
};

export type JourneySearchMeta = {
  mode: "LIVE" | "MOCK";
  model?: string;
  observedAt?: string;
  sourceCount: number;
};

export type GeneratedJourney = {
  input: TripInput;
  originCode: string;
  destinationCode: "JED";
  returnOriginCode: "MED";
  generatedAt: string;
  catalog: CandidateCatalog;
  search: JourneySearchMeta;
  packages: Record<PlanId, PackageQuote>;
};

type PlanRule = {
  price: number;
  distance: number;
  rating: number;
  flight: number;
  fit: number;
  targetTier: number;
  transferBase: number;
  transferPerTraveler: number;
  guideBase: number;
  guidePerTraveler: number;
  serviceRate: number;
  minimumService: number;
};

const planRules: Record<PlanId, PlanRule> = {
  economy: {
    price: 0.55,
    distance: 0.1,
    rating: 0.08,
    flight: 0.12,
    fit: 0.15,
    targetTier: 0,
    transferBase: 34,
    transferPerTraveler: 38,
    guideBase: 42,
    guidePerTraveler: 10,
    serviceRate: 0.072,
    minimumService: 86,
  },
  comfort: {
    price: 0.32,
    distance: 0.2,
    rating: 0.14,
    flight: 0.2,
    fit: 0.14,
    targetTier: 0.55,
    transferBase: 70,
    transferPerTraveler: 68,
    guideBase: 60,
    guidePerTraveler: 15,
    serviceRate: 0.085,
    minimumService: 118,
  },
  signature: {
    price: 0.05,
    distance: 0.28,
    rating: 0.26,
    flight: 0.21,
    fit: 0.2,
    targetTier: 1,
    transferBase: 110,
    transferPerTraveler: 92,
    guideBase: 82,
    guidePerTraveler: 24,
    serviceRate: 0.1,
    minimumService: 168,
  },
};

function parseIso(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

export function numberOfNights(startDate: string, endDate: string) {
  const milliseconds = parseIso(endDate) - parseIso(startDate);
  return Math.max(2, Math.round(milliseconds / 86_400_000));
}

export function splitNights(total: number) {
  if (total <= 3) return { makkah: Math.max(1, total - 1), madinah: 1 };
  const makkah = Math.max(2, Math.ceil(total * 0.58));
  return { makkah, madinah: Math.max(1, total - makkah) };
}

function payableTravelers(input: TripInput) {
  return input.travelers.adults + input.travelers.children * 0.72;
}

function allTravelers(input: TripInput) {
  return input.travelers.adults + input.travelers.children + input.travelers.infants;
}

function deriveOriginCode(from: string) {
  const normalized = from.trim().toLowerCase();
  const known: Record<string, string> = {
    tashkent: "TAS",
    toshkent: "TAS",
    ташкент: "TAS",
    тошкент: "TAS",
    samarkand: "SKD",
    samarqand: "SKD",
    самарканд: "SKD",
    dubai: "DXB",
    дубай: "DXB",
    almaty: "ALA",
    алматы: "ALA",
  };

  if (known[normalized]) return known[normalized];
  const letters = normalized.replace(/[^a-z]/g, "").slice(0, 3).toUpperCase();
  return letters.length === 3 ? letters : "TAS";
}

function eligibleHotelIds<T extends string>(entries: Array<[T, { stars: number }]>, preference: HotelPreference) {
  if (preference !== "5") return entries.map(([id]) => id);
  return entries.filter(([, hotel]) => hotel.stars === 5).map(([id]) => id);
}

function buildBreakdown(
  input: TripInput,
  planId: PlanId,
  selections: PackageSelections,
  catalog: CandidateCatalog,
): PriceBreakdown {
  const rule = planRules[planId];
  const flight = catalog.flightOptions[selections.flight];
  const makkah = catalog.makkahOptions[selections.makkah];
  const madinah = catalog.madinahOptions[selections.madinah];
  const totalNights = numberOfNights(input.startDate, input.endDate);
  const nights = splitNights(totalNights);
  const travelers = input.travelers;
  const serviceTravelers = payableTravelers(input);
  const totalTravelers = allTravelers(input);

  const flightCost =
    flight.groupFareTotal ??
    (flight.adultFare * travelers.adults +
      flight.adultFare * flight.childFactor * travelers.children +
      flight.infantFare * travelers.infants);
  const makkahHotel = makkah.stayTotal ?? makkah.roomNight * travelers.rooms * nights.makkah;
  const madinahHotel = madinah.stayTotal ?? madinah.roomNight * travelers.rooms * nights.madinah;
  const transfers = rule.transferBase + rule.transferPerTraveler * serviceTravelers;
  const guide = rule.guideBase + rule.guidePerTraveler * serviceTravelers;
  const voiceGuide = 10 * (travelers.adults + travelers.children);
  const esim = 14 * Math.max(1, travelers.adults);
  const care = 18 * totalTravelers;
  const subtotal = flightCost + makkahHotel + madinahHotel + transfers + guide + voiceGuide + esim + care;
  const service = Math.max(rule.minimumService, subtotal * rule.serviceRate);

  return {
    flight: Math.round(flightCost),
    makkahHotel: Math.round(makkahHotel),
    madinahHotel: Math.round(madinahHotel),
    transfers: Math.round(transfers),
    guide: Math.round(guide),
    voiceGuide: Math.round(voiceGuide),
    esim: Math.round(esim),
    care: Math.round(care),
    service: Math.round(service),
  };
}

function totalFromBreakdown(breakdown: PriceBreakdown) {
  return Object.values(breakdown).reduce((sum, value) => sum + value, 0);
}

export function pricePackage(
  input: TripInput,
  planId: PlanId,
  selections: PackageSelections,
  catalog: CandidateCatalog = defaultCandidateCatalog,
): PackageQuote {
  const breakdown = buildBreakdown(input, planId, selections, catalog);
  const totalPrice = Math.round(totalFromBreakdown(breakdown));
  const totalPilgrims = Math.max(1, allTravelers(input));
  const totalNights = numberOfNights(input.startDate, input.endDate);
  const nights = splitNights(totalNights);

  return {
    id: planId,
    selections,
    totalPrice,
    perPilgrim: Math.round(totalPrice / totalPilgrims),
    totalNights,
    makkahNights: nights.makkah,
    madinahNights: nights.madinah,
    breakdown,
  };
}

function normalize(value: number, min: number, max: number) {
  if (max === min) return 1;
  return (value - min) / (max - min);
}

function selectionScore(
  planId: PlanId,
  quote: PackageQuote,
  selections: PackageSelections,
  minPrice: number,
  maxPrice: number,
  catalog: CandidateCatalog,
) {
  const rule = planRules[planId];
  const flight = catalog.flightOptions[selections.flight];
  const makkah = catalog.makkahOptions[selections.makkah];
  const madinah = catalog.madinahOptions[selections.madinah];
  const averageDistance = (makkah.distance + madinah.distance) / 2;
  const averageRating = (makkah.rating + madinah.rating) / 2;
  const priceScore = 1 - normalize(quote.totalPrice, minPrice, maxPrice);
  const distanceScore = 1 - Math.min(1, averageDistance / 1500);
  const ratingScore = Math.max(0, Math.min(1, (averageRating - 8) / 1.2));
  const averageTier = (flight.tier + makkah.tier + madinah.tier) / 3;
  const fitScore = 1 - Math.min(1, Math.abs(averageTier - rule.targetTier));

  return (
    priceScore * rule.price +
    distanceScore * rule.distance +
    ratingScore * rule.rating +
    flight.convenience * rule.flight +
    fitScore * rule.fit
  );
}

function rankPlan(input: TripInput, planId: PlanId, catalog: CandidateCatalog) {
  const flightIds = Object.keys(catalog.flightOptions) as FlightId[];
  const makkahIds = eligibleHotelIds(
    Object.entries(catalog.makkahOptions) as Array<[MakkahHotelId, (typeof catalog.makkahOptions)[MakkahHotelId]]>,
    input.hotelPreference,
  );
  const madinahIds = eligibleHotelIds(
    Object.entries(catalog.madinahOptions) as Array<[MadinahHotelId, (typeof catalog.madinahOptions)[MadinahHotelId]]>,
    input.hotelPreference,
  );

  const quotes: PackageQuote[] = [];
  for (const flight of flightIds) {
    for (const makkah of makkahIds) {
      for (const madinah of madinahIds) {
        quotes.push(pricePackage(input, planId, { flight, makkah, madinah }, catalog));
      }
    }
  }

  const prices = quotes.map((quote) => quote.totalPrice);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  return quotes.sort((a, b) => {
    const bScore = selectionScore(planId, b, b.selections, minPrice, maxPrice, catalog);
    const aScore = selectionScore(planId, a, a.selections, minPrice, maxPrice, catalog);
    if (bScore !== aScore) return bScore - aScore;
    return a.totalPrice - b.totalPrice;
  })[0];
}

export function generateJourney(
  input: TripInput,
  catalog: CandidateCatalog = defaultCandidateCatalog,
  search: JourneySearchMeta = { mode: "MOCK", sourceCount: 0 },
): GeneratedJourney {
  const packages = Object.fromEntries(
    planOrder.map((planId) => [planId, rankPlan(input, planId, catalog)]),
  ) as Record<PlanId, PackageQuote>;

  const preferredFlight = catalog.flightOptions.recommended ?? catalog.flightOptions.cheapest;

  return {
    input,
    originCode: preferredFlight.originCode ?? deriveOriginCode(input.from),
    destinationCode: "JED",
    returnOriginCode: "MED",
    generatedAt: new Date().toISOString(),
    catalog,
    search,
    packages,
  };
}

export function optionDeltaPerPilgrim(
  input: TripInput,
  planId: PlanId,
  baseline: PackageSelections,
  kind: "flight" | "makkah" | "madinah",
  optionId: string,
  catalog: CandidateCatalog = defaultCandidateCatalog,
) {
  const next: PackageSelections = {
    ...baseline,
    ...(kind === "flight" ? { flight: optionId as FlightId } : {}),
    ...(kind === "makkah" ? { makkah: optionId as MakkahHotelId } : {}),
    ...(kind === "madinah" ? { madinah: optionId as MadinahHotelId } : {}),
  };
  const baselinePrice = pricePackage(input, planId, baseline, catalog).perPilgrim;
  const nextPrice = pricePackage(input, planId, next, catalog).perPilgrim;
  return nextPrice - baselinePrice;
}
