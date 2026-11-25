import type { TripSummaryPrice, ItineraryPreviewItem } from "@/lib/journey/trip-summary-price";
import { validateSupplierRooms, type NuiteeRoomSelection } from "@/lib/nuitee/web-quote-contract";
import { maskBookingContact } from "@/lib/booking-created-experience";
export function normalizedCabin(value: string | undefined): "economy" | "premium_economy" | "business" | "first" {
  const cabin = value?.trim().toLowerCase().replace(/[ -]/g, "_");
  if (cabin === "business" || cabin === "premium_economy" || cabin === "first") return cabin;
  return "economy";
}
export type PackageTier = "economy" | "standard" | "comfort" | "luxury";

export type StorefrontLeg = {
  airline: string;
  flight_number: string;
  airline_code: string;
  origin: string;
  destination: string;
  departure_at: string;
  arrival_at: string;
  duration_minutes: number;
  stops: number;
  cabin_class: string;
};

export type CuratedFlightRecommendation = {
  id: string;
  outboundDate: string;
  inboundDate: string | null;
  cabinClass: string;
  airlineCodes: string[];
  airlineNames: string[];
  flightNumbers: string[];
  observedAt: string;
  outbound: StorefrontLeg;
  inbound: StorefrontLeg | null;
  nonstop: boolean;
  recommendationLabel: string;
  offerType: string | null;
  journeyRole: string | null;
  catalogSource?: "flight_hub";
};

export type StorefrontFlightOption = {
  id: string;
  kind: string;
  priority: number;
  currency: string;
  travelerCount: number;
  totalFare: number;
  perTravelerFare: number;
  observedAt: string;
  outbound: StorefrontLeg;
  inbound: StorefrontLeg | null;
  baggage?: { carryOn?: number | null; checked?: number | null } | null;
};

export type StorefrontFlightBoardResponse = {
  ok: boolean;
  origin: string;
  generatedAt: string;
  options: StorefrontFlightOption[];
};


export type PublishedFlightSelection = {
  completeID: string | null;
  outboundID: string | null;
  returnID: string | null;
};

export type DirectJourneyOption = {
  id: string;
  providerItineraryId: string;
  outboundOfferId: string;
  inboundOfferId: string;
  outbound: StorefrontLeg;
  inbound: StorefrontLeg;
  currency: string;
  observedAt: string;
};

export type PrimaryHotelResolution = {
  ok: boolean;
  hotelId: string;
  roomId: string | null;
  tier?: string | null;
  stars: number;
  city: string;
  pricingMode?: string | null;
};

export type HotelSummary = {
  id: string;
  name: string;
  city: string;
  country: string;
  stars: number | null;
  rating: number | null;
  reviewCount: number | null;
  address: string;
  description: string;
  checkIn: string | null;
  checkOut: string | null;
  status: string;
  amenities: string[];
  images: Array<{ id: string; url: string; isCover: boolean; position: number }>;
  rooms: Array<{ id: string; name: string; maxGuests: number | null; beds: string | null }>;
};

export type RoomCategory = { id: string; displayName: string; maxGuests: number; category: string; beds?: string | null };

export type PackageQuote = {
  totalPackagePrice: number;
  pricePerPerson: number;
  currency: string;
  isEstimated: boolean;
  quoteId: string;
  quoteProof: string;
  bookingAllowed?: boolean;
  resolvedTier?: PackageTier;
  tripSummary?: TripSummaryPrice;
  itineraryPreview?: ItineraryPreviewItem[];
};

// Public storefront previews intentionally do not carry a quote proof. The
// PackageEngine resolves supplier fares and hotel pricing server-side and returns
// only the final public package totals required by Hotels/Flights cards.
export type StorefrontPreviewQuote = Omit<PackageQuote, "quoteProof">;

export type TravelerSelection = {
  adults: number;
  children: number;
  infants: number;
  rooms: number;
};

export type MealSelection = {
  makkahLunch: boolean;
  makkahDinner: boolean;
  madinahDinner: boolean;
};

export type StayPlan = {
  startDate: string;
  endDate: string;
  totalNights: number;
  totalDays: number;
  makkahNights: number;
  madinahNights: number;
  makkahCheckIn: string;
  makkahCheckOut: string;
  madinahCheckIn: string;
  madinahCheckOut: string;
};

export type WebPackageDraft = {
  version: 1;
  createdAt: string;
  originCode: string;
  tier: PackageTier;
  travelers: TravelerSelection;
  journey: DirectJourneyOption;
  stay: StayPlan;
  meals: MealSelection;
  transferVehicle: "malibu" | "carnival" | "yukon" | null;
  haramainEnabled: boolean;
  haramainFareClass: "economy" | "business";
  haramainTicketCount: number;
  makkahHotel: HotelSummary;
  madinahHotel: HotelSummary;
  makkahRoomId: string | null;
  madinahRoomId: string | null;
  quote: PackageQuote;
  nuiteeRooms?: NuiteeRoomSelection[];
};

export type BookingContactProfile = {
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
  telegram: string;
  whatsapp: string;
};

export type GeneratorTrace = {
  quoteId: string;
  outbound: Record<string, unknown>;
  inbound: Record<string, unknown>;
  makkahHotel: Record<string, unknown>;
  madinahHotel: Record<string, unknown> | null;
};

