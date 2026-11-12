// The adapter generates this module during the OpenNext build.
import handler from '../.open-next/worker.js';
import { routeUz } from './iumrah-uz-routing.mjs';
export default {
  fetch(request, env, ctx) {
    return routeUz(request, env, ctx, (req, bindings, context) => handler.fetch(req, bindings, context));
  },
};
