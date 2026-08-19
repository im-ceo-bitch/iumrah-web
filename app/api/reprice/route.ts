import { NextResponse } from "next/server";
import type { PlanId, RepriceRequest, SearchCatalog } from "@/lib/domain";
import { isTripInput } from "@/lib/domain";
import { repricePlans } from "@/lib/package-engine";

const PLAN_IDS: PlanId[] = ["economy", "standard", "comfort", "luxury"];

function isCatalog(value: unknown): value is SearchCatalog {
  if (!value || typeof value !== "object") return false;
  const catalog = value as Partial<SearchCatalog>;
  return (
    typeof catalog.originCode === "string" &&
    Array.isArray(catalog.flights) && catalog.flights.length > 0 &&
    Array.isArray(catalog.makkahHotels) && catalog.makkahHotels.length > 0 &&
    Array.isArray(catalog.madinahHotels) &&
    Array.isArray(catalog.searchQueries)
  );
}

function isRequest(value: unknown): value is RepriceRequest {
  if (!value || typeof value !== "object") return false;
  const request = value as Partial<RepriceRequest>;
  if (!isTripInput(request.input) || !isCatalog(request.catalog) || !request.plans) return false;

  return PLAN_IDS.every((id) => {
    const plan = request.plans?.[id];
    const selection = plan?.selection;
    const customization = plan?.customization;
    if (!selection || !customization) return false;
    return (
      typeof selection.flightId === "string" &&
      typeof selection.makkahHotelId === "string" &&
      (selection.madinahHotelId === null || typeof selection.madinahHotelId === "string") &&
      typeof customization.accompaniment === "boolean" &&
      (customization.guideMeetingPoint === "airport" || customization.guideMeetingPoint === "hotel") &&
      typeof customization.ziyaratMakkah === "boolean" &&
      typeof customization.ziyaratMadinah === "boolean" &&
      typeof customization.meals === "boolean" &&
      typeof customization.esim === "boolean"
    );
  });
}

function selectionsExist(request: RepriceRequest) {
  const flightIds = new Set(request.catalog.flights.map((item) => item.id));
  const makkahIds = new Set(request.catalog.makkahHotels.map((item) => item.id));
  const madinahIds = new Set(request.catalog.madinahHotels.map((item) => item.id));

  return PLAN_IDS.every((id) => {
    const selection = request.plans[id].selection;
    return (
      flightIds.has(selection.flightId) &&
      makkahIds.has(selection.makkahHotelId) &&
      (!request.input.includeMadinah || Boolean(selection.madinahHotelId && madinahIds.has(selection.madinahHotelId)))
    );
  });
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!isRequest(body) || !selectionsExist(body)) {
      return NextResponse.json({ error: "INVALID_REPRICE_INPUT" }, { status: 400 });
    }

    const plans = repricePlans(body.input, body.catalog, body.plans);
    return NextResponse.json({ plans }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("iumrah.reprice.failed", {
      name: error instanceof Error ? error.name : "unknown",
      message: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json({ error: "REPRICE_FAILED" }, { status: 500 });
  }
}
