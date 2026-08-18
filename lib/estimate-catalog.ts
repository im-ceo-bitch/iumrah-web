import type { FlightCandidate, HotelCandidate, SearchCatalog, TripInput } from "@/lib/domain";
import { numberOfNights, splitStay } from "@/lib/package-engine";
import { originCode } from "@/lib/tavily";

const ORIGIN_FACTOR: Record<string, number> = {
  TAS: 1,
  SKD: 1.04,
  ALA: 1.08,
  DXB: 0.82,
};

function monthFactor(iso: string) {
  const month = Number(iso.slice(5, 7));
  if ([12, 1, 2, 3].includes(month)) return 1.12;
  if ([6, 7, 8].includes(month)) return 0.94;
  return 1;
}

function round5(value: number) {
  return Math.max(5, Math.round(value / 5) * 5);
}

function starBase(input: TripInput) {
  if (input.hotelPreference === "5") return { stars: 5 as const, makkah: 158, madinah: 132 };
  if (input.hotelPreference === "4+") return { stars: 4 as const, makkah: 108, madinah: 92 };
  return { stars: 3 as const, makkah: 78, madinah: 67 };
}

/**
 * Guaranteed no-network fallback used only when a live public-search pipeline
 * is unavailable or does not return enough usable prices. Values are planning
 * estimates, never represented as verified live fares.
 */
export function buildEstimatedCatalog(input: TripInput): SearchCatalog {
  const origin = originCode(input.from);
  const factor = (ORIGIN_FACTOR[origin] ?? 1.08) * monthFactor(input.startDate);
  const stay = splitStay(input);
  const hotel = starBase(input);

  const flightTotals = [610, 700, 825].map((value) => round5(value * factor));
  const flightShares = [0.49, 0.5, 0.51];
  const flights: FlightCandidate[] = flightTotals.map((total, index) => {
    const outboundPrice = round5(total * flightShares[index]);
    const returnPrice = round5(total - outboundPrice);
    return {
      id: `estimate-flight-${index + 1}`,
      airline: index === 0 ? "Estimated fare" : index === 1 ? "Comfort fare estimate" : "Flexible fare estimate",
      outboundOrigin: origin,
      outboundDestination: "JED",
      outboundDate: input.startDate,
      outboundPrice,
      outboundCurrency: "USD",
      returnOrigin: "MED",
      returnDestination: origin,
      returnDate: input.endDate,
      returnPrice,
      returnCurrency: "USD",
      outboundStops: index === 0 ? 1 : 0,
      returnStops: index === 0 ? 1 : 0,
      evidence: [],
    };
  });

  const hotelCandidates = (city: "makkah" | "madinah"): HotelCandidate[] => {
    const nights = city === "makkah" ? stay.makkahNights : stay.madinahNights;
    const base = city === "makkah" ? hotel.makkah : hotel.madinah;
    const checkIn = city === "makkah" ? stay.makkahCheckIn : stay.madinahCheckIn;
    const checkOut = city === "makkah" ? stay.makkahCheckOut : stay.madinahCheckOut;
    const cityLabel = city === "makkah" ? "Makkah" : "Madinah";
    return [0.86, 1, 1.24].map((tier, index) => {
      const stars = Math.min(5, Math.max(hotel.stars, hotel.stars + (index === 2 && hotel.stars < 5 ? 1 : 0))) as 3 | 4 | 5;
      return {
        id: `estimate-${city}-${index + 1}`,
        city,
        name: `${cityLabel} ${stars}★ hotel estimate`,
        stars,
        rating: null,
        distanceMeters: index === 0 ? 1500 : index === 1 ? 900 : 450,
        checkIn,
        checkOut,
        totalPrice: round5(base * nights * tier * monthFactor(input.startDate)),
        currency: "USD",
        evidence: [],
      };
    });
  };

  return {
    originCode: origin,
    pricingMode: "estimate",
    pricingNote: "Planning estimate — live public prices were unavailable. Recheck before payment.",
    flights,
    makkahHotels: hotelCandidates("makkah"),
    madinahHotels: hotelCandidates("madinah"),
    searchQueries: [],
  };
}

export function hasUsableCatalog(catalog: SearchCatalog) {
  return catalog.flights.length > 0 && catalog.makkahHotels.length > 0 && catalog.madinahHotels.length > 0;
}

export function estimatedTripDays(input: TripInput) {
  return numberOfNights(input.startDate, input.endDate);
}
