import type {
  Currency,
  FlightCandidate,
  HotelCandidate,
  SearchCatalog,
  SourceEvidence,
  TripInput,
} from "@/lib/domain";
import { numberOfNights, outboundAirport, returnAirport, splitStay } from "@/lib/trip-utils";
import { buildEstimatedCatalog } from "@/lib/estimate-catalog";
import { airlineLogoUrl } from "@/lib/airline-assets";
import { hydrateHotelSourceImages, originCodeForTrip, researchTrip, type TavilySource } from "@/lib/tavily";

export const GEMINI_MODEL = "gemini-3.7-flash";
const REQUEST_TIMEOUT_MS = 35_000;
const GENERATE_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

export type GeminiErrorCode =
  | "GEMINI_AUTH"
  | "GEMINI_RATE_LIMIT"
  | "GEMINI_BILLING"
  | "GEMINI_TIMEOUT"
  | "GEMINI_HTTP"
  | "GEMINI_RESPONSE"
  | "NO_VERIFIED_RESULTS";

export class GeminiSearchError extends Error {
  constructor(
    readonly code: GeminiErrorCode,
    message: string,
    readonly detail: Record<string, string | number | boolean | null> = {},
  ) {
    super(message);
    this.name = "GeminiSearchError";
  }
}

type GoogleError = {
  error?: { code?: number; message?: string; status?: string };
};

type GeminiTransport = {
  candidates?: Array<{
    finishReason?: string;
    content?: { parts?: Array<{ text?: string }> };
  }>;
};

type ParsedFlight = {
  airline?: string;
  outboundOrigin?: string;
  outboundDestination?: string;
  outboundDate?: string;
  outboundPrice?: number;
  outboundCurrency?: string;
  returnOrigin?: string;
  returnDestination?: string;
  returnDate?: string;
  returnPrice?: number;
  returnCurrency?: string;
  outboundStops?: number;
  returnStops?: number;
  outboundDepartureTime?: string;
  outboundArrivalTime?: string;
  returnDepartureTime?: string;
  returnArrivalTime?: string;
  outboundDuration?: string;
  returnDuration?: string;
  outboundSourceIds?: string[];
  returnSourceIds?: string[];
};

type ParsedHotel = {
  name?: string;
  stars?: number;
  rating?: number;
  distanceMeters?: number;
  checkIn?: string;
  checkOut?: string;
  price?: number;
  priceBasis?: "TOTAL_STAY" | "PER_NIGHT";
  currency?: string;
  sourceIds?: string[];
};

type ParsedCatalog = {
  flights?: ParsedFlight[];
  makkahHotels?: ParsedHotel[];
  madinahHotels?: ParsedHotel[];
};

export type GeminiProbe = {
  ok: boolean;
  model: string;
  httpStatus: number;
  apiStatus?: string;
};

const currencySchema = { type: "STRING", enum: ["USD", "SAR"] } as const;
const sourceIdsSchema = { type: "ARRAY", items: { type: "STRING" } } as const;

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    flights: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          airline: { type: "STRING" },
          outboundOrigin: { type: "STRING" },
          outboundDestination: { type: "STRING" },
          outboundDate: { type: "STRING" },
          outboundPrice: { type: "NUMBER" },
          outboundCurrency: currencySchema,
          returnOrigin: { type: "STRING" },
          returnDestination: { type: "STRING" },
          returnDate: { type: "STRING" },
          returnPrice: { type: "NUMBER" },
          returnCurrency: currencySchema,
          outboundStops: { type: "INTEGER" },
          returnStops: { type: "INTEGER" },
          outboundDepartureTime: { type: "STRING" },
          outboundArrivalTime: { type: "STRING" },
          returnDepartureTime: { type: "STRING" },
          returnArrivalTime: { type: "STRING" },
          outboundDuration: { type: "STRING" },
          returnDuration: { type: "STRING" },
          outboundSourceIds: sourceIdsSchema,
          returnSourceIds: sourceIdsSchema,
        },
        required: [
          "airline",
          "outboundOrigin",
          "outboundDestination",
          "outboundDate",
          "returnOrigin",
          "returnDestination",
          "returnDate",
          "outboundSourceIds",
          "returnSourceIds",
        ],
      },
    },
    makkahHotels: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          stars: { type: "INTEGER" },
          rating: { type: "NUMBER" },
          distanceMeters: { type: "NUMBER" },
          checkIn: { type: "STRING" },
          checkOut: { type: "STRING" },
          price: { type: "NUMBER" },
          priceBasis: { type: "STRING", enum: ["TOTAL_STAY", "PER_NIGHT"] },
          currency: currencySchema,
          sourceIds: sourceIdsSchema,
        },
        required: ["name", "stars", "checkIn", "checkOut", "sourceIds"],
      },
    },
    madinahHotels: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          stars: { type: "INTEGER" },
          rating: { type: "NUMBER" },
          distanceMeters: { type: "NUMBER" },
          checkIn: { type: "STRING" },
          checkOut: { type: "STRING" },
          price: { type: "NUMBER" },
          priceBasis: { type: "STRING", enum: ["TOTAL_STAY", "PER_NIGHT"] },
          currency: currencySchema,
          sourceIds: sourceIdsSchema,
        },
        required: ["name", "stars", "checkIn", "checkOut", "sourceIds"],
      },
    },
  },
  required: ["flights", "makkahHotels", "madinahHotels"],
} as const;

