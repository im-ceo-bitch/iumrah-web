import { readStorefrontCache, readStorefrontPackageSnapshot } from "@/lib/storefront-cache";
import {
  STORE_ORIGINS,
  storefrontOriginCity,
  type StorefrontPackage,
  type StorefrontPackageEntryMode,
  type StorefrontPackageKind,
} from "@/lib/storefront-packages";
import type { PackageTier } from "@/lib/web-package";

export const IUMRAH_MCP_SERVER_NAME = "iumrah";
export const IUMRAH_MCP_SERVER_VERSION = "1.3.0";
export const IUMRAH_MCP_SUPPORTED_PROTOCOLS = [
  "2025-11-25",
  "2025-06-18",
  "2025-03-26",
] as const;

export type JsonRpcId = string | number | null;

type JsonRpcRequest = {
  jsonrpc: "2.0";
  id?: JsonRpcId;
  method: string;
  params?: unknown;
};

type SearchArgs = {
  origin_code?: string;
  entry_mode?: StorefrontPackageEntryMode;
  kind?: StorefrontPackageKind;
  tier?: PackageTier;
  hotel_query?: string;
  departure_from?: string;
  departure_to?: string;
  max_total_usd?: number;
  max_per_person_usd?: number;
  limit?: number;
};

type PackageArgs = { package_id?: string };

type InternalHotelSearchArgs = {
  city?: "Makkah" | "Madinah";
  query?: string;
  stars?: number;
  has_price?: boolean;
  limit?: number;
};

type InternalHotelArgs = { hotel_id?: string };

type InternalHotelExportArgs = { city?: "Makkah" | "Madinah" };


type McpTextContent = { type: "text"; text: string };

type ToolResult = {
  content: McpTextContent[];
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
};

const PACKAGE_PRICE_BASIS = {
  adults: 2,
  children: 0,
  infants: 0,
  rooms: 1,
} as const;

const NOAUTH_SECURITY = [{ type: "noauth" }] as const;

const PRICE_BASIS_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["adults", "children", "infants", "rooms"],
  properties: {
    adults: { type: "integer" },
    children: { type: "integer" },
    infants: { type: "integer" },
    rooms: { type: "integer" },
  },
} as const;

const NULLABLE_STRING_SCHEMA = { anyOf: [{ type: "string" }, { type: "null" }] } as const;
const NULLABLE_NUMBER_SCHEMA = { anyOf: [{ type: "number" }, { type: "null" }] } as const;
const NULLABLE_INTEGER_SCHEMA = { anyOf: [{ type: "integer" }, { type: "null" }] } as const;

const PACKAGE_SUMMARY_PROPERTIES = {
  packageId: { type: "string", pattern: "^\\d{10}$" },
  entryMode: { type: "string", enum: ["flight-first", "hotel-first"] },
  originCode: { type: "string" },
  originCity: { type: "string" },
  destinationCode: { type: "string" },
  tier: { type: "string", enum: ["economy", "standard", "comfort", "luxury"] },
  kind: { type: "string", enum: ["makkah-only", "makkah-madinah"] },
  startDate: { type: "string" },
  endDate: { type: "string" },
  totalDays: { type: "integer" },
  totalNights: { type: "integer" },
  hotelName: { type: "string" },
  hotelSecondaryName: NULLABLE_STRING_SCHEMA,
  hotelCity: NULLABLE_STRING_SCHEMA,
  hotelStars: NULLABLE_NUMBER_SCHEMA,
  hotelRating: NULLABLE_NUMBER_SCHEMA,
  hotelReviewCount: NULLABLE_INTEGER_SCHEMA,
  routeSummary: { type: "string" },
  pricePerPersonUsd: NULLABLE_NUMBER_SCHEMA,
  totalPackagePriceUsd: NULLABLE_NUMBER_SCHEMA,
  currency: { type: "string" },
  isEstimated: { type: "boolean" },
  pricingBasis: PRICE_BASIS_SCHEMA,
  continueUrl: { type: "string" },
} as const;

const PACKAGE_SUMMARY_REQUIRED = [
  "packageId",
  "entryMode",
  "originCode",
  "originCity",
  "destinationCode",
  "tier",
  "kind",
  "startDate",
  "endDate",
  "totalDays",
  "totalNights",
  "hotelName",
  "hotelSecondaryName",
  "hotelCity",
  "hotelStars",
  "hotelRating",
  "hotelReviewCount",
  "routeSummary",
  "pricePerPersonUsd",
  "totalPackagePriceUsd",
  "currency",
  "isEstimated",
  "pricingBasis",
  "continueUrl",
] as const;

