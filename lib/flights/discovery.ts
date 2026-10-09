/** Web port of Sources/Services/AviasalesFlightDiscoveryService.swift.
 * The server facade speaks the same PackageEngine Data API as iOS.
 */
export type FlightOffer = {
  id: string;
  origin: string;
  destination: string;
  originAirport: string;
  destinationAirport: string;
  price: number;
  airlineCode: string;
  flightNumber: string;
  departureAt: string;
  returnAt: string | null;
  returnAirlineCode: string | null;
  returnFlightNumber: string | null;
  transfers: number;
  returnTransfers: number | null;
  durationMinutes: number;
  returnDurationMinutes: number | null;
  bookingUrl: string | null;
};
export type CalendarFare = FlightOffer & { date: string };
export type FlightDataResponse = { ok: boolean; currency?: string; generatedAt?: string; offers?: FlightOffer[]; days?: CalendarFare[]; error?: string };
export type RecommendationLeg = {
  airline: string;
  airline_code: string;
  flight_number: string;
  origin: string;
  destination: string;
  departure_at: string;
  arrival_at: string;
  duration_minutes: number;
  stops: number;
  cabin_class: string;
};
export type RecommendedFlight = {
  id: string;
  outboundDate: string;
  inboundDate?: string | null;
  outbound: RecommendationLeg;
  inbound?: RecommendationLeg | null;
  journeyRole?: string;
  offerType?: string;
  recommendationLabel?: string;
  nonstop?: boolean;
};
export const AIRLINE_NAMES: Record<string, string> = {
  HY: "Uzbekistan Airways", C6: "Centrum Air", FZ: "flydubai", XY: "flynas", F3: "flyadeal",
  TK: "Turkish Airlines", J9: "Jazeera Airways", KC: "Air Astana", W6: "Wizz Air",
  G9: "Air Arabia", SV: "Saudia", QR: "Qatar Airways", EK: "Emirates",
  LO: "LOT Polish Airlines", SU: "Aeroflot", S7: "S7 Airlines", "5W": "Wizz Air Abu Dhabi",
  "9U": "Air Moldova", "4H": "Fly Hiva",
};
export function airlineName(code: string) { return AIRLINE_NAMES[code.toUpperCase()] ?? (code || "Airline"); }
export function isDirect(offer: FlightOffer) {
  return offer.transfers === 0 && (!offer.returnAt || offer.returnTransfers === 0);
}
export function dateKey(value: string) { return value.slice(0, 10); }
export function toDate(value: string) { return new Date(`${value.slice(0, 10)}T12:00:00`); }
export function isoDay(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function addDays(value: Date, days: number) { const d = new Date(value); d.setDate(d.getDate() + days); return d; }
export function displayDate(value: string, locale: string, options?: Intl.DateTimeFormatOptions) {
  const d = toDate(value);
  return Number.isNaN(d.getTime()) ? value : new Intl.DateTimeFormat(locale, options ?? { day: "numeric", month: "short" }).format(d);
}
export function displayMoney(value: number, currency: string) {
  return currency.toLowerCase() === "usd" ? `$${Math.round(value).toLocaleString("en-US")}` : `${currency.toUpperCase()} ${Math.round(value).toLocaleString("en-US")}`;
}
export function timeOf(iso: string | undefined | null) {
  // Data API timestamps contain provider-local wall-clock fields. Keep the wall clock,
  // do not incorrectly convert every airport through the visitor's timezone.
  const match = iso?.match(/T(\d{2}:\d{2})/);
  return match?.[1] ?? "—";
}
export function arrivalTime(iso: string, minutes: number) {
  if (!minutes || !iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(d.getTime() + minutes * 60000));
}
export function durationText(minutes: number) { return minutes > 0 ? `${Math.floor(minutes / 60)}ч ${minutes % 60}м` : "—"; }
export function uniqueOffers(offers: FlightOffer[]) {
  const result = new Map<string, FlightOffer>();
  for (const offer of offers) {
    if (!offer || typeof offer.id !== "string" || !Number.isFinite(offer.price) || offer.price <= 0) continue;
    const key = [offer.origin, offer.destination, offer.airlineCode, offer.flightNumber, offer.departureAt, offer.returnAt ?? "", offer.price].join("|");
    if (!result.has(key)) result.set(key, offer);
  }
  return Array.from(result.values());
}
/** Native FlightDiscoveryMonthGrid: a fare is cheap if it belongs to the
 * lowest 28% of observed prices. Never synthesize a missing price. */
export function isLowFare(price: number, values: readonly number[]) {
  const sorted = values.filter(v => Number.isFinite(v) && v > 0).sort((a, b) => a - b);
  return sorted.length > 0 && price <= sorted[Math.max(0, Math.floor((sorted.length - 1) * 0.28))];
}

/** Combine two documented Travelpayouts cached-fare sources without
 * inventing any date, price, airport or direct-flight status. The grouped
 * calendar may be sparse; the one-way monthly prices_for_dates result can
 * provide additional genuinely observed days or a lower observed price.
 * All incoming offers must match the currently selected IATA route/month.
 */
export function mergeCalendarFares(
  grouped: CalendarFare[], monthlyOffers: FlightOffer[],
  origin: string, destination: string, month: string, directOnly: boolean,
): CalendarFare[] {
  const byDate = new Map<string, CalendarFare>();
  const expectedOrigin = origin.toUpperCase();
  const expectedDestination = destination.toUpperCase();
  const consider = (offer: FlightOffer, date: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date.slice(0, 7) !== month) return;
    if (offer.origin.toUpperCase() !== expectedOrigin || offer.destination.toUpperCase() !== expectedDestination) return;
    if (!Number.isFinite(offer.price) || offer.price <= 0 || dateKey(offer.departureAt) !== date) return;
    if (directOnly && !isDirect(offer)) return;
    // Calendar labels represent one-way fares; do not compare the sum of a
    // round-trip ticket against a one-way offer on the same date.
    if (offer.returnAt) return;
    const previous = byDate.get(date);
    if (!previous || offer.price < previous.price) byDate.set(date, { ...offer, date });
  };
  for (const offer of grouped) consider(offer, offer.date);
  for (const offer of monthlyOffers) consider(offer, dateKey(offer.departureAt));
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/** Port of selectedDateUnfilteredOffers + rankedOffers. An outbound one-way
 * fare remains visible while the search is set to round-trip, as on iOS. */
export function visibleDateOffers(rows: FlightOffer[], calendar: CalendarFare[], date: string, directOnly: boolean) {
  const collected: FlightOffer[] = [...rows];
  const fallback = calendar.find(d => d.date === date);
  if (fallback) collected.push(fallback);
  return rankOffers(uniqueOffers(collected).filter(f => dateKey(f.departureAt) === date && (!directOnly || isDirect(f))));
}

export function rankOffers(offers: FlightOffer[]) {
  // SwiftUI FlightDiscoveryStore keeps the lowest *observed* fare first.
  // Do not force direct flights above cheaper connecting fares; the separate
  // direct-only filter serves that preference without hiding cheap tickets.
  return [...offers].sort((a, b) => a.price - b.price || a.departureAt.localeCompare(b.departureAt));
}
export function aviasalesUrl(offer: FlightOffer, adults: number, children: number, infants: number, roundTrip: boolean, returnDate: string) {
  if (offer.bookingUrl) {
    try { const url = new URL(offer.bookingUrl); if (url.protocol === "https:" && /(^|\.)((aviasales|travelpayouts)\.(com|ru)|tp\.media)$/.test(url.hostname)) return url.toString(); } catch { /* fallback to safe URL */ }
  }
  const dm = (day: string) => `${day.slice(8, 10)}${day.slice(5, 7)}`;
  const passengers = children || infants ? `${adults}${children}${infants}` : `${adults}`;
  const token = `${offer.origin.toUpperCase()}${dm(offer.departureAt)}${offer.destination.toUpperCase()}${roundTrip ? dm(offer.returnAt ?? returnDate) : ""}${passengers}`;
  return `https://www.aviasales.com/search/${token}`;
}