function asCurrency(value: unknown): Currency | null {
  return value === "USD" || value === "SAR" ? value : null;
}

function finite(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function integer(value: unknown) {
  const number = finite(value);
  return number === null ? null : Math.round(number);
}

function safeGoogleError(rawBody: string) {
  try {
    const parsed = JSON.parse(rawBody) as GoogleError;
    return {
      apiStatus: parsed.error?.status ?? "UNKNOWN",
      apiMessage: (parsed.error?.message ?? "").slice(0, 240),
    };
  } catch {
    return { apiStatus: "UNKNOWN", apiMessage: rawBody.slice(0, 240) };
  }
}

function classifyHttp(status: number, body: string): GeminiErrorCode {
  const { apiStatus, apiMessage } = safeGoogleError(body);
  const text = `${apiStatus} ${apiMessage}`.toLowerCase();
  if (status === 401 || status === 403 || /api.?key|permission_denied|unauthenticated/.test(text)) return "GEMINI_AUTH";
  if (status === 429 || /resource_exhausted|rate.?limit|quota/.test(text)) return "GEMINI_RATE_LIMIT";
  if (/billing|paid tier|payment|required.*billing/.test(text)) return "GEMINI_BILLING";
  return "GEMINI_HTTP";
}

async function fetchWithTimeout(url: string, init: RequestInit) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new GeminiSearchError("GEMINI_TIMEOUT", "Gemini request timed out", { stage: "fetch" });
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function promptFor(input: TripInput, sources: TavilySource[]) {
  const stay = splitStay(input);
  const origin = originCodeForTrip(input);
  const outbound = outboundAirport(input);
  const returnOrigin = returnAirport(input);
  const sourceText = sources
    .map((source) => [
      `[${source.id}] kind=${source.kind}`,
      `title=${source.title}`,
      `url=${source.url}`,
      `text=${source.content.slice(0, 3_000)}`,
    ].join("\n"))
    .join("\n\n");

  return `You are the evidence parser for iumrah. You DO NOT have permission to browse, search, call tools, estimate, or invent data. Use only the Tavily search excerpts supplied below.

Trip requirements:
- Origin: ${input.from} (${origin})
- Cabin class: ${input.cabinClass === "business" ? "BUSINESS" : "ECONOMY"}
- Outbound: ${origin} -> ${outbound} on ${input.startDate}
- Return: ${returnOrigin} -> ${origin} on ${input.endDate}
- Makkah hotel: ${stay.makkahCheckIn} -> ${stay.makkahCheckOut}
- Madinah included: ${input.includeMadinah ? "yes" : "no"}
${input.includeMadinah && stay.madinahCheckIn && stay.madinahCheckOut ? `- Madinah hotel: ${stay.madinahCheckIn} -> ${stay.madinahCheckOut}` : "- Madinah hotel: not requested"}
- Hotel candidates may be 2, 3, 4, or 5 stars.
- Rooms requested by user: ${input.travelers.rooms}; hotel candidate price must still describe ONE ROOM

Strict evidence rules:
1. Your first job is to extract REAL travel identities: exact airline names and exact hotel/property names from the supplied source excerpts. Do not replace real names with generic labels such as "estimated hotel" or "estimated fare".
2. Public price fields are optional. If a price is not explicit in the supplied source excerpt, OMIT the price/currency/priceBasis fields instead of inventing them. iumrah will keep the exact airline/hotel identity but price it as an estimate internally.
3. Every source ID must be copied from the supplied [S...] identifiers. Never output a URL yourself.
4. Outbound flight source IDs must come from kind=outbound-flight. Return flight source IDs must come from kind=return-flight.
5. Flight prices are per adult, one leg. If outbound and return airlines differ, write airline as "Outbound Airline / Return Airline". Copy departure/arrival times, duration and stops only when explicitly present in the supplied sources; otherwise omit those optional fields.
6. For hotels, priceBasis=TOTAL_STAY only when the source explicitly gives the whole-stay one-room price. Use PER_NIGHT only when the source explicitly gives a nightly one-room price. Never multiply prices yourself.
7. rating and distanceMeters are optional. Do not invent them. stars must be 2, 3, 4, or 5.
8. Prefer distinct airline/hotel identities so the user can choose among real alternatives. Return up to 10 candidates per requested category whenever the search sources contain them.
9. If Madinah is not requested, madinahHotels must be an empty array.

Tavily sources:
${sourceText || "NO SOURCES"}`;
}

function sourceMap(sources: TavilySource[]) {
  return new Map(sources.map((source) => [source.id, source] as const));
}

function normalizeDigits(value: string) {
  return value.replace(/[\s,._'’]/g, "");
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function sourceMentionsAmount(source: TavilySource, amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) return false;
  const rounded = Math.round(amount);
  const haystack = normalizeDigits(source.content.toLowerCase());
  const variants = new Set([String(amount), amount.toFixed(2), String(rounded)]);
  return [...variants].some((variant) => {
    const needle = normalizeDigits(variant.toLowerCase());
    if (!needle) return false;
    return new RegExp(`(^|\\D)${escapeRegExp(needle)}(\\D|$)`).test(haystack);
  });
}

function validSources(
  ids: unknown,
  sources: Map<string, TavilySource>,
  kind: TavilySource["kind"],
  amount: number,
  dates: string[],
) {
  if (!Array.isArray(ids)) return [];
  const result: TavilySource[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    if (typeof id !== "string" || seen.has(id)) continue;
    const source = sources.get(id);
    if (!source || source.kind !== kind || !sourceMentionsAmount(source, amount)) continue;
    // Date text is desirable but not mandatory: many travel result snippets omit
    // the query dates even though the search itself was date-specific.
    void dates;
    seen.add(id);
    result.push(source);
  }
  return result;
}

function identitySources(
  ids: unknown,
  sources: Map<string, TavilySource>,
  kind: TavilySource["kind"],
) {
  if (!Array.isArray(ids)) return [];
  const result: TavilySource[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    if (typeof id !== "string" || seen.has(id)) continue;
    const source = sources.get(id);
    if (!source || source.kind !== kind) continue;
    seen.add(id);
    result.push(source);
  }
  return result;
}

function normalizedIdentity(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function evidence(sources: TavilySource[]): SourceEvidence[] {
  const observedAt = new Date().toISOString();
  const unique = new Map<string, SourceEvidence>();
  for (const source of sources) {
    unique.set(source.url, {
      url: source.url,
      title: source.title,
      observedAt,
      faviconUrl: source.faviconUrl,
      imageUrl: source.imageUrls[0] ?? null,
    });
  }
  return [...unique.values()];
}

function cleanOptionalText(value: unknown) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, 80) : null;
}

function parseFlights(
  input: TripInput,
  items: ParsedFlight[],
  sources: Map<string, TavilySource>,
  estimates: FlightCandidate[],
) {
  const origin = originCodeForTrip(input);
  const outbound = outboundAirport(input);
  const inboundOrigin = returnAirport(input);
  const flights: FlightCandidate[] = [];
  const seen = new Set<string>();

  for (const item of items.slice(0, 10)) {
    if (
      !item.airline?.trim() ||
      item.outboundOrigin?.toUpperCase() !== origin ||
      item.outboundDestination?.toUpperCase() !== outbound ||
      item.outboundDate !== input.startDate ||
      item.returnOrigin?.toUpperCase() !== inboundOrigin ||
      item.returnDestination?.toUpperCase() !== origin ||
      item.returnDate !== input.endDate
    ) continue;

    const outboundIdentity = identitySources(item.outboundSourceIds, sources, "outbound-flight");
    const returnIdentity = identitySources(item.returnSourceIds, sources, "return-flight");
    if (!outboundIdentity.length || !returnIdentity.length) continue;

    const fallback = estimates[Math.min(flights.length, Math.max(0, estimates.length - 1))] ?? estimates[0];
    if (!fallback) continue;

    const outboundPrice = finite(item.outboundPrice);
    const returnPrice = finite(item.returnPrice);
    const outboundCurrency = asCurrency(item.outboundCurrency);
    const returnCurrency = asCurrency(item.returnCurrency);
    const outboundPriceEvidence = outboundPrice !== null && outboundPrice > 0 && outboundCurrency
      ? validSources(item.outboundSourceIds, sources, "outbound-flight", outboundPrice, [input.startDate])
      : [];
    const returnPriceEvidence = returnPrice !== null && returnPrice > 0 && returnCurrency
      ? validSources(item.returnSourceIds, sources, "return-flight", returnPrice, [input.endDate])
      : [];
    const priceVerified = Boolean(outboundPriceEvidence.length && returnPriceEvidence.length && outboundCurrency && returnCurrency);

    const airline = item.airline.trim();
    const departureTime = cleanOptionalText(item.outboundDepartureTime);
    const arrivalTime = cleanOptionalText(item.outboundArrivalTime);
    const key = normalizedIdentity(`${airline} ${departureTime ?? ""} ${arrivalTime ?? ""}`);
    if (!key || seen.has(key)) continue;
    seen.add(key);

    flights.push({
      id: `flight-${flights.length + 1}`,
      airline,
      outboundOrigin: origin,
      outboundDestination: outbound,
      outboundDate: input.startDate,
      outboundPrice: priceVerified && outboundPrice !== null ? outboundPrice : fallback.outboundPrice,
      outboundCurrency: priceVerified && outboundCurrency ? outboundCurrency : fallback.outboundCurrency,
      returnOrigin: inboundOrigin,
      returnDestination: origin,
      returnDate: input.endDate,
      returnPrice: priceVerified && returnPrice !== null ? returnPrice : fallback.returnPrice,
      returnCurrency: priceVerified && returnCurrency ? returnCurrency : fallback.returnCurrency,
      outboundStops: Math.max(0, integer(item.outboundStops) ?? fallback.outboundStops),
      returnStops: Math.max(0, integer(item.returnStops) ?? fallback.returnStops),
      outboundDepartureTime: departureTime,
      outboundArrivalTime: arrivalTime,
      returnDepartureTime: cleanOptionalText(item.returnDepartureTime),
      returnArrivalTime: cleanOptionalText(item.returnArrivalTime),
      outboundDuration: cleanOptionalText(item.outboundDuration),
      returnDuration: cleanOptionalText(item.returnDuration),
      logoUrl: airlineLogoUrl(airline) ?? [...outboundIdentity, ...returnIdentity].find((source) => source.faviconUrl)?.faviconUrl ?? null,
      evidence: priceVerified ? evidence([...outboundPriceEvidence, ...returnPriceEvidence]) : [],
    });
    if (flights.length === 10) break;
  }

  return flights;
}

function parseHotels(
  input: TripInput,
  city: "makkah" | "madinah",
  items: ParsedHotel[],
  sources: Map<string, TavilySource>,
  estimates: HotelCandidate[],
) {
  const stay = splitStay(input);
  const checkIn = city === "makkah" ? stay.makkahCheckIn : stay.madinahCheckIn;
  const checkOut = city === "makkah" ? stay.makkahCheckOut : stay.madinahCheckOut;
  const sourceKind = city === "makkah" ? "makkah-hotel" : "madinah-hotel";
  const hotels: HotelCandidate[] = [];
  const seen = new Set<string>();

  for (const item of items.slice(0, 10)) {
    const starsNumber = integer(item.stars);
    const ratingNumber = finite(item.rating);
    const distanceNumber = finite(item.distanceMeters);
    const stars = starsNumber === 2 || starsNumber === 3 || starsNumber === 4 || starsNumber === 5 ? starsNumber : null;
    if (!item.name?.trim() || !stars || item.checkIn !== checkIn || item.checkOut !== checkOut) continue;

    const identity = identitySources(item.sourceIds, sources, sourceKind);
    if (!identity.length) continue;

    const name = item.name.trim();
    const key = normalizedIdentity(name);
    if (!key || seen.has(key)) continue;
    seen.add(key);

    const quotedPrice = finite(item.price);
    const currency = asCurrency(item.currency);
    const priceBasis = item.priceBasis === "TOTAL_STAY" || item.priceBasis === "PER_NIGHT" ? item.priceBasis : null;
    const priceSources = quotedPrice !== null && quotedPrice > 0 && currency && priceBasis
      ? validSources(item.sourceIds, sources, sourceKind, quotedPrice, [checkIn ?? "", checkOut ?? ""])
      : [];
    const priceVerified = Boolean(priceSources.length && quotedPrice !== null && quotedPrice > 0 && currency && priceBasis);

    const fallback = estimates.find((candidate) => candidate.stars === stars)
      ?? estimates[Math.min(hotels.length, Math.max(0, estimates.length - 1))]
      ?? estimates[0];
    if (!fallback || !checkIn || !checkOut) continue;

    const totalPrice = priceVerified && quotedPrice !== null && priceBasis
      ? (priceBasis === "PER_NIGHT" ? quotedPrice * numberOfNights(checkIn, checkOut) : quotedPrice)
      : fallback.totalPrice;
    if (!Number.isFinite(totalPrice) || totalPrice <= 0) continue;

    hotels.push({
      id: `${city}-${hotels.length + 1}`,
      city,
      name,
      stars,
      rating: ratingNumber !== null && ratingNumber > 0 ? ratingNumber : null,
      distanceMeters: distanceNumber !== null && distanceNumber > 0 ? Math.round(distanceNumber) : null,
      checkIn,
      checkOut,
      totalPrice,
      currency: priceVerified && currency ? currency : fallback.currency,
      imageUrl: identity.find((source) => source.imageUrls.length > 0)?.imageUrls[0] ?? null,
      evidence: priceVerified ? evidence(priceSources) : [],
    });
    if (hotels.length === 10) break;
  }

  return hotels;
}

function parseStructuredJson(rawText: string): ParsedCatalog {
  try {
    return JSON.parse(rawText) as ParsedCatalog;
  } catch {
    throw new GeminiSearchError("GEMINI_RESPONSE", "Gemini returned invalid structured JSON", {
      stage: "model_json",
      responsePreview: rawText.slice(0, 220),
    });
  }
}

function hotelSourceIds(parsed: ParsedCatalog) {
  const result = new Set<string>();
  for (const item of [...(parsed.makkahHotels ?? []), ...(parsed.madinahHotels ?? [])]) {
    for (const id of item.sourceIds ?? []) {
      if (typeof id === "string") result.add(id);
    }
  }
  return [...result];
}

function buildParsedCatalog(
  input: TripInput,
  parsed: ParsedCatalog,
  sources: TavilySource[],
  estimates: SearchCatalog,
) {
  const byId = sourceMap(sources);
  const flights = parseFlights(input, Array.isArray(parsed.flights) ? parsed.flights : [], byId, estimates.flights);
  const makkahHotels = parseHotels(input, "makkah", Array.isArray(parsed.makkahHotels) ? parsed.makkahHotels : [], byId, estimates.makkahHotels);
  const madinahHotels = input.includeMadinah
    ? parseHotels(input, "madinah", Array.isArray(parsed.madinahHotels) ? parsed.madinahHotels : [], byId, estimates.madinahHotels)
    : [];
  return { flights, makkahHotels, madinahHotels };
}

async function generateStructured(input: TripInput, sources: TavilySource[], apiKey: string) {
  let response: Response;
  try {
    response = await fetchWithTimeout(GENERATE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: promptFor(input, sources) }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA,
          temperature: 0,
          maxOutputTokens: 8192,
        },
      }),
    });
  } catch (error) {
    if (error instanceof GeminiSearchError) throw error;
    throw new GeminiSearchError("GEMINI_HTTP", "Could not reach Gemini", {
      stage: "generate_fetch",
      name: error instanceof Error ? error.name : "unknown",
    });
  }

  const rawBody = await response.text();
  if (!response.ok) {
    const google = safeGoogleError(rawBody);
    throw new GeminiSearchError(classifyHttp(response.status, rawBody), "Gemini parsing request failed", {
      stage: "generate_http",
      httpStatus: response.status,
      apiStatus: google.apiStatus,
      apiMessage: google.apiMessage,
    });
  }

  let payload: GeminiTransport;
  try {
    payload = JSON.parse(rawBody) as GeminiTransport;
  } catch {
    throw new GeminiSearchError("GEMINI_RESPONSE", "Gemini returned invalid JSON transport", {
      stage: "transport_parse",
      responsePreview: rawBody.slice(0, 220),
    });
  }

  const text = payload.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();
  if (!text) {
    throw new GeminiSearchError("GEMINI_RESPONSE", "Gemini returned no structured output", {
      stage: "model_output",
      finishReason: payload.candidates?.[0]?.finishReason ?? "unknown",
    });
  }
  return text;
}

