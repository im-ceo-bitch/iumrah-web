import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { GeminiSearchError, DEFAULT_GEMINI_MODEL, searchVerifiedCandidateCatalog } from "@/lib/gemini-search";
import { generateJourney, type TripInput } from "@/lib/package-engine";
import type { HotelPreference } from "@/lib/packages";

const hotelPreferences: HotelPreference[] = ["any", "4+", "5"];
const freeGroundedModels = new Set(["gemini-2.5-flash", "gemini-2.5-flash-lite"]);

type SearchEnv = {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
};

function isIntegerInRange(value: unknown, min: number, max: number) {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}

function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isTripInput(value: unknown): value is TripInput {
  if (!value || typeof value !== "object") return false;
  const input = value as Partial<TripInput>;
  const travelers = input.travelers;

  return (
    typeof input.from === "string" &&
    input.from.trim().length >= 2 &&
    input.from.trim().length <= 80 &&
    isIsoDate(input.startDate) &&
    isIsoDate(input.endDate) &&
    input.endDate > input.startDate &&
    (input.flexibleDays === 0 || input.flexibleDays === 1 || input.flexibleDays === 2) &&
    hotelPreferences.includes(input.hotelPreference as HotelPreference) &&
    Boolean(travelers) &&
    isIntegerInRange(travelers?.adults, 1, 12) &&
    isIntegerInRange(travelers?.children, 0, 8) &&
    isIntegerInRange(travelers?.infants, 0, 4) &&
    isIntegerInRange(travelers?.rooms, 1, 6)
  );
}

function serverSearchEnv(): SearchEnv {
  let cloudflareEnv: SearchEnv = {};

  try {
    cloudflareEnv = getCloudflareContext().env as unknown as SearchEnv;
  } catch {
    // `next dev` can run without Cloudflare bindings; process.env is the local fallback.
  }

  return {
    GEMINI_API_KEY: cloudflareEnv.GEMINI_API_KEY ?? process.env.GEMINI_API_KEY,
    GEMINI_MODEL: cloudflareEnv.GEMINI_MODEL ?? process.env.GEMINI_MODEL,
  };
}

function resolveSearchModel(value?: string) {
  const requested = value?.trim();
  if (!requested) return DEFAULT_GEMINI_MODEL;
  if (freeGroundedModels.has(requested)) return requested;

  console.warn("iumrah.gemini.model_overridden", {
    requested,
    selected: DEFAULT_GEMINI_MODEL,
    reason: "free_grounded_search_mode",
  });
  return DEFAULT_GEMINI_MODEL;
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    if (!isTripInput(body)) {
      return NextResponse.json({ error: "INVALID_TRIP_INPUT" }, { status: 400 });
    }

    const input: TripInput = { ...body, from: body.from.trim() };
    const env = serverSearchEnv();
    const apiKey = env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json(
        { error: "SEARCH_NOT_CONFIGURED" },
        { status: 503, headers: { "Cache-Control": "no-store, max-age=0" } },
      );
    }

    const model = resolveSearchModel(env.GEMINI_MODEL);
    const { catalog, meta } = await searchVerifiedCandidateCatalog(input, apiKey, model);
    const journey = generateJourney(input, catalog, meta);

    return NextResponse.json(
      { journey },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } },
    );
  } catch (error) {
    if (error instanceof GeminiSearchError) {
      const statusByCode: Record<GeminiSearchError["code"], number> = {
        GEMINI_UNAVAILABLE: 503,
        GEMINI_FAILED: 502,
        GEMINI_AUTH_FAILED: 502,
        GEMINI_RATE_LIMITED: 429,
        GEMINI_TIMEOUT: 504,
        GROUNDING_BILLING_REQUIRED: 402,
        INSUFFICIENT_EVIDENCE: 422,
      };

      console.error("iumrah.generate.search_failed", { code: error.code, message: error.message, ...error.details });
      return NextResponse.json(
        { error: error.code },
        { status: statusByCode[error.code], headers: { "Cache-Control": "no-store, max-age=0" } },
      );
    }

    console.error("iumrah.generate.unexpected_failure", {
      error: error instanceof Error ? error.name : "unknown",
    });
    return NextResponse.json(
      { error: "GENERATION_FAILED" },
      { status: 500, headers: { "Cache-Control": "no-store, max-age=0" } },
    );
  }
}
