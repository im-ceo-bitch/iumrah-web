// Bridge the generated OpenNext handler to the shared two-domain routing layer.
import handler from '../.open-next/worker.js';
import { routeUz } from './iumrah-uz-routing.mjs';

const worker = {
  fetch(request, env, ctx) {
    return routeUz(request, env, ctx, (req, bindings, context) => handler.fetch(req, bindings, context));
  },
};
export default worker;
