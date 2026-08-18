import type {
  Currency,
  FlightCandidate,
  HotelCandidate,
  SearchCatalog,
  SourceEvidence,
  TripInput,
} from "@/lib/domain";
import { splitStay } from "@/lib/package-engine";

export const GEMINI_MODEL = "gemini-3.7-flash";
const INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const REQUEST_TIMEOUT_MS = 45_000;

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

type UrlCitation = {
  type?: string;
  url?: string;
  title?: string;
  start_index?: number;
  end_index?: number;
};

type TextBlock = {
  type?: string;
  text?: string;
  annotations?: UrlCitation[];
};

type InteractionStep = {
  type?: string;
  content?: TextBlock[];
  arguments?: { queries?: string[] };
};

type InteractionResponse = {
  id?: string;
  status?: string;
  steps?: InteractionStep[];
};

type GoogleError = {
  error?: { code?: number; message?: string; status?: string };
};

export type GeminiProbe = {
  ok: boolean;
  model: string;
  httpStatus: number;
  apiStatus?: string;
};

function originCode(from: string) {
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

function promptFor(input: TripInput) {
  const stay = splitStay(input);
  const origin = originCode(input.from);
  const hotelRule = input.hotelPreference === "5" ? "5-star only" : input.hotelPreference === "4+" ? "4-star or 5-star" : "3-star or better";

  return `You are the live public-web research layer for iumrah. Use Google Search before answering. Find CURRENT PUBLICLY VISIBLE PRICES only. Never estimate, infer, average, or invent missing prices.

Trip:
- Origin city: ${input.from} (${origin})
- Outbound flight: ${origin} to JED on ${input.startDate}
- Return flight: MED to ${origin} on ${input.endDate}
- Makkah hotel: ${stay.makkahCheckIn} to ${stay.makkahCheckOut}
- Madinah hotel: ${stay.madinahCheckIn} to ${stay.madinahCheckOut}
- Rooms: ${input.travelers.rooms}
- Hotel preference: ${hotelRule}

For Uzbekistan origins, explicitly check Uzbekistan Airways, Centrum Air, Qanot Sharq, Air Samarkand and any other relevant carriers.
For hotels, prefer official hotel pages and reputable public booking pages. Use USD or SAR only.

Return ONLY candidate lines, no markdown and no explanation. Every candidate line must be supported by inline Google Search citations. Omit a candidate if the exact requested date(s) and a public price cannot be supported. Maximum 3 candidates per category.

Exact line formats:
FLIGHT|airline|outboundOrigin|outboundDestination|outboundDate|outboundPrice|USD_or_SAR|returnOrigin|returnDestination|returnDate|returnPrice|USD_or_SAR|outboundStops|returnStops
MAKKAH|hotelName|stars|rating_or_0|distanceMeters_or_0|checkIn|checkOut|totalStayPrice|USD_or_SAR
MADINAH|hotelName|stars|rating_or_0|distanceMeters_or_0|checkIn|checkOut|totalStayPrice|USD_or_SAR

Hotel price must be TOTAL STAY PRICE for ONE ROOM across that city's entire stay, not nightly price. Flight prices are per adult for each leg.`;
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

function asCurrency(value: string): Currency | null {
  return value === "USD" || value === "SAR" ? value : null;
}

function finite(value: string) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function evidenceFromBlock(block: TextBlock, lineStart: number, lineEnd: number): SourceEvidence[] {
  const observedAt = new Date().toISOString();
  const citations = (block.annotations ?? []).filter((annotation) => annotation.type === "url_citation" && Boolean(annotation.url));
  const overlapping = citations.filter((annotation) => {
    const start = annotation.start_index;
    const end = annotation.end_index;
    if (typeof start !== "number" || typeof end !== "number") return false;
    return start < lineEnd && end > lineStart;
  });
  const selected = overlapping.length ? overlapping : citations;
  const unique = new Map<string, SourceEvidence>();

  for (const citation of selected) {
    if (!citation.url) continue;
    let title = citation.title?.trim() || "Public source";
    if (!citation.title?.trim()) {
      try { title = new URL(citation.url).hostname; } catch { title = "Public source"; }
    }
    unique.set(citation.url, { url: citation.url, title, observedAt });
  }
  return [...unique.values()];
}

function parseTextBlock(block: TextBlock, flights: FlightCandidate[], makkahHotels: HotelCandidate[], madinahHotels: HotelCandidate[]) {
  const text = block.text ?? "";
  let cursor = 0;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    const foundAt = text.indexOf(rawLine, cursor);
    const start = Math.max(foundAt, 0);
    const end = start + rawLine.length;
    cursor = end + 1;
    if (!line) continue;

    const parts = line.split("|").map((item) => item.trim());
    const evidence = evidenceFromBlock(block, start, end);
    if (!evidence.length) continue;

    if (parts[0] === "FLIGHT" && parts.length === 14) {
      const outboundPrice = finite(parts[5]);
      const outboundCurrency = asCurrency(parts[6]);
      const returnPrice = finite(parts[10]);
      const returnCurrency = asCurrency(parts[11]);
      const outboundStops = finite(parts[12]);
      const returnStops = finite(parts[13]);
      if (outboundPrice === null || outboundPrice <= 0 || returnPrice === null || returnPrice <= 0 || !outboundCurrency || !returnCurrency || outboundStops === null || returnStops === null) continue;
      flights.push({
        id: `flight-${flights.length + 1}`,
        airline: parts[1], outboundOrigin: parts[2], outboundDestination: parts[3], outboundDate: parts[4],
        outboundPrice, outboundCurrency,
        returnOrigin: parts[7], returnDestination: parts[8], returnDate: parts[9], returnPrice, returnCurrency,
        outboundStops: Math.max(0, Math.round(outboundStops)), returnStops: Math.max(0, Math.round(returnStops)), evidence,
      });
      continue;
    }

    if ((parts[0] === "MAKKAH" || parts[0] === "MADINAH") && parts.length === 9) {
      const starsNumber = finite(parts[2]);
      const ratingNumber = finite(parts[3]);
      const distanceNumber = finite(parts[4]);
      const totalPrice = finite(parts[7]);
      const currency = asCurrency(parts[8]);
      const stars = starsNumber === 3 || starsNumber === 4 || starsNumber === 5 ? starsNumber : null;
      if (!stars || totalPrice === null || totalPrice <= 0 || !currency) continue;
      const city = parts[0] === "MAKKAH" ? "makkah" : "madinah";
      const item: HotelCandidate = {
        id: `${city}-${city === "makkah" ? makkahHotels.length + 1 : madinahHotels.length + 1}`,
        city, name: parts[1], stars,
        rating: ratingNumber && ratingNumber > 0 ? ratingNumber : null,
        distanceMeters: distanceNumber && distanceNumber > 0 ? Math.round(distanceNumber) : null,
        checkIn: parts[5], checkOut: parts[6], totalPrice, currency, evidence,
      };
      if (city === "makkah") makkahHotels.push(item); else madinahHotels.push(item);
    }
  }
}

function validateCatalog(input: TripInput, parsed: Pick<SearchCatalog, "flights" | "makkahHotels" | "madinahHotels">) {
  const origin = originCode(input.from);
  const stay = splitStay(input);
  const minimumStars = input.hotelPreference === "5" ? 5 : input.hotelPreference === "4+" ? 4 : 3;
  const flights = parsed.flights.filter((item) => item.outboundOrigin.toUpperCase() === origin && item.outboundDestination.toUpperCase() === "JED" && item.outboundDate === input.startDate && item.returnOrigin.toUpperCase() === "MED" && item.returnDestination.toUpperCase() === origin && item.returnDate === input.endDate);
  const makkahHotels = parsed.makkahHotels.filter((item) => item.stars >= minimumStars && item.checkIn === stay.makkahCheckIn && item.checkOut === stay.makkahCheckOut);
  const madinahHotels = parsed.madinahHotels.filter((item) => item.stars >= minimumStars && item.checkIn === stay.madinahCheckIn && item.checkOut === stay.madinahCheckOut);
  return { flights, makkahHotels, madinahHotels };
}

async function fetchWithTimeout(url: string, init: RequestInit) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw new GeminiSearchError("GEMINI_TIMEOUT", "Gemini request timed out", { stage: "fetch" });
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export async function probeGemini(apiKey: string): Promise<GeminiProbe> {
  const response = await fetchWithTimeout(INTERACTIONS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({ model: GEMINI_MODEL, input: "Reply exactly: OK", store: false }),
  });
  const rawBody = await response.text();
  const { apiStatus } = safeGoogleError(rawBody);
  return { ok: response.ok, model: GEMINI_MODEL, httpStatus: response.status, ...(response.ok ? {} : { apiStatus }) };
}

