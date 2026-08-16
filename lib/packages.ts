export type PlanId = "economy" | "comfort" | "signature";
export type FlightId = "cheapest" | "recommended" | "direct";
export type MakkahHotelId = "save" | "selected" | "closer" | "signature";
export type MadinahHotelId = "save" | "selected" | "closer" | "signature";

export type PackageSelections = {
  flight: FlightId;
  makkah: MakkahHotelId;
  madinah: MadinahHotelId;
};

export type Plan = {
  id: PlanId;
  base: number;
  initial: PackageSelections;
};

export const plans: Record<PlanId, Plan> = {
  economy: {
    id: "economy",
    base: 1186,
    initial: { flight: "cheapest", makkah: "save", madinah: "save" },
  },
  comfort: {
    id: "comfort",
    base: 1420,
    initial: { flight: "recommended", makkah: "selected", madinah: "selected" },
  },
  signature: {
    id: "signature",
    base: 1890,
    initial: { flight: "direct", makkah: "signature", madinah: "signature" },
  },
};

export const flightOptions: Record<FlightId, { name: string; route: string; stops: number; delta: number; time: string }> = {
  cheapest: {
    name: "Centrum Air",
    route: "TAS → JED",
    stops: 1,
    delta: -74,
    time: "08:20 — 15:55",
  },
  recommended: {
    name: "Uzbekistan Airways",
    route: "TAS → JED",
    stops: 0,
    delta: 0,
    time: "07:35 — 11:10",
  },
  direct: {
    name: "Uzbekistan Airways",
    route: "TAS → JED",
    stops: 0,
    delta: 186,
    time: "18:10 — 21:45",
  },
};

export const makkahOptions: Record<MakkahHotelId, { name: string; stars: number; rating: number; distance: number; delta: number }> = {
  save: { name: "Voco Makkah", stars: 4, rating: 8.6, distance: 1500, delta: -120 },
  selected: { name: "Jabal Omar Marriott", stars: 5, rating: 8.8, distance: 650, delta: 0 },
  closer: { name: "Hilton Suites Makkah", stars: 5, rating: 8.9, distance: 280, delta: 140 },
  signature: { name: "Address Jabal Omar", stars: 5, rating: 9.1, distance: 190, delta: 280 },
};

export const madinahOptions: Record<MadinahHotelId, { name: string; stars: number; rating: number; distance: number; delta: number }> = {
  save: { name: "Saja Al Madinah", stars: 4, rating: 8.2, distance: 820, delta: -82 },
  selected: { name: "Pullman Zamzam Madina", stars: 5, rating: 8.4, distance: 420, delta: 0 },
  closer: { name: "Madinah Hilton", stars: 5, rating: 8.6, distance: 210, delta: 96 },
  signature: { name: "The Oberoi Madina", stars: 5, rating: 9.0, distance: 120, delta: 215 },
};

export function priceFor(planId: PlanId, selections: PackageSelections) {
  const plan = plans[planId];
  const initialFlight = flightOptions[plan.initial.flight].delta;
  const initialMakkah = makkahOptions[plan.initial.makkah].delta;
  const initialMadinah = madinahOptions[plan.initial.madinah].delta;

  return Math.round(
    plan.base +
      (flightOptions[selections.flight].delta - initialFlight) +
      (makkahOptions[selections.makkah].delta - initialMakkah) +
      (madinahOptions[selections.madinah].delta - initialMadinah),
  );
}

export function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
