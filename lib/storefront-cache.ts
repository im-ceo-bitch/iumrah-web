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

type SnapshotRow = {
  package_id: string;
  entry_mode: StorefrontPackageEntryMode;
  payload_json: string;
  generated_at: string;
  expires_at: string;
  parent_package_id: string | null;
};

export type StorefrontCacheRecord = {
  items: StorefrontPackage[];
  generatedAt: string;
  expiresAt: string;
  isComplete: boolean;
  isExpired: boolean;
  refreshRecommended: boolean;
};

export type StorefrontPackageSnapshot = {
  item: StorefrontPackage;
  generatedAt: string;
  expiresAt: string;
  isExpired: boolean;
  parentPackageId: string | null;
};

export const STOREFRONT_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const FLIGHT_KEY = "storefront:flight-first:daily";
const HOTEL_KEY = "storefront:hotel-first:daily";
const PACKAGE_ID_PATTERN = /^\d{10}$/;

let schemaPromise: Promise<void> | null = null;

function normalizedScope(scope?: string) {
  const value = scope?.trim().toUpperCase() ?? "";
  return /^[A-Z]{3}$/.test(value) ? value : null;
}

function cacheKey(mode: StorefrontPackageEntryMode, scope?: string) {
  if (mode === "flight-first") return FLIGHT_KEY;
  const origin = normalizedScope(scope);
  return origin ? `storefront:hotel-first:${origin}:daily` : HOTEL_KEY;
}

function legacyPrefix(mode: StorefrontPackageEntryMode, scope?: string) {
  if (mode === "flight-first") return "storefront:flight-first:%";
  const origin = normalizedScope(scope);
  return origin ? `storefront:hotel-first:${origin}:%` : "storefront:hotel-first:%";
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

export function isPublicPackageId(value: string) {
  return PACKAGE_ID_PATTERN.test(value.trim());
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
      db.prepare(`CREATE TABLE IF NOT EXISTS storefront_package_snapshots (
        package_id TEXT PRIMARY KEY,
        entry_mode TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        generated_at TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        parent_package_id TEXT
      )`),
      db.prepare("CREATE INDEX IF NOT EXISTS idx_storefront_package_snapshots_expiry ON storefront_package_snapshots(expires_at)"),
      db.prepare("CREATE INDEX IF NOT EXISTS idx_storefront_package_snapshots_mode ON storefront_package_snapshots(entry_mode, generated_at)"),
    ]).then(() => undefined).catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }
  await schemaPromise;
}

async function rowForMode(db: D1Database, mode: StorefrontPackageEntryMode, scope?: string): Promise<CacheRow | null> {
  const stableKey = cacheKey(mode, scope);
  const stable = await db.prepare(`SELECT cache_key, payload_json, generated_at, expires_at, item_count, is_complete
    FROM storefront_package_cache WHERE cache_key = ? LIMIT 1`)
    .bind(stableKey)
    .first<CacheRow>();
  if (stable) return stable;

  if (mode === "hotel-first" && normalizedScope(scope) === "TAS") {
    const legacyDaily = await db.prepare(`SELECT cache_key, payload_json, generated_at, expires_at, item_count, is_complete
      FROM storefront_package_cache WHERE cache_key = ? LIMIT 1`)
      .bind(HOTEL_KEY)
      .first<CacheRow>();
    if (legacyDaily) return legacyDaily;
  }

  return db.prepare(`SELECT cache_key, payload_json, generated_at, expires_at, item_count, is_complete
    FROM storefront_package_cache
    WHERE cache_key LIKE ? AND is_complete = 1
    ORDER BY generated_at DESC LIMIT 1`)
    .bind(legacyPrefix(mode, scope))
    .first<CacheRow>();
}

