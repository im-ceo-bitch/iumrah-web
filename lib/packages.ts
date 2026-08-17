export type PlanId = "economy" | "comfort" | "signature";
export type FlightId = "cheapest" | "recommended" | "direct";
export type MakkahHotelId = "save" | "selected" | "closer" | "signature";
export type MadinahHotelId = "save" | "selected" | "closer" | "signature";
export type HotelPreference = "any" | "4+" | "5";

export type PackageSelections = {
  flight: FlightId;
  makkah: MakkahHotelId;
  madinah: MadinahHotelId;
};

export type FlightCandidate = {
  id: FlightId;
  name: string;
  departure: string;
  arrival: string;
  stops: number;
  durationMinutes: number;
  adultFare: number;
  childFactor: number;
  infantFare: number;
  convenience: number;
  tier: number;
};

export type HotelCandidate<Id extends string> = {
  id: Id;
  name: string;
  stars: 4 | 5;
  rating: number;
  distance: number;
  roomNight: number;
  tier: number;
};

export const planOrder: PlanId[] = ["economy", "comfort", "signature"];

export const flightOptions: Record<FlightId, FlightCandidate> = {
  cheapest: {
    id: "cheapest",
    name: "Centrum Air",
    departure: "08:20",
    arrival: "15:55",
    stops: 1,
    durationMinutes: 455,
    adultFare: 510,
    childFactor: 0.82,
    infantFare: 68,
    convenience: 0.56,
    tier: 0,
  },
  recommended: {
    id: "recommended",
    name: "Uzbekistan Airways",
    departure: "07:35",
    arrival: "11:10",
    stops: 0,
    durationMinutes: 275,
    adultFare: 585,
    childFactor: 0.84,
    infantFare: 82,
    convenience: 0.94,
    tier: 0.55,
  },
  direct: {
    id: "direct",
    name: "Qanot Sharq",
    departure: "13:10",
    arrival: "16:35",
    stops: 0,
    durationMinutes: 265,
    adultFare: 705,
    childFactor: 0.84,
    infantFare: 96,
    convenience: 1,
    tier: 1,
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
  },
  selected: {
    id: "selected",
    name: "Jabal Omar Marriott",
    stars: 5,
    rating: 8.8,
    distance: 650,
    roomNight: 185,
    tier: 0.45,
  },
  closer: {
    id: "closer",
    name: "Hilton Suites Makkah",
    stars: 5,
    rating: 8.9,
    distance: 280,
    roomNight: 228,
    tier: 0.72,
  },
  signature: {
    id: "signature",
    name: "Address Jabal Omar",
    stars: 5,
    rating: 9.1,
    distance: 190,
    roomNight: 330,
    tier: 1,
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
  },
  selected: {
    id: "selected",
    name: "Pullman Zamzam Madina",
    stars: 5,
    rating: 8.4,
    distance: 420,
    roomNight: 152,
    tier: 0.45,
  },
  closer: {
    id: "closer",
    name: "Madinah Hilton",
    stars: 5,
    rating: 8.6,
    distance: 210,
    roomNight: 198,
    tier: 0.72,
  },
  signature: {
    id: "signature",
    name: "The Oberoi Madina",
    stars: 5,
    rating: 9,
    distance: 120,
    roomNight: 290,
    tier: 1,
  },
};

export function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
