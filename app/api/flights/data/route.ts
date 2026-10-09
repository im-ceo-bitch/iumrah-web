import { NextRequest, NextResponse } from "next/server";

/** Same authenticated-backend-owned Aviasales Data API used by the native app.
 * No Aviasales / Travelpayouts secret is ever sent to the browser.
 */
export const dynamic = "force-dynamic";
const BASE = "https://iumrah.app";
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const origin = (sp.get("origin") ?? "").trim().toUpperCase();
  const destination = (sp.get("destination") ?? "").trim().toUpperCase();
  const view = sp.get("view") ?? "offers";
  const departure = sp.get("departure") ?? "";
  const arrivalReturn = sp.get("return") ?? "";
  if (!/^[A-Z]{3}$/.test(origin) || !/^[A-Z]{3}$/.test(destination) || origin === destination || !["offers", "direct", "calendar"].includes(view) || !/^\d{4}-\d{2}(?:-\d{2})?$/.test(departure) || (arrivalReturn && !/^\d{4}-\d{2}-\d{2}$/.test(arrivalReturn))) {
    return NextResponse.json({ ok: false, error: "INVALID_FLIGHT_SEARCH" }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  const params = new URLSearchParams({ view, origin, destination, departure, currency: "usd" });
  if (view === "calendar") params.set("direct", sp.get("direct") === "true" ? "true" : "false");
  else {
    if (arrivalReturn) params.set("return", arrivalReturn);
    if (sp.get("fresh") === "1") params.set("fresh", "1");
    params.set("limit", String(Math.max(1, Math.min(100, Number(sp.get("limit") ?? 100) || 100))));
  }
  try {
    const upstream = await fetch(`${BASE}/api/package/flights/data?${params}`, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(16000), cache: "no-store" });
    const payload = await upstream.text();
    const contentType = upstream.headers.get("content-type") ?? "";
    if (!contentType.includes("json")) throw new Error(`PackageEngine returned ${upstream.status} without JSON`);
    return new NextResponse(payload, { status: upstream.status, headers: { "content-type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[flights-data] upstream unavailable", error instanceof Error ? error.message : error);
    return NextResponse.json({ ok: false, error: "FLIGHTS_UNAVAILABLE" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