export async function probeGemini(apiKey: string): Promise<GeminiProbe> {
  const response = await fetchWithTimeout(GENERATE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: "Reply exactly: OK" }] }] }),
  });
  const rawBody = await response.text();
  const { apiStatus } = safeGoogleError(rawBody);
  return { ok: response.ok, model: GEMINI_MODEL, httpStatus: response.status, ...(response.ok ? {} : { apiStatus }) };
}

function topUpCandidates<T extends { id: string }>(found: T[], estimates: T[]) {
  // Never mix generic placeholders into a real option list. If public search
  // produced exact airline/property identities, show only those. Estimates are
  // a full fallback for a category only when no real identity was found.
  return found.length ? found.slice(0, 10) : estimates.slice(0, 10);
}

export async function searchTrip(input: TripInput, geminiApiKey?: string, tavilyApiKey?: string): Promise<SearchCatalog> {
  const estimate = buildEstimatedCatalog(input);
  const geminiKey = geminiApiKey?.trim();
  const tavilyKey = tavilyApiKey?.trim();

  // Always return a usable package, but preserve every verified candidate that
  // public search actually found. Missing categories are topped up with clearly
  // marked planning estimates instead of discarding the successful search data.
  if (!geminiKey) {
    return {
      ...estimate,
      pricingNote: "Planning estimate — Gemini is unavailable for source parsing.",
    };
  }

  try {
    const research = await researchTrip(input, tavilyKey);
    if (!research.sources.length) {
      return { ...estimate, searchQueries: research.queries, pricingNote: "Planning estimate — public search returned no usable travel sources." };
    }

    const rawText = await generateStructured(input, research.sources, geminiKey);
    const structured = parseStructuredJson(rawText);
    const enrichedSources = await hydrateHotelSourceImages(research.sources, hotelSourceIds(structured), tavilyKey);
    const parsed = buildParsedCatalog(input, structured, enrichedSources, estimate);
    const foundCount = parsed.flights.length + parsed.makkahHotels.length + (input.includeMadinah ? parsed.madinahHotels.length : 0);

    if (foundCount === 0) {
      return {
        ...estimate,
        searchQueries: research.queries,
        pricingNote: "Planning estimate — search ran, but no price could be verified strongly enough to publish as a live option.",
      };
    }

    const flights = topUpCandidates(parsed.flights, estimate.flights);
    const makkahHotels = topUpCandidates(parsed.makkahHotels, estimate.makkahHotels);
    const madinahHotels = topUpCandidates(parsed.madinahHotels, estimate.madinahHotels);
    const verifiedFlights = parsed.flights.filter((item) => item.evidence.length > 0).length;
    const verifiedMakkah = parsed.makkahHotels.filter((item) => item.evidence.length > 0).length;
    const verifiedMadinah = parsed.madinahHotels.filter((item) => item.evidence.length > 0).length;
    const allCategoriesFullySearched = verifiedFlights >= 4 && verifiedMakkah >= 4 && (!input.includeMadinah || verifiedMadinah >= 4);

    return {
      originCode: originCodeForTrip(input),
      pricingMode: allCategoriesFullySearched ? "search" : "mixed",
      pricingNote: allCategoriesFullySearched
        ? "Public-search prices found for this route. Recheck final supplier price before payment."
        : "Exact public-search options are shown where available; a category falls back to planning estimates only when no real identity was found.",
      flights,
      makkahHotels,
      madinahHotels,
      searchQueries: research.queries,
    };
  } catch (error) {
    const reason = error instanceof GeminiSearchError
      ? error.code
      : error instanceof Error
        ? error.name
        : "SEARCH_UNAVAILABLE";
    return {
      ...estimate,
      pricingNote: `Planning estimate — live research was unavailable (${reason}).`,
    };
  }
}
