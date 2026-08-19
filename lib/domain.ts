export const languages = ["ru", "uz", "uz-cyrl", "en"] as const;
export type Language = (typeof languages)[number];
export const defaultLanguage: Language = "ru";

export type HotelPreference = "any" | "4+" | "5";
export type PlanId = "economy" | "standard" | "comfort" | "luxury";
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
  includeMadinah: boolean;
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
  stars: 2 | 3 | 4 | 5;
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
  madinahHotelId: string | null;
};

export type PackageCustomization = {
  accompaniment: boolean;
  ziyaratMakkah: boolean;
  ziyaratMadinah: boolean;
  meals: boolean;
  esim: boolean;
};

export type PackageServiceId =
  | "flight"
  | "makkahHotel"
  | "madinahHotel"
  | "visa"
  | "meals"
  | "transfer"
  | "accompaniment"
  | "ziyaratMakkah"
  | "ziyaratMadinah"
  | "care"
  | "esim";

export type RoomConfiguration = {
  rooms: number;
  label: string;
  capacityPerRoom: number;
};

export type VehicleConfiguration = {
  vehicles: number;
  type: "Sedan";
  capacityPerVehicle: number;
};

export type PartyPricePreview = {
  travellers: number;
  totalUsd: number;
  perPilgrimUsd: number;
  roomConfiguration: RoomConfiguration;
};

export type AlternativeQuote = {
  id: string;
  totalUsd: number;
  perPilgrimUsd: number;
};

export type PackagePlan = {
  id: PlanId;
  totalUsd: number;
  perPilgrimUsd: number;
  groupSavingsUsd: number;
  selection: PackageSelection;
  customization: PackageCustomization;
  roomConfiguration: RoomConfiguration;
  vehicleConfiguration: VehicleConfiguration;
  includedServices: PackageServiceId[];
  partyPreviews: PartyPricePreview[];
  alternativeQuotes: {
    flights: AlternativeQuote[];
    makkahHotels: AlternativeQuote[];
    madinahHotels: AlternativeQuote[];
  };
};

export type GeneratedJourney = {
  input: TripInput;
  generatedAt: string;
  route: {
    originCode: string;
    outboundDestination: "JED";
    returnOrigin: "JED" | "MED";
  };
  stay: {
    totalNights: number;
    totalDays: number;
    makkahCheckIn: string;
    makkahCheckOut: string;
    makkahNights: number;
    madinahCheckIn: string | null;
    madinahCheckOut: string | null;
    madinahNights: number;
  };
  catalog: SearchCatalog;
  plans: Record<PlanId, PackagePlan>;
};

export type RepricePlanInput = {
  selection: PackageSelection;
  customization: PackageCustomization;
};

export type RepriceRequest = {
  input: TripInput;
  catalog: SearchCatalog;
  plans: Record<PlanId, RepricePlanInput>;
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
    typeof input.includeMadinah === "boolean" &&
    integer(travelers.adults, 1, 10) &&
    integer(travelers.children, 0, 8) &&
    integer(travelers.infants, 0, 4) &&
    integer(travelers.rooms, 1, 6)
  );
}
