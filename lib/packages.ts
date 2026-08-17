export type PlanId = "economy" | "comfort" | "signature";
export type FlightId = "cheapest" | "recommended" | "direct";
export type MakkahHotelId = "save" | "selected" | "closer" | "signature";
export type MadinahHotelId = "save" | "selected" | "closer" | "signature";
export type HotelPreference = "any" | "4+" | "5";
export type EvidenceStatus = "GROUNDED" | "MOCK";

export type PackageSelections = {
  flight: FlightId;
  makkah: MakkahHotelId;
  madinah: MadinahHotelId;
};

export type CandidateEvidence = {
  sourceUrl?: string;
  sourceUrls?: string[];
  observedAt?: string;
  evidenceStatus: EvidenceStatus;
  confidence?: number;
};

export type FlightCandidate = CandidateEvidence & {
  id: FlightId;
  name: string;
  originCode?: string;
  outboundDestinationCode?: string;
  returnOriginCode?: string;
  returnDestinationCode?: string;
  outboundDate?: string;
  returnDate?: string;
  departure: string;
  arrival: string;
  returnDeparture?: string;
  returnArrival?: string;
  stops: number;
  returnStops?: number;
  durationMinutes: number;
  adultFare: number;
  childFactor: number;
  infantFare: number;
  groupFareTotal?: number;
  convenience: number;
  tier: number;
};

export type HotelCandidate<Id extends string> = CandidateEvidence & {
  id: Id;
  name: string;
  stars: 3 | 4 | 5;
  rating: number;
  reviews?: number;
  distance: number;
  roomNight: number;
  stayTotal?: number;
  latitude?: number;
  longitude?: number;
  tier: number;
};

export type CandidateCatalog = {
  flightOptions: Record<FlightId, FlightCandidate>;
  makkahOptions: Record<MakkahHotelId, HotelCandidate<MakkahHotelId>>;
  madinahOptions: Record<MadinahHotelId, HotelCandidate<MadinahHotelId>>;
};

export const planOrder: PlanId[] = ["economy", "comfort", "signature"];

export const flightOptions: Record<FlightId, FlightCandidate> = {
  cheapest: {
    id: "cheapest",
    name: "Centrum Air",
    originCode: "TAS",
    outboundDestinationCode: "JED",
    returnOriginCode: "MED",
    returnDestinationCode: "TAS",
    departure: "08:20",
    arrival: "15:55",
    returnDeparture: "18:20",
    returnArrival: "03:10",
    stops: 1,
    returnStops: 1,
    durationMinutes: 455,
    adultFare: 510,
    childFactor: 0.82,
    infantFare: 68,
    convenience: 0.56,
    tier: 0,
    evidenceStatus: "MOCK",
  },
  recommended: {
    id: "recommended",
    name: "Uzbekistan Airways",
    originCode: "TAS",
    outboundDestinationCode: "JED",
    returnOriginCode: "MED",
    returnDestinationCode: "TAS",
    departure: "07:35",
    arrival: "11:10",
    returnDeparture: "17:35",
    returnArrival: "02:10",
    stops: 0,
    returnStops: 0,
    durationMinutes: 275,
    adultFare: 585,
    childFactor: 0.84,
    infantFare: 82,
    convenience: 0.94,
    tier: 0.55,
    evidenceStatus: "MOCK",
  },
  direct: {
    id: "direct",
    name: "Qanot Sharq",
    originCode: "TAS",
    outboundDestinationCode: "JED",
    returnOriginCode: "MED",
    returnDestinationCode: "TAS",
    departure: "13:10",
    arrival: "16:35",
    returnDeparture: "22:10",
    returnArrival: "06:40",
    stops: 0,
    returnStops: 0,
    durationMinutes: 265,
    adultFare: 705,
    childFactor: 0.84,
    infantFare: 96,
    convenience: 1,
    tier: 1,
    evidenceStatus: "MOCK",
  },
};

export const makkahOptions: Record<MakkahHotelId, HotelCandidate<MakkahHotelId>> = {
  save: {
    id: "save",
    name: "voco Makkah",
    stars: 4,
    rating: 8.6,
    distance: 1500,
    roomNight: 118,
    tier: 0,
    evidenceStatus: "MOCK",
  },
  selected: {
    id: "selected",
    name: "Jabal Omar Marriott",
    stars: 5,
    rating: 8.8,
    distance: 650,
    roomNight: 185,
    tier: 0.45,
    evidenceStatus: "MOCK",
  },
  closer: {
    id: "closer",
    name: "Hilton Suites Makkah",
    stars: 5,
    rating: 8.9,
    distance: 280,
    roomNight: 228,
    tier: 0.72,
    evidenceStatus: "MOCK",
  },
  signature: {
    id: "signature",
    name: "Address Jabal Omar",
    stars: 5,
    rating: 9.1,
    distance: 190,
    roomNight: 330,
    tier: 1,
    evidenceStatus: "MOCK",
  },
};

export const madinahOptions: Record<MadinahHotelId, HotelCandidate<MadinahHotelId>> = {
  save: {
    id: "save",
    name: "Saja Al Madinah",
    stars: 4,
    rating: 8.2,
    distance: 820,
    roomNight: 94,
    tier: 0,
    evidenceStatus: "MOCK",
  },
  selected: {
    id: "selected",
    name: "Pullman Zamzam Madina",
    stars: 5,
    rating: 8.4,
    distance: 420,
    roomNight: 152,
    tier: 0.45,
    evidenceStatus: "MOCK",
  },
  closer: {
    id: "closer",
    name: "Madinah Hilton",
    stars: 5,
    rating: 8.6,
    distance: 210,
    roomNight: 198,
    tier: 0.72,
    evidenceStatus: "MOCK",
  },
  signature: {
    id: "signature",
    name: "The Oberoi Madina",
    stars: 5,
    rating: 9,
    distance: 120,
    roomNight: 290,
    tier: 1,
    evidenceStatus: "MOCK",
  },
};

export const defaultCandidateCatalog: CandidateCatalog = {
  flightOptions,
  makkahOptions,
  madinahOptions,
};

export function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
