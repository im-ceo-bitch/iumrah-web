import type { TripInput } from "@/lib/domain";
import { outboundAirport, returnAirport, splitStay } from "@/lib/trip-utils";

const TAVILY_SEARCH_URL = "https://api.tavily.com/search";
const TAVILY_EXTRACT_URL = "https://api.tavily.com/extract";
const TAVILY_USAGE_URL = "https://api.tavily.com/usage";
const REQUEST_TIMEOUT_MS = 20_000;
const MAX_RESULTS_PER_QUERY = 10;

export type TavilySourceKind =
  | "outbound-flight"
  | "return-flight"
  | "makkah-hotel"
  | "madinah-hotel";

export type TavilySource = {
  id: string;
  kind: TavilySourceKind;
  query: string;
  title: string;
  url: string;
  content: string;
  score: number | null;
  faviconUrl: string | null;
  imageUrls: string[];
};

export type TavilyResearch = {
  mode: "api-key" | "keyless";
  queries: string[];
  sources: TavilySource[];
  creditsUsed: number | null;
};

export type TavilyErrorCode =
  | "TAVILY_AUTH"
  | "TAVILY_RATE_LIMIT"
  | "TAVILY_LIMIT"
  | "TAVILY_TIMEOUT"
  | "TAVILY_HTTP"
  | "TAVILY_RESPONSE";

export class TavilySearchError extends Error {
  constructor(
    readonly code: TavilyErrorCode,
    message: string,
    readonly detail: Record<string, string | number | boolean | null> = {},
  ) {
    super(message);
    this.name = "TavilySearchError";
  }
}

type TavilyResult = {
  title?: string;
  url?: string;
  content?: string;
  raw_content?: string | null;
  score?: number;
  favicon?: string | null;
  images?: Array<string | { url?: string; description?: string }>;
};

type TavilySearchResponse = {
  results?: TavilyResult[];
  usage?: { credits?: number };
  request_id?: string;
  detail?: { error?: string };
};

type TavilyExtractResult = {
  url?: string;
  raw_content?: string | null;
  images?: string[];
};

type TavilyExtractResponse = {
  results?: TavilyExtractResult[];
  failed_results?: Array<{ url?: string; error?: string }>;
};

type TavilyUsageResponse = {
  key?: { usage?: number; limit?: number };
};

export type TavilyProbe = {
  ok: boolean;
  mode: "api-key" | "keyless";
  httpStatus: number;
  remainingCredits?: number;
};

type SearchSpec = { kind: TavilySourceKind; query: string };

export function originCode(from: string) {
  const value = from.trim().toLowerCase();
  const known: Record<string, string> = {
    tashkent: "TAS",
    toshkent: "TAS",
    "ташкент": "TAS",
    samarkand: "SKD",
    samarqand: "SKD",
    "самарканд": "SKD",
    almaty: "ALA",
    "алматы": "ALA",
    dubai: "DXB",
    "дубай": "DXB",
    bishkek: "FRU",
    "бишкек": "FRU",
    astana: "NQZ",
    "астана": "NQZ",
    moscow: "MOW",
    "москва": "MOW",
  };
  const fallback = from.trim().toUpperCase().replace(/[^A-Z]/g, "").slice(0, 3);
  return known[value] ?? (fallback || "TAS");
}

export function originCodeForTrip(input: TripInput) {
  const selected = input.originCode?.trim().toUpperCase();
  return selected && /^[A-Z]{3}$/.test(selected) ? selected : originCode(input.from);
}

function searchSpecs(input: TripInput): SearchSpec[] {
  const origin = originCodeForTrip(input);
  const stay = splitStay(input);
  const flexible = input.flexibleDays ? ` flexible plus or minus ${input.flexibleDays} day${input.flexibleDays === 1 ? "" : "s"}` : "";
  const outbound = outboundAirport(input);
  const returnOrigin = returnAirport(input);
  const cabin = input.cabinClass === "business" ? "business class" : "economy class";
  const specs: SearchSpec[] = [
    {
      kind: "outbound-flight",
      query: `${origin} to ${outbound} ${input.startDate}${flexible} ${cabin} flights airline departure arrival time duration stops fare price USD SAR Skyscanner Trip.com Kayak Expedia`,
    },
    {
      kind: "return-flight",
      query: `${returnOrigin} to ${origin} ${input.endDate}${flexible} ${cabin} flights airline departure arrival time duration stops fare price USD SAR Skyscanner Trip.com Kayak Expedia`,
    },
    {
      kind: "makkah-hotel",
      query: `Makkah hotels ${stay.makkahCheckIn} ${stay.makkahCheckOut} exact hotel name 2 3 4 5 star one room price USD SAR Booking.com Agoda Trip.com Expedia Hotels.com`,
    },
  ];

  if (input.includeMadinah && stay.madinahCheckIn && stay.madinahCheckOut) {
    specs.push({
      kind: "madinah-hotel",
      query: `Madinah hotels ${stay.madinahCheckIn} ${stay.madinahCheckOut} exact hotel name 2 3 4 5 star one room price USD SAR Booking.com Agoda Trip.com Expedia Hotels.com`,
    });
  }

  return specs;
}

