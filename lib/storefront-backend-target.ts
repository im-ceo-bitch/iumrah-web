import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { BackendTarget } from "@/lib/web-package";

/** Capture the binding in request context, including for background refreshes. */
export function storefrontBackendTarget(): Exclude<BackendTarget, string> {
  const env = getCloudflareContext().env as unknown as {
    IUMRAH_BACKEND?: { fetch(request: Request): Promise<Response> };
  };
  const binding = env.IUMRAH_BACKEND;
  if (!binding) throw new Error("IUMRAH_BACKEND_BINDING_MISSING");
  const origin = "https://iumrah-backend.internal";
  return {
    origin,
    fetch: async (input, init) => {
      const request = new Request(input, { ...init, redirect: "manual" });
      const url = new URL(request.url);
      if (url.origin !== origin || !url.pathname.startsWith("/api/")) throw new Error("INVALID_BACKEND_PATH");
      return binding.fetch(request);
    },
  };
}
