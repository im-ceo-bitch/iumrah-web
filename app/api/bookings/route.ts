import { NextResponse } from "next/server";
import {
  isTripInput,
  type FlightCandidate,
  type HotelCandidate,
  type PackageCustomization,
  type PackageServiceId,
  type PackageSelection,
  type PlanId,
  type PricingMode,
  type SourceEvidence,
} from "@/lib/domain";
import {
  cents,
  ensureBookingSchema,
  getBookingDb,
  hashBookingToken,
  makeBookingId,
  makeBookingToken,
  normalizeLanguage,
  type BookingPayload,
} from "@/lib/booking-store";

export const dynamic = "force-dynamic";

const plans = new Set<PlanId>(["economy", "standard", "comfort", "luxury"]);
const services = new Set<PackageServiceId>([
  "flight", "makkahHotel", "madinahHotel", "visa", "meals", "transfer",
  "accompaniment", "ziyaratMakkah", "ziyaratMadinah", "care", "esim",
]);

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
function string(value: unknown, max = 180) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function finite(value: unknown) { return typeof value === "number" && Number.isFinite(value) ? value : NaN; }

function optionalString(value: unknown, max = 220) { return typeof value === "string" ? value.trim().slice(0, max) : null; }
function currency(value: unknown): "USD" | "SAR" { return value === "SAR" ? "SAR" : "USD"; }
function evidence(value: unknown): SourceEvidence[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 8).flatMap((item) => {
    if (!record(item)) return [];
    const url = string(item.url, 700);
    if (!/^https?:\/\//i.test(url)) return [];
    return [{ url, title: string(item.title, 240) || url, observedAt: string(item.observedAt, 80), faviconUrl: optionalString(item.faviconUrl, 700), imageUrl: optionalString(item.imageUrl, 700) }];
  });
}
function flightDetails(value: unknown): FlightCandidate | null {
  if (!record(value)) return null;
  const id = string(value.id, 180); const airline = string(value.airline, 180);
  if (!id || !airline) return null;
  return {
    id, airline,
    outboundOrigin: string(value.outboundOrigin, 8), outboundDestination: string(value.outboundDestination, 8), outboundDate: string(value.outboundDate, 10),
    outboundPrice: Math.max(0, finite(value.outboundPrice) || 0), outboundCurrency: currency(value.outboundCurrency),
    returnOrigin: string(value.returnOrigin, 8), returnDestination: string(value.returnDestination, 8), returnDate: string(value.returnDate, 10),
    returnPrice: Math.max(0, finite(value.returnPrice) || 0), returnCurrency: currency(value.returnCurrency),
    outboundStops: Math.max(0, Math.min(8, Math.round(finite(value.outboundStops) || 0))), returnStops: Math.max(0, Math.min(8, Math.round(finite(value.returnStops) || 0))),
    outboundDepartureTime: optionalString(value.outboundDepartureTime, 40), outboundArrivalTime: optionalString(value.outboundArrivalTime, 40),
    returnDepartureTime: optionalString(value.returnDepartureTime, 40), returnArrivalTime: optionalString(value.returnArrivalTime, 40),
    outboundDuration: optionalString(value.outboundDuration, 80), returnDuration: optionalString(value.returnDuration, 80), logoUrl: optionalString(value.logoUrl, 700), evidence: evidence(value.evidence),
  };
}
function hotelDetails(value: unknown): HotelCandidate | null {
  if (!record(value)) return null;
  const id = string(value.id, 180); const name = string(value.name, 220); const rawStars = Math.round(finite(value.stars) || 3);
  if (!id || !name) return null;
  const stars = (rawStars >= 5 ? 5 : rawStars <= 2 ? 2 : rawStars) as 2 | 3 | 4 | 5;
  const rawRating = finite(value.rating); const rawDistance = finite(value.distanceMeters);
  return {
    id, city: value.city === "madinah" ? "madinah" : "makkah", name, stars,
    rating: Number.isFinite(rawRating) ? rawRating : null, distanceMeters: Number.isFinite(rawDistance) ? Math.max(0, rawDistance) : null,
    checkIn: string(value.checkIn, 10), checkOut: string(value.checkOut, 10), totalPrice: Math.max(0, finite(value.totalPrice) || 0), currency: currency(value.currency),
    imageUrl: optionalString(value.imageUrl, 700), evidence: evidence(value.evidence),
  };
}
function selectionDetails(value: unknown): BookingPayload["selectionDetails"] | undefined {
  if (!record(value)) return undefined;
  const mode = value.pricingMode;
  const pricingMode: PricingMode = mode === "live" || mode === "search" || mode === "mixed" ? mode : "estimate";
  return {
    generatedAt: string(value.generatedAt, 80) || undefined,
    pricingMode,
    pricingNote: string(value.pricingNote, 500) || undefined,
    flight: flightDetails(value.flight),
    makkahHotel: hotelDetails(value.makkahHotel),
    madinahHotel: hotelDetails(value.madinahHotel),
  };
}

function customization(value: unknown): PackageCustomization | null {
  if (!record(value)) return null;
  return {
    accompaniment: Boolean(value.accompaniment),
    guideMeetingPoint: value.guideMeetingPoint === "airport" ? "airport" : "hotel",
    ziyaratMakkah: Boolean(value.ziyaratMakkah),
    ziyaratMadinah: Boolean(value.ziyaratMadinah),
    meals: Boolean(value.meals),
    esim: Boolean(value.esim),
  };
}

