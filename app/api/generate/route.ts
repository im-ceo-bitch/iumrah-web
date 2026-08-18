import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { isTripInput, type TripInput } from "@/lib/domain";
import { GeminiSearchError, searchTrip } from "@/lib/gemini";
import { generateJourney, numberOfNights } from "@/lib/package-engine";

type Env = { GEMINI_API_KEY?: string };

function apiKey() {
  try {
    const env = getCloudflareContext().env as unknown as Env;
    return env.GEMINI_API_KEY?.trim() || process.env.GEMINI_API_KEY?.trim();
  } catch {
    return process.env.GEMINI_API_KEY?.trim();
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!isTripInput(body)) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    const input: TripInput = { ...body, from: body.from.trim() };
    if (numberOfNights(input.startDate, input.endDate) < 3) {
      return NextResponse.json({ error: "TRIP_TOO_SHORT" }, { status: 400 });
    }

    const key = apiKey();
    if (!key) return NextResponse.json({ error: "GEMINI_NOT_CONFIGURED" }, { status: 503 });

    const catalog = await searchTrip(input, key);
    const journey = generateJourney(input, catalog);
    return NextResponse.json({ journey }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof GeminiSearchError) {
      const status = error.code === "GEMINI_RATE_LIMIT" ? 429 : error.code === "NO_VERIFIED_RESULTS" ? 422 : error.code === "GEMINI_TIMEOUT" ? 504 : 502;
      console.error("iumrah.generate.failed", { code: error.code, message: error.message, ...error.detail });
      return NextResponse.json({ error: error.code }, { status, headers: { "Cache-Control": "no-store" } });
    }
    console.error("iumrah.generate.unexpected", { name: error instanceof Error ? error.name : "unknown" });
    return NextResponse.json({ error: "GENERATION_FAILED" }, { status: 500 });
  }
}
