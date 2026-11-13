// iumrah.uz is an alternate public origin of the existing iumrah.app service.
// No provider secrets, local booking logic, databases, or automatic redirects.
const PUBLIC_HOST = 'iumrah.uz';
const UPSTREAM = 'https://iumrah.app';
const HOP = new Set(['connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization', 'te', 'trailer', 'transfer-encoding', 'upgrade', 'host']);

function disabled(path) {
  return /^\/(?:api\/mcp(?:-secure)?(?:\/|$)|integrations\/chatgpt(?:\/|$)|iumrah-plugin-auth(?:\/|$)|oauth(?:\/|$)|\.well-known\/(?:oauth-authorization-server|oauth-protected-resource|openai-apps-challenge)(?:\/|$))/i.test(path);
}

function unavailable(status, error) {
  return Response.json({ ok: false, error }, { status, headers: { 'cache-control': 'no-store' } });
}

export async function handleRequest(request, upstreamFetch = fetch, authority = UPSTREAM) {
  const incoming = new URL(request.url);
  if (incoming.hostname !== PUBLIC_HOST) return unavailable(421, 'WRONG_HOST');
  // Reject encoded separators and ambiguous path forms before forwarding.
  if (/%(?:2f|5c|00)/i.test(incoming.pathname) || incoming.pathname.startsWith('//')) return unavailable(400, 'INVALID_PATH');
  let path;
  try { path = decodeURIComponent(incoming.pathname); } catch { return unavailable(400, 'INVALID_PATH'); }
  if (disabled(path)) return unavailable(503, 'MCP_TEMPORARILY_DISABLED');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
    const origin = request.headers.get('origin');
    if (origin && origin !== incoming.origin) return unavailable(403, 'CROSS_ORIGIN_REQUEST');
    if (request.headers.get('sec-fetch-site') === 'cross-site') return unavailable(403, 'CROSS_ORIGIN_REQUEST');
  }
  if (![UPSTREAM, "https://iumrah-backend.helloiumrah.workers.dev"].includes(authority)) return unavailable(500, "INVALID_AUTHORITY");
  const target = new URL(authority);
  target.pathname = incoming.pathname;
  target.search = incoming.search;
  const headers = new Headers(request.headers);
  for (const key of [...headers.keys()]) {
    if (HOP.has(key) || /^(?:cf-|x-forwarded-|forwarded$|x-middleware-|x-original-url$|x-rewrite-url$)/i.test(key)) headers.delete(key);
  }
  // Preserve Origin, authorization and cookies. Never send them to a redirect destination.
  const privateRequest = headers.has('cookie') || headers.has('authorization') || incoming.pathname.startsWith('/api/') || !['GET', 'HEAD'].includes(request.method);
  const init = { method: request.method, headers, redirect: 'manual' };
  if (privateRequest) init.cache = 'no-store';
  if (!['GET', 'HEAD'].includes(request.method) && request.body) {
    init.body = request.body;
    init.duplex = 'half';
  }
  let upstream;
  try { upstream = await upstreamFetch(new Request(target, init)); }
  catch { return unavailable(502, 'CANONICAL_SITE_UNAVAILABLE'); }
  const responseHeaders = new Headers(upstream.headers);
  for (const key of [...responseHeaders.keys()]) {
    if (HOP.has(key) || key === 'content-length') responseHeaders.delete(key);
  }
  const location = responseHeaders.get('location');
  if (location) {
    try {
      const destination = new URL(location, target);
      if (destination.origin === authority) {
        destination.hostname = PUBLIC_HOST;
        responseHeaders.set('location', destination.toString());
      }
    } catch { /* Keep the upstream Location unchanged. */ }
  }
  const cookies = upstream.headers.getSetCookie?.() ?? upstream.headers.getAll?.('Set-Cookie') ?? [];
  if (cookies.length) {
    responseHeaders.delete('set-cookie');
    for (const cookie of cookies) {
      // Keep host-only cookies host-only. Never widen their domain or strip security flags.
      responseHeaders.append('set-cookie', cookie.replace(/;\s*Domain=\.?iumrah\.app(?=\s*;|\s*$)/gi, ''));
    }
  }
  if (privateRequest || cookies.length) {
    responseHeaders.set('cache-control', 'private, no-store');
  }
  return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers: responseHeaders });
}

export default { fetch(request) { return handleRequest(request); } };