async function fetchWithTimeout(url: string, init: RequestInit) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new TavilySearchError("TAVILY_TIMEOUT", "Tavily request timed out", { stage: "fetch" });
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function safePayload(rawBody: string): TavilySearchResponse {
  try {
    return JSON.parse(rawBody) as TavilySearchResponse;
  } catch {
    return {};
  }
}

function classifyHttp(status: number): TavilyErrorCode {
  if (status === 401 || status === 403) return "TAVILY_AUTH";
  if (status === 429) return "TAVILY_RATE_LIMIT";
  if (status === 432 || status === 433) return "TAVILY_LIMIT";
  return "TAVILY_HTTP";
}

async function runSearch(spec: SearchSpec, apiKey?: string) {
  let response: Response;
  try {
    response = await fetchWithTimeout(TAVILY_SEARCH_URL, {
      method: "POST",
      headers: apiKey?.trim()
        ? {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey.trim()}`,
          }
        : {
            "Content-Type": "application/json",
            "X-Tavily-Access-Mode": "keyless",
          },
      body: JSON.stringify({
        query: spec.query,
        topic: "general",
        search_depth: "basic",
        max_results: MAX_RESULTS_PER_QUERY,
        include_answer: false,
        include_raw_content: true,
        include_images: false,
        include_favicon: true,
        auto_parameters: false,
        include_usage: true,
      }),
    });
  } catch (error) {
    if (error instanceof TavilySearchError) throw error;
    throw new TavilySearchError("TAVILY_HTTP", "Could not reach Tavily", {
      stage: "search_fetch",
      kind: spec.kind,
    });
  }

  const rawBody = await response.text();
  const payload = safePayload(rawBody);
  if (!response.ok) {
    throw new TavilySearchError(classifyHttp(response.status), "Tavily search failed", {
      stage: "search_http",
      kind: spec.kind,
      httpStatus: response.status,
    });
  }

  if (!Array.isArray(payload.results)) {
    throw new TavilySearchError("TAVILY_RESPONSE", "Tavily returned an invalid search response", {
      stage: "search_parse",
      kind: spec.kind,
      requestId: payload.request_id ?? "unknown",
    });
  }

  return {
    spec,
    credits: typeof payload.usage?.credits === "number" ? payload.usage.credits : null,
    results: payload.results,
  };
}

function safeHttpUrl(value: unknown) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? trimmed : null;
  } catch {
    return null;
  }
}

function normalizeResult(result: TavilyResult) {
  const title = result.title?.trim();
  const url = safeHttpUrl(result.url);
  const snippet = result.content?.trim() ?? "";
  const raw = result.raw_content?.trim() ?? "";
  const content = [snippet, raw].filter(Boolean).join("\n\n").trim();
  if (!title || !url || !content) return null;

  return {
    title,
    url,
    content: content.slice(0, 6_000),
    score: typeof result.score === "number" && Number.isFinite(result.score) ? result.score : null,
    faviconUrl: safeHttpUrl(result.favicon),
    imageUrls: [],
  };
}

function rankExtractedImages(images: string[]) {
  const unique = new Set<string>();
  const ranked: Array<{ url: string; score: number }> = [];

  for (const raw of images) {
    const url = safeHttpUrl(raw);
    if (!url || unique.has(url)) continue;
    unique.add(url);

    const lower = url.toLowerCase();
    if (/\.(svg|gif)(\?|$)/.test(lower)) continue;
    if (/(favicon|sprite|avatar|badge|icon[-_.\/]|\/icons?\/|logo[-_.\/])/i.test(lower)) continue;

    let score = 0;
    if (/\.(jpe?g|webp|png)(\?|$)/.test(lower)) score += 3;
    if (/(hotel|property|room|exterior|lobby|gallery|photo|image)/i.test(lower)) score += 2;
    if (/(hero|large|xl|1200|1600|1920)/i.test(lower)) score += 1;
    ranked.push({ url, score });
  }

  return ranked
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((item) => item.url);
}

async function extractImages(urls: string[], apiKey: string) {
  const response = await fetchWithTimeout(TAVILY_EXTRACT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      urls,
      include_images: true,
      extract_depth: "basic",
    }),
  });

  const rawBody = await response.text();
  let payload: TavilyExtractResponse = {};
  try {
    payload = JSON.parse(rawBody) as TavilyExtractResponse;
  } catch {
    return new Map<string, string[]>();
  }
  if (!response.ok || !Array.isArray(payload.results)) return new Map<string, string[]>();

  const result = new Map<string, string[]>();
  for (const item of payload.results) {
    const url = safeHttpUrl(item.url);
    if (!url || !Array.isArray(item.images)) continue;
    const images = rankExtractedImages(item.images);
    if (images.length) result.set(url, images);
  }
  return result;
}

/**
 * Search-level images are not tied to one hotel result. For exact hotel
 * photography, hydrate only the hotel URLs that Gemini actually selected.
 */
export async function hydrateHotelSourceImages(
  sources: TavilySource[],
  sourceIds: string[],
  apiKey?: string,
): Promise<TavilySource[]> {
  const key = apiKey?.trim();
  if (!key || sourceIds.length === 0) return sources;

  const wanted = new Set(sourceIds);
  const urls = sources
    .filter((source) => wanted.has(source.id) && (source.kind === "makkah-hotel" || source.kind === "madinah-hotel"))
    .map((source) => source.url)
    .filter((url, index, list) => list.indexOf(url) === index)
    .slice(0, 20);

  if (!urls.length) return sources;

  try {
    const images = await extractImages(urls, key);
    if (!images.size) return sources;
    return sources.map((source) => {
      const extracted = images.get(source.url);
      return extracted?.length ? { ...source, imageUrls: extracted } : source;
    });
  } catch {
    // Image hydration is presentation enrichment only. Do not fail package
    // generation when a supplier page blocks extraction or quota is exhausted.
    return sources;
  }
}
export async function researchTrip(input: TripInput, apiKey?: string): Promise<TavilyResearch> {
  const key = apiKey?.trim() || undefined;
  const specs = searchSpecs(input);
  const responses = await Promise.all(specs.map((spec) => runSearch(spec, key)));
  const sources: TavilySource[] = [];
  let sourceIndex = 1;
  let creditsUsed = 0;
  let hasUsage = true;

  for (const response of responses) {
    if (response.credits === null) hasUsage = false;
    else creditsUsed += response.credits;

    const seen = new Set<string>();
    for (const raw of response.results) {
      const result = normalizeResult(raw);
      if (!result || seen.has(result.url)) continue;
      seen.add(result.url);
      sources.push({
        id: `S${sourceIndex++}`,
        kind: response.spec.kind,
        query: response.spec.query,
        ...result,
      });
    }
  }

  return {
    mode: key ? "api-key" : "keyless",
    queries: specs.map((spec) => spec.query),
    sources,
    creditsUsed: hasUsage ? creditsUsed : null,
  };
}

export async function probeTavily(apiKey?: string): Promise<TavilyProbe> {
  const key = apiKey?.trim();
  if (!key) return { ok: true, mode: "keyless", httpStatus: 0 };

  try {
    const response = await fetchWithTimeout(TAVILY_USAGE_URL, {
      method: "GET",
      headers: { Authorization: `Bearer ${key}` },
    });
    const rawBody = await response.text();
    let payload: TavilyUsageResponse = {};
    try { payload = JSON.parse(rawBody) as TavilyUsageResponse; } catch { /* diagnostic only */ }
    if (!response.ok) return { ok: false, mode: "api-key", httpStatus: response.status };
    const usage = payload.key?.usage;
    const limit = payload.key?.limit;
    const remainingCredits = typeof usage === "number" && typeof limit === "number" ? Math.max(0, limit - usage) : undefined;
    return { ok: true, mode: "api-key", httpStatus: response.status, ...(remainingCredits === undefined ? {} : { remainingCredits }) };
  } catch {
    return { ok: false, mode: "api-key", httpStatus: 0 };
  }
}
