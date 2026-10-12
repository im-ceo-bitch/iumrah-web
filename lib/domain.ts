export const languages = ["ru", "uz", "uz-cyrl", "en", "tr", "id", "ms"] as const;
export type Language = (typeof languages)[number];
export const defaultLanguage: Language = "ru";

export type HotelPreference = "1" | "2" | "3" | "4" | "5";
export type PlanId = "economy" | "standard" | "comfort" | "luxury";
export type Currency = "USD" | "SAR";
export type CabinClass = "economy" | "business";
export type GuideMeetingPoint = "airport" | "hotel";
export type StayPreference = "value" | "near" | "walkable";

export type Travelers = {
  adults: number;
  children: number;
  infants: number;
  rooms: number;
};

export type TripInput = {
  from: string;
  originCode?: string;
  arrivalAirportCode?: "JED" | "MED";
  cabinClass?: CabinClass;
  preferredPlan?: PlanId;
  stayPreference?: StayPreference;
  makkahNights?: number;
  madinahNights?: number;
  startDate: string;
  endDate: string;
  flexibleDays: 0 | 1 | 2 | 3;
  hotelPreference: HotelPreference;
  includeMadinah: boolean;
  travelers: Travelers;
};

export type SourceEvidence = {
  url: string;
  title: string;
  observedAt: string;
  faviconUrl?: string | null;
  imageUrl?: string | null;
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
  outboundDepartureTime?: string | null;
  outboundArrivalTime?: string | null;
  returnDepartureTime?: string | null;
  returnArrivalTime?: string | null;
  outboundDuration?: string | null;
  returnDuration?: string | null;
  logoUrl?: string | null;
  evidence: SourceEvidence[];
};

export type HotelCandidate = {
  id: string;
  city: "makkah" | "madinah";
  name: string;
  stars: 1 | 2 | 3 | 4 | 5;
  rating: number | null;
  distanceMeters: number | null;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  currency: Currency;
  imageUrl?: string | null;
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
  guideMeetingPoint: GuideMeetingPoint;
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
  | "haramainTrain"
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
    outboundDestination: "JED" | "MED";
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

export type GenerateRequest = {
  input: TripInput;
  customization?: PackageCustomization;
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
    (input.originCode === undefined || /^[A-Z]{3}$/.test(input.originCode)) &&
    (input.arrivalAirportCode === undefined || input.arrivalAirportCode === "JED" || input.arrivalAirportCode === "MED") &&
    (input.cabinClass === undefined || input.cabinClass === "economy" || input.cabinClass === "business") &&
    (input.preferredPlan === undefined || input.preferredPlan === "economy" || input.preferredPlan === "standard" || input.preferredPlan === "comfort" || input.preferredPlan === "luxury") &&
    (input.stayPreference === undefined || input.stayPreference === "value" || input.stayPreference === "near" || input.stayPreference === "walkable") &&
    (input.flexibleDays === 0 || input.flexibleDays === 1 || input.flexibleDays === 2 || input.flexibleDays === 3) &&
    (input.hotelPreference === "1" || input.hotelPreference === "2" || input.hotelPreference === "3" || input.hotelPreference === "4" || input.hotelPreference === "5") &&
    typeof input.includeMadinah === "boolean" &&
    integer(travelers.adults, 1, 9) &&
    integer(travelers.children, 0, 8) &&
    integer(travelers.infants, 0, 8) &&
    integer(travelers.rooms, 1, 9) &&
    travelers.adults + travelers.children + travelers.infants <= 9 &&
    travelers.infants <= travelers.adults
  );
}