export type StoredWebBooking = {
  id: string;
  accessToken: string;
  createdAt: string;
  draft: Omit<WebPackageDraft, "quote"> & { quote: Omit<PackageQuote, "quoteProof"> };
  profile?: BookingContactProfile;
  generatorTrace?: GeneratorTrace;
  pendingQuoteProof?: string;
  pendingIdentitySync?: boolean;
  guestCheckout?: boolean;
  pendingAccountLink?: string;
  linkedAccountID?: string;
  status?: string;
  pendingContact?: { channel: "sms" | "email"; verificationToken: string; locale: string; expiresAt?: string; destination?: string };
  contactVerificationPending?: boolean;
  availabilityDeadlineAt?: string;
  availabilityStartedAt?: string;
  verifiedNotificationContact?: { channel: "sms" | "email"; destination: string };
  bookingNumber?: number | null;
  bookingDisplayNumber?: string | null;
  pilgrimID?: string | null;
  iumrahID?: string | null;
};

/** Client-side early-warning only: the backend remains authoritative about quote expiry.
 * Nuitee offer snapshots expire at 10 minutes in Business PackageEngine.
 * We stop initiating bookings at minute 8 to leave a network safety margin.
 */
export const NUITEE_QUOTE_BOOKING_SAFETY_MS = 8 * 60 * 1000;
export function quoteReadyForBooking(draft: WebPackageDraft, nowMs = Date.now()): boolean {
  if (!draft.quote.quoteId?.startsWith("server-") || !draft.quote.quoteProof?.trim() ||
      draft.quote.bookingAllowed !== true || !Number.isFinite(draft.quote.totalPackagePrice) || draft.quote.totalPackagePrice <= 0) return false;
  if (!draft.nuiteeRooms?.length) return true; // Other quotes are validated by backend, not Nuitee's ten-minute rule.
  const issuedAt = Date.parse(draft.createdAt);
  return Number.isFinite(issuedAt) && nowMs >= issuedAt && nowMs - issuedAt < NUITEE_QUOTE_BOOKING_SAFETY_MS;
}

export const PACKAGE_DRAFT_KEY = "iumrah.web.package-draft.v1";
export const BOOKING_KEY = "iumrah.web.booking.v1";

const TIER_STARS: Record<PackageTier, number> = {
  economy: 2,
  standard: 3,
  comfort: 4,
  luxury: 5,
};

export function hotelStarsForTier(tier: PackageTier) {
  return TIER_STARS[tier];
}

function dateOnly(value: string) {
  return value.slice(0, 10);
}

function utcDate(value: string) {
  return new Date(`${dateOnly(value)}T00:00:00Z`);
}