export async function readStorefrontCache(mode: StorefrontPackageEntryMode, scope?: string): Promise<StorefrontCacheRecord | null> {
  const db = getStorefrontDb();
  if (!db) return null;
  await ensureStorefrontCacheSchema(db);

  const row = await rowForMode(db, mode, scope);
  if (!row) return null;

  try {
    const parsed = JSON.parse(row.payload_json) as StorefrontPackage[];
    if (!Array.isArray(parsed)) return null;
    const items = parsed.filter(isReadyPackage);
    if (!items.length) return null;
    // Pre-unified caches used technical IDs such as `hotel-first:...`. Never
    // expose those rows after the Package Registry migration: force one rebuild
    // so every package returned to Web/iOS/Android has a canonical 10-digit ID.
    if (items.some((item) => !isPublicPackageId(item.id))) return null;

    // Hotel First v4 is a catalogue-safe multi-variant cache. A valid hotel row must carry the
    // anchor hotel and duration-choice metadata introduced with the carousel.
    // This deliberately invalidates yesterday's single-card 10-digit cache on
    // deployment instead of making clients wait up to 24h for the new variants.
    if (mode === "hotel-first" && items.some((item) =>
      !item.hotelFirstAnchorHotelId
      || item.hotelFirstVariantIndex === null
      || item.hotelFirstVariantIndex === undefined
      || !item.hotelFirstVariant
      || typeof item.makkahNights !== "number"
      || typeof item.madinahNights !== "number"
      || item.hotelFirstEngineVersion !== 4
    )) return null;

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

function randomTenDigitId() {
  const words = new Uint32Array(2);
  crypto.getRandomValues(words);
  // Build an exact 53-bit integer without BigInt so the code remains compatible
  // with the repository's ES2017 TypeScript target.
  const random53 = (words[0] & 0x001fffff) * 0x100000000 + words[1];
  return String(1_000_000_000 + (random53 % 9_000_000_000));
}

async function allocatePackageId(db: D1Database) {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const candidate = randomTenDigitId();
    const exists = await db.prepare("SELECT package_id FROM storefront_package_snapshots WHERE package_id = ? LIMIT 1")
      .bind(candidate)
      .first<{ package_id: string }>();
    if (!exists) return candidate;
  }
  throw new Error("PACKAGE_ID_ALLOCATION_FAILED");
}

async function insertSnapshot(
  db: D1Database,
  item: StorefrontPackage,
  options?: { parentPackageId?: string | null; generatedAt?: string; expiresAt?: string },
) {
  const packageId = isPublicPackageId(item.id) ? item.id : await allocatePackageId(db);
  const generatedAt = options?.generatedAt ?? new Date().toISOString();
  const expiresAt = options?.expiresAt ?? new Date(Date.now() + STOREFRONT_CACHE_TTL_MS).toISOString();
  const snapshot = { ...item, id: packageId };

  await db.prepare(`INSERT INTO storefront_package_snapshots (
      package_id, entry_mode, payload_json, generated_at, expires_at, parent_package_id
    ) VALUES (?, ?, ?, ?, ?, ?)`)
    .bind(
      packageId,
      snapshot.entryMode,
      JSON.stringify(snapshot),
      generatedAt,
      expiresAt,
      options?.parentPackageId ?? null,
    )
    .run();

  return snapshot;
}

export async function createStorefrontPackageSnapshot(
  item: StorefrontPackage,
  options?: { parentPackageId?: string | null },
): Promise<StorefrontPackageSnapshot | null> {
  if (!isReadyPackage(item)) return null;
  const db = getStorefrontDb();
  if (!db) return null;
  await ensureStorefrontCacheSchema(db);

  const generatedAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + STOREFRONT_CACHE_TTL_MS).toISOString();
  const snapshot = await insertSnapshot(db, { ...item, id: "" }, {
    parentPackageId: options?.parentPackageId ?? null,
    generatedAt,
    expiresAt,
  });
  return { item: snapshot, generatedAt, expiresAt, isExpired: false, parentPackageId: options?.parentPackageId ?? null };
}

export async function readStorefrontPackageSnapshot(packageId: string): Promise<StorefrontPackageSnapshot | null> {
  const normalized = packageId.trim();
  if (!isPublicPackageId(normalized)) return null;
  const db = getStorefrontDb();
  if (!db) return null;
  await ensureStorefrontCacheSchema(db);

  const row = await db.prepare(`SELECT package_id, entry_mode, payload_json, generated_at, expires_at, parent_package_id
    FROM storefront_package_snapshots WHERE package_id = ? LIMIT 1`)
    .bind(normalized)
    .first<SnapshotRow>();
  if (!row) return null;

  try {
    const item = JSON.parse(row.payload_json) as StorefrontPackage;
    if (!isReadyPackage(item) || item.id !== normalized) return null;
    const expiresAtMs = Date.parse(row.expires_at);
    return {
      item,
      generatedAt: row.generated_at,
      expiresAt: row.expires_at,
      isExpired: !Number.isFinite(expiresAtMs) || expiresAtMs <= Date.now(),
      parentPackageId: row.parent_package_id,
    };
  } catch {
    return null;
  }
}

export async function writeStorefrontCache(input: {
  mode: StorefrontPackageEntryMode;
  items: StorefrontPackage[];
  scope?: string;
}) {
  const db = getStorefrontDb();
  if (!db) return false;
  await ensureStorefrontCacheSchema(db);

  const sourceItems = input.items.filter(isReadyPackage);
  if (!sourceItems.length || sourceItems.length !== input.items.length) return false;

  const generatedAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + STOREFRONT_CACHE_TTL_MS).toISOString();
  const items: StorefrontPackage[] = [];
  for (const item of sourceItems) {
    items.push(await insertSnapshot(db, { ...item, id: "" }, { generatedAt, expiresAt }));
  }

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
      cacheKey(input.mode, input.scope),
      JSON.stringify(items),
      generatedAt,
      expiresAt,
      items.length,
    )
    .run();

  await db.prepare(`DELETE FROM storefront_package_cache
    WHERE cache_key LIKE 'storefront:%'
      AND cache_key NOT IN (?, ?)
      AND cache_key NOT LIKE 'storefront:hotel-first:___:daily'`)
    .bind(FLIGHT_KEY, HOTEL_KEY)
    .run()
    .catch(() => undefined);

  // Keep snapshots for audit/control longer than their customer-facing 24h validity,
  // but bound storage growth. Business can later move this retention to a dedicated archive.
  const retentionCutoff = new Date(Date.now() - 30 * STOREFRONT_CACHE_TTL_MS).toISOString();
  await db.prepare("DELETE FROM storefront_package_snapshots WHERE expires_at < ?")
    .bind(retentionCutoff)
    .run()
    .catch(() => undefined);

  return true;
}
