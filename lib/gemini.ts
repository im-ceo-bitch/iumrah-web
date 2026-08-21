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
import { originCodeForTrip, researchTrip, type TavilySource } from "@/lib/tavily";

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
          "outboundPrice",
          "outboundCurrency",
          "returnOrigin",
          "returnDestination",
          "returnDate",
          "returnPrice",
          "returnCurrency",
          "outboundStops",
          "returnStops",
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
        required: ["name", "stars", "rating", "distanceMeters", "checkIn", "checkOut", "price", "priceBasis", "currency", "sourceIds"],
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
        required: ["name", "stars", "rating", "distanceMeters", "checkIn", "checkOut", "price", "priceBasis", "currency", "sourceIds"],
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
- Required hotel category: EXACTLY ${input.hotelPreference} star. Do not return hotels with a different star rating.
- Rooms requested by user: ${input.travelers.rooms}; hotel candidate price must still describe ONE ROOM

Strict evidence rules:
1. Return a candidate only when its public price is explicit in the supplied source excerpt(s). The search query is already bound to the requested route and dates, so a source may still be usable when the excerpt omits the date. Never invent a missing price.
2. Every source ID must be copied from the supplied [S...] identifiers. Never output a URL yourself.
3. Outbound flight source IDs must come from kind=outbound-flight. Return flight source IDs must come from kind=return-flight.
4. Flight prices are per adult, one leg. If outbound and return airlines differ, write airline as "Outbound Airline / Return Airline". Copy departure/arrival times and duration only when explicitly present in the supplied sources; otherwise omit those optional fields.
5. For hotels, priceBasis=TOTAL_STAY only when the source explicitly gives the whole-stay one-room price. Use PER_NIGHT only when the source explicitly gives a nightly one-room price for the requested stay/dates. Do not multiply prices yourself.
6. rating and distanceMeters may be 0 when the source does not state them. Do not invent them.
7. stars must be 1, 2, 3, 4, or 5, and every hotel in this response must be exactly ${input.hotelPreference} star for this request.
8. Return up to 10 candidates per requested category. If Madinah is not requested, madinahHotels must be an empty array. Empty arrays are correct when evidence is insufficient.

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

