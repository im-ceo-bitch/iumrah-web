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

export type StorefrontFlightOption = {
  id: string;
  kind: "open_jaw" | "one_way";
  priority: number;
  currency: string;
  travelerCount: number;
  totalFare: number;
  perTravelerFare: number;
  observedAt: string;
  outbound: StorefrontLeg;
  inbound: StorefrontLeg | null;
  baggage: { carryOn: number | null; checked: number | null } | null;
};

export type StorefrontBoard = {
  ok: boolean;
  origin: string;
  generatedAt: string;
  options: StorefrontFlightOption[];
};

export type DirectJourneyOption = {
  id: string;
  providerItineraryId: string;
  outboundOfferId: string;
  inboundOfferId: string;
  outbound: StorefrontLeg;
  inbound: StorefrontLeg;
  perTravelerFare: number;
  currency: string;
  baggage: { carryOn: number | null; checked: number | null } | null;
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

export type PackageQuote = {
  totalPackagePrice: number;
  pricePerPerson: number;
  currency: string;
  isEstimated: boolean;
  quoteId: string;
  quoteProof: string;
};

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
};

export type BookingContactProfile = {
  firstName: string;
  lastName: string;
  telegram: string;
  whatsapp: string;
};

export type GeneratorTrace = {
  quoteId: string;
  outbound: Record<string, unknown>;
  inbound: Record<string, unknown>;
  makkahHotel: Record<string, unknown>;
  madinahHotel: Record<string, unknown>;
};

export type StoredWebBooking = {
  id: string;
  accessToken: string;
  createdAt: string;
  draft: Omit<WebPackageDraft, "quote"> & { quote: Omit<PackageQuote, "quoteProof"> };
  profile?: BookingContactProfile;
  generatorTrace?: GeneratorTrace;
  pendingQuoteProof?: string;
};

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

