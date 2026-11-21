import { NextResponse } from "next/server";
import { accountAuthedUpstream, jsonPayload } from "@/lib/iumrah-account";

/** Security APIs always require the account cookie AND the device binding.
 * Browser credentials are forwarded only to our own authenticated backend.
 * Never accept an upstream target URL from a client parameter.
 */
export function deviceHeaders(request: Request): Headers | null {
  const id = request.headers.get("x-iumrah-device-id") || "";
  const secret = request.headers.get("x-iumrah-device-secret") || "";
  if (!/^[A-Za-z0-9-]{20,80}$/.test(id) || !/^[A-Za-z0-9_-]{32,180}$/.test(secret)) return null;
  const headers = new Headers();
  headers.set("x-iumrah-device-id", id);
  headers.set("x-iumrah-device-secret", secret);
  return headers;
}
export async function forwardSecurity(request: Request, path: string, init: RequestInit = {}) {
  const device = deviceHeaders(request);
  if (!device) return NextResponse.json({ error: "DEVICE_REGISTRATION_REQUIRED" }, { status: 428, headers:{"Cache-Control":"no-store"} });
  const extra = new Headers(init.headers);
  device.forEach((value, key) => extra.set(key,value));
  const upstream = await accountAuthedUpstream(request, path, { ...init, headers:extra });
  if (!upstream) return NextResponse.json({ error: "ACCOUNT_SESSION_REQUIRED" }, { status: 401, headers:{"Cache-Control":"no-store"} });
  return NextResponse.json(await jsonPayload(upstream), { status:upstream.status, headers:{"Cache-Control":"no-store"} });
}
