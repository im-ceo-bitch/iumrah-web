import openNext from '../.open-next/worker.js';
import { routeRequest } from './iumrah-routing.mjs';
export * from '../.open-next/worker.js';
export default { ...openNext, fetch(request, env, ctx) { return routeRequest(request, env, ctx, (r,e,c) => openNext.fetch(r,e,c)); } };
