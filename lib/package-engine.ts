import type {
  GeneratedJourney,
  HotelCandidate,
  PackageBreakdown,
  PackagePlan,
  PackageSelection,
  PlanId,
  SearchCatalog,
  TripInput,
} from "@/lib/domain";
import { travelerCount } from "@/lib/domain";

const DAY_MS = 86_400_000;
const SAR_PER_USD = 3.75;
const planOrder: PlanId[] = ["economy", "comfort", "signature"];

function utcDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`);
}

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function addDays(iso: string, days: number) {
  return isoDate(new Date(utcDate(iso).getTime() + days * DAY_MS));
}

export function numberOfNights(startDate: string, endDate: string) {
  return Math.max(1, Math.round((utcDate(endDate).getTime() - utcDate(startDate).getTime()) / DAY_MS));
}

export function splitStay(input: TripInput) {
  const totalNights = numberOfNights(input.startDate, input.endDate);
  const makkahNights = Math.max(1, Math.min(totalNights - 1, Math.ceil(totalNights * 0.6)));
  const madinahNights = Math.max(1, totalNights - makkahNights);
  const makkahCheckOut = addDays(input.startDate, makkahNights);

  return {
    totalNights,
    makkahNights,
    madinahNights,
    makkahCheckIn: input.startDate,
    makkahCheckOut,
    madinahCheckIn: makkahCheckOut,
    madinahCheckOut: input.endDate,
  };
}

function toUsd(amount: number, currency: "USD" | "SAR") {
  return currency === "USD" ? amount : amount / SAR_PER_USD;
}

function flightUsd(catalog: SearchCatalog, id: string) {
  const flight = catalog.flights.find((item) => item.id === id);
  if (!flight) throw new Error(`Missing flight ${id}`);
  return toUsd(flight.outboundPrice, flight.outboundCurrency) + toUsd(flight.returnPrice, flight.returnCurrency);
}

function hotelUsd(hotels: HotelCandidate[], id: string, rooms: number) {
  const hotel = hotels.find((item) => item.id === id);
  if (!hotel) throw new Error(`Missing hotel ${id}`);
  return toUsd(hotel.totalPrice, hotel.currency) * rooms;
}

function normalize(value: number, min: number, max: number) {
  if (max <= min) return 1;
  return (value - min) / (max - min);
}

function quality(hotel: HotelCandidate) {
  const rating = hotel.rating ?? 8;
  const distance = hotel.distanceMeters ?? 1600;
  const ratingScore = Math.max(0, Math.min(1, (rating - 7.5) / 2));
  const distanceScore = 1 - Math.min(1, distance / 1800);
  return ratingScore * 0.55 + distanceScore * 0.45;
}

function flightConvenience(catalog: SearchCatalog, id: string) {
  const flight = catalog.flights.find((item) => item.id === id);
  if (!flight) return 0;
  const stops = flight.outboundStops + flight.returnStops;
  return Math.max(0, 1 - stops * 0.28);
}

function serviceBreakdown(planId: PlanId, pilgrims: number): Omit<PackageBreakdown, "flight" | "makkah" | "madinah"> {
  const signature = planId === "signature";
  const economy = planId === "economy";
  return {
    transfers: economy ? 90 : signature ? 220 : 150,
    guide: economy ? 0 : signature ? 190 : 110,
    voiceGuide: 18 * pilgrims,
    esim: 12 * pilgrims,
    care: economy ? 18 : signature ? 45 : 28,
    service: economy ? 95 : signature ? 230 : 155,
  };
}

function buildPlan(input: TripInput, catalog: SearchCatalog, planId: PlanId, selection: PackageSelection): PackagePlan {
  const pilgrims = Math.max(1, travelerCount(input.travelers));
  const flight = flightUsd(catalog, selection.flightId) * pilgrims;
  const makkah = hotelUsd(catalog.makkahHotels, selection.makkahHotelId, input.travelers.rooms);
  const madinah = hotelUsd(catalog.madinahHotels, selection.madinahHotelId, input.travelers.rooms);
  const services = serviceBreakdown(planId, pilgrims);
  const breakdown: PackageBreakdown = {
    flight: Math.round(flight),
    makkah: Math.round(makkah),
    madinah: Math.round(madinah),
    ...services,
  };
  const totalUsd = Math.round(Object.values(breakdown).reduce((sum, amount) => sum + amount, 0));
  return { id: planId, totalUsd, perPilgrimUsd: Math.round(totalUsd / pilgrims), selection, breakdown };
}

function combinations(catalog: SearchCatalog): PackageSelection[] {
  const result: PackageSelection[] = [];
  for (const flight of catalog.flights) {
    for (const makkah of catalog.makkahHotels) {
      for (const madinah of catalog.madinahHotels) {
        result.push({ flightId: flight.id, makkahHotelId: makkah.id, madinahHotelId: madinah.id });
      }
    }
  }
  return result;
}

function selectPlan(input: TripInput, catalog: SearchCatalog, planId: PlanId) {
  const candidates = combinations(catalog).map((selection) => ({ selection, plan: buildPlan(input, catalog, planId, selection) }));
  const totals = candidates.map((item) => item.plan.totalUsd);
  const min = Math.min(...totals);
  const max = Math.max(...totals);

  return candidates
    .map((item) => {
      const flight = catalog.flights.find((candidate) => candidate.id === item.selection.flightId)!;
      const makkah = catalog.makkahHotels.find((candidate) => candidate.id === item.selection.makkahHotelId)!;
      const madinah = catalog.madinahHotels.find((candidate) => candidate.id === item.selection.madinahHotelId)!;
      const priceScore = 1 - normalize(item.plan.totalUsd, min, max);
      const hotelScore = (quality(makkah) + quality(madinah)) / 2;
      const flightScore = flightConvenience(catalog, flight.id);
      const score =
        planId === "economy"
          ? priceScore * 0.72 + hotelScore * 0.18 + flightScore * 0.1
          : planId === "comfort"
            ? priceScore * 0.35 + hotelScore * 0.37 + flightScore * 0.28
            : priceScore * 0.12 + hotelScore * 0.53 + flightScore * 0.35;
      return { ...item, score };
    })
    .sort((a, b) => b.score - a.score || a.plan.totalUsd - b.plan.totalUsd)[0].plan;
}

export function generateJourney(input: TripInput, catalog: SearchCatalog): GeneratedJourney {
  const plans = Object.fromEntries(planOrder.map((id) => [id, selectPlan(input, catalog, id)])) as Record<PlanId, PackagePlan>;
  return {
    input,
    generatedAt: new Date().toISOString(),
    route: { originCode: catalog.originCode, outboundDestination: "JED", returnOrigin: "MED" },
    stay: splitStay(input),
    catalog,
    plans,
  };
}
