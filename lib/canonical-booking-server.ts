import { backendFetch } from "@/lib/unified-backend";
export async function forwardCanonicalBooking(request: Request, path: string) {
  const origin = request.headers.get("origin");
  if ((origin && origin !== new URL(request.url).origin) || request.headers.get("sec-fetch-site") === "cross-site") return Response.json({ error: "CROSS_ORIGIN_REQUEST" }, { status: 403, headers: { "cache-control": "no-store" } });
  const headers = new Headers();
  for (const name of ["content-type", "x-booking-token", "authorization", "origin"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  if (Number(request.headers.get("content-length") ?? 0) > 70_000_000) return Response.json({ error: "PAYLOAD_TOO_LARGE" }, { status: 413 });
  try {
    const upstream = await backendFetch(path, { method: request.method, headers, body: request.method === "GET" ? undefined : await request.arrayBuffer() });
    return new Response(upstream.body, { status: upstream.status, headers: { "content-type": upstream.headers.get("content-type") ?? "application/json", "cache-control": "private, no-store" } });
  } catch { return Response.json({ error: "BACKEND_UNAVAILABLE" }, { status: 503, headers: { "cache-control": "no-store" } }); }
}
