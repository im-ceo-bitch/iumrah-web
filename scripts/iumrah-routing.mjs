import { PROJECT_HOST, routeProject, isProjectAsset } from '../project-site/router.mjs';
import { platformAsset } from './iumrah-platform-assets.mjs';
// Single production Worker for both domains. Native API requests go directly to
// the backend service binding; public pages and Web API adapters stay local.
export const HOSTS = ['iumrah.app', 'iumrah.uz', 'iumrah.us'];
export const BACKEND = 'https://iumrah-backend.helloiumrah.workers.dev';
const HOP = new Set(['connection','keep-alive','proxy-authenticate','proxy-authorization','te','trailer','transfer-encoding','upgrade','host']);
const privateHeaders = /^(?:cf-|x-forwarded-|forwarded$|x-middleware-|x-original-url$|x-rewrite-url$)/i;
const native = /^\/api\/(?:package|admin\/package|catalog\/hotels)(?:\/|$)/;
const nativeLink = /^\/(?:hotel|h)\/[^/]+$/;
function failure(status, error) { return Response.json({ok:false,error},{status,headers:{'cache-control':'no-store'}}); }
export async function routeRequest(request, env, ctx, local) {
  const url = new URL(request.url);
  if(url.hostname===PROJECT_HOST)return routeProject(request,env);
  if (!HOSTS.includes(url.hostname)) return failure(421,'WRONG_HOST');
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { return failure(400,'INVALID_PATH'); }
  if (url.pathname.startsWith('//') || /%(?:2f|5c|00)/i.test(url.pathname) || /%(?:2f|5c|00)/i.test(pathname) || pathname.includes('\\') || pathname.includes('\0')) return failure(400,'INVALID_PATH');
  if(isProjectAsset(pathname))return failure(404,'NOT_FOUND');
  const asset=await platformAsset(request,env,pathname);
  if(asset){
    const release=env?.IUMRAH_WEB_RELEASE;
    if(!/^[a-f0-9]{40}$/.test(release??''))return asset;
    const headers=new Headers(asset.headers);headers.set('x-iumrah-release',release);
    return new Response(asset.body,{status:asset.status,statusText:asset.statusText,headers});
  }
  const method = request.method.toUpperCase();
  const read = ['GET','HEAD','OPTIONS'].includes(method);
  if (!read && native.test(pathname)) {
    const origin = request.headers.get('origin');
    if ((origin && origin !== url.origin) || request.headers.get('sec-fetch-site') === 'cross-site') return failure(403,'CROSS_ORIGIN_REQUEST');
  }
  let response;
  if (native.test(pathname) || nativeLink.test(pathname) || pathname === '/.well-known/apple-app-site-association') {
    if (!env.IUMRAH_BACKEND?.fetch) return failure(503,'BACKEND_BINDING_MISSING');
    const target = new URL(BACKEND); target.pathname = url.pathname; target.search = url.search;
    const headers = new Headers(request.headers);
    for (const key of [...headers.keys()]) if (HOP.has(key) || privateHeaders.test(key)) headers.delete(key);
    const init = {method,headers,redirect:'manual'};
    if (!['GET','HEAD'].includes(method) && request.body) { init.body = request.body; init.duplex = 'half'; }
    try { response = await env.IUMRAH_BACKEND.fetch(new Request(target,init)); }
    catch { return failure(502,'BACKEND_UNAVAILABLE'); }
    const out = new Headers(response.headers);
    for (const key of [...out.keys()]) if (HOP.has(key) || key === 'content-length') out.delete(key);
    const location = out.get('location');
    if (location) {
      try { const dest = new URL(location,target); if (dest.origin === BACKEND || HOSTS.includes(dest.hostname)) { dest.protocol = url.protocol; dest.host = url.host; out.set('location',dest.href); } } catch { /* Keep original redirect. */ }
    }
    const cookies = response.headers.getSetCookie?.() ?? response.headers.getAll?.('Set-Cookie') ?? [];
    if (cookies.length) {
      out.delete('set-cookie');
      for (const cookie of cookies) out.append('set-cookie',cookie.replace(/;\s*Domain=\.?(?:iumrah\.app|iumrah\.uz|iumrah\.us|iumrah-backend\.helloiumrah\.workers\.dev)(?=\s*;|\s*$)/gi,''));
    }
    out.set('cache-control','private, no-store');
    response = new Response(response.body,{status:response.status,statusText:response.statusText,headers:out});
  } else if (/^\/iumrah-release-[a-f0-9]{40}\.json$/.test(pathname) && ['GET','HEAD'].includes(method)) {
    if (!env.ASSETS?.fetch) return failure(503,'ASSETS_BINDING_MISSING');
    response = await env.ASSETS.fetch(request);
  } else {
    response = await local(request,env,ctx);
  }
  const release = env.IUMRAH_WEB_RELEASE;
  if (typeof release !== 'string' || !/^[a-f0-9]{40}$/.test(release)) return response;
  const headers = new Headers(response.headers);
  headers.set('x-iumrah-release',release);
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
