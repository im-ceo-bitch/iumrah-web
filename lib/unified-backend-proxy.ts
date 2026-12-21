import { backendFetch } from "@/lib/backend-server";
// Same-origin web transport. The only business API authority is iumrah-backend.
const BACKEND = "https://iumrah-backend.helloiumrah.workers.dev";
export async function unifiedProxy(request: Request): Promise<Response> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api/") || /%(?:2f|5c|00)/i.test(url.pathname)) return new Response("Invalid path", {status:400});
  if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    const origin=request.headers.get("origin");
    if ((origin && origin !== url.origin) || request.headers.get("sec-fetch-site") === "cross-site") return Response.json({error:"CROSS_ORIGIN_REQUEST"},{status:403});
  }
  const target = new URL(url.pathname + url.search, BACKEND);
  const headers = new Headers(request.headers);
  for (const key of [...headers.keys()]) if (/^(?:cf-|x-forwarded-|forwarded$|x-middleware-|x-original-url$|x-rewrite-url$|host$|connection$|content-length$|transfer-encoding$)/i.test(key)) headers.delete(key);
  try {
    const init: RequestInit & {duplex?: "half"} = {method:request.method,headers,redirect:"manual",cache:"no-store"};
    if (request.method !== "GET" && request.method !== "HEAD") {init.body=request.body;init.duplex="half";}
    const result = await backendFetch(target,init);
    const responseHeaders = new Headers(result.headers);
    responseHeaders.set("cache-control","no-store");
    return new Response(result.body,{status:result.status,headers:responseHeaders});
  } catch {return Response.json({error:"UNIFIED_BACKEND_UNAVAILABLE"},{status:503,headers:{"cache-control":"no-store"}});}
}
