export const languages = ["ru", "uz", "uz-cyrl", "en"] as const;
export type Language = (typeof languages)[number];
export const defaultLanguage: Language = "ru";

export type HotelPreference = "any" | "4+" | "5";
export type PlanId = "economy" | "comfort" | "signature";
export type Currency = "USD" | "SAR";

export type Travelers = {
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
  travelers: Travelers;
};

export type SourceEvidence = {
  url: string;
  title: string;
  observedAt: string;
};

export type FlightCandidate = {
  id: string;
  airline: string;
  outboundOrigin: string;
  outboundDestination: string;
  outboundDate: string;
  outboundPrice: number;
  outboundCurrency: Currency;
  returnOrigin: string;
  returnDestination: string;
  returnDate: string;
  returnPrice: number;
  returnCurrency: Currency;
  outboundStops: number;
  returnStops: number;
  evidence: SourceEvidence[];
};

export type HotelCandidate = {
  id: string;
  city: "makkah" | "madinah";
  name: string;
  stars: 3 | 4 | 5;
  rating: number | null;
  distanceMeters: number | null;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  currency: Currency;
  evidence: SourceEvidence[];
};

export type PricingMode = "live" | "search" | "mixed" | "estimate";

export type SearchCatalog = {
  originCode: string;
  pricingMode: PricingMode;
  pricingNote: string;
  flights: FlightCandidate[];
  makkahHotels: HotelCandidate[];
  madinahHotels: HotelCandidate[];
  searchQueries: string[];
};

export type PackageSelection = {
  flightId: string;
  makkahHotelId: string;
  madinahHotelId: string;
};

export type PackageBreakdown = {
  flight: number;
  makkah: number;
  madinah: number;
  transfers: number;
  guide: number;
  voiceGuide: number;
  esim: number;
  care: number;
  service: number;
};

export type PackagePlan = {
  id: PlanId;
  totalUsd: number;
  perPilgrimUsd: number;
  selection: PackageSelection;
  breakdown: PackageBreakdown;
};

export type GeneratedJourney = {
  input: TripInput;
  generatedAt: string;
  route: {
    originCode: string;
    outboundDestination: "JED";
    returnOrigin: "MED";
  };
  stay: {
    totalNights: number;
    makkahCheckIn: string;
    makkahCheckOut: string;
    makkahNights: number;
    madinahCheckIn: string;
    madinahCheckOut: string;
    madinahNights: number;
  };
  catalog: SearchCatalog;
  plans: Record<PlanId, PackagePlan>;
};

export function isLanguage(value: string): value is Language {
  return (languages as readonly string[]).includes(value);
}

export function travelerCount(travelers: Travelers) {
  return travelers.adults + travelers.children + travelers.infants;
}

export function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function isTripInput(value: unknown): value is TripInput {
  if (!value || typeof value !== "object") return false;
  const input = value as Partial<TripInput>;
  const travelers = input.travelers;
  if (!travelers) return false;

  const integer = (item: unknown, min: number, max: number) =>
    typeof item === "number" && Number.isInteger(item) && item >= min && item <= max;

  return (
    typeof input.from === "string" &&
    input.from.trim().length >= 2 &&
    input.from.trim().length <= 80 &&
    isIsoDate(input.startDate) &&
    isIsoDate(input.endDate) &&
    input.endDate > input.startDate &&
    (input.flexibleDays === 0 || input.flexibleDays === 1 || input.flexibleDays === 2) &&
    (input.hotelPreference === "any" || input.hotelPreference === "4+" || input.hotelPreference === "5") &&
    integer(travelers.adults, 1, 10) &&
    integer(travelers.children, 0, 8) &&
    integer(travelers.infants, 0, 4) &&
    integer(travelers.rooms, 1, 6)
  );
}