function addDays(value: string, days: number) {
  const date = utcDate(value);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function nightsBetween(start: string, end: string) {
  const ms = utcDate(end).getTime() - utcDate(start).getTime();
  return Math.max(1, Math.round(ms / 86_400_000));
}

/** TripStayPlanner parity: Saudi arrival and departure dates are airport-local,
 * never extracted from a UTC timestamp near midnight. */
export function saudiAirportDateKey(value: string): string {
  if (!/(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) return dateOnly(value);
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return dateOnly(value);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(date);
  const item = (part: string) => parts.find(x => x.type === part)?.value || "";
  return `${item("year")}-${item("month")}-${item("day")}`;
}
export function stayPlanForJourney(journey: Pick<DirectJourneyOption, "outbound" | "inbound">): StayPlan {
  const startDate = saudiAirportDateKey(journey.outbound.arrival_at || journey.outbound.departure_at);
  const endDate = saudiAirportDateKey(journey.inbound.departure_at);
  const totalNights = nightsBetween(startDate, endDate);
  const makkahNights = totalNights > 1 ? Math.max(1, Math.min(totalNights - 1, Math.ceil(totalNights * 0.6))) : totalNights;
  const madinahNights = totalNights > 1 ? Math.max(1, totalNights - makkahNights) : 0;
  const madinahCheckIn = startDate;
  const madinahCheckOut = addDays(startDate, madinahNights);
  return {
    startDate,
    endDate,
    totalNights,
    totalDays: totalNights + 1,
    makkahNights,
    madinahNights,
    makkahCheckIn: madinahCheckOut,
    makkahCheckOut: endDate,
    madinahCheckIn,
    madinahCheckOut,
  };
}

export function isOneWayRecommendation(item: CuratedFlightRecommendation) {
  return (item.offerType ?? (item.inbound ? "paired_one_way" : "one_way")) === "one_way";
}

export function recommendationRole(item: CuratedFlightRecommendation) {
  if (item.journeyRole) return item.journeyRole;
  return isOneWayRecommendation(item) ? "outbound" : "complete";
}

function futureDate(days: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Server callers can use a Cloudflare service binding without leaving the account. */
export type BackendTarget = string | { origin: string; fetch: typeof fetch };

function apiUrl(path: string, baseUrl?: BackendTarget) {
  if (!baseUrl) return path;
  return new URL(path, typeof baseUrl === "string" ? baseUrl : baseUrl.origin).toString();
}

function backendRequest(target: BackendTarget | undefined, url: string, init?: RequestInit): Promise<Response> {
  return target && typeof target !== "string" ? target.fetch(url, init) : fetch(url, init);
}

export async function fetchCuratedRecommendations(origin: string, baseUrl?: BackendTarget): Promise<CuratedFlightRecommendation[]> {
  const params = new URLSearchParams({
    umrah_origin: origin.toUpperCase(),
    from: futureDate(0),
    to: futureDate(365),
    // The PackageEngine recommendation endpoint historically defaults to a small
    // storefront page. Ask for the complete currently published inventory in one
    // read so the web catalogue is not silently narrowed to that default page.
    limit: "500",
  });
  // Browser traffic can arrive through both iumrah.app and iumrah.uz. The
  // PackageEngine route is canonical on iumrah.app, while a relative /api/package
  // request on another public domain may hit a different/stale worker route.
  // Keep browser reads on a same-origin storefront proxy; that proxy forwards to
  // the canonical PackageEngine without CORS and makes desktop/mobile identical.
  const endpoint = baseUrl
    ? apiUrl(`/api/package/flights/recommendations?${params.toString()}`, baseUrl)
    : `/api/storefront/flight-recommendations?${params.toString()}`;
  const response = await backendRequest(baseUrl, endpoint, { cache: "no-store" });
  const body = await response.json().catch(() => null) as { ok?: boolean; recommendations?: CuratedFlightRecommendation[]; error?: string } | null;
  if (!response.ok || !body?.ok) throw new Error(body?.error || "FLIGHTS_UNAVAILABLE");
  return (Array.isArray(body.recommendations) ? body.recommendations : []).filter((item) => item.nonstop && item.catalogSource !== "flight_hub" && !item.id.startsWith("hub:"));
}

export async function fetchStorefrontFlightBoard(origin = "TAS", baseUrl?: BackendTarget): Promise<StorefrontFlightBoardResponse> {
  const params = new URLSearchParams({
    origin: origin.toUpperCase(),
    // Keep the optional storefront board from becoming the accidental 12-item
    // source of truth when the backend supports a larger page size.
    limit: "500",
  });
  const response = await backendRequest(baseUrl, apiUrl(`/api/package/storefront/flights?${params.toString()}`, baseUrl), { cache: "no-store" });
  const body = await response.json() as StorefrontFlightBoardResponse & { error?: string };
  if (!response.ok || !body.ok || !Array.isArray(body.options)) {
    throw new Error(body.error || "STOREFRONT_FLIGHTS_UNAVAILABLE");
  }
  return {
    ...body,
    options: body.options.filter((item) => item.outbound?.stops === 0 && (item.inbound?.stops ?? 0) === 0),
  };
}

function publicOneWayOption(item: CuratedFlightRecommendation): StorefrontFlightOption | null {
  if (item.inbound || !item.nonstop) return null;
  return {
    id: item.id,
    kind: "curated-one-way",
    priority: 0,
    currency: "USD",
    travelerCount: 2,
    // Recommendation feeds intentionally hide supplier fare. Callers must never
    // price from these placeholders; PackageEngine resolves the real D1 fare.
    totalFare: 2,
    perTravelerFare: 1,
    observedAt: item.observedAt,
    outbound: item.outbound,
    inbound: null,
  };
}

export async function fetchPublishedOneWayFlightOptions(origin: string, baseUrl?: BackendTarget): Promise<StorefrontFlightOption[]> {
  const [recommendations, board] = await Promise.all([
    fetchCuratedRecommendations(origin, baseUrl),
    fetchStorefrontFlightBoard(origin, baseUrl).catch(() => null),
  ]);
  const merged = new Map<string, StorefrontFlightOption>();
  for (const recommendation of recommendations) {
    const option = publicOneWayOption(recommendation);
    if (option) merged.set(option.id, option);
  }
  // Preserve richer metadata from the optional storefront board for the same
  // offer ID, but never let board availability narrow the published inventory.
  for (const option of board?.options ?? []) {
    if (option.inbound || option.outbound?.stops !== 0 || option.currency.toUpperCase() !== "USD" || !(option.perTravelerFare > 0)) continue;
    merged.set(option.id, option);
  }
  return [...merged.values()];
}

export function publishedFlightGroups(
  recommendations: CuratedFlightRecommendation[],
  origin: string,
  outboundDestination: "JED" | "MED" = "MED",
  returnOrigin: "JED" | "MED" = "JED",
) {
  const code = origin.toUpperCase();
  const outboundCode = outboundDestination.toUpperCase();
  const returnCode = returnOrigin.toUpperCase();

  // Match the same route rules as the iOS generator/calendar. The selected
  // pilgrimage route is authoritative: do not mix JED and MED publications.
  const outbound = recommendations
    .filter((item) => !item.inbound && item.outbound.origin.toUpperCase() === code && item.outbound.destination.toUpperCase() === outboundCode)
    .sort((a, b) => a.outboundDate.localeCompare(b.outboundDate));
  const returns = recommendations
    .filter((item) => !item.inbound && item.outbound.origin.toUpperCase() === returnCode && item.outbound.destination.toUpperCase() === code)
    .sort((a, b) => a.outboundDate.localeCompare(b.outboundDate));
  const complete = recommendations
    .filter((item) => {
      const inbound = item.inbound;
      if (!inbound) return false;
      return item.outbound.origin.toUpperCase() === code
        && item.outbound.destination.toUpperCase() === outboundCode
        && inbound.origin.toUpperCase() === returnCode
        && inbound.destination.toUpperCase() === code
        && Boolean(item.inboundDate);
    })
    .sort((a, b) => a.outboundDate.localeCompare(b.outboundDate));
  return { outbound, returns, complete };
}

type ResolvedLeg = {
  id: string;
  airline: string;
  flightNumber: string;
  airlineCode: string | null;
  origin: string;
  destination: string;
  departureAt: string;
  arrivalAt: string;
  durationMinutes: number;
  cabinClass: string | null;
};

type ResolveResponse = {
  ok: boolean;
  resolvedAt: string;
  currency: string;
  totalFare: number;
  providerItineraryID: string;
  sourceName: string;
  outbound: ResolvedLeg;
  inbound: ResolvedLeg;
  error?: string;
};

function publicLeg(leg: ResolvedLeg): StorefrontLeg {
  return {
    airline: leg.airline,
    flight_number: leg.flightNumber,
    airline_code: leg.airlineCode ?? "",
    origin: leg.origin,
    destination: leg.destination,
    departure_at: leg.departureAt,
    arrival_at: leg.arrivalAt,
    duration_minutes: leg.durationMinutes,
    stops: 0,
    cabin_class: leg.cabinClass ?? "economy",
  };
}

export async function resolvePublishedSelection(input: {
  selection: PublishedFlightSelection;
  travelerCount: number;
  origin: string;
  outboundDestination?: "JED" | "MED";
  returnOrigin?: "JED" | "MED";
}, baseUrl?: BackendTarget): Promise<DirectJourneyOption> {
  // The customer-facing generator is served from iumrah.uz as well as
  // iumrah.app. Resolve selected flights through the same-origin Next proxy,
  // like recommendations and quotes, instead of posting to a route that only
  // exists on the canonical PackageEngine worker.
  const endpoint = baseUrl
    ? apiUrl("/api/package/flights/recommendations/resolve", baseUrl)
    : "/api/storefront/flight-resolve";
  const response = await backendRequest(baseUrl, endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({
      completeID: input.selection.completeID,
      outboundID: input.selection.outboundID,
      returnID: input.selection.returnID,
      travelerCount: input.travelerCount,
      origin: input.origin.toUpperCase(),
      outboundDestination: input.outboundDestination ?? "MED",
      returnOrigin: input.returnOrigin ?? "JED",
      returnDestination: input.origin.toUpperCase(),
    }),
  });
  // Safari can surface an HTML error page as an opaque parsing exception.
  // Keep UI failures machine-readable and do not proceed with an invalid fare.
  const body = await response.json().catch(() => null) as ResolveResponse | null;
  if (!response.ok || !body?.ok || !body.providerItineraryID || !body.outbound || !body.inbound) {
    throw new Error(body?.error || "FLIGHT_SELECTION_UNAVAILABLE");
  }
  return {
    id: body.providerItineraryID,
    providerItineraryId: body.providerItineraryID,
    outboundOfferId: input.selection.completeID ?? input.selection.outboundID ?? body.outbound.id,
    inboundOfferId: input.selection.completeID ?? input.selection.returnID ?? body.inbound.id,
    outbound: publicLeg(body.outbound),
    inbound: publicLeg(body.inbound),
    currency: body.currency,
    observedAt: body.resolvedAt,
  };
}

export async function fetchPrimaryHotel(tier: PackageTier, city: "Makkah" | "Madinah", baseUrl?: BackendTarget) {
  const stars = hotelStarsForTier(tier);
  const path = `/api/package/primary-hotel?tier=${tier}&stars=${stars}&city=${encodeURIComponent(city)}`;
  const url = baseUrl ? apiUrl(path, baseUrl) : `/api/storefront/primary-hotel?tier=${tier}&stars=${stars}&city=${encodeURIComponent(city)}`;
  const response = await backendRequest(baseUrl, url, { cache: "no-store" });
  const body = await response.json().catch(() => null) as (PrimaryHotelResolution & { error?: string }) | null;
  if (!response.ok || !body?.ok) throw new Error(body?.error || "HOTEL_UNAVAILABLE");
  return body;
}

export async function fetchHotelDetail(id: string, baseUrl?: BackendTarget): Promise<HotelSummary> {
  const url = baseUrl
    ? apiUrl(`/api/catalog/hotels/${encodeURIComponent(id)}`, baseUrl)
    : `/api/storefront/hotel-detail?id=${encodeURIComponent(id)}`;
  const response = await backendRequest(baseUrl, url, { cache: "no-store" });
  const body = await response.json().catch(() => null) as { ok?: boolean; hotel?: HotelSummary; error?: string } | null;
  if (!response.ok || !body?.hotel) throw new Error(body?.error || "HOTEL_DETAIL_UNAVAILABLE");
  return body.hotel;
}

export async function fetchRoomCategories(hotelId: string, baseUrl?: BackendTarget): Promise<RoomCategory[]> {
  const url = baseUrl
    ? apiUrl(`/api/package/hotel/${encodeURIComponent(hotelId)}/room-categories`, baseUrl)
    : `/api/storefront/hotel-rooms?id=${encodeURIComponent(hotelId)}`;
  const response = await backendRequest(baseUrl, url, { cache: "no-store" });
  const body = await response.json().catch(() => null) as { ok?: boolean; categories?: RoomCategory[]; error?: string } | null;
  if (!response.ok || !body?.ok) throw new Error(body?.error || "ROOMS_UNAVAILABLE");
  return body.categories ?? [];
}

export function preferredRoomId(categories: RoomCategory[], travelers: TravelerSelection): string | null {
  const perRoom = Math.ceil((travelers.adults + travelers.children) / Math.max(1, travelers.rooms));
  const sorted = [...categories].filter((item) => item.maxGuests >= perRoom).sort((a, b) => a.maxGuests - b.maxGuests);
  return sorted[0]?.id ?? categories[0]?.id ?? null;
}

export async function resolveHotelForTier(
  tier: PackageTier,
  city: "Makkah" | "Madinah",
  travelers: TravelerSelection,
  baseUrl?: BackendTarget,
) {
  const primary = await fetchPrimaryHotel(tier, city, baseUrl);
  const [hotel, categories] = await Promise.all([
    fetchHotelDetail(primary.hotelId, baseUrl),
    fetchRoomCategories(primary.hotelId, baseUrl),
  ]);
  return {
    hotel,
    roomId: preferredRoomId(categories, travelers) ?? primary.roomId,
  };
}

export async function resolveHotelsForTier(tier: PackageTier, travelers: TravelerSelection, baseUrl?: BackendTarget) {
  const [makkah, madinah] = await Promise.all([
    resolveHotelForTier(tier, "Makkah", travelers, baseUrl),
    resolveHotelForTier(tier, "Madinah", travelers, baseUrl),
  ]);
  return {
    makkahHotel: makkah.hotel,
    madinahHotel: madinah.hotel,
    makkahRoomId: makkah.roomId,
    madinahRoomId: madinah.roomId,
  };
}

export async function requestPackageQuote(input: {
  tier: PackageTier;
  travelers: TravelerSelection;
  journey: DirectJourneyOption;
  stay: StayPlan;
  meals: MealSelection;
  transferVehicle: "malibu" | "carnival" | "yukon" | null;
  haramainEnabled: boolean;
  haramainFareClass: "economy" | "business";
  haramainTicketCount: number;
  makkahHotelId: string;
  makkahRoomId: string | null;
  madinahHotelId: string | null;
  madinahRoomId: string | null;
  nuiteeRooms?: NuiteeRoomSelection[];
}, baseUrl?: BackendTarget): Promise<PackageQuote> {
  const includeMadinah = input.stay.madinahNights > 0 && Boolean(input.madinahHotelId);
  if(input.nuiteeRooms && !validateSupplierRooms(input.nuiteeRooms,{adults:input.travelers.adults,children:input.travelers.children,infants:input.travelers.infants,rooms:input.travelers.rooms,includeMadinah,stays:input.stay})) throw new Error("NUITEE_ROOM_SELECTION_INCOMPLETE");
  const body = {
    ...(input.nuiteeRooms ? {nuiteeRooms: input.nuiteeRooms} : {}),
    tier: input.tier,
    tripType: "roundTrip",
    includeMadinah,
    travelers: input.travelers,
    meals: input.meals,
    transferVehicle: input.transferVehicle,
    haramain: {
      enabled: input.haramainEnabled,
      fareClass: input.haramainFareClass,
      ticketCount: input.haramainTicketCount,
    },
    flight: {
      providerItineraryId: input.journey.providerItineraryId,
      cabinClass: normalizedCabin(input.journey.outbound.cabin_class),
      infantsInSeat: input.travelers.infants,
      infantsOnLap: 0,
      legs: [
        { origin: input.journey.outbound.origin, destination: input.journey.outbound.destination, departureDate: dateOnly(input.journey.outbound.departure_at) },
        { origin: input.journey.inbound.origin, destination: input.journey.inbound.destination, departureDate: dateOnly(input.journey.inbound.departure_at) },
      ],
    },
    hotels: {
      makkah: { hotelId: input.makkahHotelId, roomId: input.makkahRoomId, nights: input.stay.makkahNights },
      ...(includeMadinah && input.madinahHotelId
        ? { madinah: { hotelId: input.madinahHotelId, roomId: input.madinahRoomId, nights: input.stay.madinahNights } }
        : {}),
    },
  };
  const quoteUrl = baseUrl ? apiUrl("/api/package/quote", baseUrl) : "/api/storefront/package-quote";
  const response = await backendRequest(baseUrl, quoteUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => null) as { ok?: boolean; quote?: PackageQuote; error?: string } | null;
  if (!response.ok || !result?.ok || !result.quote) throw new Error(result?.error || "QUOTE_UNAVAILABLE");
  return result.quote;
}

export async function requestHotelStorefrontQuote(input: {
  tier: PackageTier;
  travelers: number;
  rooms: number;
  hotelId: string;
  hotelNights: number;
  outboundOfferId: string;
  inboundOfferId: string;
  outboundOrigin: string;
  outboundDestination: string;
  outboundDate: string;
  inboundOrigin: string;
  inboundDestination: string;
  inboundDate: string;
}, baseUrl?: BackendTarget): Promise<StorefrontPreviewQuote> {
  const response = await backendRequest(baseUrl, apiUrl("/api/package/storefront/quote", baseUrl), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      tier: input.tier,
      travelers: input.travelers,
      rooms: input.rooms,
      hotelId: input.hotelId,
      hotelNights: input.hotelNights,
      flight: {
        outboundOfferId: input.outboundOfferId,
        inboundOfferId: input.inboundOfferId,
        outboundOrigin: input.outboundOrigin,
        outboundDestination: input.outboundDestination,
        outboundDate: input.outboundDate,
        inboundOrigin: input.inboundOrigin,
        inboundDestination: input.inboundDestination,
        inboundDate: input.inboundDate,
      },
    }),
  });
  const result = await response.json() as { ok?: boolean; quote?: StorefrontPreviewQuote; error?: string };
  if (!response.ok || !result.ok || !result.quote) throw new Error(result.error || "STOREFRONT_QUOTE_UNAVAILABLE");
  return result.quote;
}

