import { getCloudflareContext } from "@opennextjs/cloudflare";
import type {
  FlightCandidate,
  HotelCandidate,
  Language,
  PackageCustomization,
  PackageServiceId,
  PackageSelection,
  PlanId,
  PricingMode,
  TripInput,
} from "@/lib/domain";

export const bookingStatuses = [
  "AVAILABILITY_CHECK",
  "PAYMENT_PENDING",
  "BOOKING_CONFIRMED",
  "READY_TO_TRAVEL",
  "COMPLETED",
] as const;

export type BookingStatus = (typeof bookingStatuses)[number];


export type BookingTravelerKind = "adult" | "child" | "infant";
export type BookingTraveler = {
  index: number; kind: BookingTravelerKind; firstName: string; middleName: string; lastName: string; gender: "male" | "female";
  birthDate: string; placeOfBirth: string; nationality: string; countryOfResidence: string; passportNumber: string; passportIssueDate: string; passportExpiryDate: string; passportIssuingCountry: string;
};
export type BookingTravelerDetails = {
  contact: { email: string; phone: string; whatsapp: string; emergencyName: string; emergencyPhone: string; emergencyRelation: string; notes: string };
  travelers: BookingTraveler[];
  consentAt: string;
};
export type BookingDocument = { id: number; bookingId: string; travelerIndex: number; kind: "passport"; fileName: string; contentType: string; sizeBytes: number; createdAt: string; downloadUrl: string };

export type BookingPayload = {
  id: string;
  status: BookingStatus | "PACKAGE_GENERATED";
  createdAt: string;
  updatedAt?: string;
  planId: PlanId;
  totalUsd: number;
  perPilgrimUsd: number;
  input: TripInput;
  route: {
    originCode: string;
    outboundDestination: "JED" | "MED";
    returnOrigin: "JED" | "MED";
  };
  stay: {
    totalDays: number;
    totalNights: number;
    makkahCheckIn: string;
    makkahCheckOut: string;
    makkahNights: number;
    madinahCheckIn: string | null;
    madinahCheckOut: string | null;
    madinahNights: number;
  };
  selection?: PackageSelection;
  customization: PackageCustomization;
  includedServices: PackageServiceId[];
  hotelNames: { makkah: string; madinah: string };
  flight: string;
  travelerDetails?: BookingTravelerDetails;
  generatorTrace?: Record<string, unknown>;
  pilgrimProfile?: { firstName: string; lastName: string; phone?: string; telegram: string; whatsapp: string };
  selectionDetails?: {
    generatedAt?: string;
    pricingMode?: PricingMode;
    pricingNote?: string;
    flight?: FlightCandidate | null;
    makkahHotel?: HotelCandidate | null;
    madinahHotel?: HotelCandidate | null;
  };
};

export type BookingSummary = {
  id: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
  lang: Language;
  planId: PlanId;
  totalUsd: number;
  perPilgrimUsd: number;
  travelerCount: number;
  rooms: number;
  originCode: string;
  outboundDestination: "JED" | "MED";
  returnOrigin: "JED" | "MED";
  startDate: string;
  endDate: string;
  flightName: string;
  makkahHotel: string;
  madinahHotel: string;
};

export type BookingEvent = {
  id: number;
  status: BookingStatus;
  actorType: "system" | "staff";
  actorId: string;
  note: string;
  createdAt: string;
};

type D1Value = string | number | null;

export type D1PreparedStatement = {
  bind: (...values: D1Value[]) => D1PreparedStatement;
  first: <T = Record<string, unknown>>() => Promise<T | null>;
  all: <T = Record<string, unknown>>() => Promise<{ results: T[] }>;
  run: () => Promise<unknown>;
};

export type D1Database = {
  prepare: (query: string) => D1PreparedStatement;
  batch: (statements: D1PreparedStatement[]) => Promise<unknown[]>;
};

export type R2ObjectBody = { body: ReadableStream<Uint8Array>; httpMetadata?: { contentType?: string }; customMetadata?: Record<string, string> };
export type R2Bucket = {
  put: (key: string, value: ReadableStream | ArrayBuffer | Blob, options?: { httpMetadata?: { contentType?: string }; customMetadata?: Record<string, string> }) => Promise<unknown>;
  get: (key: string) => Promise<R2ObjectBody | null>;
  delete: (key: string) => Promise<void>;
};

type CloudflareBookingEnv = {
  DB?: D1Database;
  PASSPORTS?: R2Bucket;
};

let schemaReady: Promise<void> | null = null;

export function getPassportBucket(): R2Bucket | null {
  try {
    const env = getCloudflareContext().env as unknown as CloudflareBookingEnv;
    return env.PASSPORTS ?? null;
  } catch { return null; }
}