const PACKAGE_SUMMARY_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: PACKAGE_SUMMARY_REQUIRED,
  properties: PACKAGE_SUMMARY_PROPERTIES,
} as const;

const FLIGHT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "airline",
    "airlineCode",
    "flightNumber",
    "origin",
    "destination",
    "departureAt",
    "arrivalAt",
    "durationMinutes",
    "stops",
    "cabinClass",
  ],
  properties: {
    airline: { type: "string" },
    airlineCode: { type: "string" },
    flightNumber: { type: "string" },
    origin: { type: "string" },
    destination: { type: "string" },
    departureAt: { type: "string" },
    arrivalAt: { type: "string" },
    durationMinutes: { type: "number" },
    stops: { type: "integer" },
    cabinClass: { type: "string" },
  },
} as const;

const PACKAGE_DETAIL_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [...PACKAGE_SUMMARY_REQUIRED, "imageUrl", "hotelImages", "outbound", "inbound"],
  properties: {
    ...PACKAGE_SUMMARY_PROPERTIES,
    imageUrl: { type: "string" },
    hotelImages: { type: "array", items: { type: "string" } },
    outbound: FLIGHT_SCHEMA,
    inbound: FLIGHT_SCHEMA,
  },
} as const;


const INTERNAL_HOTEL_FEED_URL = "https://iumrah.app/api/catalog/hotels/chatgpt-hotels";

const INTERNAL_HOTEL_SCHEMA = {
  type: "object",
  additionalProperties: true,
  required: ["hotel_id", "hotel_name", "city"],
  properties: {
    hotel_id: { type: "string" },
    hotel_name: { type: "string" },
    slug: NULLABLE_STRING_SCHEMA,
    city: { type: "string", enum: ["Makkah", "Madinah"] },
    stars: NULLABLE_NUMBER_SCHEMA,
    catalog_status: NULLABLE_STRING_SCHEMA,
    current_nightly_usd: NULLABLE_NUMBER_SCHEMA,
    source_nightly_usd: NULLABLE_NUMBER_SCHEMA,
    manual_override_nightly_usd: NULLABLE_NUMBER_SCHEMA,
    currency: NULLABLE_STRING_SCHEMA,
    price_status: NULLABLE_STRING_SCHEMA,
    price_method: NULLABLE_STRING_SCHEMA,
    provider: NULLABLE_STRING_SCHEMA,
    source_url: NULLABLE_STRING_SCHEMA,
    property_identity: NULLABLE_STRING_SCHEMA,
    last_price_fetched_at: NULLABLE_STRING_SCHEMA,
    last_price_attempt_at: NULLABLE_STRING_SCHEMA,
    price_error: NULLABLE_STRING_SCHEMA,
  },
} as const;

const INTERNAL_DB_SUMMARY_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["ok", "source", "live", "snapshot_id", "date_gate", "total_hotels", "databases"],
  properties: {
    ok: { type: "boolean" },
    source: { type: "string" },
    live: { type: "boolean" },
    snapshot_id: { anyOf: [{ type: "string" }, { type: "null" }] },
    date_gate: { type: "boolean" },
    total_hotels: { type: "integer" },
    databases: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["city", "hotel_count"],
        properties: {
          city: { type: "string", enum: ["Makkah", "Madinah"] },
          hotel_count: { type: "integer" },
        },
      },
    },
  },
} as const;

