/**
 * Public Iumrah discovery MCP. Intentionally independent of Cloudflare DB,
 * storefront caches, Package Engine, hotel supplier quotes and private APIs.
 * This endpoint provides planning options, NOT bookable inventory or prices.
 */
import { IUMRAH_MCP_UI_URI } from "@/lib/chatgpt-mcp-ui";

export const IUMRAH_MCP_SERVER_NAME = "iumrah";
export const IUMRAH_MCP_SERVER_VERSION = "2.2.0";
export const IUMRAH_MCP_SUPPORTED_PROTOCOLS = ["2025-11-25", "2025-06-18", "2025-03-26"] as const;
export type JsonRpcId = string | number | null;

type JsonRpcRequest = { jsonrpc: "2.0"; id?: JsonRpcId; method: string; params?: unknown };
type Content = { type: "text"; text: string };
type ToolResult = { content: Content[]; structuredContent?: Record<string, unknown>; isError?: boolean };
type RouteType = "makkah-only" | "makkah-madinah";
type RouteFilters = { origin_code?: string; days?: number; travelers?: number; route_type?: RouteType };

const PUBLIC_URL = "https://iumrah.app";
// All four tools expose static public data; they need no user token.
const NO_AUTH = [{ type: "noauth" }] as const;
const AIRPORTS = [
  { code: "TAS", city: "Tashkent", country: "Uzbekistan" },
  { code: "SKD", city: "Samarkand", country: "Uzbekistan" },
  { code: "FEG", city: "Fergana", country: "Uzbekistan" },
  { code: "NMA", city: "Namangan", country: "Uzbekistan" },
  { code: "UGC", city: "Urgench", country: "Uzbekistan" },
  { code: "BHK", city: "Bukhara", country: "Uzbekistan" },
  { code: "NCU", city: "Nukus", country: "Uzbekistan" },
  { code: "TMJ", city: "Termez", country: "Uzbekistan" },
  { code: "KSQ", city: "Karshi", country: "Uzbekistan" },
  { code: "AZN", city: "Andijan", country: "Uzbekistan" },
] as const;

const FORMAT_OPTIONS = [
  { id: "makkah-7", days: 7, routeType: "makkah-only", title: "Makkah focus", cityLine: "Makkah", description: "A focused 7-day Umrah planning route, with hotel and flight choice on Iumrah.", imageUrl: `${PUBLIC_URL}/iumrah/makkah-background.jpg` },
  { id: "two-cities-7", days: 7, routeType: "makkah-madinah", title: "Makkah + Madinah", cityLine: "Makkah · Madinah", description: "A 7-day two-city planning option. Exact hotel nights depend on selected dates and inventory.", imageUrl: `${PUBLIC_URL}/iumrah/haramain-hero.jpg` },
  { id: "two-cities-10", days: 10, routeType: "makkah-madinah", title: "Balanced Umrah", cityLine: "Makkah · Madinah", description: "Explore a 10-day trip with time in both sacred cities.", imageUrl: `${PUBLIC_URL}/iumrah/hotels-showcase.jpeg` },
  { id: "makkah-10", days: 10, routeType: "makkah-only", title: "Makkah extended", cityLine: "Makkah", description: "Explore a longer Makkah-only trip and choose your hotel on Iumrah.", imageUrl: `${PUBLIC_URL}/iumrah/makkah-background.jpg` },
  { id: "two-cities-14", days: 14, routeType: "makkah-madinah", title: "Extended Umrah", cityLine: "Makkah · Madinah", description: "Explore a 14-day itinerary with flexible hotel and transport choices.", imageUrl: `${PUBLIC_URL}/iumrah/haramain-hero.jpg` },
  { id: "makkah-14", days: 14, routeType: "makkah-only", title: "Makkah retreat", cityLine: "Makkah", description: "Stay focused on Makkah, then select accommodation and dates on Iumrah.", imageUrl: `${PUBLIC_URL}/iumrah/makkah-background.jpg` },
] as const;

const ROUTE_SCHEMA = {
  type: "object", additionalProperties: false,
  required: ["id", "days", "routeType", "title", "cityLine", "description", "imageUrl", "continueUrl", "hotelsUrl", "priceStatus", "availabilityStatus"],
  properties: {
    id: { type: "string" }, days: { type: "integer" },
    routeType: { type: "string", enum: ["makkah-only", "makkah-madinah"] },
    title: { type: "string" }, cityLine: { type: "string" }, description: { type: "string" },
    imageUrl: { type: "string" }, continueUrl: { type: "string" }, hotelsUrl: { type: "string" },
    priceStatus: { type: "string", enum: ["not-quoted"] },
    availabilityStatus: { type: "string", enum: ["not-checked"] },
  },
} as const;

