/** Shared transport contract; safe to import from client components. */
export type BackendTarget = string | { origin: string; fetch: typeof fetch };
export const BACKEND_ORIGIN = "https://iumrah-backend.helloiumrah.workers.dev";

export function targetUrl(path: string, target?: BackendTarget) {
  if (!target) return path;
  return new URL(path, typeof target === "string" ? target : target.origin).toString();
}

export function targetFetch(url: string, init: RequestInit, target?: BackendTarget) {
  return target && typeof target !== "string" ? target.fetch(url, init) : fetch(url, init);
}
