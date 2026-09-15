import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextRequest, NextResponse } from "next/server";
import {
  buildHotelFirstStorefrontPackages,
  buildPricedStorefrontPackages,
  STORE_ORIGINS,
  type StorefrontPackage,
  type StorefrontPackageEntryMode,
} from "@/lib/storefront-packages";
import {
  readStorefrontCache,
  writeStorefrontCache,
} from "@/lib/storefront-cache";

export const dynamic = "force-dynamic";

const MAX_STORE_PACKAGES = 250;
const MAX_HOTEL_PACKAGES = 250;
const BOOTSTRAP_FLIGHT_PACKAGES = 16;
const BOOTSTRAP_HOTEL_PACKAGES = 16;
let flightRefreshInFlight: Promise<ModeRefreshResult> | null = null;
let hotelRefreshInFlight: Promise<ModeRefreshResult> | null = null;

type ModeRefreshResult = {
  mode: StorefrontPackageEntryMode;
  itemCount: number;
  written: boolean;
};

type ExecutionContextLike = {
  waitUntil?: (promise: Promise<unknown>) => void;
};

function parseMode(value: string | null): StorefrontPackageEntryMode {
  return value === "hotel-first" ? "hotel-first" : "flight-first";
}

function parseLimit(value: string | null) {
  const parsed = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(parsed)) return MAX_STORE_PACKAGES;
  return Math.max(1, Math.min(MAX_STORE_PACKAGES, parsed));
}

function parseOrigins(value: string | null) {
  if (!value) return Array.from(STORE_ORIGINS);
  const allowed = new Set<string>(STORE_ORIGINS);
  const parsed = value
    .split(",")
    .map((item) => item.trim().toUpperCase())
    .filter((item) => allowed.has(item));
  return parsed.length ? parsed : Array.from(STORE_ORIGINS);
}

function packageApiBase(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const hostname = request.nextUrl.hostname;
  if (hostname === "localhost" || hostname === "127.0.0.1") return "https://iumrah.app";
  return origin;
}

function waitUntil(promise: Promise<unknown>) {
  try {
    const ctx = getCloudflareContext().ctx as unknown as ExecutionContextLike;
    if (ctx.waitUntil) {
      ctx.waitUntil(promise);
      return true;
    }
  } catch {
    // Local Next.js fallback: caller may await directly when needed.
  }
  return false;
}

async function rebuildFlightCache(baseUrl: string, maxPackages = MAX_STORE_PACKAGES): Promise<ModeRefreshResult> {
  const items = await buildPricedStorefrontPackages({
    maxPackages,
    origins: Array.from(STORE_ORIGINS),
    baseUrl,
  });
  const written = items.length
    ? await writeStorefrontCache({ mode: "flight-first", items })
    : false;
  return { mode: "flight-first", itemCount: items.length, written };
}

async function rebuildHotelCache(baseUrl: string, maxHotels = MAX_HOTEL_PACKAGES): Promise<ModeRefreshResult> {
  const items = await buildHotelFirstStorefrontPackages({
    maxHotels,
    baseUrl,
  });
  const written = items.length
    ? await writeStorefrontCache({ mode: "hotel-first", items })
    : false;
  return { mode: "hotel-first", itemCount: items.length, written };
}

function refreshModeOnce(mode: StorefrontPackageEntryMode, baseUrl: string) {
  if (mode === "flight-first") {
    if (!flightRefreshInFlight) {
      flightRefreshInFlight = rebuildFlightCache(baseUrl).finally(() => {
        flightRefreshInFlight = null;
      });
    }
    return flightRefreshInFlight;
  }

  if (!hotelRefreshInFlight) {
    hotelRefreshInFlight = rebuildHotelCache(baseUrl).finally(() => {
      hotelRefreshInFlight = null;
    });
  }
  return hotelRefreshInFlight;
}

function scheduleFullRefresh(mode: StorefrontPackageEntryMode, baseUrl: string) {
  const primary = refreshModeOnce(mode, baseUrl).catch((error) => {
    console.error(`[storefront-cache] ${mode} refresh failed`, error);
  });
  waitUntil(primary);
}

function scheduleCompanionRefresh(mode: StorefrontPackageEntryMode, baseUrl: string) {
  const companion: StorefrontPackageEntryMode = mode === "flight-first" ? "hotel-first" : "flight-first";
  const task = refreshModeOnce(companion, baseUrl).catch((error) => {
    console.error(`[storefront-cache] ${companion} refresh failed`, error);
  });
  waitUntil(task);
}

function filteredItems(items: StorefrontPackage[], origins: string[], limit: number) {
  return items.filter((item) => origins.includes(item.originCode)).slice(0, limit);
}

