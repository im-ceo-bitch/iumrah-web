import { getCloudflareContext } from "@opennextjs/cloudflare";
import { BACKEND_ORIGIN, type BackendTarget } from "@/lib/backend-transport";

type BackendService = { fetch(request: Request): Promise<Response> };

/** The same-account service binding never calls either public Web domain. */
export const backendFetch: typeof fetch = async (input, init) => {
  const raw = input instanceof Request ? input.url : input.toString();
  const url = new URL(raw, BACKEND_ORIGIN);
  if (url.origin !== BACKEND_ORIGIN) throw new Error("INVALID_BACKEND_ORIGIN");
  const request = new Request(input instanceof Request ? input : url, { ...init, redirect: "manual" });
  let service: BackendService | undefined;
  try {
    const env = getCloudflareContext().env as unknown as { IUMRAH_BACKEND?: BackendService };
    service = env.IUMRAH_BACKEND;
  } catch { /* Local development has no Cloudflare execution context. */ }
  if (service) return service.fetch(request);
  if (process.env.NODE_ENV === "production") throw new Error("IUMRAH_BACKEND binding missing");
  return fetch(request);
};

export const backendTarget: BackendTarget = { origin: BACKEND_ORIGIN, fetch: backendFetch };
export { BACKEND_ORIGIN };