export async function searchTrip(input: TripInput, apiKey: string): Promise<SearchCatalog> {
  let response: Response;
  try {
    response = await fetchWithTimeout(INTERACTIONS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({ model: GEMINI_MODEL, input: promptFor(input), tools: [{ type: "google_search" }], generation_config: { thinking_level: "low" }, store: false }),
    });
  } catch (error) {
    if (error instanceof GeminiSearchError) throw error;
    throw new GeminiSearchError("GEMINI_HTTP", "Could not reach Gemini", { stage: "interaction_fetch", name: error instanceof Error ? error.name : "unknown" });
  }

  const rawBody = await response.text();
  if (!response.ok) {
    const google = safeGoogleError(rawBody);
    throw new GeminiSearchError(classifyHttp(response.status, rawBody), "Gemini interaction failed", {
      stage: "interaction_http", httpStatus: response.status, apiStatus: google.apiStatus, apiMessage: google.apiMessage,
    });
  }

  let payload: InteractionResponse;
  try { payload = JSON.parse(rawBody) as InteractionResponse; }
  catch { throw new GeminiSearchError("GEMINI_RESPONSE", "Gemini returned invalid JSON transport", { stage: "interaction_parse", responsePreview: rawBody.slice(0, 240) }); }

  const flights: FlightCandidate[] = [];
  const makkahHotels: HotelCandidate[] = [];
  const madinahHotels: HotelCandidate[] = [];
  const searchQueries: string[] = [];
  let modelBlocks = 0;

  for (const step of payload.steps ?? []) {
    if (step.type === "google_search_call") {
      for (const query of step.arguments?.queries ?? []) if (typeof query === "string" && query.trim()) searchQueries.push(query.trim());
      continue;
    }
    if (step.type !== "model_output") continue;
    for (const block of step.content ?? []) {
      if (block.type !== "text" || !block.text?.trim()) continue;
      modelBlocks += 1;
      parseTextBlock(block, flights, makkahHotels, madinahHotels);
    }
  }

  if (!modelBlocks) throw new GeminiSearchError("GEMINI_RESPONSE", "Gemini returned no model output", { stage: "interaction_output", interactionStatus: payload.status ?? "unknown", interactionId: payload.id ?? "unknown" });
  const parsed = validateCatalog(input, { flights, makkahHotels, madinahHotels });
  if (!parsed.flights.length || !parsed.makkahHotels.length || !parsed.madinahHotels.length) {
    throw new GeminiSearchError("NO_VERIFIED_RESULTS", "Grounded search returned incomplete verified candidates", {
      stage: "evidence_validation", flights: parsed.flights.length, makkah: parsed.makkahHotels.length, madinah: parsed.madinahHotels.length,
      rawFlights: flights.length, rawMakkah: makkahHotels.length, rawMadinah: madinahHotels.length, interactionId: payload.id ?? "unknown",
    });
  }
  return { originCode: originCode(input.from), ...parsed, searchQueries: [...new Set(searchQueries)] };
}