function parseFlights(input: TripInput, items: ParsedFlight[], sources: Map<string, TavilySource>) {
  const origin = originCodeForTrip(input);
  const outbound = outboundAirport(input);
  const inboundOrigin = returnAirport(input);
  const flights: FlightCandidate[] = [];

  for (const item of items.slice(0, 10)) {
    const outboundPrice = finite(item.outboundPrice);
    const returnPrice = finite(item.returnPrice);
    const outboundCurrency = asCurrency(item.outboundCurrency);
    const returnCurrency = asCurrency(item.returnCurrency);
    const outboundStops = integer(item.outboundStops);
    const returnStops = integer(item.returnStops);
    if (
      !item.airline?.trim() ||
      item.outboundOrigin?.toUpperCase() !== origin ||
      item.outboundDestination?.toUpperCase() !== outbound ||
      item.outboundDate !== input.startDate ||
      item.returnOrigin?.toUpperCase() !== inboundOrigin ||
      item.returnDestination?.toUpperCase() !== origin ||
      item.returnDate !== input.endDate ||
      outboundPrice === null || outboundPrice <= 0 ||
      returnPrice === null || returnPrice <= 0 ||
      !outboundCurrency || !returnCurrency ||
      outboundStops === null || returnStops === null
    ) continue;

    const outboundEvidence = validSources(item.outboundSourceIds, sources, "outbound-flight", outboundPrice, [input.startDate]);
    const returnEvidence = validSources(item.returnSourceIds, sources, "return-flight", returnPrice, [input.endDate]);
    if (!outboundEvidence.length || !returnEvidence.length) continue;

    flights.push({
      id: `flight-${flights.length + 1}`,
      airline: item.airline.trim(),
      outboundOrigin: origin,
      outboundDestination: outbound,
      outboundDate: input.startDate,
      outboundPrice,
      outboundCurrency,
      returnOrigin: inboundOrigin,
      returnDestination: origin,
      returnDate: input.endDate,
      returnPrice,
      returnCurrency,
      outboundStops: Math.max(0, outboundStops),
      returnStops: Math.max(0, returnStops),
      outboundDepartureTime: cleanOptionalText(item.outboundDepartureTime),
      outboundArrivalTime: cleanOptionalText(item.outboundArrivalTime),
      returnDepartureTime: cleanOptionalText(item.returnDepartureTime),
      returnArrivalTime: cleanOptionalText(item.returnArrivalTime),
      outboundDuration: cleanOptionalText(item.outboundDuration),
      returnDuration: cleanOptionalText(item.returnDuration),
      logoUrl: [...outboundEvidence, ...returnEvidence].find((source) => source.imageUrls.length > 0)?.imageUrls[0] ?? [...outboundEvidence, ...returnEvidence].find((source) => source.faviconUrl)?.faviconUrl ?? null,
      evidence: evidence([...outboundEvidence, ...returnEvidence]),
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
) {
  const stay = splitStay(input);
  const checkIn = city === "makkah" ? stay.makkahCheckIn : stay.madinahCheckIn;
  const checkOut = city === "makkah" ? stay.makkahCheckOut : stay.madinahCheckOut;
  const sourceKind = city === "makkah" ? "makkah-hotel" : "madinah-hotel";
  const hotels: HotelCandidate[] = [];

  for (const item of items.slice(0, 10)) {
    const starsNumber = integer(item.stars);
    const ratingNumber = finite(item.rating);
    const distanceNumber = finite(item.distanceMeters);
    const quotedPrice = finite(item.price);
    const currency = asCurrency(item.currency);
    const stars = starsNumber === 1 || starsNumber === 2 || starsNumber === 3 || starsNumber === 4 || starsNumber === 5 ? starsNumber : null;
    const requestedStars = Number(input.hotelPreference);
    if (
      !item.name?.trim() || !stars || stars !== requestedStars ||
      item.checkIn !== checkIn || item.checkOut !== checkOut ||
      quotedPrice === null || quotedPrice <= 0 || !currency ||
      (item.priceBasis !== "TOTAL_STAY" && item.priceBasis !== "PER_NIGHT")
    ) continue;

    const matchedSources = validSources(item.sourceIds, sources, sourceKind, quotedPrice, [checkIn, checkOut]);
    if (!matchedSources.length) continue;

    const totalPrice = item.priceBasis === "PER_NIGHT"
      ? quotedPrice * numberOfNights(checkIn, checkOut)
      : quotedPrice;
    if (!Number.isFinite(totalPrice) || totalPrice <= 0) continue;

    hotels.push({
      id: `${city}-${hotels.length + 1}`,
      city,
      name: item.name.trim(),
      stars,
      rating: ratingNumber !== null && ratingNumber > 0 ? ratingNumber : null,
      distanceMeters: distanceNumber !== null && distanceNumber > 0 ? Math.round(distanceNumber) : null,
      checkIn,
      checkOut,
      totalPrice,
      currency,
      imageUrl: matchedSources.find((source) => source.imageUrls.length > 0)?.imageUrls[0] ?? null,
      evidence: evidence(matchedSources),
    });
    if (hotels.length === 10) break;
  }

  return hotels;
}

function parseModelJson(input: TripInput, rawText: string, sources: TavilySource[]) {
  let parsed: ParsedCatalog;
  try {
    parsed = JSON.parse(rawText) as ParsedCatalog;
  } catch {
    throw new GeminiSearchError("GEMINI_RESPONSE", "Gemini returned invalid structured JSON", {
      stage: "model_json",
      responsePreview: rawText.slice(0, 220),
    });
  }

  const byId = sourceMap(sources);
  const flights = parseFlights(input, Array.isArray(parsed.flights) ? parsed.flights : [], byId);
  const makkahHotels = parseHotels(input, "makkah", Array.isArray(parsed.makkahHotels) ? parsed.makkahHotels : [], byId);
  const madinahHotels = input.includeMadinah ? parseHotels(input, "madinah", Array.isArray(parsed.madinahHotels) ? parsed.madinahHotels : [], byId) : [];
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
  const result = [...found];
  for (const estimate of estimates) {
    if (result.length >= 10) break;
    if (!result.some((item) => item.id === estimate.id)) result.push(estimate);
  }
  return result.slice(0, 10);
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
    const parsed = parseModelJson(input, rawText, research.sources);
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
    const allCategoriesFullySearched = parsed.flights.length >= 4 && parsed.makkahHotels.length >= 5 && (!input.includeMadinah || parsed.madinahHotels.length >= 5);

    return {
      originCode: originCodeForTrip(input),
      pricingMode: allCategoriesFullySearched ? "search" : "mixed",
      pricingNote: allCategoriesFullySearched
        ? "Public-search prices found for this route. Recheck final supplier price before payment."
        : "Search results are shown first; any missing options are filled with clearly marked planning estimates.",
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