export function buildGeneratorTrace(draft: WebPackageDraft | StoredWebBooking["draft"]): GeneratorTrace {
  const flightSnapshot = (leg: DirectJourneyOption["outbound"], candidateId: string) => ({
    candidateId,
    airline: leg.airline,
    flightNumbers: leg.flight_number,
    origin: leg.origin,
    destination: leg.destination,
    departureAt: leg.departure_at,
    arrivalAt: leg.arrival_at,
    source: "iumrah Published",
    stops: leg.stops,
    durationMinutes: leg.duration_minutes,
    segments: [{
      airline: leg.airline,
      airlineCode: leg.airline_code,
      flightNumber: leg.flight_number,
      origin: leg.origin,
      destination: leg.destination,
      departureAt: leg.departure_at,
      arrivalAt: leg.arrival_at,
      originTerminal: null,
      destinationTerminal: null,
      aircraft: null,
      operatingCarrier: null,
      cabin: leg.cabin_class,
    }],
    connectionAirports: [],
  });
  const hotelSnapshot = (hotel: HotelSummary, roomId: string | null) => {
    const room = hotel.rooms.find((item) => item.id === roomId);
    return { hotelId: hotel.id, hotelName: hotel.name, city: hotel.city, roomId, roomName: room?.name ?? null, roomCategory: null };
  };
  return {
    quoteId: draft.quote.quoteId,
    outbound: flightSnapshot(draft.journey.outbound, draft.journey.outboundOfferId),
    inbound: flightSnapshot(draft.journey.inbound, draft.journey.inboundOfferId),
    makkahHotel: hotelSnapshot(draft.makkahHotel, draft.makkahRoomId),
    madinahHotel: draft.stay.madinahNights > 0 ? hotelSnapshot(draft.madinahHotel, draft.madinahRoomId) : null,
  };
}

