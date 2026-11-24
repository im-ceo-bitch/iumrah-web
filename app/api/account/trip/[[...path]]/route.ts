import { accountAuthedUpstream, accountToken } from "@/lib/iumrah-account";
import { accountTripTarget } from "@/lib/account-trip-route";

export const dynamic = "force-dynamic";
const privateHeaders = { "cache-control": "private, no-store", "x-content-type-options": "nosniff" };
async function handle(request: Request, context: { params: Promise<{ path?: string[] }> }) {
  const url = new URL(request.url);
  const { path = [] } = await context.params;
  const target = accountTripTarget(path, request.method, url.searchParams);
  if (!target) return Response.json({ error: "INVALID_TRIP_OPERATION" }, { status: 400, headers: privateHeaders });
  if (!accountToken(request)) return Response.json({ error: "UNAUTHORIZED" }, { status: 401, headers: privateHeaders });
  if (request.method !== "GET" && (request.headers.get("origin") !== url.origin || request.headers.get("sec-fetch-site") === "cross-site")) return Response.json({ error: "CROSS_ORIGIN_REQUEST" }, { status: 403, headers: privateHeaders });
  try {
    const headers = new Headers();
    const contentType = request.headers.get("content-type");
    if (contentType) headers.set("content-type", contentType);
    const init: RequestInit = { method: request.method, headers };
    if (request.method !== "GET") {
      const limit = 12 * 1024 * 1024;
      if (Number(request.headers.get("content-length")) > limit) return Response.json({ error: "FILE_TOO_LARGE" }, { status: 413, headers: privateHeaders });
      const body = await request.arrayBuffer();
      if (body.byteLength > limit) return Response.json({ error: "FILE_TOO_LARGE" }, { status: 413, headers: privateHeaders });
      init.body = body;
    }
    // Business checks both the session and booking ownership for each operation.
    const upstream = await accountAuthedUpstream(request, target, init);
    if (!upstream) return Response.json({ error: "UNAUTHORIZED" }, { status: 401, headers: privateHeaders });
    const responseHeaders = new Headers(privateHeaders);
    for (const key of ["content-type", "content-disposition"]) {
      const value = upstream.headers.get(key);
      if (value) responseHeaders.set(key, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return Response.json({ error: "BACKEND_UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}
export const GET = handle;
export const PUT = handle;
export const POST = handle;