const FILTER_PROPERTIES = {
  origin_code: { type: "string", pattern: "^[A-Za-z]{3}$", description: "Optional Uzbekistan departure airport code. Planning preference only, NOT verified flight availability." },
  days: { type: "integer", enum: [7, 10, 14], description: "Illustrative trip duration. Supported examples: 7, 10, 14 days." },
  travelers: { type: "integer", minimum: 1, maximum: 20, description: "Number of travelers; shown as a preference, never used to invent a price." },
  route_type: { type: "string", enum: ["makkah-only", "makkah-madinah"], description: "Preferred trip route." },
} as const;
const ROUTES_OUTPUT = {
  type: "object", additionalProperties: false,
  required: ["ok", "mode", "originCode", "travelers", "pricing", "availability", "routes", "nextStep"],
  properties: {
    ok: { type: "boolean" }, mode: { type: "string", enum: ["planning-only"] },
    originCode: { anyOf: [{ type: "string" }, { type: "null" }] },
    travelers: { anyOf: [{ type: "integer" }, { type: "null" }] },
    pricing: { type: "string", enum: ["not-available-via-plugin"] },
    availability: { type: "string", enum: ["not-checked"] },
    routes: { type: "array", items: ROUTE_SCHEMA },
    nextStep: { type: "string" },
  },
} as const;
const READ_ONLY_ANNOTATIONS = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;