type BookingSyncResult = { booking: StoredWebBooking; commitOk: boolean; syncOk: boolean };
const bookingSyncInFlight = new Map<string, Promise<BookingSyncResult>>();
export function reconcileStoredBooking(booking: StoredWebBooking, linkAccount = false): Promise<BookingSyncResult> {
  const existing = bookingSyncInFlight.get(booking.id);
  if (existing) return existing;
  const operation = reconcileBookingOnce(booking, linkAccount).finally(() => bookingSyncInFlight.delete(booking.id));
  bookingSyncInFlight.set(booking.id, operation);
  return operation;
}
async function reconcileBookingOnce(booking: StoredWebBooking, linkAccount: boolean): Promise<BookingSyncResult> {
  let current = booking;
  let commitOk = !booking.pendingQuoteProof;
  if (booking.pendingQuoteProof) {
    try {
      const response = await fetch(`/api/package/quote/commit/${encodeURIComponent(booking.id)}`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-booking-token": booking.accessToken },
        body: JSON.stringify({ quoteProof: booking.pendingQuoteProof }),
      });
      commitOk = response.ok;
      if (response.ok) {
        const settled: StoredWebBooking = { ...booking };
        delete settled.pendingQuoteProof;
        current = settled;
        saveBooking(current);
      }
    } catch { commitOk = false; }
  }
  let syncOk = false;
  // Account link before operational sync: avoids assigning a new guest identity
  // to a trip that belongs to the authenticated account. A guest is valid too.
  let linkOk = true;
  if(current.guestCheckout) { current = {...current, pendingAccountLink: undefined}; linkAccount = false; }
  try {
    if (!current.linkedAccountID && (linkAccount || current.pendingAccountLink)) {
      const session = await fetch("/api/account/session", { cache: "no-store" });
      if (session.ok) {
        const identity = await session.json() as { account?: { iumrahID?: string } };
        const targetID = identity.account?.iumrahID;
        if (!targetID || (current.pendingAccountLink && current.pendingAccountLink !== targetID)) throw new Error("ACCOUNT_CHANGED");
        current = { ...current, pendingAccountLink: targetID };
        saveBooking(current);
        const linked = await fetch("/api/account/link-booking", { method: "POST", headers: { "content-type": "application/json", "x-booking-token": current.accessToken }, body: JSON.stringify({ bookingID: current.id }) });
        linkOk = linked.ok;
        current = { ...current, pendingAccountLink: linked.ok ? undefined : targetID };
        if (linked.ok) {
          const data = await linked.json() as { pilgrimID?: string; bookingNumber?: number; bookingDisplayNumber?: string };
          current = { ...current, linkedAccountID: identity.account?.iumrahID, pilgrimID: data.pilgrimID ?? current.pilgrimID, iumrahID: data.pilgrimID ?? current.iumrahID, bookingNumber: data.bookingNumber ?? current.bookingNumber, bookingDisplayNumber: data.bookingDisplayNumber ?? current.bookingDisplayNumber };
          saveBooking(current);
        }
      } else if (session.status !== 401 || current.pendingAccountLink) { linkOk = false; }
    }
  } catch { linkOk = false; }
  if (!linkOk) { current = { ...current, pendingIdentitySync: true }; saveBooking(current); return { booking: current, commitOk, syncOk: false }; }
  try {
    const profile = current.profile;
    const trace = current.generatorTrace ?? buildGeneratorTrace(current.draft);
    const response = await fetch(`/api/catalog/hotels/client/trips/${encodeURIComponent(current.id)}/sync`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-booking-token": current.accessToken },
      body: JSON.stringify({ ...(profile ?? {}), displayName: profile ? `${profile.firstName} ${profile.lastName}`.trim() : "", generatorTrace: trace }),
    });
    syncOk = response.ok;
    if (response.ok) {
      try {
        const payload = await response.json() as unknown;
        const record = (value: unknown): Record<string, unknown> | null => typeof value === "object" && value !== null ? value as Record<string, unknown> : null;
        const root = record(payload);
        const candidates = [root, record(root?.trip), record(root?.booking), record(root?.data), record(record(root?.data)?.trip), record(record(root?.data)?.booking)].filter(Boolean) as Record<string, unknown>[];
        const firstString = (...keys: string[]) => {
          for (const item of candidates) for (const key of keys) {
            const value = item[key];
            if (typeof value === "string" && value.trim()) return value.trim();
          }
          return null;
        };
        const firstNumber = (...keys: string[]) => {
          for (const item of candidates) for (const key of keys) {
            const value = item[key];
            if (typeof value === "number" && Number.isFinite(value)) return value;
            if (typeof value === "string" && /^\d+$/.test(value.trim())) return Number(value.trim());
          }
          return null;
        };
        const bookingNumber = firstNumber("bookingNumber", "booking_number");
        const bookingDisplayNumber = firstString("bookingDisplayNumber", "booking_display_number", "displayBookingNumber", "display_number");
        const pilgrimID = firstString("pilgrimID", "pilgrimId", "pilgrim_id", "iumrahID", "iumrahId", "iumrah_id");
        const iumrahID = firstString("iumrahID", "iumrahId", "iumrah_id", "pilgrimID", "pilgrimId", "pilgrim_id");
        if (bookingNumber !== null || bookingDisplayNumber || pilgrimID || iumrahID) {
          current = {
            ...current,
            status: firstString("status") ?? current.status,
            availabilityDeadlineAt: firstString("availabilityDeadlineAt", "availability_deadline_at") ?? current.availabilityDeadlineAt,
            availabilityStartedAt: firstString("availabilityStartedAt", "availability_started_at") ?? current.availabilityStartedAt,
            createdAt: firstString("createdAt", "created_at") ?? current.createdAt,
            bookingNumber: bookingNumber ?? current.bookingNumber ?? null,
            bookingDisplayNumber: bookingDisplayNumber ?? current.bookingDisplayNumber ?? null,
            pilgrimID: pilgrimID ?? current.pilgrimID ?? null,
            iumrahID: iumrahID ?? current.iumrahID ?? null,
          };
          saveBooking(current);
        }
      } catch { /* Some sync implementations return an empty body; the booking remains valid. */ }
    }
  } catch { syncOk = false; }
  if (current.pendingContact?.expiresAt && Date.parse(current.pendingContact.expiresAt) <= Date.now()) {
    current = { ...current, contactVerificationPending: true }; delete current.pendingContact;
  }
  if (current.pendingContact && (current.bookingDisplayNumber || current.bookingNumber) && current.pilgrimID) {
    try {
      const contact = current.pendingContact;
      const response = await fetch(`/api/package/booking/${encodeURIComponent(current.id)}/verified-${contact.channel === "sms" ? "phone" : "email"}`, { method: "POST", headers: { "content-type": "application/json", "x-booking-token": current.accessToken }, body: JSON.stringify({ verificationToken: contact.verificationToken, locale: contact.locale }) });
      if (response.ok) { current = { ...current, contactVerificationPending: false, verifiedNotificationContact: { channel: contact.channel, destination: contact.destination ?? (contact.channel === "sms" ? maskBookingContact("sms", current.profile?.phone ?? "") : "") } }; delete current.pendingContact; }
      else if (response.status === 400 || response.status === 409) { current = { ...current, contactVerificationPending: true }; delete current.pendingContact; }
    } catch { /* Retry the existing booking, never create another one. */ }
  }
  syncOk = syncOk && Boolean(current.pilgrimID && (current.bookingDisplayNumber || current.bookingNumber)) && !current.pendingContact && !current.contactVerificationPending;
  current = { ...current, pendingIdentitySync: !syncOk };
  saveBooking(current);
  return { booking: current, commitOk, syncOk };
}

