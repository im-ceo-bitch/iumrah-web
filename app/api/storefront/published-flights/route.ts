import { NextRequest, NextResponse } from "next/server";
import { loadPublishedFlights } from "@/lib/published-flights";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  const origin = (request.nextUrl.searchParams.get("origin") ?? "TAS").toUpperCase();
  if (!/^[A-Z]{3}$/.test(origin)) return NextResponse.json({ ok: false }, { status: 400 });
  try {
    const recommendations = await loadPublishedFlights(origin);
    // The existing Web selector can select standalone legs. Do not offer dates
    // from a complete-only itinerary that that selector cannot actually select.
    const options = recommendations.filter(item => !item.inbound && ["outbound", "return"].includes(item.journeyRole ?? "")).map(item => ({ id: item.id, outbound: { origin: item.outbound.origin, destination: item.outbound.destination, departure_at: item.outbound.departure_at, stops: item.outbound.stops, cabin_class: item.outbound.cabin_class } }));
    return NextResponse.json({ ok: true, options }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ ok: false, error: "PUBLISHED_FLIGHTS_UNAVAILABLE" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
