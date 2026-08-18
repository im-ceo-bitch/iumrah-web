import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { isTripInput, type TripInput } from "@/lib/domain";
import { GeminiSearchError, GEMINI_MODEL, probeGemini, searchTrip } from "@/lib/gemini";
import { generateJourney, numberOfNights } from "@/lib/package-engine";

type Env = { GEMINI_API_KEY?: string };

function normalizeSecret(value?: string) {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  if (trimmed.length > 1 && ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'")))) return trimmed.slice(1, -1).trim();
  return trimmed;
}

function apiKey() {
  const processKey = normalizeSecret(process.env.GEMINI_API_KEY);
  if (processKey) return processKey;
  try {
    const cloudflareEnv = getCloudflareContext().env as unknown as Env;
    return normalizeSecret(cloudflareEnv.GEMINI_API_KEY);
  } catch {
    return undefined;
  }
}

function safeDiagnostic(error: GeminiSearchError, requestId: string) {
  const allowed = ["stage", "httpStatus", "apiStatus", "interactionStatus", "flights", "makkah", "madinah"] as const;
  const diagnostic: Record<string, string | number | boolean | null> = { requestId };
  for (const key of allowed) {
    const value = error.detail[key];
    if (value !== undefined) diagnostic[key] = value;
  }
  return diagnostic;
}

export async function GET() {
  const key = apiKey();
  if (!key) return NextResponse.json({ configured: false, model: GEMINI_MODEL, error: "GEMINI_NOT_CONFIGURED" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  try {
    const probe = await probeGemini(key);
    return NextResponse.json({ configured: true, ...probe }, { status: probe.ok ? 200 : 502, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ configured: true, model: GEMINI_MODEL, ok: false, error: error instanceof GeminiSearchError ? error.code : "GEMINI_HTTP" }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  try {
    const body: unknown = await request.json();
    if (!isTripInput(body)) return NextResponse.json({ error: "INVALID_INPUT", requestId }, { status: 400 });
    const input: TripInput = { ...body, from: body.from.trim() };
    if (numberOfNights(input.startDate, input.endDate) < 3) return NextResponse.json({ error: "TRIP_TOO_SHORT", requestId }, { status: 400 });
    const key = apiKey();
    if (!key) {
      console.error("iumrah.generate.not_configured", { requestId });
      return NextResponse.json({ error: "GEMINI_NOT_CONFIGURED", requestId }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }
    const catalog = await searchTrip(input, key);
    const journey = generateJourney(input, catalog);
    console.info("iumrah.generate.success", { requestId, flights: catalog.flights.length, makkah: catalog.makkahHotels.length, madinah: catalog.madinahHotels.length, searches: catalog.searchQueries.length });
    return NextResponse.json({ journey, requestId }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof GeminiSearchError) {
      const statusByCode: Record<GeminiSearchError["code"], number> = { GEMINI_AUTH: 502, GEMINI_RATE_LIMIT: 429, GEMINI_BILLING: 402, GEMINI_TIMEOUT: 504, GEMINI_HTTP: 502, GEMINI_RESPONSE: 502, NO_VERIFIED_RESULTS: 422 };
      const diagnostic = safeDiagnostic(error, requestId);
      console.error("iumrah.generate.failed", { requestId, code: error.code, message: error.message, ...error.detail });
      return NextResponse.json({ error: error.code, diagnostic }, { status: statusByCode[error.code], headers: { "Cache-Control": "no-store" } });
    }
    console.error("iumrah.generate.unexpected", { requestId, name: error instanceof Error ? error.name : "unknown" });
    return NextResponse.json({ error: "GENERATION_FAILED", requestId }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
