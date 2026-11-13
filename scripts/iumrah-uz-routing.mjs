// Local OpenNext pages; existing .app API transport remains unchanged.
import { handleRequest as proxy } from './iumrah-uz-edge.mjs';

export async function routeUz(request, env, ctx, local, upstream = fetch) {
  const url = new URL(request.url);
  if (url.hostname !== 'iumrah.uz') return new Response('Wrong host', { status: 421 });
  if (/%(?:2f|5c|00)/i.test(url.pathname) || url.pathname.startsWith('//')) return new Response('Invalid path', { status: 400 });
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { return new Response('Invalid path', { status: 400 }); }
  // Reject ambiguous double encoding of path separators before selecting the backend.
  if (/%(?:2f|5c|00)/i.test(pathname) || pathname.includes('\\') || pathname.includes('\0')) return new Response('Invalid path', { status: 400 });
  if (/^\/api\/(?:account|bookings|admin\/(?:bookings|chats|package|hotels|ziyarats)|auth\/staff|chat|telegram|internal\/telegram|storefront|airports|flights\/data|generate|reprice|seo|package|catalog\/(?:hotels|ziyarats)|flight-hub)(?:\/|$)/.test(pathname)) {
    return proxy(request, upstream, 'https://iumrah-backend.helloiumrah.workers.dev');
  }
  if (/^\/(?:api(?:\/|$)|oauth(?:\/|$)|iumrah-plugin-auth(?:\/|$)|integrations\/chatgpt(?:\/|$)|\.well-known\/(?:oauth-authorization-server|oauth-protected-resource|openai-apps-challenge)(?:\/|$))/i.test(pathname)) {
    return proxy(request, upstream);
  }
  // This revision contains no Next Server Actions. All mutations go through /api.
  if (!['GET', 'HEAD'].includes(request.method)) return new Response('Method not allowed', { status: 405, headers: { allow: 'GET, HEAD' } });
  const response = await local(request, env, ctx);
  const release = env?.IUMRAH_WEB_RELEASE;
  if (typeof release !== 'string' || !/^[a-f0-9]{40}$/.test(release)) return response;
  const headers = new Headers(response.headers);
  headers.set('x-iumrah-release', release);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
