import { NextResponse } from "next/server";
import { accountAuthedUpstream, jsonPayload, normalizedAccount } from "@/lib/iumrah-account";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const upstream = await accountAuthedUpstream(request, "/api/catalog/hotels/client/account/session");
  if (!upstream) return NextResponse.json({ authenticated: false }, { status: 401, headers: { "Cache-Control": "no-store" } });
  const payload = await jsonPayload(upstream) as Record<string, unknown>;
  if (!upstream.ok) return NextResponse.json({ authenticated: false, ...payload }, { status: upstream.status, headers: { "Cache-Control": "no-store" } });
  const account = normalizedAccount(payload.account);
  if (!account) return NextResponse.json({ authenticated: false, error: "INVALID_ACCOUNT_RESPONSE" }, { status: 502, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ authenticated: true, account }, { headers: { "Cache-Control": "no-store" } });
}