export function stayPlanForJourney(journey: DirectJourneyOption): StayPlan {
  const startDate = dateOnly(journey.outbound.arrival_at || journey.outbound.departure_at);
  const endDate = dateOnly(journey.inbound.departure_at);
  const totalNights = nightsBetween(startDate, endDate);
  const madinahNights = totalNights > 1 ? Math.max(1, totalNights - Math.max(1, Math.min(totalNights - 1, Math.ceil(totalNights * 0.6)))) : 0;
  const makkahNights = totalNights - madinahNights;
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

export function buildDirectJourneys(board: StorefrontBoard, origin: string): DirectJourneyOption[] {
  const normalizedOrigin = origin.toUpperCase();
  const openJaw = board.options
    .filter((option) => {
      if (!(
        option.kind === "open_jaw" &&
        option.currency.toUpperCase() === "USD" &&
        option.outbound.origin === normalizedOrigin &&
        option.outbound.destination === "MED" &&
        option.inbound?.origin === "JED" &&
        option.inbound.destination === normalizedOrigin &&
        option.outbound.stops === 0 &&
        option.inbound.stops === 0
      )) return false;
      const nights = nightsBetween(option.outbound.arrival_at, option.inbound.departure_at);
      return nights >= 3 && nights <= 30;
    })
    .map((option): DirectJourneyOption => ({
      id: `pair:${option.id}`,
      providerItineraryId: `curated:${option.id}`,
      outboundOfferId: option.id,
      inboundOfferId: option.id,
      outbound: option.outbound,
      inbound: option.inbound!,
      perTravelerFare: option.perTravelerFare,
      currency: option.currency,
      baggage: option.baggage,
      observedAt: option.observedAt,
    }));

  const outbound = board.options.filter((option) =>
    option.kind === "one_way" &&
    option.currency.toUpperCase() === "USD" &&
    option.outbound.origin === normalizedOrigin &&
    option.outbound.destination === "MED" &&
    option.outbound.stops === 0,
  );
  const inbound = board.options.filter((option) =>
    option.kind === "one_way" &&
    option.currency.toUpperCase() === "USD" &&
    option.outbound.origin === "JED" &&
    option.outbound.destination === normalizedOrigin &&
    option.outbound.stops === 0,
  );

  const combined: DirectJourneyOption[] = [];
  for (const out of outbound) {
    for (const back of inbound) {
      const nights = nightsBetween(out.outbound.arrival_at, back.outbound.departure_at);
      if (nights < 3 || nights > 30) continue;
      combined.push({
        id: `pair:${out.id}+${back.id}`,
        providerItineraryId: `curated:${out.id}+${back.id}`,
        outboundOfferId: out.id,
        inboundOfferId: back.id,
        outbound: out.outbound,
        inbound: back.outbound,
        perTravelerFare: out.perTravelerFare + back.perTravelerFare,
        currency: "USD",
        baggage: out.baggage ?? back.baggage,
        observedAt: out.observedAt > back.observedAt ? out.observedAt : back.observedAt,
      });
    }
  }

  const unique = new Map<string, DirectJourneyOption>();
  for (const item of [...openJaw, ...combined]) {
    const signature = [item.outbound.origin, dateOnly(item.outbound.departure_at), item.outbound.flight_number, item.inbound.origin, dateOnly(item.inbound.departure_at), item.inbound.flight_number].join("|");
    const existing = unique.get(signature);
    if (!existing || item.perTravelerFare < existing.perTravelerFare) unique.set(signature, item);
  }

  return [...unique.values()]
    .sort((a, b) => a.outbound.departure_at.localeCompare(b.outbound.departure_at) || a.perTravelerFare - b.perTravelerFare)
    .slice(0, 30);
}

export async function fetchStorefrontFlights(origin: string): Promise<DirectJourneyOption[]> {
  const response = await fetch(`/api/package/storefront/flights?origin=${encodeURIComponent(origin.toUpperCase())}`, { cache: "no-store" });
  const body = await response.json() as StorefrontBoard & { error?: string };
  if (!response.ok || !body.ok) throw new Error(body.error || "FLIGHTS_UNAVAILABLE");
  return buildDirectJourneys(body, origin);
}

export async function fetchPrimaryHotel(tier: PackageTier, city: "Makkah" | "Madinah") {
  const stars = hotelStarsForTier(tier);
  const response = await fetch(`/api/package/primary-hotel?tier=${tier}&stars=${stars}&city=${encodeURIComponent(city)}`, { cache: "no-store" });
  const body = await response.json() as PrimaryHotelResolution & { error?: string };
  if (!response.ok || !body.ok) throw new Error(body.error || "HOTEL_UNAVAILABLE");
  return body;
}

export async function fetchHotelDetail(id: string): Promise<HotelSummary> {
  const response = await fetch(`/api/catalog/hotels/${encodeURIComponent(id)}`, { cache: "no-store" });
  const body = await response.json() as { ok?: boolean; hotel?: HotelSummary; error?: string };
  if (!response.ok || !body.hotel) throw new Error(body.error || "HOTEL_DETAIL_UNAVAILABLE");
  return body.hotel;
}

export async function fetchRoomCategories(hotelId: string): Promise<Array<{ id: string; displayName: string; maxGuests: number; category: string }>> {
  const response = await fetch(`/api/package/hotel/${encodeURIComponent(hotelId)}/room-categories`, { cache: "no-store" });
  const body = await response.json() as { ok?: boolean; categories?: Array<{ id: string; displayName: string; maxGuests: number; category: string }>; error?: string };
  if (!response.ok || !body.ok) return [];
  return body.categories ?? [];
}

export function preferredRoomId(categories: Array<{ id: string; maxGuests: number }>, travelers: TravelerSelection) {
  const guestsPerRoom = Math.max(1, Math.ceil((travelers.adults + travelers.children) / Math.max(1, travelers.rooms)));
  return categories
    .filter((item) => item.maxGuests >= guestsPerRoom)
    .sort((a, b) => a.maxGuests - b.maxGuests)[0]?.id ?? null;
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
  madinahHotelId: string;
  madinahRoomId: string | null;
}): Promise<PackageQuote> {
  const body = {
    tier: input.tier,
    tripType: "roundTrip",
    includeMadinah: true,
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
      cabinClass: "economy",
      infantsInSeat: input.travelers.infants,
      infantsOnLap: 0,
      legs: [
        { origin: input.journey.outbound.origin, destination: input.journey.outbound.destination, departureDate: dateOnly(input.journey.outbound.departure_at) },
        { origin: input.journey.inbound.origin, destination: input.journey.inbound.destination, departureDate: dateOnly(input.journey.inbound.departure_at) },
      ],
    },
    hotels: {
      makkah: { hotelId: input.makkahHotelId, roomId: input.makkahRoomId, nights: input.stay.makkahNights },
      madinah: { hotelId: input.madinahHotelId, roomId: input.madinahRoomId, nights: input.stay.madinahNights },
    },
  };
  const response = await fetch("/api/package/quote", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json() as { ok?: boolean; quote?: PackageQuote; error?: string };
  if (!response.ok || !result.ok || !result.quote) throw new Error(result.error || "QUOTE_UNAVAILABLE");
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
    return {
      hotelId: hotel.id,
      hotelName: hotel.name,
      city: hotel.city,
      roomId,
      roomName: room?.name ?? null,
      roomCategory: null,
    };
  };
  return {
    quoteId: draft.quote.quoteId,
    outbound: flightSnapshot(draft.journey.outbound, draft.journey.outboundOfferId),
    inbound: flightSnapshot(draft.journey.inbound, draft.journey.inboundOfferId),
    makkahHotel: hotelSnapshot(draft.makkahHotel, draft.makkahRoomId),
    madinahHotel: hotelSnapshot(draft.madinahHotel, draft.madinahRoomId),
  };
}

export async function reconcileStoredBooking(booking: StoredWebBooking): Promise<{ booking: StoredWebBooking; commitOk: boolean; syncOk: boolean }> {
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
    } catch {
      commitOk = false;
    }
  }

  let syncOk = false;
  try {
    const profile = current.profile;
    const trace = current.generatorTrace ?? buildGeneratorTrace(current.draft);
    const response = await fetch(`/api/catalog/hotels/client/trips/${encodeURIComponent(current.id)}/sync`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-booking-token": current.accessToken },
      body: JSON.stringify({
        ...(profile ?? {}),
        displayName: profile ? `${profile.firstName} ${profile.lastName}`.trim() : "",
        generatorTrace: trace,
      }),
    });
    syncOk = response.ok;
  } catch {
    syncOk = false;
  }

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
  } catch {
    return null;
  }
}

export function saveBooking(booking: StoredWebBooking) {
  window.localStorage.setItem(BOOKING_KEY, JSON.stringify(booking));
}

export function loadBooking(): StoredWebBooking | null {
  try {
    const value = window.localStorage.getItem(BOOKING_KEY);
    return value ? JSON.parse(value) as StoredWebBooking : null;
  } catch {
    return null;
  }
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

export function formatTime(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" }).format(date);
}

export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} ч ${rest} мин` : `${hours} ч`;
}
