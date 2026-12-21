import { routeUz } from '../iumrah-uz-routing.mjs';
import { PROJECT_HOST } from '../../project-site/router.mjs';

const WEB_HOSTS = new Set(['iumrah.app','iumrah.uz','iumrah.us',PROJECT_HOST]);
const NATIVE_HOST = 'iumrah-backend.helloiumrah.workers.dev';
const INTERNAL_HOST = 'iumrah-backend.internal';
const LOCAL = new Set(['localhost','127.0.0.1','[::1]']);
const reject = (status,error) => Response.json({ok:false,error},{status,headers:{'cache-control':'no-store'}});
function invalid(p) {
  if(p.startsWith('//') || /%(?:2f|5c|00)/i.test(p)) return true;
  try { const d=decodeURIComponent(p); return /%(?:2f|5c|00)/i.test(d)||d.includes('\\')||d.includes('\0'); }
  catch { return true; }
}

// Adapter for the combined native + OpenNext worker. There is no public
// self-fetch and no Cloudflare service binding to the same Worker.
export function createUnifiedWorker({backend,frontend,localReview=false}) {
  if (typeof backend?.fetch !== 'function' || typeof frontend?.fetch !== 'function') throw new Error('Both Worker handlers required');
  return {
    async fetch(request,env,ctx) {
      const url = new URL(request.url);
      if (url.hostname === NATIVE_HOST || (localReview && LOCAL.has(url.hostname))) {
        return backend.fetch(request,env,ctx);
      }
      if (!WEB_HOSTS.has(url.hostname)) return reject(421,'WRONG_HOST');
      // Never expose the backend's secrets or D1/R2 handles to OpenNext.
      // This is a narrow compatibility facade, not an additional Worker.
      const webEnv = Object.create(null);
      for (const k of ['ASSETS','IUMRAH_WEB_RELEASE']) if (env[k] !== undefined) webEnv[k]=env[k];
      webEnv.IUMRAH_BACKEND = Object.freeze({
        fetch: async input => {
          if (!(input instanceof Request)) return reject(400,'INVALID_BACKEND_REQUEST');
          const u = new URL(input.url);
          if (u.protocol !== 'https:' || invalid(u.pathname) ||
              ![NATIVE_HOST,INTERNAL_HOST,'iumrah.app','iumrah.uz','iumrah.us'].includes(u.hostname))
            return reject(400,'INVALID_BACKEND_ORIGIN');
          // Invoke the separately compiled Rust module exactly once; retain body, auth,
          // host and query. Copying a Request preserves stream semantics.
          return backend.fetch(new Request(input,{redirect:'manual'}),env,ctx);
        }
      });
      return routeUz(request,webEnv,ctx,(r,e,c)=>frontend.fetch(r,e,c));
    },
    // Preview deliberately has no cron. Never accidentally run production jobs.
  };
}
