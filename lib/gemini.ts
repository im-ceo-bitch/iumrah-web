import type { Currency, FlightCandidate, HotelCandidate, SearchCatalog, SourceEvidence, TripInput } from "@/lib/domain";
import { splitStay } from "@/lib/package-engine";

const MODEL = "gemini-2.5-flash";
const API_ROOT = "https://generativelanguage.googleapis.com/v1beta/models";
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

type GroundingChunk = { web?: { uri?: string; title?: string } };
type GroundingSupport = {
  segment?: { startIndex?: number; endIndex?: number; text?: string };
  groundingChunkIndices?: number[];
};
type GeminiResponse = {
  candidates?: Array<{
    finishReason?: string;
    content?: { parts?: Array<{ text?: string }> };
    groundingMetadata?: {
      webSearchQueries?: string[];
      groundingChunks?: GroundingChunk[];
      groundingSupports?: GroundingSupport[];
    };
  }>;
  promptFeedback?: { blockReason?: string };
  error?: { code?: number; message?: string; status?: string };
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

  return `You are the live public-web research layer for iumrah. Search Google for CURRENT PUBLICLY VISIBLE PRICES only. Do not estimate, invent, infer, average, or calculate missing prices.

Trip:
- Origin city: ${input.from} (${origin})
- Outbound: ${origin} to JED on ${input.startDate}
- Return: MED to ${origin} on ${input.endDate}
- Makkah hotel stay: ${stay.makkahCheckIn} to ${stay.makkahCheckOut}
- Madinah hotel stay: ${stay.madinahCheckIn} to ${stay.madinahCheckOut}
- Rooms: ${input.travelers.rooms}
- Hotel preference: ${hotelRule}

For Uzbekistan origins, explicitly search Uzbekistan Airways, Centrum Air, Qanot Sharq, Air Samarkand and other carriers serving the route.
For hotels, search official hotel pages and reputable public booking pages. Prefer prices shown in USD or SAR.

Return ONLY candidate lines. No markdown. No explanation.
Each line must be directly supported by the Google Search result(s) for the price shown. Omit a candidate if you cannot find a public price for the exact requested date(s).
Maximum 3 candidates per category.

Exact formats:
FLIGHT|airline|outboundOrigin|outboundDestination|outboundDate|outboundPrice|USD_or_SAR|returnOrigin|returnDestination|returnDate|returnPrice|USD_or_SAR|outboundStops|returnStops
MAKKAH|hotelName|stars|rating_or_0|distanceMeters_or_0|checkIn|checkOut|totalStayPrice|USD_or_SAR
MADINAH|hotelName|stars|rating_or_0|distanceMeters_or_0|checkIn|checkOut|totalStayPrice|USD_or_SAR

Important: hotel price is TOTAL STAY PRICE for ONE ROOM across the requested city stay, not a nightly price. Flight prices are per adult for each leg. Only USD or SAR. Search first, then output only supported lines.`;
}

function classifyHttp(status: number, body: string): GeminiErrorCode {
  const text = body.toLowerCase();
  if (status === 401 || status === 403) return "GEMINI_AUTH";
  if (status === 429) return "GEMINI_RATE_LIMIT";
  if (/(billing|paid tier|payment|required.*billing|grounding.*not available)/i.test(text)) return "GEMINI_BILLING";
  return "GEMINI_HTTP";
}

function asCurrency(value: string): Currency | null {
  return value === "USD" || value === "SAR" ? value : null;
}

function finite(value: string) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function sourceTitle(url: string, fallback?: string) {
  if (fallback?.trim()) return fallback.trim();
  try { return new URL(url).hostname; } catch { return "Public source"; }
}

function evidenceForRange(
  lineStart: number,
  lineEnd: number,
  supports: GroundingSupport[],
  chunks: GroundingChunk[],
): SourceEvidence[] {
  const found = new Map<string, SourceEvidence>();
  for (const support of supports) {
    const start = support.segment?.startIndex ?? -1;
    const end = support.segment?.endIndex ?? -1;
    const overlaps = start < lineEnd && end > lineStart;
    if (!overlaps) continue;
    for (const index of support.groundingChunkIndices ?? []) {
      const web = chunks[index]?.web;
      if (!web?.uri) continue;
      found.set(web.uri, {
        url: web.uri,
        title: sourceTitle(web.uri, web.title),
        observedAt: new Date().toISOString(),
      });
    }
  }
  return [...found.values()];
}

