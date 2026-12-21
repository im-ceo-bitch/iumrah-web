import { content, localePath, projectOrigin } from './content.mjs';
import { renderProject, renderProjectError } from './render.mjs';
import { projectCSS } from './styles.mjs';
import { projectJS } from './client.mjs';
import { projectMedia } from './media.mjs';
export const PROJECT_HOST='iumrahproject.com';
const legacy=/^\/(?:api|about|account|booking|care|design-lab|discovery-data|flights|generator|help|hotels|id|integrations|iumrah-plugin-auth|journey|manual|oauth|package-engine-system|plan|privacy|products|refund|sitemaps|smart|status|support|telegram|terms|\.well-known|package-engine-system-demo\.html)(?:\/|$)/i;
const marker=/^\/iumrah-release-[a-f0-9]{40}\.json$/;
function respond(request,env,body,status=200,type='text/html; charset=utf-8',extra={}) {
  const headers=new Headers({'content-type':type,'cache-control':'no-store','x-iumrah-site':'project','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','x-frame-options':'DENY','permissions-policy':'camera=(), microphone=(), geolocation=()','content-security-policy':"default-src 'self'; style-src 'self'; img-src 'self'; script-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-src 'none'; frame-ancestors 'none'; form-action 'none'",...extra});
  if(/^[a-f0-9]{40}$/.test(env?.IUMRAH_WEB_RELEASE??''))headers.set('x-iumrah-release',env.IUMRAH_WEB_RELEASE);
  return new Response(request.method==='HEAD'?null:body,{status,headers});
}
export async function routeProject(request,env) {
  const url=new URL(request.url);
  if(url.hostname!==PROJECT_HOST)return respond(request,env,'Wrong host',421,'text/plain; charset=utf-8');
  let pathname;
  try{pathname=decodeURIComponent(url.pathname)}catch{return respond(request,env,'Invalid path',400,'text/plain; charset=utf-8')}
  if(url.pathname.startsWith('//')||/%(?:2f|5c|00)/i.test(url.pathname)||/%(?:2f|5c|00)/i.test(pathname)||pathname.includes('\\')||pathname.includes('\0'))return respond(request,env,'Invalid path',400,'text/plain; charset=utf-8');
  if(!['GET','HEAD'].includes(request.method))return respond(request,env,'Method not allowed',405,'text/plain; charset=utf-8',{allow:'GET, HEAD'});
  if(pathname==='/'||pathname==='/ru'||pathname==='/ar')return respond(request,env,renderProject(pathname==='/'?'en':pathname.slice(1)));
  if(['/en','/en/','/ru/','/ar/'].includes(pathname))return respond(request,env,null,308,'text/plain; charset=utf-8',{location:projectOrigin+localePath(pathname.split('/')[1])+url.search});
  if(pathname==='/project-assets/site.css')return respond(request,env,projectCSS,200,'text/css; charset=utf-8');
  if(pathname==='/project-assets/site.js')return respond(request,env,projectJS,200,'text/javascript; charset=utf-8');
  if(Object.hasOwn(projectMedia,pathname)) {
    const media=projectMedia[pathname];
    if(!env?.ASSETS?.fetch)return respond(request,env,'Media unavailable',503,'text/plain; charset=utf-8');
    try {
      const asset=await env.ASSETS.fetch(new Request(new URL(media.path,projectOrigin),{method:request.method}));
      if(asset.status!==200||!asset.headers.get('content-type')?.startsWith(media.type))return respond(request,env,'Media unavailable',404,'text/plain; charset=utf-8');
      return respond(request,env,asset.body,200,media.type);
    } catch { return respond(request,env,'Media unavailable',503,'text/plain; charset=utf-8'); }
  }
  if(pathname==='/robots.txt')return respond(request,env,`User-agent: *\nAllow: /\nSitemap: ${projectOrigin}/sitemap.xml\n`,200,'text/plain; charset=utf-8');
  if(pathname==='/sitemap.xml')return respond(request,env,`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(content).map(locale=>`<url><loc>${projectOrigin+localePath(locale)}</loc></url>`).join('')}</urlset>`,200,'application/xml; charset=utf-8');
  if(marker.test(pathname)) {
    if(!env?.ASSETS?.fetch)return respond(request,env,'Release asset unavailable',503,'text/plain; charset=utf-8');
    const asset=await env.ASSETS.fetch(new Request(url,{method:request.method}));
    return respond(request,env,asset.body,asset.status,'application/json; charset=utf-8');
  }
  const status=legacy.test(pathname)||/^\/(?:ru|en|ar|uz|uz-Cyrl)\/umrah(?:\/|$)/.test(pathname)?410:404;
  return respond(request,env,renderProjectError(status),status);
}
export const isProjectAsset = pathname => pathname==='/project-assets'||pathname.startsWith('/project-assets/');