async function bootstrapMode(mode: StorefrontPackageEntryMode, baseUrl: string) {
  if (mode === "flight-first") {
    const items = await buildPricedStorefrontPackages({
      maxPackages: BOOTSTRAP_FLIGHT_PACKAGES,
      origins: Array.from(STORE_ORIGINS),
      baseUrl,
    });
    const written = items.length ? await writeStorefrontCache({ mode, items }) : false;
    return { items, written };
  }

  const items = await buildHotelFirstStorefrontPackages({
    maxHotels: BOOTSTRAP_HOTEL_PACKAGES,
    baseUrl,
  });
  const written = items.length ? await writeStorefrontCache({ mode, items }) : false;
  return { items, written };
}

export async function GET(request: NextRequest) {
  const mode = parseMode(request.nextUrl.searchParams.get("mode"));
  const otherMode: StorefrontPackageEntryMode = mode === "flight-first" ? "hotel-first" : "flight-first";
  const limit = parseLimit(request.nextUrl.searchParams.get("limit"));
  const origins = parseOrigins(request.nextUrl.searchParams.get("origins"));
  const baseUrl = packageApiBase(request);

  const cached = await readStorefrontCache(mode);
  if (cached?.items.length) {
    const companion = await readStorefrontCache(otherMode);
    const refreshRecommended = cached.refreshRecommended
      || !companion?.items.length
      || Boolean(companion?.refreshRecommended);

    if (cached.refreshRecommended) scheduleFullRefresh(mode, baseUrl);
    if (!companion?.items.length || companion.refreshRecommended) scheduleCompanionRefresh(mode, baseUrl);

    const items = filteredItems(cached.items, origins, limit);
    return NextResponse.json({
      ok: true,
      cacheState: cached.isExpired ? "stale-ready" : "ready",
      refreshRecommended,
      generatedAt: cached.generatedAt,
      expiresAt: cached.expiresAt,
      itemCount: items.length,
      items,
    }, { headers: { "Cache-Control": "no-store" } });
  }

  // First-ever cache creation: price a small ready snapshot synchronously so the
  // visitor sees real packages now, then expand it to the full daily catalogue in
  // the Worker background. The response does not depend on the D1 write succeeding.
  try {
    const bootstrap = await bootstrapMode(mode, baseUrl);
    if (bootstrap.items.length) {
      scheduleFullRefresh(mode, baseUrl);
      scheduleCompanionRefresh(mode, baseUrl);
      const items = filteredItems(bootstrap.items, origins, limit);
      return NextResponse.json({
        ok: true,
        cacheState: bootstrap.written ? "bootstrap-ready" : "live-ready",
        refreshRecommended: true,
        generatedAt: new Date().toISOString(),
        expiresAt: null,
        itemCount: items.length,
        items,
      }, { headers: { "Cache-Control": "no-store" } });
    }
  } catch (error) {
    console.error(`[storefront-cache] ${mode} bootstrap failed`, error);
  }

  return NextResponse.json({
    ok: false,
    cacheState: "unavailable",
    refreshRecommended: true,
    items: [],
    error: "STOREFRONT_DAILY_CACHE_UNAVAILABLE",
  }, { status: 503, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const baseUrl = packageApiBase(request);
  const [flightCache, hotelCache] = await Promise.all([
    readStorefrontCache("flight-first"),
    readStorefrontCache("hotel-first"),
  ]);

  const refreshFlight = !flightCache?.items.length || flightCache.refreshRecommended;
  const refreshHotel = !hotelCache?.items.length || hotelCache.refreshRecommended;

  if (!refreshFlight && !refreshHotel) {
    return NextResponse.json({
      ok: true,
      refreshed: false,
      flightCount: flightCache.items.length,
      hotelCount: hotelCache.items.length,
      generatedAt: flightCache.generatedAt,
      expiresAt: flightCache.expiresAt,
    }, { headers: { "Cache-Control": "no-store" } });
  }

  const jobs: Promise<unknown>[] = [];
  if (refreshFlight) jobs.push(refreshModeOnce("flight-first", baseUrl));
  if (refreshHotel) jobs.push(refreshModeOnce("hotel-first", baseUrl));

  await Promise.allSettled(jobs);
  const [updatedFlight, updatedHotel] = await Promise.all([
    readStorefrontCache("flight-first"),
    readStorefrontCache("hotel-first"),
  ]);

  return NextResponse.json({
    ok: Boolean(updatedFlight?.items.length),
    refreshed: true,
    flightCount: updatedFlight?.items.length ?? 0,
    hotelCount: updatedHotel?.items.length ?? 0,
    generatedAt: updatedFlight?.generatedAt ?? null,
    expiresAt: updatedFlight?.expiresAt ?? null,
  }, { status: updatedFlight?.items.length ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
