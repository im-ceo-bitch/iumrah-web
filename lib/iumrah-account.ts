import { backendFetch } from "@/lib/unified-backend";
import { readCookie } from "@/lib/staff-auth";

export const IUMRAH_ACCOUNT_COOKIE = "iumrah_account_session";
export const IUMRAH_ACCOUNT_COOKIE_MAX_AGE = 60 * 60 * 24 * 90;

export type IumrahAccountProfile = {
  iumrahID: string;
  displayName: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  telegram: string;
  whatsapp: string;
};

export type AccountTrip = {
  bookingID: string;
  bookingNumber?: number | null;
  bookingDisplayNumber?: string | null;
  pilgrimID?: string | null;
  status: string;
  paymentStatus?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  updatedAt?: string | null;
};

export type PublicIdentityTrip = {
  bookingID: string;
  bookingDisplayNumber: string | null;
  status: string;
  startDate: string | null;
  endDate: string | null;
  updatedAt: string | null;
  completedAt: string | null;
  route: {
    origin: string | null;
    destination: string | null;
    returnOrigin: string | null;
    returnDestination: string | null;
  };
  flight: {
    airline: string | null;
    summary: string | null;
    outboundAt: string | null;
    outboundArrivalAt?: string | null;
    inboundAt: string | null;
    inboundArrivalAt?: string | null;
  };
  hotels: {
    makkah: string | null;
    madinah: string | null;
  };
};

export type PublicIdentityResponse = {
  ok: boolean;
  identity: {
    iumrahID: string;
    displayName: string;
    verified: boolean;
  };
  trips: PublicIdentityTrip[];
};

function cleanOrigin(value: string | undefined) {
  const trimmed = value?.trim().replace(/\/+$/, "");
  return trimmed || "https://iumrah-backend.helloiumrah.workers.dev";
}

export function accountApiOrigin() {
  return cleanOrigin(process.env.IUMRAH_ACCOUNT_API_ORIGIN);
}

export function formatIumrahID(value: unknown) {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (!digits) return "";
  return digits.length >= 8 ? digits : digits.padStart(8, "0");
}

export function accountToken(request: Request) {
  return readCookie(request.headers.get("cookie"), IUMRAH_ACCOUNT_COOKIE);
}

export async function accountUpstream(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("accept", "application/json");
  if (init.body && !headers.has("content-type")) headers.set("content-type", "application/json");
  return backendFetch(path, {
    ...init,
    headers,
  });
}

export async function accountAuthedUpstream(request: Request, path: string, init: RequestInit = {}) {
  const token = accountToken(request);
  if (!token) return null;
  const headers = new Headers(init.headers);
  headers.set("authorization", `Bearer ${token}`);
  return accountUpstream(path, { ...init, headers });
}

export async function jsonPayload(response: Response) {
  try {
    return await response.json() as unknown;
  } catch {
    return { error: response.ok ? "INVALID_UPSTREAM_RESPONSE" : "ACCOUNT_SERVICE_UNAVAILABLE" };
  }
}

export function normalizedAccount(value: unknown): IumrahAccountProfile | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const iumrahID = formatIumrahID(item.iumrahID);
  if (!iumrahID) return null;
  const string = (key: string) => typeof item[key] === "string" ? item[key] as string : "";
  return {
    iumrahID,
    displayName: string("displayName"),
    firstName: string("firstName"),
    lastName: string("lastName"),
    phone: string("phone"),
    email: string("email"),
    telegram: string("telegram"),
    whatsapp: string("whatsapp"),
  };
}

export function accountCookieOptions(maxAge = IUMRAH_ACCOUNT_COOKIE_MAX_AGE) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}