export const IUMRAH_MCP_TOOLS = [
  {
    name: "explore_iumrah_routes", title: "Explore Umrah journey formats",
    description: "Suggest Iumrah trip formats from public, static planning information. NO private database, hotel prices, package quotes, hotel availability or flight inventory is queried. A route is a planning example, NOT a bookable deal. For visual cards follow with show_iumrah_routes using the same preferences.",
    inputSchema: { type: "object", additionalProperties: false, properties: FILTER_PROPERTIES },
    outputSchema: ROUTES_OUTPUT, securitySchemes: NO_AUTH, _meta: { securitySchemes: NO_AUTH }, annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: "show_iumrah_routes", title: "Show interactive Iumrah journey cards",
    description: "Render Iumrah's interactive inline trip-format carousel. Use for travel-format choices after explore_iumrah_routes or directly when the user requests visual trip options. Cards never represent real-time inventory, hotel availability or a quoted price.",
    inputSchema: { type: "object", additionalProperties: false, properties: FILTER_PROPERTIES },
    outputSchema: ROUTES_OUTPUT, securitySchemes: NO_AUTH,
    _meta: {
      securitySchemes: NO_AUTH,
      ui: { resourceUri: IUMRAH_MCP_UI_URI },
      "openai/outputTemplate": IUMRAH_MCP_UI_URI,
      "openai/toolInvocation/invoking": "Preparing Iumrah journey cards…",
      "openai/toolInvocation/invoked": "Iumrah journey cards ready",
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: "list_iumrah_departure_airports", title: "List example departure airports",
    description: "Show the Uzbekistan departure airports Iumrah currently uses for trip planning. These are route selectors, not confirmation of flight services or seats on any date.",
    inputSchema: { type: "object", additionalProperties: false, properties: {} },
    outputSchema: {
      type: "object", additionalProperties: false, required: ["ok", "airports", "availability"],
      properties: {
        ok: { type: "boolean" }, availability: { type: "string", enum: ["not-checked"] },
        airports: { type: "array", items: { type: "object", additionalProperties: false, required: ["code", "city", "country"], properties: { code: { type: "string" }, city: { type: "string" }, country: { type: "string" } } } },
      },
    },
    securitySchemes: NO_AUTH, _meta: { securitySchemes: NO_AUTH }, annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: "get_iumrah_public_pages", title: "Get public Iumrah planning links",
    description: "Provide safe official URLs to continue choosing hotels, flights or the Umrah package on Iumrah. This tool does not read any prices, bookings, users or private databases.",
    inputSchema: { type: "object", additionalProperties: false, properties: {} },
    outputSchema: { type: "object", additionalProperties: false, required: ["ok", "pages"], properties: { ok: { type: "boolean" }, pages: { type: "array", items: { type: "object", additionalProperties: false, required: ["title", "url"], properties: { title: { type: "string" }, url: { type: "string" } } } } } },
    securitySchemes: NO_AUTH, _meta: { securitySchemes: NO_AUTH }, annotations: READ_ONLY_ANNOTATIONS,
  },
] as const;

function record(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function error(message: string): ToolResult { return { isError: true, content: [{ type: "text", text: message }] }; }
function filtersFrom(value: unknown): RouteFilters | null {
  if (value === undefined) return {};
  if (!record(value) || Object.keys(value).some((key) => !(key in FILTER_PROPERTIES))) return null;
  const out: RouteFilters = {};
  if (value.origin_code !== undefined) {
    if (typeof value.origin_code !== "string" || !/^[a-z]{3}$/i.test(value.origin_code)) return null;
    const code = value.origin_code.toUpperCase();
    if (!AIRPORTS.some((a) => a.code === code)) return null;
    out.origin_code = code;
  }
  if (value.days !== undefined) {
    if (value.days !== 7 && value.days !== 10 && value.days !== 14) return null;
    out.days = value.days;
  }
  if (value.travelers !== undefined) {
    if (!Number.isInteger(value.travelers) || Number(value.travelers) < 1 || Number(value.travelers) > 20) return null;
    out.travelers = Number(value.travelers);
  }
  if (value.route_type !== undefined) {
    if (value.route_type !== "makkah-only" && value.route_type !== "makkah-madinah") return null;
    out.route_type = value.route_type;
  }
  return out;
}
function routesFor(args: RouteFilters) {
  return {
    ok: true,
    mode: "planning-only",
    originCode: args.origin_code ?? null,
    travelers: args.travelers ?? null,
    pricing: "not-available-via-plugin",
    availability: "not-checked",
    routes: FORMAT_OPTIONS
      .filter((r) => !args.days || r.days === args.days)
      .filter((r) => !args.route_type || r.routeType === args.route_type)
      .map((r) => ({ ...r, continueUrl: `${PUBLIC_URL}/generator`, hotelsUrl: `${PUBLIC_URL}/hotels`, priceStatus: "not-quoted", availabilityStatus: "not-checked" })),
    nextStep: "Choose hotels, dates, and obtain an actual quote directly on https://iumrah.app/generator; no rate or availability has been checked in ChatGPT.",
  } as const;
}
export function isMcpJsonRpcRequest(value: unknown): value is JsonRpcRequest {
  return record(value) && value.jsonrpc === "2.0" && typeof value.method === "string" &&
    (value.id === undefined || value.id === null || typeof value.id === "string" || typeof value.id === "number");
}
export function isMcpNotification(request: JsonRpcRequest) { return request.id === undefined; }
export function mcpTools() { return IUMRAH_MCP_TOOLS; }
export async function callMcpTool(name: string, args: unknown): Promise<ToolResult> {
  if (name === "explore_iumrah_routes" || name === "show_iumrah_routes") {
    const filters = filtersFrom(args);
    if (!filters) return error("Invalid travel preferences. Supported days: 7, 10, 14; no hotel or price search is available.");
    const payload = routesFor(filters);
    return {
      structuredContent: payload,
      content: [{ type: "text", text: `${payload.routes.length} illustrative Iumrah trip format(s). No hotel inventory, supplier prices, booking or availability has been checked. Use Iumrah to choose hotels and request an actual quote.` }],
    };
  }
  if (name === "list_iumrah_departure_airports") {
    if (args !== undefined && (!record(args) || Object.keys(args).length)) return error("This tool takes no arguments.");
    return { structuredContent: { ok: true, airports: AIRPORTS, availability: "not-checked" }, content: [{ type: "text", text: "Here are the available departure-airport selectors. Flight seats and dates have not been checked." }] };
  }
  if (name === "get_iumrah_public_pages") {
    if (args !== undefined && (!record(args) || Object.keys(args).length)) return error("This tool takes no arguments.");
    return { structuredContent: { ok: true, pages: [
      { title: "Build a trip", url: `${PUBLIC_URL}/generator` },
      { title: "Explore hotels", url: `${PUBLIC_URL}/hotels` },
      { title: "Explore flights", url: `${PUBLIC_URL}/flights` },
      { title: "Iumrah home", url: PUBLIC_URL },
    ] }, content: [{ type: "text", text: "Official Iumrah travel planning links. Hotel availability and prices must be checked on Iumrah." }] };
  }
  throw new Error("TOOL_NOT_FOUND");
}
