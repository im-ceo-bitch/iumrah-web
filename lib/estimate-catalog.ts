import type { FlightCandidate, HotelCandidate, SearchCatalog, TripInput } from "@/lib/domain";
import { outboundAirport, returnAirport, splitStay } from "@/lib/trip-utils";
import { originCodeForTrip } from "@/lib/tavily";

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

/**
 * Guaranteed no-network fallback. These are planning estimates only; the UI
 * clearly marks them as estimates and never presents them as verified fares.
 */
export function buildEstimatedCatalog(input: TripInput): SearchCatalog {
  const origin = originCodeForTrip(input);
  const cabinFactor = input.cabinClass === "business" ? 2.4 : 1;
  const factor = (ORIGIN_FACTOR[origin] ?? 1.08) * monthFactor(input.startDate) * cabinFactor;
  const stay = splitStay(input);
  const outboundDestination = outboundAirport(input);
  const returnOrigin = returnAirport(input);

  const flightTotals = [610, 700, 825, 980].map((value) => round5(value * factor));
  const flightShares = [0.49, 0.50, 0.51, 0.50];
  const flights: FlightCandidate[] = flightTotals.map((total, index) => {
    const outboundPrice = round5(total * flightShares[index]);
    const returnPrice = round5(total - outboundPrice);
    return {
      id: `estimate-flight-${index + 1}`,
      airline: index === 0 ? "Estimated fare" : index === 1 ? "Comfort fare estimate" : index === 2 ? "Flexible fare estimate" : "Premium timing estimate",
      outboundOrigin: origin,
      outboundDestination,
      outboundDate: input.startDate,
      outboundPrice,
      outboundCurrency: "USD",
      returnOrigin,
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
    if (nights <= 0) return [];
    const checkIn = city === "makkah" ? stay.makkahCheckIn : stay.madinahCheckIn;
    const checkOut = city === "makkah" ? stay.makkahCheckOut : stay.madinahCheckOut;
    if (!checkIn || !checkOut) return [];

    const cityLabel = city === "makkah" ? "Makkah" : "Madinah";
    const cityFactor = city === "makkah" ? 1 : 0.86;
    const tiers: Array<{ stars: 2 | 3 | 4 | 5; nightly: number; distance: number }> = [
      { stars: 2, nightly: 62, distance: 1800 },
      { stars: 3, nightly: 82, distance: 1200 },
      { stars: 4, nightly: 112, distance: 750 },
      { stars: 5, nightly: 175, distance: 350 },
    ];

    return tiers.map((tier, index) => ({
      id: `estimate-${city}-${index + 1}`,
      city,
      name: `${cityLabel} ${tier.stars}★ hotel estimate`,
      stars: tier.stars,
      rating: null,
      distanceMeters: tier.distance,
      checkIn,
      checkOut,
      totalPrice: round5(tier.nightly * cityFactor * nights * monthFactor(input.startDate)),
      currency: "USD",
      evidence: [],
    }));
  };

  return {
    originCode: origin,
    pricingMode: "estimate",
    pricingNote: "Planning estimate — live public prices were unavailable. Recheck before payment.",
    flights,
    makkahHotels: hotelCandidates("makkah"),
    madinahHotels: input.includeMadinah ? hotelCandidates("madinah") : [],
    searchQueries: [],
  };
}
