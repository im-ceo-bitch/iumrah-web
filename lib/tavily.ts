import type { TripInput } from "@/lib/domain";
import { splitStay } from "@/lib/package-engine";

const TAVILY_SEARCH_URL = "https://api.tavily.com/search";
const TAVILY_USAGE_URL = "https://api.tavily.com/usage";
const REQUEST_TIMEOUT_MS = 18_000;
const MAX_RESULTS_PER_QUERY = 6;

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
  score?: number;
};

type TavilySearchResponse = {
  query?: string;
  results?: TavilyResult[];
  usage?: { credits?: number };
  request_id?: string;
  detail?: { error?: string };
};

type TavilyUsageResponse = {
  key?: { usage?: number; limit?: number };
  detail?: { error?: string };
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
  };
  return known[value] ?? from.trim().toUpperCase().slice(0, 3);
}

function hotelRule(input: TripInput) {
  return input.hotelPreference === "5"
    ? "5 star hotel"
    : input.hotelPreference === "4+"
      ? "4 or 5 star hotel"
      : "3 4 or 5 star hotel";
}

function searchSpecs(input: TripInput): SearchSpec[] {
  const origin = originCode(input.from);
  const stay = splitStay(input);
  const preferredCarriers = /^(TAS|SKD)$/i.test(origin)
    ? " Uzbekistan Airways Centrum Air Qanot Sharq Air Samarkand"
    : "";

  return [
    {
      kind: "outbound-flight",
      query: `${origin} to JED Jeddah flight ${input.startDate} price USD SAR per adult${preferredCarriers}`,
    },
    {
      kind: "return-flight",
      query: `MED Madinah to ${origin} flight ${input.endDate} price USD SAR per adult${preferredCarriers}`,
    },
    {
      kind: "makkah-hotel",
      query: `Makkah ${hotelRule(input)} ${stay.makkahCheckIn} to ${stay.makkahCheckOut} one room price USD SAR total stay booking`,
    },
    {
      kind: "madinah-hotel",
      query: `Madinah ${hotelRule(input)} ${stay.madinahCheckIn} to ${stay.madinahCheckOut} one room price USD SAR total stay booking`,
    },
  ];
}

function headers(apiKey?: string): HeadersInit {
  const base: Record<string, string> = { "Content-Type": "application/json" };
  if (apiKey?.trim()) base.Authorization = `Bearer ${apiKey.trim()}`;
  else base["X-Tavily-Access-Mode"] = "keyless";
  return base;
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
      headers: headers(apiKey),
      body: JSON.stringify({
        query: spec.query,
        topic: "general",
        search_depth: "basic",
        max_results: MAX_RESULTS_PER_QUERY,
        include_answer: false,
        include_raw_content: false,
        include_images: false,
        auto_parameters: false,
        include_usage: true,
      }),
    });
  } catch (error) {
    if (error instanceof TavilySearchError) throw error;
    throw new TavilySearchError("TAVILY_HTTP", "Could not reach Tavily", {
      stage: "search_fetch",
      kind: spec.kind,
      name: error instanceof Error ? error.name : "unknown",
    });
  }

  const rawBody = await response.text();
  const payload = safePayload(rawBody);
  if (!response.ok) {
    throw new TavilySearchError(classifyHttp(response.status), "Tavily search failed", {
      stage: "search_http",
      kind: spec.kind,
      httpStatus: response.status,
      apiMessage: payload.detail?.error?.slice(0, 220) ?? rawBody.slice(0, 220),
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

function normalizeResult(result: TavilyResult) {
  const title = result.title?.trim();
  const url = result.url?.trim();
  const content = result.content?.trim();
  if (!title || !url || !content) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  } catch {
    return null;
  }
  return {
    title,
    url,
    content: content.slice(0, 2_400),
    score: typeof result.score === "number" && Number.isFinite(result.score) ? result.score : null,
  };
}

export async function researchTrip(input: TripInput, apiKey?: string): Promise<TavilyResearch> {
  const specs = searchSpecs(input);
  const responses = await Promise.all(specs.map((spec) => runSearch(spec, apiKey)));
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
    mode: apiKey?.trim() ? "api-key" : "keyless",
    queries: specs.map((spec) => spec.query),
    sources,
    creditsUsed: hasUsage ? creditsUsed : null,
  };
}

export async function probeTavily(apiKey?: string): Promise<TavilyProbe> {
  if (!apiKey?.trim()) return { ok: true, mode: "keyless", httpStatus: 200 };

  let response: Response;
  try {
    response = await fetchWithTimeout(TAVILY_USAGE_URL, {
      method: "GET",
      headers: { Authorization: `Bearer ${apiKey.trim()}` },
    });
  } catch (error) {
    if (error instanceof TavilySearchError) throw error;
    throw new TavilySearchError("TAVILY_HTTP", "Could not probe Tavily", { stage: "usage_fetch" });
  }

  const rawBody = await response.text();
  let payload: TavilyUsageResponse = {};
  try { payload = JSON.parse(rawBody) as TavilyUsageResponse; } catch { /* diagnostic only */ }
  if (!response.ok) {
    return { ok: false, mode: "api-key", httpStatus: response.status };
  }

  const usage = payload.key?.usage;
  const limit = payload.key?.limit;
  const remainingCredits = typeof usage === "number" && typeof limit === "number" ? Math.max(0, limit - usage) : undefined;
  return { ok: true, mode: "api-key", httpStatus: response.status, ...(remainingCredits === undefined ? {} : { remainingCredits }) };
}
