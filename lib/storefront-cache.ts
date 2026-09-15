import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { StorefrontPackage, StorefrontPackageEntryMode } from "@/lib/storefront-packages";

type D1Value = string | number | null;

type D1PreparedStatement = {
  bind: (...values: D1Value[]) => D1PreparedStatement;
  first: <T = Record<string, unknown>>() => Promise<T | null>;
  run: () => Promise<unknown>;
};

type D1Database = {
  prepare: (query: string) => D1PreparedStatement;
  batch: (statements: D1PreparedStatement[]) => Promise<unknown[]>;
};

type CloudflareStorefrontEnv = {
  DB?: D1Database;
};

type CacheRow = {
  cache_key: string;
  payload_json: string;
  generated_at: string;
  expires_at: string;
  item_count: number;
  is_complete: number;
};

export type StorefrontCacheRecord = {
  items: StorefrontPackage[];
  generatedAt: string;
  expiresAt: string;
  isComplete: boolean;
  isExpired: boolean;
  refreshRecommended: boolean;
};

export const STOREFRONT_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const FLIGHT_KEY = "storefront:flight-first:daily";
const HOTEL_KEY = "storefront:hotel-first:daily";

let schemaPromise: Promise<void> | null = null;

function cacheKey(mode: StorefrontPackageEntryMode) {
  return mode === "hotel-first" ? HOTEL_KEY : FLIGHT_KEY;
}

function legacyPrefix(mode: StorefrontPackageEntryMode) {
  return mode === "hotel-first" ? "storefront:hotel-first:%" : "storefront:flight-first:%";
}

function isReadyPackage(item: StorefrontPackage) {
  return item.status === "ready"
    && typeof item.pricePerPerson === "number"
    && Number.isFinite(item.pricePerPerson)
    && item.pricePerPerson > 0
    && typeof item.totalPackagePrice === "number"
    && Number.isFinite(item.totalPackagePrice)
    && item.totalPackagePrice > 0
    && Boolean(item.hotelName)
    && Boolean(item.imageUrl)
    && Boolean(item.providerItineraryId)
    && Boolean(item.outboundOfferId)
    && Boolean(item.inboundOfferId)
    && Boolean(item.outbound?.arrivalAt)
    && Boolean(item.inbound?.arrivalAt);
}

export function getStorefrontDb(): D1Database | null {
  try {
    const env = getCloudflareContext().env as unknown as CloudflareStorefrontEnv;
    return env.DB ?? null;
  } catch {
    return null;
  }
}

export async function ensureStorefrontCacheSchema(db: D1Database) {
  if (!schemaPromise) {
    schemaPromise = db.batch([
      db.prepare(`CREATE TABLE IF NOT EXISTS storefront_package_cache (
        cache_key TEXT PRIMARY KEY,
        payload_json TEXT NOT NULL,
        generated_at TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        item_count INTEGER NOT NULL DEFAULT 0,
        is_complete INTEGER NOT NULL DEFAULT 0
      )`),
      db.prepare("CREATE INDEX IF NOT EXISTS idx_storefront_package_cache_expiry ON storefront_package_cache(expires_at)"),
    ]).then(() => undefined).catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }
  await schemaPromise;
}

async function rowForMode(db: D1Database, mode: StorefrontPackageEntryMode): Promise<CacheRow | null> {
  const stable = await db.prepare(`SELECT cache_key, payload_json, generated_at, expires_at, item_count, is_complete
    FROM storefront_package_cache WHERE cache_key = ? LIMIT 1`)
    .bind(cacheKey(mode))
    .first<CacheRow>();
  if (stable) return stable;

  // Upgrade path from the earlier versioned cache keys. Never delete the last
  // usable snapshot before the stable daily snapshot has been written.
  return db.prepare(`SELECT cache_key, payload_json, generated_at, expires_at, item_count, is_complete
    FROM storefront_package_cache
    WHERE cache_key LIKE ? AND is_complete = 1
    ORDER BY generated_at DESC LIMIT 1`)
    .bind(legacyPrefix(mode))
    .first<CacheRow>();
}

export async function readStorefrontCache(mode: StorefrontPackageEntryMode): Promise<StorefrontCacheRecord | null> {
  const db = getStorefrontDb();
  if (!db) return null;
  await ensureStorefrontCacheSchema(db);

  const row = await rowForMode(db, mode);
  if (!row) return null;

  try {
    const parsed = JSON.parse(row.payload_json) as StorefrontPackage[];
    if (!Array.isArray(parsed)) return null;
    const items = parsed.filter(isReadyPackage);
    if (!items.length) return null;

    const now = Date.now();
    const expiresAtMs = Date.parse(row.expires_at);
    const isExpired = !Number.isFinite(expiresAtMs) || expiresAtMs <= now;
    const isComplete = row.is_complete === 1 && items.length === Number(row.item_count);

    return {
      items,
      generatedAt: row.generated_at,
      expiresAt: row.expires_at,
      isComplete,
      isExpired,
      refreshRecommended: isExpired || !isComplete,
    };
  } catch {
    return null;
  }
}

export async function writeStorefrontCache(input: {
  mode: StorefrontPackageEntryMode;
  items: StorefrontPackage[];
}) {
  const db = getStorefrontDb();
  if (!db) return false;
  await ensureStorefrontCacheSchema(db);

  const items = input.items.filter(isReadyPackage);
  if (!items.length || items.length !== input.items.length) return false;

  const generatedAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + STOREFRONT_CACHE_TTL_MS).toISOString();
  await db.prepare(`INSERT INTO storefront_package_cache (
      cache_key, payload_json, generated_at, expires_at, item_count, is_complete
    ) VALUES (?, ?, ?, ?, ?, 1)
    ON CONFLICT(cache_key) DO UPDATE SET
      payload_json = excluded.payload_json,
      generated_at = excluded.generated_at,
      expires_at = excluded.expires_at,
      item_count = excluded.item_count,
      is_complete = 1`)
    .bind(
      cacheKey(input.mode),
      JSON.stringify(items),
      generatedAt,
      expiresAt,
      items.length,
    )
    .run();

  // Keep the database clean after a successful replacement. There are only two
  // long-lived storefront rows: Flight First and Hotel First.
  await db.prepare(`DELETE FROM storefront_package_cache
    WHERE cache_key LIKE 'storefront:%'
      AND cache_key NOT IN (?, ?)`)
    .bind(FLIGHT_KEY, HOTEL_KEY)
    .run()
    .catch(() => undefined);

  return true;
}
