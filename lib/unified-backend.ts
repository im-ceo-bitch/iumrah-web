import { getCloudflareContext } from "@opennextjs/cloudflare";

type BackendEnv = { IUMRAH_BACKEND?: { fetch(request: Request): Promise<Response> } };
/** Service binding avoids public DNS, public-domain recursion and provider keys. */
export async function backendFetch(path: string, init: RequestInit = {}): Promise<Response> {
  if (!path.startsWith("/api/") || path.startsWith("//")) throw new Error("INVALID_BACKEND_PATH");
  const env = getCloudflareContext().env as unknown as BackendEnv;
  if (!env.IUMRAH_BACKEND) throw new Error("IUMRAH_BACKEND_BINDING_MISSING");
  const headers = new Headers(init.headers);
  headers.set("accept", "application/json");
  return env.IUMRAH_BACKEND.fetch(new Request(new URL(path, "https://iumrah-backend.internal"), { ...init, headers, redirect: "manual" }));
}
