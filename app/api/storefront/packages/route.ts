import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextRequest, NextResponse } from "next/server";
import {
  buildHotelFirstStorefrontPackagesDetailed,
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

const MAX_STORE_PACKAGES = 1500;
const LEGACY_BOOTSTRAP_LIMIT = 16;
const HOTEL_FIRST_BATCH_SIZE = 3;
let flightRefreshInFlight: Promise<ModeRefreshResult> | null = null;
const hotelRefreshInFlight = new Map<string, Promise<ModeRefreshResult>>();

type ModeRefreshResult = {
  mode: StorefrontPackageEntryMode;
  itemCount: number;
  written: boolean;
  expectedItemCount?: number;
  complete?: boolean;
  failedHotelCount?: number;
  nextHotelOffset?: number;
};

type ExecutionContextLike = {
  waitUntil?: (promise: Promise<unknown>) => void;
};

type RefreshRequestBody = {
  mode?: StorefrontPackageEntryMode;
  origin?: string;
  cursor?: number;
};

function parseMode(value: string | null): StorefrontPackageEntryMode {
  return value === "hotel-first" ? "hotel-first" : "flight-first";
}

function parseRefreshMode(value: unknown): StorefrontPackageEntryMode | null {
  return value === "hotel-first" || value === "flight-first" ? value : null;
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

function refreshCursor(value: unknown) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, Math.trunc(parsed)) : 0;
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

function hotelFirstGroupKey(item: StorefrontPackage) {
  return item.hotelFirstAnchorHotelId ? `${item.originCode}:${item.hotelFirstAnchorHotelId}` : null;
}

function completeHotelFirstKeys(items: StorefrontPackage[]) {
  const groups = new Map<string, number>();
  for (const item of items) {
    const key = hotelFirstGroupKey(item);
    if (!key) continue;
    groups.set(key, (groups.get(key) ?? 0) + 1);
  }
  return new Set([...groups.entries()].filter(([, count]) => count === 3).map(([key]) => key));
}

function mergeHotelFirstGroups(
  freshItems: StorefrontPackage[],
  cachedItems: StorefrontPackage[],
  expectedKeys: Set<string>,
) {
  const groups = new Map<string, StorefrontPackage[]>();

  const addGroups = (items: StorefrontPackage[], overwrite: boolean) => {
    const next = new Map<string, StorefrontPackage[]>();
    for (const item of items) {
      const key = hotelFirstGroupKey(item);
      if (!key || !expectedKeys.has(key)) continue;
      const group = next.get(key) ?? [];
      group.push(item);
      next.set(key, group);
    }
    for (const [key, group] of next) {
      if (group.length !== 3) continue;
      if (overwrite || !groups.has(key)) groups.set(key, group);
    }
  };

  addGroups(cachedItems, false);
  addGroups(freshItems, true);
  return [...groups.values()].flat();
}

async function rebuildHotelCache(
  baseUrl: string,
  origin = "TAS",
  hotelOffset = 0,
): Promise<ModeRefreshResult> {
  const scopedOrigin = hotelOrigin(origin);
  const current = await readStorefrontCache("hotel-first", scopedOrigin);
  const reusableCurrent = current?.items.length && !current.isExpired ? current : null;
  const completedBefore = reusableCurrent ? completeHotelFirstKeys(reusableCurrent.items) : new Set<string>();

  const result = await buildHotelFirstStorefrontPackagesDetailed({
    origins: [scopedOrigin],
    baseUrl,
    skipHotelKeys: [...completedBefore],
    hotelOffset,
    hotelBatchSize: HOTEL_FIRST_BATCH_SIZE,
  });
  const expectedKeys = new Set(result.expectedHotelKeys);

  let items = result.items;
  if (reusableCurrent?.items.length && expectedKeys.size) {
    items = mergeHotelFirstGroups(result.items, reusableCurrent.items, expectedKeys);
  }

  const completedKeys = completeHotelFirstKeys(items);
  const remainingKeys = [...expectedKeys].filter((key) => !completedKeys.has(key));
  const complete = result.expectedPackageCount > 0
    && items.length === result.expectedPackageCount
    && remainingKeys.length === 0;

  // Incremental Hotel First builds preserve package IDs that were already exposed
  // to the user. Only newly completed hotel trios receive new 10-digit IDs.
  const shouldWrite = items.length > 0 && (result.items.length > 0 || complete || !reusableCurrent);
  const written = shouldWrite
    ? await writeStorefrontCache({
        mode: "hotel-first",
        items,
        scope: scopedOrigin,
        expectedItemCount: result.expectedPackageCount,
        isComplete: complete,
        preservePackageIds: Boolean(reusableCurrent?.items.length),
      })
    : false;

  if (!complete) {
    console.warn(
      `[storefront-cache] hotel-first ${scopedOrigin} progress: `
      + `${items.length}/${result.expectedPackageCount} packages, `
      + `${remainingKeys.length} hotel(s) pending, nextOffset=${result.nextHotelOffset}`,
    );
  }

  return {
    mode: "hotel-first",
    itemCount: items.length,
    written,
    expectedItemCount: result.expectedPackageCount,
    complete,
    failedHotelCount: remainingKeys.length,
    nextHotelOffset: result.nextHotelOffset,
  };
}

function refreshModeOnce(
  mode: StorefrontPackageEntryMode,
  baseUrl: string,
  origin = "TAS",
  hotelOffset = 0,
) {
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

  const refresh = rebuildHotelCache(baseUrl, scopedOrigin, hotelOffset).finally(() => {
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


function filteredItems(items: StorefrontPackage[], origins: string[], limit: number) {
  return items.filter((item) => origins.includes(item.originCode)).slice(0, limit);
}

export async function GET(request: NextRequest) {
  const mode = parseMode(request.nextUrl.searchParams.get("mode"));
  const limit = parseLimit(request.nextUrl.searchParams.get("limit"));
  const parsedOrigins = parseOrigins(request.nextUrl.searchParams.get("origins"));
  const origins = mode === "hotel-first" ? [hotelOrigin(parsedOrigins[0])] : parsedOrigins;
  const cacheScope = mode === "hotel-first" ? origins[0] : undefined;
  const baseUrl = packageApiBase(request);

  let cached = await readStorefrontCache(mode, cacheScope);

  // Expired Hotel First data is not reused as progress. The first small batch
  // starts a new 24-hour generation, then the client continues batch-by-batch.
  if (cached?.items.length && cached.isExpired) {
    try {
      const refreshed = await refreshModeOnce(mode, baseUrl, cacheScope, 0);
      const next = await readStorefrontCache(mode, cacheScope);
      cached = next?.items.length && !next.isExpired ? next : null;

      if (!cached && mode === "hotel-first") {
        return NextResponse.json({
          ok: true,
          cacheState: "building",
          refreshRecommended: true,
          generatedAt: null,
          expiresAt: null,
          itemCount: 0,
          totalItemCount: 0,
          expectedItemCount: refreshed.expectedItemCount ?? null,
          complete: false,
          failedHotelCount: refreshed.failedHotelCount ?? 0,
          nextRefreshCursor: refreshed.nextHotelOffset ?? 0,
          items: [],
        }, { headers: { "Cache-Control": "no-store" } });
      }
    } catch (error) {
      console.error(`[storefront-cache] ${mode} expired snapshot refresh failed`, error);
      cached = null;
    }
  }

  if (cached?.items.length && mode === "flight-first" && cached.items.length <= LEGACY_BOOTSTRAP_LIMIT) {
    try {
      await refreshModeOnce(mode, baseUrl);
      cached = await readStorefrontCache(mode) ?? cached;
    } catch (error) {
      console.error("[storefront-cache] legacy bootstrap upgrade failed", error);
    }
  }

  if (cached?.items.length) {
    const refreshRecommended = cached.refreshRecommended;

    // Hotel First progress is driven by explicit small POST batches from the web
    // client. Keep package modes isolated so a Hotel First request never spends
    // its Cloudflare subrequest budget prewarming Flight First in the background.
    if (cached.refreshRecommended && mode === "flight-first") scheduleFullRefresh(mode, baseUrl, cacheScope);

    const items = filteredItems(cached.items, origins, limit);
    return NextResponse.json({
      ok: true,
      cacheState: cached.isComplete ? "ready" : "building",
      refreshRecommended,
      generatedAt: cached.generatedAt,
      expiresAt: cached.expiresAt,
      itemCount: items.length,
      totalItemCount: cached.items.length,
      complete: cached.isComplete,
      nextRefreshCursor: 0,
      items,
    }, { headers: { "Cache-Control": "no-store" } });
  }

  try {
    const refreshed = await refreshModeOnce(mode, baseUrl, cacheScope, 0);
    const ready = await readStorefrontCache(mode, cacheScope);
    if (ready?.items.length && !ready.isExpired) {
      const items = filteredItems(ready.items, origins, limit);
      return NextResponse.json({
        ok: true,
        cacheState: ready.isComplete ? "ready" : "building",
        refreshRecommended: ready.refreshRecommended,
        generatedAt: ready.generatedAt,
        expiresAt: ready.expiresAt,
        itemCount: items.length,
        totalItemCount: ready.items.length,
        refreshedItemCount: refreshed.itemCount,
        expectedItemCount: refreshed.expectedItemCount ?? null,
        complete: refreshed.complete ?? ready.isComplete,
        failedHotelCount: refreshed.failedHotelCount ?? 0,
        nextRefreshCursor: refreshed.nextHotelOffset ?? 0,
        items,
      }, { headers: { "Cache-Control": "no-store" } });
    }

    if (mode === "hotel-first" && (refreshed.expectedItemCount ?? 0) > 0) {
      return NextResponse.json({
        ok: true,
        cacheState: "building",
        refreshRecommended: true,
        generatedAt: null,
        expiresAt: null,
        itemCount: 0,
        totalItemCount: 0,
        refreshedItemCount: refreshed.itemCount,
        expectedItemCount: refreshed.expectedItemCount ?? null,
        complete: false,
        failedHotelCount: refreshed.failedHotelCount ?? 0,
        nextRefreshCursor: refreshed.nextHotelOffset ?? 0,
        items: [],
      }, { headers: { "Cache-Control": "no-store" } });
    }
  } catch (error) {
    console.error(`[storefront-cache] ${mode} first build failed`, error);
  }

  return NextResponse.json({
    ok: false,
    cacheState: "unavailable",
    refreshRecommended: true,
    items: [],
    error: "STOREFRONT_DAILY_CACHE_UNAVAILABLE",
  }, { status: 503, headers: { "Cache-Control": "no-store" } });
}

async function refreshOneMode(
  request: NextRequest,
  mode: StorefrontPackageEntryMode,
  origin: string,
  cursor: number,
) {
  const baseUrl = packageApiBase(request);
  const scope = mode === "hotel-first" ? origin : undefined;
  const current = await readStorefrontCache(mode, scope);

  if (current?.items.length && !current.isExpired && current.isComplete) {
    return NextResponse.json({
      ok: true,
      refreshed: false,
      mode,
      itemCount: current.items.length,
      expectedItemCount: current.items.length,
      complete: true,
      failedHotelCount: 0,
      nextRefreshCursor: cursor,
      generatedAt: current.generatedAt,
      expiresAt: current.expiresAt,
    }, { headers: { "Cache-Control": "no-store" } });
  }

  const refreshed = await refreshModeOnce(mode, baseUrl, origin, cursor);
  const updated = await readStorefrontCache(mode, scope);
  const itemCount = updated?.items.length ?? refreshed.itemCount;
  const complete = updated?.isComplete ?? refreshed.complete ?? false;

  return NextResponse.json({
    ok: true,
    refreshed: refreshed.written,
    mode,
    itemCount,
    expectedItemCount: refreshed.expectedItemCount ?? itemCount,
    complete,
    failedHotelCount: refreshed.failedHotelCount ?? 0,
    nextRefreshCursor: refreshed.nextHotelOffset ?? cursor,
    generatedAt: updated?.generatedAt ?? null,
    expiresAt: updated?.expiresAt ?? null,
  }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  let body: RefreshRequestBody = {};
  try { body = await request.json() as RefreshRequestBody; }
  catch { body = {}; }

  const requestedMode = parseRefreshMode(body.mode);
  const origin = hotelOrigin(body.origin);
  const cursor = refreshCursor(body.cursor);

  if (requestedMode) {
    try {
      return await refreshOneMode(request, requestedMode, origin, cursor);
    } catch (error) {
      console.error(`[storefront-cache] ${requestedMode} explicit refresh failed`, error);
      return NextResponse.json({
        ok: false,
        refreshed: false,
        mode: requestedMode,
        complete: false,
        nextRefreshCursor: cursor,
        error: "STOREFRONT_REFRESH_FAILED",
      }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }
  }

  // Backward-compatible prewarm used by older clients: refresh whichever daily
  // caches need attention, one Hotel First batch at a time.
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
      hotelComplete: hotelCache.isComplete,
      generatedAt: flightCache.generatedAt,
      expiresAt: flightCache.expiresAt,
    }, { headers: { "Cache-Control": "no-store" } });
  }

  const jobs: Promise<unknown>[] = [];
  if (refreshFlight) jobs.push(refreshModeOnce("flight-first", baseUrl));
  if (refreshHotel) jobs.push(refreshModeOnce("hotel-first", baseUrl, "TAS", cursor));
  await Promise.allSettled(jobs);

  const [updatedFlight, updatedHotel] = await Promise.all([
    readStorefrontCache("flight-first"),
    readStorefrontCache("hotel-first", "TAS"),
  ]);

  return NextResponse.json({
    ok: Boolean(updatedFlight?.items.length || updatedHotel?.items.length),
    refreshed: true,
    flightCount: updatedFlight?.items.length ?? 0,
    hotelCount: updatedHotel?.items.length ?? 0,
    hotelComplete: updatedHotel?.isComplete ?? false,
    generatedAt: updatedFlight?.generatedAt ?? updatedHotel?.generatedAt ?? null,
    expiresAt: updatedFlight?.expiresAt ?? updatedHotel?.expiresAt ?? null,
  }, { headers: { "Cache-Control": "no-store" } });
}