function selection(value: unknown): PackageSelection | undefined {
  if (!record(value)) return undefined;
  const flightId = string(value.flightId, 160);
  const makkahHotelId = string(value.makkahHotelId, 160);
  const madinahHotelId = value.madinahHotelId === null ? null : string(value.madinahHotelId, 160);
  if (!flightId || !makkahHotelId) return undefined;
  return { flightId, makkahHotelId, madinahHotelId };
}

function parsePayload(value: unknown): Omit<BookingPayload, "id" | "status" | "createdAt"> | null {
  if (!record(value) || !isTripInput(value.input) || !record(value.route) || !record(value.stay)) return null;
  const planId = value.planId;
  if (typeof planId !== "string" || !plans.has(planId as PlanId)) return null;
  const totalUsd = finite(value.totalUsd);
  const perPilgrimUsd = finite(value.perPilgrimUsd);
  if (!Number.isFinite(totalUsd) || !Number.isFinite(perPilgrimUsd) || totalUsd <= 0 || perPilgrimUsd <= 0 || totalUsd > 250000 || perPilgrimUsd > 100000) return null;

  const route = value.route;
  const originCode = string(route.originCode, 3).toUpperCase();
  const outboundDestination = route.outboundDestination;
  const returnOrigin = route.returnOrigin;
  if (!/^[A-Z]{3}$/.test(originCode) || (outboundDestination !== "JED" && outboundDestination !== "MED") || (returnOrigin !== "JED" && returnOrigin !== "MED")) return null;

  const stay = value.stay;
  const rawCustomization = customization(value.customization);
  if (!rawCustomization) return null;

  const rawHotels = record(value.hotelNames) ? value.hotelNames : {};
  const includedServices = Array.isArray(value.includedServices)
    ? value.includedServices.filter((item): item is PackageServiceId => typeof item === "string" && services.has(item as PackageServiceId)).slice(0, 20)
    : [];

  return {
    planId: planId as PlanId,
    totalUsd,
    perPilgrimUsd,
    input: value.input,
    route: { originCode, outboundDestination, returnOrigin },
    stay: {
      totalDays: Math.max(0, finite(stay.totalDays) || 0),
      totalNights: Math.max(0, finite(stay.totalNights) || 0),
      makkahCheckIn: string(stay.makkahCheckIn, 10) || value.input.startDate,
      makkahCheckOut: string(stay.makkahCheckOut, 10) || value.input.endDate,
      makkahNights: Math.max(0, finite(stay.makkahNights) || 0),
      madinahCheckIn: typeof stay.madinahCheckIn === "string" ? stay.madinahCheckIn.slice(0, 10) : null,
      madinahCheckOut: typeof stay.madinahCheckOut === "string" ? stay.madinahCheckOut.slice(0, 10) : null,
      madinahNights: Math.max(0, finite(stay.madinahNights) || 0),
    },
    selection: selection(value.selection),
    customization: rawCustomization,
    includedServices,
    hotelNames: { makkah: string(rawHotels.makkah, 200), madinah: string(rawHotels.madinah, 200) },
    flight: string(value.flight, 200),
    selectionDetails: selectionDetails(value.selectionDetails),
  };
}

export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 96_000) return NextResponse.json({ error: "PAYLOAD_TOO_LARGE" }, { status: 413 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 }); }
  const input = record(body) ? parsePayload(body.booking) : null;
  if (!input) return NextResponse.json({ error: "INVALID_BOOKING" }, { status: 400, headers: { "Cache-Control": "no-store" } });

  const db = getBookingDb();
  if (!db) return NextResponse.json({ error: "BOOKING_DB_NOT_CONFIGURED" }, { status: 503, headers: { "Cache-Control": "no-store" } });

  try {
    await ensureBookingSchema(db);
    const now = new Date().toISOString();
    const id = makeBookingId(input.input.startDate.slice(0, 4));
    const accessToken = makeBookingToken();
    const accessTokenHash = await hashBookingToken(accessToken);
    const lang = normalizeLanguage(record(body) ? body.lang : undefined);
    const status = "AVAILABILITY_CHECK" as const;
    const booking: BookingPayload = { ...input, id, status, createdAt: now, updatedAt: now };
    const travelerCount = input.input.travelers.adults + input.input.travelers.children + input.input.travelers.infants;

    await db.batch([
      db.prepare(`INSERT INTO bookings (
        id, access_token_hash, status, created_at, updated_at, lang, plan_id,
        total_cents, per_pilgrim_cents, traveler_count, rooms, origin_code,
        outbound_destination, return_origin, start_date, end_date, flight_name,
        makkah_hotel, madinah_hotel, payload_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .bind(
          id, accessTokenHash, status, now, now, lang, input.planId,
          cents(input.totalUsd), cents(input.perPilgrimUsd), travelerCount, input.input.travelers.rooms,
          input.route.originCode, input.route.outboundDestination, input.route.returnOrigin,
          input.input.startDate, input.input.endDate, input.flight,
          input.hotelNames.makkah, input.hotelNames.madinah, JSON.stringify(booking),
        ),
      db.prepare("INSERT INTO booking_events (booking_id, status, actor_type, actor_id, note, created_at) VALUES (?, ?, 'system', 'booking-api', ?, ?)")
        .bind(id, status, "Booking submitted; availability confirmation started.", now),
    ]);

    return NextResponse.json({ booking, accessToken }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("booking-create-failed", error);
    return NextResponse.json({ error: "BOOKING_CREATE_FAILED" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
