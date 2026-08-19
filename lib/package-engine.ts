import type {
  GeneratedJourney,
  HotelCandidate,
  PackageCustomization,
  PackageSelection,
  PlanId,
  SearchCatalog,
  TripInput,
} from "@/lib/domain";
import { calculatePackagePlan, defaultCustomization } from "@/lib/pricing/pricing-engine";
import { outboundAirport, returnAirport, splitStay } from "@/lib/trip-utils";

export { numberOfNights, splitStay } from "@/lib/trip-utils";

const planOrder: PlanId[] = ["economy", "standard", "comfort", "luxury"];

function toUsd(amount: number, currency: "USD" | "SAR") {
  return currency === "USD" ? amount : amount / 3.75;
}

function hotelUsd(hotel: HotelCandidate) {
  return toUsd(hotel.totalPrice, hotel.currency);
}

function quality(hotel: HotelCandidate, preference: TripInput["stayPreference"] = "near") {
  const rating = hotel.rating ?? 8;
  const distance = hotel.distanceMeters ?? 1600;
  const ratingScore = Math.max(0, Math.min(1, (rating - 7.2) / 2.5));
  const distanceScore = 1 - Math.min(1, distance / 2000);
  const starScore = (hotel.stars - 2) / 3;
  if (preference === "value") return ratingScore * 0.45 + distanceScore * 0.2 + starScore * 0.35;
  if (preference === "walkable") return ratingScore * 0.2 + distanceScore * 0.65 + starScore * 0.15;
  return ratingScore * 0.25 + distanceScore * 0.55 + starScore * 0.2;
}

function flightConvenience(catalog: SearchCatalog, id: string) {
  const flight = catalog.flights.find((item) => item.id === id);
  if (!flight) return 0;
  const stops = flight.outboundStops + flight.returnStops;
  return Math.max(0, 1 - stops * 0.28);
}

function minimumStars(planId: PlanId) {
  if (planId === "luxury") return 5;
  if (planId === "comfort") return 3;
  if (planId === "standard") return 2;
  return 2;
}

function eligibleHotels(hotels: HotelCandidate[], planId: PlanId) {
  const minimum = minimumStars(planId);
  const eligible = hotels.filter((hotel) => hotel.stars >= minimum);
  if (eligible.length) return eligible;
  const highest = Math.max(...hotels.map((hotel) => hotel.stars));
  return hotels.filter((hotel) => hotel.stars === highest);
}

function combinations(catalog: SearchCatalog, input: TripInput, planId: PlanId): PackageSelection[] {
  const makkah = eligibleHotels(catalog.makkahHotels, planId);
  const madinah = input.includeMadinah ? eligibleHotels(catalog.madinahHotels, planId) : [];
  const result: PackageSelection[] = [];

  for (const flight of catalog.flights) {
    for (const makkahHotel of makkah) {
      if (!input.includeMadinah) {
        result.push({ flightId: flight.id, makkahHotelId: makkahHotel.id, madinahHotelId: null });
        continue;
      }
      for (const madinahHotel of madinah) {
        result.push({ flightId: flight.id, makkahHotelId: makkahHotel.id, madinahHotelId: madinahHotel.id });
      }
    }
  }
  return result;
}

function scoreSelection(catalog: SearchCatalog, input: TripInput, planId: PlanId, selection: PackageSelection) {
  const flight = catalog.flights.find((candidate) => candidate.id === selection.flightId)!;
  const makkah = catalog.makkahHotels.find((candidate) => candidate.id === selection.makkahHotelId)!;
  const madinah = selection.madinahHotelId
    ? catalog.madinahHotels.find((candidate) => candidate.id === selection.madinahHotelId) ?? null
    : null;

  const flightPrice = toUsd(flight.outboundPrice, flight.outboundCurrency) + toUsd(flight.returnPrice, flight.returnCurrency);
  const stayPrice = hotelUsd(makkah) + (madinah ? hotelUsd(madinah) : 0);
  const price = flightPrice + stayPrice;
  const hotelScore = madinah
    ? (quality(makkah, input.stayPreference) + quality(madinah, input.stayPreference)) / 2
    : quality(makkah, input.stayPreference);
  const flightScore = flightConvenience(catalog, flight.id);

  const weights = planId === "economy"
    ? { price: 0.72, hotel: 0.18, flight: 0.10 }
    : planId === "standard"
      ? { price: 0.55, hotel: 0.28, flight: 0.17 }
      : planId === "comfort"
        ? { price: 0.32, hotel: 0.40, flight: 0.28 }
        : { price: 0.12, hotel: 0.55, flight: 0.33 };

  return { price, hotelScore, flightScore, weights };
}

function selectPlan(input: TripInput, catalog: SearchCatalog, planId: PlanId, customization?: PackageCustomization) {
  const selections = combinations(catalog, input, planId);
  if (!selections.length) throw new Error(`No candidates for ${planId}`);

  const metrics = selections.map((selection) => ({ selection, ...scoreSelection(catalog, input, planId, selection) }));
  const minPrice = Math.min(...metrics.map((item) => item.price));
  const maxPrice = Math.max(...metrics.map((item) => item.price));
  const normalizePrice = (price: number) => maxPrice <= minPrice ? 1 : 1 - (price - minPrice) / (maxPrice - minPrice);

  const winner = metrics
    .map((item) => ({
      selection: item.selection,
      price: item.price,
      score:
        normalizePrice(item.price) * item.weights.price +
        item.hotelScore * item.weights.hotel +
        item.flightScore * item.weights.flight,
    }))
    .sort((a, b) => b.score - a.score || a.price - b.price)[0];

  return calculatePackagePlan(input, catalog, planId, winner.selection, customization ?? defaultCustomization(input));
}

export function repricePlans(
  input: TripInput,
  catalog: SearchCatalog,
  plans: Record<PlanId, { selection: PackageSelection; customization: ReturnType<typeof defaultCustomization> }>,
) {
  return Object.fromEntries(
    planOrder.map((id) => [id, calculatePackagePlan(input, catalog, id, plans[id].selection, plans[id].customization)]),
  ) as GeneratedJourney["plans"];
}

export function generateJourney(input: TripInput, catalog: SearchCatalog, customization?: PackageCustomization): GeneratedJourney {
  const plans = Object.fromEntries(planOrder.map((id) => [id, selectPlan(input, catalog, id, customization)])) as GeneratedJourney["plans"];
  return {
    input,
    generatedAt: new Date().toISOString(),
    route: {
      originCode: catalog.originCode,
      outboundDestination: outboundAirport(input),
      returnOrigin: returnAirport(input),
    },
    stay: splitStay(input),
    catalog,
    plans,
  };
}
