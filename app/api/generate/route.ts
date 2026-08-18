import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { isTripInput, type TripInput } from "@/lib/domain";
import { GeminiSearchError, GEMINI_MODEL, probeGemini, searchTrip } from "@/lib/gemini";
import { generateJourney, numberOfNights } from "@/lib/package-engine";
import { probeTavily, TavilySearchError } from "@/lib/tavily";

type Env = {
  GEMINI_API_KEY?: string;
  TAVILY_API_KEY?: string;
};

function normalizeSecret(value?: string) {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  if (trimmed.length > 1 && ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'")))) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function secrets() {
  const processGemini = normalizeSecret(process.env.GEMINI_API_KEY);
  const processTavily = normalizeSecret(process.env.TAVILY_API_KEY);
  let cloudflareGemini: string | undefined;
  let cloudflareTavily: string | undefined;

  try {
    const cloudflareEnv = getCloudflareContext().env as unknown as Env;
    cloudflareGemini = normalizeSecret(cloudflareEnv.GEMINI_API_KEY);
    cloudflareTavily = normalizeSecret(cloudflareEnv.TAVILY_API_KEY);
  } catch {
    // Local Next.js without the Cloudflare runtime uses process.env only.
  }

  return {
    gemini: processGemini ?? cloudflareGemini,
    tavily: processTavily ?? cloudflareTavily,
  };
}

function safeGeminiDiagnostic(error: GeminiSearchError, requestId: string) {
  const allowed = ["stage", "httpStatus", "apiStatus", "flights", "makkah", "madinah", "sourceCount", "searchCount", "tavilyCredits"] as const;
  const diagnostic: Record<string, string | number | boolean | null> = { requestId };
  for (const key of allowed) {
    const value = error.detail[key];
    if (value !== undefined) diagnostic[key] = value;
  }
  return diagnostic;
}

function safeTavilyDiagnostic(error: TavilySearchError, requestId: string) {
  const allowed = ["stage", "kind", "httpStatus"] as const;
  const diagnostic: Record<string, string | number | boolean | null> = { requestId };
  for (const key of allowed) {
    const value = error.detail[key];
    if (value !== undefined) diagnostic[key] = value;
  }
  return diagnostic;
}

export async function GET() {
  const { gemini, tavily } = secrets();
  if (!gemini) {
    return NextResponse.json(
      { configured: false, model: GEMINI_MODEL, error: "GEMINI_NOT_CONFIGURED", searchMode: tavily ? "api-key" : "keyless" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const [geminiProbe, tavilyProbe] = await Promise.all([probeGemini(gemini), probeTavily(tavily)]);
    const ok = geminiProbe.ok && tavilyProbe.ok;
    return NextResponse.json(
      {
        configured: true,
        ok,
        model: GEMINI_MODEL,
        gemini: geminiProbe,
        search: tavilyProbe,
      },
      { status: ok ? 200 : 502, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const code = error instanceof GeminiSearchError
      ? error.code
      : error instanceof TavilySearchError
        ? error.code
        : "GENERATION_FAILED";
    return NextResponse.json(
      { configured: true, model: GEMINI_MODEL, ok: false, error: code },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  try {
    const body: unknown = await request.json();
    if (!isTripInput(body)) return NextResponse.json({ error: "INVALID_INPUT", requestId }, { status: 400 });

    const input: TripInput = { ...body, from: body.from.trim() };
    if (numberOfNights(input.startDate, input.endDate) < 3) {
      return NextResponse.json({ error: "TRIP_TOO_SHORT", requestId }, { status: 400 });
    }

    const { gemini, tavily } = secrets();
    if (!gemini) {
      console.error("iumrah.generate.not_configured", { requestId, missing: "GEMINI_API_KEY" });
      return NextResponse.json(
        { error: "GEMINI_NOT_CONFIGURED", requestId },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }

    const catalog = await searchTrip(input, gemini, tavily);
    const journey = generateJourney(input, catalog);
    console.info("iumrah.generate.success", {
      requestId,
      flights: catalog.flights.length,
      makkah: catalog.makkahHotels.length,
      madinah: catalog.madinahHotels.length,
      searches: catalog.searchQueries.length,
      searchMode: tavily ? "tavily-api-key" : "tavily-keyless",
    });
    return NextResponse.json({ journey, requestId }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof TavilySearchError) {
      const statusByCode: Record<TavilySearchError["code"], number> = {
        TAVILY_AUTH: 502,
        TAVILY_RATE_LIMIT: 429,
        TAVILY_LIMIT: 429,
        TAVILY_TIMEOUT: 504,
        TAVILY_HTTP: 502,
        TAVILY_RESPONSE: 502,
      };
      const diagnostic = safeTavilyDiagnostic(error, requestId);
      console.error("iumrah.generate.search_failed", { requestId, code: error.code, message: error.message, ...error.detail });
      return NextResponse.json(
        { error: error.code, diagnostic },
        { status: statusByCode[error.code], headers: { "Cache-Control": "no-store" } },
      );
    }

    if (error instanceof GeminiSearchError) {
      const statusByCode: Record<GeminiSearchError["code"], number> = {
        GEMINI_AUTH: 502,
        GEMINI_RATE_LIMIT: 429,
        GEMINI_BILLING: 402,
        GEMINI_TIMEOUT: 504,
        GEMINI_HTTP: 502,
        GEMINI_RESPONSE: 502,
        NO_VERIFIED_RESULTS: 422,
      };
      const diagnostic = safeGeminiDiagnostic(error, requestId);
      console.error("iumrah.generate.parser_failed", { requestId, code: error.code, message: error.message, ...error.detail });
      return NextResponse.json(
        { error: error.code, diagnostic },
        { status: statusByCode[error.code], headers: { "Cache-Control": "no-store" } },
      );
    }

    console.error("iumrah.generate.unexpected", { requestId, name: error instanceof Error ? error.name : "unknown" });
    return NextResponse.json(
      { error: "GENERATION_FAILED", requestId },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
