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

const MAX_STORE_PACKAGES = 500;
const MAX_HOTEL_PACKAGES = 80;
const LEGACY_BOOTSTRAP_LIMIT = 16;
let flightRefreshInFlight: Promise<ModeRefreshResult> | null = null;
const hotelRefreshInFlight = new Map<string, Promise<ModeRefreshResult>>();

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

function hotelOrigin(value: string | undefined) {
  const normalized = value?.trim().toUpperCase() ?? "TAS";
  return STORE_ORIGINS.includes(normalized as (typeof STORE_ORIGINS)[number]) ? normalized : "TAS";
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

async function rebuildHotelCache(
  baseUrl: string,
  origin = "TAS",
  maxHotels = MAX_HOTEL_PACKAGES,
): Promise<ModeRefreshResult> {
  const scopedOrigin = hotelOrigin(origin);
  const items = await buildHotelFirstStorefrontPackages({
    maxHotels,
    origins: [scopedOrigin],
    baseUrl,
  });
  const written = items.length
    ? await writeStorefrontCache({ mode: "hotel-first", items, scope: scopedOrigin })
    : false;
  return { mode: "hotel-first", itemCount: items.length, written };
}

function refreshModeOnce(mode: StorefrontPackageEntryMode, baseUrl: string, origin = "TAS") {
  if (mode === "flight-first") {
    if (!flightRefreshInFlight) {
      flightRefreshInFlight = rebuildFlightCache(baseUrl).finally(() => {
        flightRefreshInFlight = null;
      });
    }
    return flightRefreshInFlight;
  }

  const scopedOrigin = hotelOrigin(origin);
  const existing = hotelRefreshInFlight.get(scopedOrigin);
  if (existing) return existing;

  const refresh = rebuildHotelCache(baseUrl, scopedOrigin).finally(() => {
    hotelRefreshInFlight.delete(scopedOrigin);
  });
  hotelRefreshInFlight.set(scopedOrigin, refresh);
  return refresh;
}

function scheduleFullRefresh(mode: StorefrontPackageEntryMode, baseUrl: string, origin = "TAS") {
  const primary = refreshModeOnce(mode, baseUrl, origin).catch((error) => {
    console.error(`[storefront-cache] ${mode} refresh failed`, error);
  });
  waitUntil(primary);
}

function scheduleCompanionRefresh(mode: StorefrontPackageEntryMode, baseUrl: string) {
  const companion: StorefrontPackageEntryMode = mode === "flight-first" ? "hotel-first" : "flight-first";
  const task = refreshModeOnce(companion, baseUrl, "TAS").catch((error) => {
    console.error(`[storefront-cache] ${companion} refresh failed`, error);
  });
  waitUntil(task);
}

function filteredItems(items: StorefrontPackage[], origins: string[], limit: number) {
  return items.filter((item) => origins.includes(item.originCode)).slice(0, limit);
}

export async function GET(request: NextRequest) {
  const mode = parseMode(request.nextUrl.searchParams.get("mode"));
  const otherMode: StorefrontPackageEntryMode = mode === "flight-first" ? "hotel-first" : "flight-first";
  const limit = parseLimit(request.nextUrl.searchParams.get("limit"));
  const parsedOrigins = parseOrigins(request.nextUrl.searchParams.get("origins"));
  const origins = mode === "hotel-first" ? [hotelOrigin(parsedOrigins[0])] : parsedOrigins;
  const cacheScope = mode === "hotel-first" ? origins[0] : undefined;
  const companionScope = otherMode === "hotel-first" ? "TAS" : undefined;
  const baseUrl = packageApiBase(request);

  let cached = await readStorefrontCache(mode, cacheScope);

  // A 24h package snapshot is immutable while valid. Once it expires we do not
  // return it as a current customer package: rebuild synchronously so the next
  // response receives fresh prices and fresh 10-digit package IDs.
  if (cached?.items.length && cached.isExpired) {
    try {
      await refreshModeOnce(mode, baseUrl, cacheScope);
      cached = await readStorefrontCache(mode, cacheScope);
    } catch (error) {
      console.error(`[storefront-cache] ${mode} expired snapshot refresh failed`, error);
      cached = null;
    }
  }

  if (cached?.items.length && mode === "flight-first" && cached.items.length <= LEGACY_BOOTSTRAP_LIMIT) {
    // v3/v4 could persist the initial 16-card bootstrap as a complete daily row.
    // Upgrade that row synchronously once so users never remain stuck on 16 cards.
    try {
      await refreshModeOnce(mode, baseUrl);
      cached = await readStorefrontCache(mode) ?? cached;
    } catch (error) {
      console.error("[storefront-cache] legacy bootstrap upgrade failed", error);
    }
  }

  if (cached?.items.length) {
    const companion = await readStorefrontCache(otherMode, companionScope);
    const refreshRecommended = cached.refreshRecommended
      || !companion?.items.length
      || Boolean(companion?.refreshRecommended);

    if (cached.refreshRecommended) scheduleFullRefresh(mode, baseUrl, cacheScope);
    if (!companion?.items.length || companion.refreshRecommended) scheduleCompanionRefresh(mode, baseUrl);

    const items = filteredItems(cached.items, origins, limit);
    return NextResponse.json({
      ok: true,
      cacheState: "ready",
      refreshRecommended,
      generatedAt: cached.generatedAt,
      expiresAt: cached.expiresAt,
      itemCount: items.length,
      totalItemCount: cached.items.length,
      items,
    }, { headers: { "Cache-Control": "no-store" } });
  }

  // Hotel-first snapshots are priced on the server for exactly one departure
  // airport at a time. This mirrors the iOS HotelStorefrontStore while avoiding
  // hundreds of cross-origin subrequests in a single Cloudflare invocation.
  try {
    const refreshed = await refreshModeOnce(mode, baseUrl, cacheScope);
    const ready = await readStorefrontCache(mode, cacheScope);
    if (ready?.items.length) {
      scheduleCompanionRefresh(mode, baseUrl);
      const items = filteredItems(ready.items, origins, limit);
      return NextResponse.json({
        ok: true,
        cacheState: "ready",
        refreshRecommended: false,
        generatedAt: ready.generatedAt,
        expiresAt: ready.expiresAt,
        itemCount: items.length,
        totalItemCount: ready.items.length,
        refreshedItemCount: refreshed.itemCount,
        items,
      }, { headers: { "Cache-Control": "no-store" } });
    }
  } catch (error) {
    console.error(`[storefront-cache] ${mode} first full build failed`, error);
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
    readStorefrontCache("hotel-first", "TAS"),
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
  if (refreshHotel) jobs.push(refreshModeOnce("hotel-first", baseUrl, "TAS"));

  await Promise.allSettled(jobs);
  const [updatedFlight, updatedHotel] = await Promise.all([
    readStorefrontCache("flight-first"),
    readStorefrontCache("hotel-first", "TAS"),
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
