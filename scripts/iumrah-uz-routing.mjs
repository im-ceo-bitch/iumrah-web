import { PROJECT_HOST, routeProject, isProjectAsset } from '../project-site/router.mjs';
import { platformAsset } from './iumrah-platform-assets.mjs';
// Both custom domains are the same worker. Never proxy a request to the other domain.
const HOSTS=new Set(['iumrah.uz','iumrah.app','iumrah.us']);
const disabled=/^\/(?:api\/mcp(?:-secure)?(?:\/|$)|oauth(?:\/|$)|iumrah-plugin-auth(?:\/|$)|integrations\/chatgpt(?:\/|$)|\.well-known\/(?:oauth-authorization-server|oauth-protected-resource|openai-apps-challenge)(?:\/|$))/i;
const direct=/^\/(?:api\/package(?:\/|$)|api\/catalog\/(?:hotels|ziyarats)(?:\/|$)|api\/(?:offers|bookings|chat|telegram|internal\/telegram|admin\/bookings|admin\/chats|auth\/staff)(?:\/|$)|offer\/[a-f0-9]{64}$|\.well-known\/apple-app-site-association$)/;
const unavailable=(status,error)=>Response.json({ok:false,error},{status,headers:{'cache-control':'no-store'}});
export async function routeUz(request,env,ctx,local) {
  const url=new URL(request.url);
  if(url.hostname===PROJECT_HOST)return routeProject(request,env);
  if(!HOSTS.has(url.hostname))return unavailable(421,'WRONG_HOST');
  if(/%(?:2f|5c|00)/i.test(url.pathname)||url.pathname.startsWith('//'))return unavailable(400,'INVALID_PATH');
  let pathname;try{pathname=decodeURIComponent(url.pathname)}catch{return unavailable(400,'INVALID_PATH')}
  if(/%(?:2f|5c|00)/i.test(pathname)||pathname.includes('\\')||pathname.includes('\0'))return unavailable(400,'INVALID_PATH');
  if(isProjectAsset(pathname))return unavailable(404,'NOT_FOUND');
  const asset=await platformAsset(request,env,pathname);
  if(asset)return asset;
  if(disabled.test(pathname))return unavailable(503,'MCP_TEMPORARILY_DISABLED');
  if(!['GET','HEAD','OPTIONS'].includes(request.method)){
    const origin=request.headers.get('origin');
    if((origin&&origin!==url.origin)||request.headers.get('sec-fetch-site')==='cross-site')return unavailable(403,'CROSS_ORIGIN_REQUEST');
  }
  if(direct.test(pathname)){
    if(!env?.IUMRAH_BACKEND)return unavailable(503,'IUMRAH_BACKEND_BINDING_MISSING');
    try{
      // Preserve the original request host, authentication and body for the
      // backend. Service binding dispatches internally regardless of DNS.
      const headers=new Headers(request.headers);
      // Web account sessions are host-only HttpOnly cookies; the shared client
      // API uses bearer auth. Do not override explicit booking-token auth.
      if(/^\/api\/catalog\/hotels\/client(?:\/|$)/.test(pathname)&&!headers.has('authorization')&&!headers.has('x-booking-token')){
        const cookie=headers.get('cookie')?.match(/(?:^|;\s*)iumrah_account_session=([^;]+)/)?.[1];
        if(cookie){try{const token=decodeURIComponent(cookie);if(/^[A-Za-z0-9_-]{24,256}$/.test(token))headers.set('authorization',`Bearer ${token}`)}catch{/* Invalid cookie: backend returns unauthorized. */}}
      }
      const upstream=await env.IUMRAH_BACKEND.fetch(new Request(request,{headers,redirect:'manual'}));
      const responseHeaders=new Headers(upstream.headers);
      if(/^\/api\/(?:offers|bookings|chat|telegram|account|auth|admin|internal|catalog\/hotels\/client|package\/(?:booking|client\/account|quote))/.test(pathname))responseHeaders.set('cache-control','private, no-store');
      return new Response(upstream.body,{status:upstream.status,statusText:upstream.statusText,headers:responseHeaders});
    }catch(error){console.error('[iumrah-backend]',pathname,error?.message);return unavailable(502,'BACKEND_UNAVAILABLE')}
  }
  if(!['GET','HEAD','OPTIONS'].includes(request.method)&&!/^\/api(?:\/|$)/i.test(pathname))return unavailable(405,'METHOD_NOT_ALLOWED');
  const response=await local(request,env,ctx);
  const release=env?.IUMRAH_WEB_RELEASE;
  if(typeof release!=='string'||!(/^[a-f0-9]{40}$/).test(release))return response;
  const headers=new Headers(response.headers);headers.set('x-iumrah-release',release);
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