export function getBookingDb(): D1Database | null {
  try {
    const env = getCloudflareContext().env as unknown as CloudflareBookingEnv;
    return env.DB ?? null;
  } catch {
    return null;
  }
}

export async function ensureBookingSchema(db: D1Database) {
  if (!schemaReady) {
    schemaReady = (async () => {
      await db.batch([
        db.prepare(`CREATE TABLE IF NOT EXISTS bookings (
          id TEXT PRIMARY KEY,
          access_token_hash TEXT NOT NULL,
          status TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          lang TEXT NOT NULL,
          plan_id TEXT NOT NULL,
          total_cents INTEGER NOT NULL,
          per_pilgrim_cents INTEGER NOT NULL,
          traveler_count INTEGER NOT NULL,
          rooms INTEGER NOT NULL,
          origin_code TEXT NOT NULL,
          outbound_destination TEXT NOT NULL,
          return_origin TEXT NOT NULL,
          start_date TEXT NOT NULL,
          end_date TEXT NOT NULL,
          flight_name TEXT NOT NULL DEFAULT '',
          makkah_hotel TEXT NOT NULL DEFAULT '',
          madinah_hotel TEXT NOT NULL DEFAULT '',
          payload_json TEXT NOT NULL,
          confirmed_at TEXT
        )`),
        db.prepare("CREATE INDEX IF NOT EXISTS idx_bookings_status_created ON bookings(status, created_at DESC)"),
        db.prepare("CREATE INDEX IF NOT EXISTS idx_bookings_created ON bookings(created_at DESC)"),
        db.prepare(`CREATE TABLE IF NOT EXISTS booking_events (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          booking_id TEXT NOT NULL,
          status TEXT NOT NULL,
          actor_type TEXT NOT NULL,
          actor_id TEXT NOT NULL,
          note TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL,
          FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
        )`),
        db.prepare("CREATE INDEX IF NOT EXISTS idx_booking_events_booking ON booking_events(booking_id, created_at DESC)"),
        db.prepare(`CREATE TABLE IF NOT EXISTS booking_documents (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          booking_id TEXT NOT NULL,
          traveler_index INTEGER NOT NULL,
          kind TEXT NOT NULL,
          r2_key TEXT NOT NULL,
          file_name TEXT NOT NULL,
          content_type TEXT NOT NULL,
          size_bytes INTEGER NOT NULL,
          created_at TEXT NOT NULL,
          FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
        )`),
        db.prepare("CREATE INDEX IF NOT EXISTS idx_booking_documents_booking ON booking_documents(booking_id, traveler_index, id)"),
      ]);
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  await schemaReady;
}

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function hashBookingToken(token: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return bytesToHex(new Uint8Array(digest));
}

export function makeBookingToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function makeBookingId(year: string) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(7));
  let suffix = "";
  for (const byte of bytes) suffix += alphabet[byte % alphabet.length];
  return `IUM-${/^\d{4}$/.test(year) ? year : new Date().getUTCFullYear()}-${suffix}`;
}

export function isBookingStatus(value: unknown): value is BookingStatus {
  return typeof value === "string" && (bookingStatuses as readonly string[]).includes(value);
}

export function cents(value: number) {
  return Math.round(Math.max(0, value) * 100);
}

export function dollars(value: number) {
  return Math.max(0, value) / 100;
}

export function normalizeLanguage(value: unknown): Language {
  return value === "uz" || value === "uz-cyrl" || value === "en" || value === "tr" || value === "id" || value === "ms" ? value : "ru";
}

export function rowToSummary(row: Record<string, unknown>): BookingSummary {
  return {
    id: String(row.id ?? ""),
    status: isBookingStatus(row.status) ? row.status : "AVAILABILITY_CHECK",
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? row.created_at ?? ""),
    lang: normalizeLanguage(row.lang),
    planId: (row.plan_id === "standard" || row.plan_id === "comfort" || row.plan_id === "luxury" ? row.plan_id : "economy") as PlanId,
    totalUsd: dollars(Number(row.total_cents ?? 0)),
    perPilgrimUsd: dollars(Number(row.per_pilgrim_cents ?? 0)),
    travelerCount: Number(row.traveler_count ?? 0),
    rooms: Number(row.rooms ?? 1),
    originCode: String(row.origin_code ?? ""),
    outboundDestination: row.outbound_destination === "MED" ? "MED" : "JED",
    returnOrigin: row.return_origin === "MED" ? "MED" : "JED",
    startDate: String(row.start_date ?? ""),
    endDate: String(row.end_date ?? ""),
    flightName: String(row.flight_name ?? ""),
    makkahHotel: String(row.makkah_hotel ?? ""),
    madinahHotel: String(row.madinah_hotel ?? ""),
  };
}
