import { accountAuthedUpstream, accountToken, jsonPayload } from "@/lib/iumrah-account";
export const dynamic = "force-dynamic";
const headers = { "cache-control": "private, no-store" };
export async function POST(request: Request) {
  if (!accountToken(request)) return Response.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401, headers });
  const body = await request.json().catch(() => null) as { bookingID?: unknown } | null;
  const id = typeof body?.bookingID === "string" ? body.bookingID : "";
  const token = request.headers.get("x-booking-token") ?? "";
  if (!/^IUM-\d{4}-[A-Z2-9]{7}$/.test(id) || !/^[A-Za-z0-9_-]{24,128}$/.test(token)) return Response.json({ ok: false, error: "INVALID_BOOKING" }, { status: 400, headers });
  try {
    const upstream = await accountAuthedUpstream(request, "/api/catalog/hotels/client/account/link-booking", { method: "POST", headers: { "x-booking-token": token }, body: JSON.stringify({ bookingID: id }) });
    if (!upstream) return Response.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401, headers });
    return Response.json(await jsonPayload(upstream), { status: upstream.status, headers });
  } catch { return Response.json({ ok: false, error: "BACKEND_UNAVAILABLE" }, { status: 503, headers }); }
}
