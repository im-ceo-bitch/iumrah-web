import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { isTripInput, type GenerateRequest, type PackageCustomization, type TripInput } from "@/lib/domain";
import { GEMINI_MODEL, probeGemini, searchTrip } from "@/lib/gemini";
import { generateJourney } from "@/lib/package-engine";
import { numberOfNights, outboundAirport } from "@/lib/trip-utils";
import { probeTavily } from "@/lib/tavily";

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
    // Local Next.js uses process.env only.
  }

  return {
    gemini: processGemini ?? cloudflareGemini,
    tavily: processTavily ?? cloudflareTavily,
  };
}

export async function GET() {
  const { gemini, tavily } = secrets();
  const [geminiProbe, searchProbe] = await Promise.all([
    gemini ? probeGemini(gemini).catch(() => ({ ok: false, model: GEMINI_MODEL, httpStatus: 0 })) : Promise.resolve({ ok: false, model: GEMINI_MODEL, httpStatus: 0 }),
    probeTavily(tavily),
  ]);

  return NextResponse.json(
    {
      ready: true,
      mode: geminiProbe.ok && searchProbe.ok ? "public-search" : "estimate-fallback",
      model: GEMINI_MODEL,
      gemini: geminiProbe,
      search: searchProbe,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  try {
    const body: unknown = await request.json();
    const wrapped = body && typeof body === "object" && "input" in body ? body as Partial<GenerateRequest> : null;
    const rawInput = wrapped?.input ?? body;
    if (!isTripInput(rawInput)) {
      return NextResponse.json({ error: "INVALID_INPUT", requestId }, { status: 400 });
    }

    const input: TripInput = { ...rawInput, from: rawInput.from.trim(), originCode: rawInput.originCode?.trim().toUpperCase() };
    if (input.originCode && input.originCode === outboundAirport(input)) {
      return NextResponse.json({ error: "SAME_AIRPORT", requestId }, { status: 400 });
    }
    const customization = wrapped?.customization as PackageCustomization | undefined;
    if (customization && (
      typeof customization.accompaniment !== "boolean" ||
      (customization.guideMeetingPoint !== "airport" && customization.guideMeetingPoint !== "hotel") ||
      typeof customization.ziyaratMakkah !== "boolean" ||
      typeof customization.ziyaratMadinah !== "boolean" ||
      typeof customization.meals !== "boolean" ||
      typeof customization.esim !== "boolean"
    )) {
      return NextResponse.json({ error: "INVALID_CUSTOMIZATION", requestId }, { status: 400 });
    }
    if (numberOfNights(input.startDate, input.endDate) < 3) {
      return NextResponse.json({ error: "TRIP_TOO_SHORT", requestId }, { status: 400 });
    }

    const { gemini, tavily } = secrets();
    const catalog = await searchTrip(input, gemini, tavily);
    const journey = generateJourney(input, catalog, customization);

    console.info("iumrah.generate.success", {
      requestId,
      pricingMode: catalog.pricingMode,
      flights: catalog.flights.length,
      makkah: catalog.makkahHotels.length,
      madinah: catalog.madinahHotels.length,
      searches: catalog.searchQueries.length,
    });

    return NextResponse.json({ journey, requestId }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("iumrah.generate.unexpected", {
      requestId,
      name: error instanceof Error ? error.name : "unknown",
      message: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json(
      { error: "GENERATION_FAILED", requestId },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