export function savePackageDraft(draft: WebPackageDraft) {
  window.sessionStorage.setItem(PACKAGE_DRAFT_KEY, JSON.stringify(draft));
}

export function loadPackageDraft(): WebPackageDraft | null {
  try {
    const value = window.sessionStorage.getItem(PACKAGE_DRAFT_KEY);
    if (!value) return null;
    const parsed = JSON.parse(value) as WebPackageDraft;
    return parsed?.version === 1 ? parsed : null;
  } catch { return null; }
}

export function guestRequestID(quoteId: string): string {
  const key = `${BOOKING_KEY}.request.${quoteId}`;
  const existing = window.sessionStorage.getItem(key);
  if (existing && /^[a-f0-9]{64}$/.test(existing)) return existing;
  const value = Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, "0")).join("");
  window.sessionStorage.setItem(key,value); return value;
}
export function validGuestContact(first: string,last: string,phone: string,email: string) {
  return Boolean(first.trim() && last.trim() && /^\+998\d{9}$/.test(normalizeGuestPhone(phone)) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && email.trim().length<=180);
}
export function normalizeGuestPhone(phone: string) { const digits=phone.replace(/\D/g, ""); return `+${digits.length===9?"998"+digits:digits}`; }
export function loadBookings(): StoredWebBooking[] {
  try { const rows = JSON.parse(window.localStorage.getItem(`${BOOKING_KEY}.history`) || "[]") as StoredWebBooking[];
    const current=loadBooking(); return current ? [current,...rows.filter(row=>row.id!==current.id)] : rows;
  } catch { const current=loadBooking(); return current?[current]:[]; }
}
export function saveBooking(booking: StoredWebBooking) {
  // A short-lived contact proof is not retained in persistent browser storage.
  const { pendingContact, ...persistent } = booking;
  if (pendingContact) window.sessionStorage.setItem(`${BOOKING_KEY}.contact.${booking.id}`, JSON.stringify(pendingContact));
  else window.sessionStorage.removeItem(`${BOOKING_KEY}.contact.${booking.id}`);
  const saved={ ...persistent, contactVerificationPending: Boolean(pendingContact || persistent.contactVerificationPending) };
  const history=loadBookings().filter(row=>row.id!==booking.id).map(row=>{const safe={...row};delete safe.pendingContact;return safe;});
  window.localStorage.setItem(`${BOOKING_KEY}.history`,JSON.stringify([saved,...history].slice(0,50)));
  window.localStorage.setItem(BOOKING_KEY, JSON.stringify(saved));
}