const TOOLS = [
  {
    name: "search_umrah_packages",
    title: "Search Iumrah packages",
    description:
      "Search Iumrah's server-priced, ready Umrah package catalog. Results contain complete package prices, not raw supplier component fares. The current storefront price basis is exactly 2 adults in 1 room; do not rescale these prices for a different party size. Use the returned Iumrah URL when the user wants to continue or customize.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        origin_code: {
          type: "string",
          pattern: "^[A-Za-z]{3}$",
          description: "Departure airport IATA code, for example TAS, SKD, FEG, NMA, UGC, BHK, NCU, TMJ, KSQ or AZN.",
        },
        entry_mode: {
          type: "string",
          enum: ["flight-first", "hotel-first"],
          description: "Catalog surface. Defaults to flight-first. Hotel-first requires an origin_code and returns server-priced duration variants around one selected Makkah or Madinah hotel using Iumrah published flights.",
        },
        kind: {
          type: "string",
          enum: ["makkah-only", "makkah-madinah"],
          description: "Trip shape to return.",
        },
        tier: {
          type: "string",
          enum: ["economy", "standard", "comfort", "luxury"],
          description: "Iumrah package tier.",
        },
        hotel_query: {
          type: "string",
          maxLength: 120,
          description: "Case-insensitive hotel name fragment. Matches the Makkah or Madinah hotel name.",
        },
        departure_from: {
          type: "string",
          pattern: "^\\d{4}-\\d{2}-\\d{2}$",
          description: "Earliest package start date, inclusive, YYYY-MM-DD.",
        },
        departure_to: {
          type: "string",
          pattern: "^\\d{4}-\\d{2}-\\d{2}$",
          description: "Latest package start date, inclusive, YYYY-MM-DD.",
        },
        max_total_usd: {
          type: "number",
          exclusiveMinimum: 0,
          maximum: 250000,
          description: "Maximum complete package total in USD for the fixed storefront basis of 2 adults / 1 room.",
        },
        max_per_person_usd: {
          type: "number",
          exclusiveMinimum: 0,
          maximum: 100000,
          description: "Maximum package price per pilgrim in USD.",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 20,
          description: "Maximum number of results. Defaults to 8.",
        },
      },
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["ok", "priceAuthority", "priceBasis", "generatedAt", "expiresAt", "cacheState", "resultCount", "items"],
      properties: {
        ok: { type: "boolean" },
        priceAuthority: { type: "string" },
        priceBasis: PRICE_BASIS_SCHEMA,
        generatedAt: { type: "string" },
        expiresAt: { type: "string" },
        cacheState: { type: "string", enum: ["ready", "stale-ready"] },
        resultCount: { type: "integer" },
        items: { type: "array", items: PACKAGE_SUMMARY_SCHEMA },
      },
    },
    securitySchemes: NOAUTH_SECURITY,
    _meta: {
      securitySchemes: NOAUTH_SECURITY,
      "openai/toolInvocation/invoking": "Searching Iumrah packages…",
      "openai/toolInvocation/invoked": "Iumrah packages ready",
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "get_umrah_package",
    title: "Get Iumrah package",
    description:
      "Get the full public details of one Iumrah storefront package by package_id. Returns server-authoritative complete package pricing, flights, hotels and a URL to continue in Iumrah. It never returns booking records, passenger data, supplier offer IDs or payment data.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["package_id"],
      properties: {
        package_id: {
          type: "string",
          minLength: 1,
          maxLength: 600,
          description: "Exact package_id returned by search_umrah_packages.",
        },
      },
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["ok", "priceAuthority", "generatedAt", "expiresAt", "package"],
      properties: {
        ok: { type: "boolean" },
        priceAuthority: { type: "string" },
        generatedAt: NULLABLE_STRING_SCHEMA,
        expiresAt: NULLABLE_STRING_SCHEMA,
        package: PACKAGE_DETAIL_SCHEMA,
      },
    },
    securitySchemes: NOAUTH_SECURITY,
    _meta: {
      securitySchemes: NOAUTH_SECURITY,
      "openai/toolInvocation/invoking": "Loading Iumrah package…",
      "openai/toolInvocation/invoked": "Iumrah package ready",
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "list_iumrah_departure_airports",
    title: "List Iumrah departure airports",
    description:
      "List the Uzbekistan departure airports currently supported by Iumrah's ready-package storefront.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["ok", "airports"],
      properties: {
        ok: { type: "boolean" },
        airports: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            required: ["code", "city", "country"],
            properties: {
              code: { type: "string" },
              city: { type: "string" },
              country: { type: "string" },
            },
          },
        },
      },
    },
    securitySchemes: NOAUTH_SECURITY,
    _meta: {
      securitySchemes: NOAUTH_SECURITY,
      "openai/toolInvocation/invoking": "Loading Iumrah airports…",
      "openai/toolInvocation/invoked": "Iumrah airports ready",
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "list_internal_hotel_databases",
    title: "List internal Iumrah hotel databases",
    description:
      "Read the live internal Iumrah Business non-Primary hotel database summary for Makkah and Madinah. Primary Hotels are intentionally excluded because their prices are managed manually in Iumrah Business. This is operational data exposed only while the operator has manually opened ChatGPT access. There is no snapshot, TTL or date gate.",
    inputSchema: { type: "object", additionalProperties: false, properties: {} },
    outputSchema: INTERNAL_DB_SUMMARY_SCHEMA,
    securitySchemes: NOAUTH_SECURITY,
    _meta: {
      securitySchemes: NOAUTH_SECURITY,
      "openai/toolInvocation/invoking": "Reading Iumrah Business hotel database…",
      "openai/toolInvocation/invoked": "Iumrah Business database ready",
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "search_internal_hotels",
    title: "Search internal Iumrah hotels",
    description:
      "Search the live internal Iumrah Business HOTELS_DB for non-Primary hotels only, including internal nightly USD, provider, source URL and price status. Primary Hotels are never returned by this tool and must be priced manually in Iumrah Business. Access is controlled by the manual ChatGPT access toggle.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        city: { type: "string", enum: ["Makkah", "Madinah"] },
        query: { type: "string", maxLength: 240 },
        stars: { type: "integer", minimum: 1, maximum: 5 },
        has_price: { type: "boolean" },
        limit: { type: "integer", minimum: 1, maximum: 200 },
      },
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["ok", "live", "count", "hotels"],
      properties: {
        ok: { type: "boolean" },
        live: { type: "boolean" },
        count: { type: "integer" },
        hotels: { type: "array", items: INTERNAL_HOTEL_SCHEMA },
      },
    },
    securitySchemes: NOAUTH_SECURITY,
    _meta: {
      securitySchemes: NOAUTH_SECURITY,
      "openai/toolInvocation/invoking": "Searching internal Iumrah hotels…",
      "openai/toolInvocation/invoked": "Internal Iumrah hotels ready",
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "get_internal_hotel",
    title: "Get internal Iumrah hotel",
    description:
      "Get one complete live internal non-Primary Iumrah Business hotel record by hotel_id, including current internal price, provider/property identity and source URL. Primary Hotels are excluded from ChatGPT monitoring. No snapshot is used.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["hotel_id"],
      properties: { hotel_id: { type: "string", minLength: 1, maxLength: 220 } },
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["ok", "live", "hotel"],
      properties: {
        ok: { type: "boolean" },
        live: { type: "boolean" },
        hotel: INTERNAL_HOTEL_SCHEMA,
      },
    },
    securitySchemes: NOAUTH_SECURITY,
    _meta: {
      securitySchemes: NOAUTH_SECURITY,
      "openai/toolInvocation/invoking": "Loading internal Iumrah hotel…",
      "openai/toolInvocation/invoked": "Internal Iumrah hotel ready",
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "export_internal_hotel_prices",
    title: "Export internal Iumrah hotel prices",
    description:
      "Export the current live Iumrah Business non-Primary hotel JSON for Makkah, Madinah or both. Primary Hotels are excluded from the export and from mass price updates. The response contains exact hotel/provider/source identity and the iumrah.hotel-price-update.v3 result template for returning newly verified prices to Iumrah Business.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: { city: { type: "string", enum: ["Makkah", "Madinah"] } },
    },
    outputSchema: {
      type: "object",
      additionalProperties: true,
      required: ["ok", "live", "hotel_count", "hotels"],
      properties: {
        ok: { type: "boolean" },
        live: { type: "boolean" },
        hotel_count: { type: "integer" },
        hotels: { type: "array", items: INTERNAL_HOTEL_SCHEMA },
      },
    },
    securitySchemes: NOAUTH_SECURITY,
    _meta: {
      securitySchemes: NOAUTH_SECURITY,
      "openai/toolInvocation/invoking": "Exporting internal hotel prices…",
      "openai/toolInvocation/invoked": "Internal hotel-price JSON ready",
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },

] as const;

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function string(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function finitePositive(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined;
}

function isoDate(value: unknown) {
  const normalized = string(value, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(normalized) ? normalized : undefined;
}

function parseSearchArgs(value: unknown): SearchArgs | null {
  if (value === undefined) return {};
  if (!record(value)) return null;

  const origin = string(value.origin_code, 3).toUpperCase();
  if (origin && !STORE_ORIGINS.includes(origin as (typeof STORE_ORIGINS)[number])) return null;

  const entryMode = value.entry_mode === "hotel-first" || value.entry_mode === "flight-first"
    ? value.entry_mode
    : undefined;
  if (value.entry_mode !== undefined && !entryMode) return null;

  const kind = value.kind === "makkah-only" || value.kind === "makkah-madinah" ? value.kind : undefined;
  if (value.kind !== undefined && !kind) return null;

  const tier = value.tier === "economy" || value.tier === "standard" || value.tier === "comfort" || value.tier === "luxury"
    ? value.tier
    : undefined;
  if (value.tier !== undefined && !tier) return null;

  const departureFrom = isoDate(value.departure_from);
  const departureTo = isoDate(value.departure_to);
  if (value.departure_from !== undefined && !departureFrom) return null;
  if (value.departure_to !== undefined && !departureTo) return null;
  if (departureFrom && departureTo && departureFrom > departureTo) return null;

  const maxTotalUsd = finitePositive(value.max_total_usd);
  const maxPerPersonUsd = finitePositive(value.max_per_person_usd);
  if (value.max_total_usd !== undefined && maxTotalUsd === undefined) return null;
  if (value.max_per_person_usd !== undefined && maxPerPersonUsd === undefined) return null;

  let limit = 8;
  if (value.limit !== undefined) {
    if (!Number.isInteger(value.limit) || Number(value.limit) < 1 || Number(value.limit) > 20) return null;
    limit = Number(value.limit);
  }

  return {
    origin_code: origin || undefined,
    entry_mode: entryMode,
    kind,
    tier,
    hotel_query: string(value.hotel_query, 120) || undefined,
    departure_from: departureFrom,
    departure_to: departureTo,
    max_total_usd: maxTotalUsd,
    max_per_person_usd: maxPerPersonUsd,
    limit,
  };
}

function safeFlight(leg: StorefrontPackage["outbound"]) {
  return {
    airline: leg.airline,
    airlineCode: leg.airlineCode,
    flightNumber: leg.flightNumber,
    origin: leg.origin,
    destination: leg.destination,
    departureAt: leg.departureAt,
    arrivalAt: leg.arrivalAt,
    durationMinutes: leg.durationMinutes,
    stops: leg.stops,
    cabinClass: leg.cabinClass,
  };
}

function publicPackage(item: StorefrontPackage, detail = false) {
  const base = {
    packageId: item.id,
    entryMode: item.entryMode,
    originCode: item.originCode,
    originCity: item.originCity,
    destinationCode: item.destinationCode,
    tier: item.tier,
    kind: item.kind,
    startDate: item.startDate,
    endDate: item.endDate,
    totalDays: item.totalDays,
    totalNights: item.totalNights,
    hotelName: item.hotelName,
    hotelSecondaryName: item.hotelSecondaryName,
    hotelCity: item.hotelCity ?? null,
    hotelStars: item.hotelStars ?? null,
    hotelRating: item.hotelRating ?? null,
    hotelReviewCount: item.hotelReviewCount ?? null,
    routeSummary: item.routeSummary,
    pricePerPersonUsd: item.pricePerPerson,
    totalPackagePriceUsd: item.totalPackagePrice,
    currency: item.currency,
    isEstimated: item.isEstimated,
    pricingBasis: PACKAGE_PRICE_BASIS,
    continueUrl: `https://iumrah.app/flights/package/${encodeURIComponent(item.id)}`,
  };

  if (!detail) return base;
  return {
    ...base,
    imageUrl: item.imageUrl.startsWith("http") ? item.imageUrl : `https://iumrah.app${item.imageUrl}`,
    hotelImages: item.hotelImages.map((url) => url.startsWith("http") ? url : `https://iumrah.app${url}`),
    outbound: safeFlight(item.outbound),
    inbound: safeFlight(item.inbound),
  };
}


function parseInternalCity(value: unknown): "Makkah" | "Madinah" | undefined {
  if (value === "Makkah" || value === "Madinah") return value;
  return undefined;
}

function internalHotelsFromPayload(payload: Record<string, unknown>) {
  return Array.isArray(payload.hotels)
    ? payload.hotels.filter((item): item is Record<string, unknown> => record(item))
    : [];
}

async function readInternalHotelFeed(city?: "Makkah" | "Madinah"): Promise<{ payload?: Record<string, unknown>; error?: ToolResult }> {
  const url = new URL(INTERNAL_HOTEL_FEED_URL);
  if (city) url.searchParams.set("city", city);

  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
  } catch {
    return { error: toolError("Iumrah Business hotel database is temporarily unreachable. Do not invent hotel records or prices; retry the live feed shortly.") };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = undefined;
  }

  if (response.status === 403) {
    return { error: toolError("Internal Iumrah hotel access is currently closed by the operator. Open ChatGPT access in Iumrah Business → Hotel Sync, then retry. The MCP URL itself has not changed.") };
  }
  if (!response.ok || !record(payload) || payload.ok !== true) {
    return { error: toolError(`Iumrah Business hotel feed returned ${response.status}. Do not use cached or fabricated internal hotel data; retry the live database.`) };
  }
  return { payload };
}

async function listInternalHotelDatabases(): Promise<ToolResult> {
  const feed = await readInternalHotelFeed();
  if (feed.error || !feed.payload) return feed.error ?? toolError("Internal hotel feed unavailable.");
  const hotels = internalHotelsFromPayload(feed.payload);
  const payload = {
    ok: true,
    source: "iumrah_business_HOTELS_DB",
    live: true,
    snapshot_id: null,
    date_gate: false,
    total_hotels: hotels.length,
    databases: (["Makkah", "Madinah"] as const).map((city) => ({
      city,
      hotel_count: hotels.filter((item) => item.city === city).length,
    })),
  };
  return {
    content: [{ type: "text", text: `Live Iumrah Business HOTELS_DB: ${payload.total_hotels} hotels — Makkah ${payload.databases[0].hotel_count}, Madinah ${payload.databases[1].hotel_count}. No snapshot or date gate.` }],
    structuredContent: payload,
  };
}

async function searchInternalHotels(args: InternalHotelSearchArgs): Promise<ToolResult> {
  const feed = await readInternalHotelFeed(args.city);
  if (feed.error || !feed.payload) return feed.error ?? toolError("Internal hotel feed unavailable.");
  const query = args.query?.trim().toLocaleLowerCase("en") ?? "";
  const hotels = internalHotelsFromPayload(feed.payload)
    .filter((item) => !args.city || item.city === args.city)
    .filter((item) => {
      if (!query) return true;
      return [item.hotel_name, item.hotel_id, item.slug, item.provider, item.property_identity]
        .some((value) => typeof value === "string" && value.toLocaleLowerCase("en").includes(query));
    })
    .filter((item) => args.stars === undefined || Number(item.stars) === args.stars)
    .filter((item) => {
      if (args.has_price === undefined) return true;
      const price = Number(item.current_nightly_usd);
      const hasPrice = Number.isFinite(price) && price > 0;
      return hasPrice === args.has_price;
    })
    .slice(0, args.limit ?? 100);
  const payload = { ok: true, live: true, count: hotels.length, hotels };
  return {
    content: [{ type: "text", text: `Found ${hotels.length} live internal Iumrah hotel record${hotels.length === 1 ? "" : "s"}. Prices and source metadata were read directly from the current Business hotel feed.` }],
    structuredContent: payload,
  };
}

async function getInternalHotel(args: InternalHotelArgs): Promise<ToolResult> {
  const hotelId = string(args.hotel_id, 220);
  if (!hotelId) return toolError("hotel_id is required.");
  const feed = await readInternalHotelFeed();
  if (feed.error || !feed.payload) return feed.error ?? toolError("Internal hotel feed unavailable.");
  const hotel = internalHotelsFromPayload(feed.payload).find((item) => item.hotel_id === hotelId);
  if (!hotel) return toolError(`Internal Iumrah hotel ${hotelId} was not found in the live database.`);
  return {
    content: [{ type: "text", text: `Loaded live internal record for ${String(hotel.hotel_name ?? hotelId)}.` }],
    structuredContent: { ok: true, live: true, hotel },
  };
}

async function exportInternalHotelPrices(args: InternalHotelExportArgs): Promise<ToolResult> {
  const feed = await readInternalHotelFeed(args.city);
  if (feed.error || !feed.payload) return feed.error ?? toolError("Internal hotel feed unavailable.");
  const hotels = internalHotelsFromPayload(feed.payload).filter((item) => !args.city || item.city === args.city);
  const payload: Record<string, unknown> = { ...feed.payload, hotels, hotel_count: hotels.length };
  if (args.city) payload.city_filter = args.city;
  return {
    content: [{ type: "text", text: `Exported ${hotels.length} live internal hotel record${hotels.length === 1 ? "" : "s"}. Use the response's iumrah.hotel-price-update.v3 template when returning verified price changes to Iumrah Business.` }],
    structuredContent: payload,
  };
}

function parseInternalHotelSearchArgs(value: unknown): InternalHotelSearchArgs | null {
  if (value === undefined) return { limit: 100 };
  if (!record(value)) return null;
  const city = value.city === undefined ? undefined : parseInternalCity(value.city);
  if (value.city !== undefined && !city) return null;
  const stars = value.stars === undefined ? undefined : Number(value.stars);
  if (stars !== undefined && (!Number.isInteger(stars) || stars < 1 || stars > 5)) return null;
  if (value.has_price !== undefined && typeof value.has_price !== "boolean") return null;
  let limit = 100;
  if (value.limit !== undefined) {
    const candidate = Number(value.limit);
    if (!Number.isInteger(candidate) || candidate < 1 || candidate > 200) return null;
    limit = candidate;
  }
  return {
    city,
    query: string(value.query, 240) || undefined,
    stars,
    has_price: typeof value.has_price === "boolean" ? value.has_price : undefined,
    limit,
  };
}

function parseInternalHotelExportArgs(value: unknown): InternalHotelExportArgs | null {
  if (value === undefined) return {};
  if (!record(value)) return null;
  const city = value.city === undefined ? undefined : parseInternalCity(value.city);
  if (value.city !== undefined && !city) return null;
  return { city };
}

async function searchPackages(args: SearchArgs): Promise<ToolResult> {
  const mode = args.entry_mode ?? "flight-first";
  const origin = args.origin_code;
  if (mode === "hotel-first" && !origin) {
    return toolError("origin_code is required when entry_mode is hotel-first.");
  }

  const cache = await readStorefrontCache(mode, mode === "hotel-first" ? origin : undefined);
  if (!cache?.items.length) {
    return toolError("Iumrah's ready-package cache is temporarily unavailable. Do not invent package prices; ask the user to try Iumrah again shortly.");
  }

  const hotelQuery = args.hotel_query?.toLocaleLowerCase("en") ?? "";
  const items = cache.items
    .filter((item) => !origin || item.originCode === origin)
    .filter((item) => !args.kind || item.kind === args.kind)
    .filter((item) => !args.tier || item.tier === args.tier)
    .filter((item) => !args.departure_from || item.startDate >= args.departure_from)
    .filter((item) => !args.departure_to || item.startDate <= args.departure_to)
    .filter((item) => !args.max_total_usd || (item.totalPackagePrice ?? Number.POSITIVE_INFINITY) <= args.max_total_usd)
    .filter((item) => !args.max_per_person_usd || (item.pricePerPerson ?? Number.POSITIVE_INFINITY) <= args.max_per_person_usd)
    .filter((item) => {
      if (!hotelQuery) return true;
      return item.hotelName.toLocaleLowerCase("en").includes(hotelQuery)
        || (item.hotelSecondaryName?.toLocaleLowerCase("en").includes(hotelQuery) ?? false);
    })
    .sort((a, b) => {
      const first = a.totalPackagePrice ?? Number.POSITIVE_INFINITY;
      const second = b.totalPackagePrice ?? Number.POSITIVE_INFINITY;
      if (first !== second) return first - second;
      return a.startDate.localeCompare(b.startDate);
    })
    .slice(0, args.limit ?? 8)
    .map((item) => publicPackage(item));

  const payload = {
    ok: true,
    priceAuthority: "Iumrah server-side Package Engine",
    priceBasis: PACKAGE_PRICE_BASIS,
    generatedAt: cache.generatedAt,
    expiresAt: cache.expiresAt,
    cacheState: cache.isExpired ? "stale-ready" : "ready",
    resultCount: items.length,
    items,
  };

  const summary = items.length
    ? cache.isExpired
      ? `Found ${items.length} Iumrah ready package${items.length === 1 ? "" : "s"} from the last server snapshot, but its freshness window has expired. Treat prices as indicative and send the user to Iumrah for a refreshed quote.`
      : `Found ${items.length} Iumrah ready package${items.length === 1 ? "" : "s"}. Prices are complete server-priced package totals for 2 adults / 1 room.`
    : "No Iumrah ready packages match these filters. Do not fabricate alternatives or prices.";

  return { content: [{ type: "text", text: summary }], structuredContent: payload };
}

async function getPackage(args: PackageArgs): Promise<ToolResult> {
  const packageId = string(args.package_id, 32);
  if (!packageId) return toolError("package_id is required.");
  if (!/^\d{10}$/.test(packageId)) return toolError("Iumrah package_id must be the 10-digit Package ID shown by Iumrah.");

  const snapshot = await readStorefrontPackageSnapshot(packageId);
  if (!snapshot) return toolError("This Iumrah Package ID was not found. Search current Iumrah packages and use the returned 10-digit Package ID.");
  if (snapshot.isExpired) {
    return toolError(`Iumrah package ${packageId} has expired. Package snapshots are valid for 24 hours; search again for a freshly priced package.`);
  }

  const item = snapshot.item;
  const payload = {
    ok: true,
    priceAuthority: "Iumrah server-side Package Engine",
    generatedAt: snapshot.generatedAt,
    expiresAt: snapshot.expiresAt,
    parentPackageId: snapshot.parentPackageId,
    package: publicPackage(item, true),
  };
  return {
    content: [{ type: "text", text: `Iumrah package ${item.id}: ${item.routeSummary}. Complete package total: $${item.totalPackagePrice?.toFixed(2) ?? "—"} for 2 adults / 1 room.` }],
    structuredContent: payload,
  };
}

function listAirports(): ToolResult {
  const airports = STORE_ORIGINS.map((code) => ({ code, city: storefrontOriginCity(code), country: "Uzbekistan" }));
  return {
    content: [{ type: "text", text: `Iumrah currently supports ${airports.length} ready-package departure airports in Uzbekistan.` }],
    structuredContent: { ok: true, airports },
  };
}

function toolError(message: string): ToolResult {
  return {
    isError: true,
    content: [{ type: "text", text: message }],
  };
}

export function isMcpJsonRpcRequest(value: unknown): value is JsonRpcRequest {
  return record(value)
    && value.jsonrpc === "2.0"
    && typeof value.method === "string"
    && (value.id === undefined || value.id === null || typeof value.id === "string" || typeof value.id === "number");
}

export function isMcpNotification(request: JsonRpcRequest) {
  return request.id === undefined;
}

export function mcpTools() {
  return TOOLS;
}

export async function callMcpTool(name: string, args: unknown): Promise<ToolResult> {
  if (name === "search_umrah_packages") {
    const parsed = parseSearchArgs(args);
    if (!parsed) return toolError("Invalid search_umrah_packages arguments.");
    return searchPackages(parsed);
  }
  if (name === "get_umrah_package") {
    if (!record(args)) return toolError("Invalid get_umrah_package arguments.");
    return getPackage({ package_id: typeof args.package_id === "string" ? args.package_id : undefined });
  }
  if (name === "list_iumrah_departure_airports") {
    if (args !== undefined && (!record(args) || Object.keys(args).length > 0)) return toolError("This tool does not accept arguments.");
    return listAirports();
  }
  if (name === "list_internal_hotel_databases") {
    if (args !== undefined && (!record(args) || Object.keys(args).length > 0)) return toolError("This tool does not accept arguments.");
    return listInternalHotelDatabases();
  }
  if (name === "search_internal_hotels") {
    const parsed = parseInternalHotelSearchArgs(args);
    if (!parsed) return toolError("Invalid search_internal_hotels arguments.");
    return searchInternalHotels(parsed);
  }
  if (name === "get_internal_hotel") {
    if (!record(args)) return toolError("Invalid get_internal_hotel arguments.");
    return getInternalHotel({ hotel_id: typeof args.hotel_id === "string" ? args.hotel_id : undefined });
  }
  if (name === "export_internal_hotel_prices") {
    const parsed = parseInternalHotelExportArgs(args);
    if (!parsed) return toolError("Invalid export_internal_hotel_prices arguments.");
    return exportInternalHotelPrices(parsed);
  }
  throw new Error("TOOL_NOT_FOUND");
}
