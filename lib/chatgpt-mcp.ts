import { readStorefrontCache } from "@/lib/storefront-cache";
import {
  STORE_ORIGINS,
  storefrontOriginCity,
  type StorefrontPackage,
  type StorefrontPackageEntryMode,
  type StorefrontPackageKind,
} from "@/lib/storefront-packages";
import type { PackageTier } from "@/lib/web-package";

export const IUMRAH_MCP_SERVER_NAME = "iumrah";
export const IUMRAH_MCP_SERVER_VERSION = "1.1.0";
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
  packageId: { type: "string" },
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
          description: "Catalog surface. Defaults to flight-first. Hotel-first requires an origin_code and currently prices one selected Makkah hotel against Iumrah's published flight baseline.",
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
  const packageId = string(args.package_id, 600);
  if (!packageId) return toolError("package_id is required.");

  const mode: StorefrontPackageEntryMode = packageId.startsWith("hotel-first:") ? "hotel-first" : "flight-first";
  const origin = mode === "hotel-first" ? packageId.split(":")[1]?.toUpperCase() : undefined;
  if (mode === "hotel-first" && (!origin || !STORE_ORIGINS.includes(origin as (typeof STORE_ORIGINS)[number]))) {
    return toolError("The hotel-first package_id does not contain a supported Iumrah departure airport.");
  }

  const cache = await readStorefrontCache(mode, mode === "hotel-first" ? origin : undefined);
  const item = cache?.items.find((candidate) => candidate.id === packageId);
  if (!item) return toolError("This Iumrah package is no longer present in the current ready-package cache. Search again for current packages.");

  const payload = {
    ok: true,
    priceAuthority: "Iumrah server-side Package Engine",
    generatedAt: cache?.generatedAt ?? null,
    expiresAt: cache?.expiresAt ?? null,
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
  throw new Error("TOOL_NOT_FOUND");
}