export function loadBooking(): StoredWebBooking | null {
  try {
    const value = window.localStorage.getItem(BOOKING_KEY);
    if (!value) return null;
    const booking = JSON.parse(value) as StoredWebBooking;
    const proof = window.sessionStorage.getItem(`${BOOKING_KEY}.contact.${booking.id}`);
    if (proof) booking.pendingContact = JSON.parse(proof) as StoredWebBooking["pendingContact"];
    return booking;
  } catch { return null; }
}

export function clearPackageDraft() {
  window.sessionStorage.removeItem(PACKAGE_DRAFT_KEY);
}

export function formatMoney(value: number, currency = "USD") {
  return new Intl.NumberFormat("ru-RU", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
}

export function formatTripDate(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" }).format(date);
}

export function formatLongTripDate(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("ru-RU", { weekday: "short", day: "numeric", month: "long" }).format(date);
}

export function formatTime(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" }).format(date);
}

export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} ч ${rest} мин` : `${hours} ч`;
}

export function selectableHotelStarsForTier(tier: PackageTier): number[] {
  return tier === "economy" ? [2, 1] : [hotelStarsForTier(tier)];
}

type HotelListItem = {
  id: string;
  name: string;
  city: string;
  stars: number | null;
  rating: number | null;
  reviewCount?: number | null;
  status?: string;
  coverImageURL?: string | null;
};

function normalizeHotelListItem(hotel: HotelListItem): HotelSummary {
  return {
    id: hotel.id,
    name: hotel.name,
    city: hotel.city,
    country: "Saudi Arabia",
    stars: hotel.stars,
    rating: hotel.rating,
    reviewCount: hotel.reviewCount ?? null,
    address: "",
    description: "",
    checkIn: null,
    checkOut: null,
    status: hotel.status ?? "active",
    amenities: [],
    images: hotel.coverImageURL ? [{ id: `cover:${hotel.id}`, url: hotel.coverImageURL, isCover: true, position: 0 }] : [],
    rooms: [],
  };
}

export async function fetchHotelsByCity(city: "Makkah" | "Madinah", baseUrl?: BackendTarget): Promise<HotelSummary[]> {
  // Browser traffic may be served from iumrah.uz while the canonical Hotels Worker
  // is routed on iumrah.app. Keep the browser same-origin and let our Next route
  // proxy the canonical database API. Server builders receive baseUrl explicitly
  // and continue talking to the canonical backend directly.
  if (!baseUrl) {
    const response = await fetch(`/api/storefront/hotels?city=${encodeURIComponent(city)}`, { cache: "no-store" });
    const body = await response.json() as { hotels?: HotelListItem[]; error?: string };
    if (!response.ok) throw new Error(body.error || "HOTELS_UNAVAILABLE");
    return (body.hotels ?? []).map(normalizeHotelListItem).sort((a, b) => {
      const starDelta = (b.stars ?? 0) - (a.stars ?? 0);
      return starDelta || a.name.localeCompare(b.name);
    });
  }

  const aliases = city === "Makkah"
    ? ["Makkah"]
    : ["Madinah", "Medina", "Madina", "Medinah", "Al Madinah", "Al Medina", "Madinah Al Munawwarah", "Al Madinah Al Munawwarah"];
  const settled = await Promise.allSettled(aliases.map(async (alias) => {
    const response = await backendRequest(baseUrl, apiUrl(`/api/catalog/hotels?city=${encodeURIComponent(alias)}`, baseUrl), { cache: "no-store" });
    const body = await response.json() as { hotels?: HotelListItem[]; error?: string };
    if (!response.ok) throw new Error(body.error || "HOTELS_UNAVAILABLE");
    return (body.hotels ?? []).map(normalizeHotelListItem);
  }));
  const merged = new Map<string, HotelSummary>();
  for (const result of settled) {
    if (result.status !== "fulfilled") continue;
    for (const hotel of result.value) merged.set(hotel.id, hotel);
  }
  return [...merged.values()].sort((a, b) => {
    const starDelta = (b.stars ?? 0) - (a.stars ?? 0);
    return starDelta || a.name.localeCompare(b.name);
  });
}

export async function resolveHotelRoom(hotelId: string, travelers: TravelerSelection): Promise<string | null> {
  const categories = await fetchRoomCategories(hotelId);
  return preferredRoomId(categories, travelers);
}