function parseCandidates(text: string, supports: GroundingSupport[], chunks: GroundingChunk[]) {
  const flights: FlightCandidate[] = [];
  const makkahHotels: HotelCandidate[] = [];
  const madinahHotels: HotelCandidate[] = [];

  let cursor = 0;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    const start = text.indexOf(rawLine, cursor);
    const end = start + rawLine.length;
    cursor = Math.max(end + 1, cursor);
    if (!line) continue;

    const parts = line.split("|").map((item) => item.trim());
    const evidence = evidenceForRange(start, end, supports, chunks);
    if (evidence.length === 0) continue;

    if (parts[0] === "FLIGHT" && parts.length === 14) {
      const outboundPrice = finite(parts[5]);
      const outboundCurrency = asCurrency(parts[6]);
      const returnPrice = finite(parts[10]);
      const returnCurrency = asCurrency(parts[11]);
      const outboundStops = finite(parts[12]);
      const returnStops = finite(parts[13]);
      if (!outboundPrice || !returnPrice || !outboundCurrency || !returnCurrency || outboundStops === null || returnStops === null) continue;
      flights.push({
        id: `flight-${flights.length + 1}`,
        airline: parts[1],
        outboundOrigin: parts[2],
        outboundDestination: parts[3],
        outboundDate: parts[4],
        outboundPrice,
        outboundCurrency,
        returnOrigin: parts[7],
        returnDestination: parts[8],
        returnDate: parts[9],
        returnPrice,
        returnCurrency,
        outboundStops: Math.max(0, Math.round(outboundStops)),
        returnStops: Math.max(0, Math.round(returnStops)),
        evidence,
      });
      continue;
    }

    if ((parts[0] === "MAKKAH" || parts[0] === "MADINAH") && parts.length === 9) {
      const stars = finite(parts[2]);
      const rating = finite(parts[3]);
      const distance = finite(parts[4]);
      const totalPrice = finite(parts[7]);
      const currency = asCurrency(parts[8]);
      if (!stars || stars < 3 || stars > 5 || !totalPrice || !currency) continue;
      const target = parts[0] === "MAKKAH" ? makkahHotels : madinahHotels;
      target.push({
        id: `${parts[0].toLowerCase()}-${target.length + 1}`,
        city: parts[0] === "MAKKAH" ? "makkah" : "madinah",
        name: parts[1],
        stars: Math.round(stars) as 3 | 4 | 5,
        rating: rating && rating > 0 ? rating : null,
        distanceMeters: distance && distance > 0 ? Math.round(distance) : null,
        checkIn: parts[5],
        checkOut: parts[6],
        totalPrice,
        currency,
        evidence,
      });
    }
  }

  return { flights, makkahHotels, madinahHotels };
}

function validateCatalog(input: TripInput, parsed: ReturnType<typeof parseCandidates>) {
  const origin = originCode(input.from);
  const stay = splitStay(input);
  const minimumStars = input.hotelPreference === "5" ? 5 : input.hotelPreference === "4+" ? 4 : 3;

  const flights = parsed.flights.filter((item) =>
    item.outboundOrigin.toUpperCase() === origin &&
    item.outboundDestination.toUpperCase() === "JED" &&
    item.outboundDate === input.startDate &&
    item.returnOrigin.toUpperCase() === "MED" &&
    item.returnDestination.toUpperCase() === origin &&
    item.returnDate === input.endDate,
  );

  const makkahHotels = parsed.makkahHotels.filter((item) =>
    item.stars >= minimumStars &&
    item.checkIn === stay.makkahCheckIn &&
    item.checkOut === stay.makkahCheckOut,
  );

  const madinahHotels = parsed.madinahHotels.filter((item) =>
    item.stars >= minimumStars &&
    item.checkIn === stay.madinahCheckIn &&
    item.checkOut === stay.madinahCheckOut,
  );

  return { flights, makkahHotels, madinahHotels };
}

export async function searchTrip(input: TripInput, apiKey: string): Promise<SearchCatalog> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_ROOT}/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: promptFor(input) }] }],
        tools: [{ google_search: {} }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 4096,
          thinkingConfig: { thinkingBudget: 0 },
        },
      }),
    });

    const rawBody = await response.text();
    if (!response.ok) {
      throw new GeminiSearchError(classifyHttp(response.status, rawBody), "Gemini request failed", {
        httpStatus: response.status,
        response: rawBody.slice(0, 900),
      });
    }

    let payload: GeminiResponse;
    try {
      payload = JSON.parse(rawBody) as GeminiResponse;
    } catch {
      throw new GeminiSearchError("GEMINI_RESPONSE", "Gemini returned invalid JSON transport", { response: rawBody.slice(0, 500) });
    }

    const candidate = payload.candidates?.[0];
    const text = (candidate?.content?.parts ?? []).map((part) => part.text ?? "").join("\n").trim();
    const metadata = candidate?.groundingMetadata;
    if (!text || !metadata) {
      throw new GeminiSearchError("GEMINI_RESPONSE", "Gemini returned no grounded content", {
        finishReason: candidate?.finishReason ?? "unknown",
        blockReason: payload.promptFeedback?.blockReason ?? "none",
      });
    }

    const parsed = validateCatalog(input, parseCandidates(text, metadata.groundingSupports ?? [], metadata.groundingChunks ?? []));
    if (!parsed.flights.length || !parsed.makkahHotels.length || !parsed.madinahHotels.length) {
      throw new GeminiSearchError("NO_VERIFIED_RESULTS", "Search did not return enough directly supported candidates", {
        flights: parsed.flights.length,
        makkah: parsed.makkahHotels.length,
        madinah: parsed.madinahHotels.length,
        output: text.slice(0, 900),
      });
    }

    return {
      originCode: originCode(input.from),
      ...parsed,
      searchQueries: metadata.webSearchQueries ?? [],
    };
  } catch (error) {
    if (error instanceof GeminiSearchError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new GeminiSearchError("GEMINI_TIMEOUT", "Gemini search timed out");
    }
    throw new GeminiSearchError("GEMINI_HTTP", "Unexpected Gemini search failure", {
      name: error instanceof Error ? error.name : "unknown",
    });
  } finally {
    clearTimeout(timeout);
  }
}
