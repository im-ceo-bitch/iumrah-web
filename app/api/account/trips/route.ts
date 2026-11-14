import { accountAuthedUpstream, jsonPayload } from "@/lib/iumrah-account";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const headers = { "cache-control": "private, no-store" };
  try {
    const upstream = await accountAuthedUpstream(request, "/api/catalog/hotels/client/trips");
    if (!upstream) return Response.json({ error: "UNAUTHORIZED" }, { status: 401, headers });
    if (!upstream.ok) return Response.json({ error: "TRIPS_UNAVAILABLE" }, { status: upstream.status, headers });
    const data = await jsonPayload(upstream) as { trips?: Array<Record<string, unknown>> };
    if (!Array.isArray(data.trips)) return Response.json({ error: "INVALID_TRIPS" }, { status: 502, headers });
    const trips = data.trips.map(t => ({ bookingID: t.bookingID, bookingDisplayNumber: t.bookingDisplayNumber, bookingNumber: t.bookingNumber, status: t.status, startDate: t.startDate, endDate: t.endDate, pilgrimID: t.pilgrimID }));
    return Response.json({ ok: true, trips }, { headers });
  } catch { return Response.json({ error: "BACKEND_UNAVAILABLE" }, { status: 503, headers }); }
}
