import { NextResponse } from "next/server";
import { accountCookieOptions, accountUpstream, IUMRAH_ACCOUNT_COOKIE, jsonPayload, normalizedAccount } from "@/lib/iumrah-account";
export const dynamic = "force-dynamic";
const headers = { "cache-control": "private, no-store" };
export async function POST(request: Request, { params }: { params: Promise<{ mode: string; channel: string; stage: string }> }) {
 const { mode, channel, stage } = await params;
 if (!["login", "register"].includes(mode) || !["email", "sms"].includes(channel) || !["start", "confirm"].includes(stage)) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404, headers });
 const body = await request.json().catch(() => null) as Record<string, unknown> | null;
 if (!body || Array.isArray(body)) return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400, headers });
 try {
  const upstream = await accountUpstream(`/api/package/client/account/${mode}/${channel}/${stage}`, { method: "POST", body: JSON.stringify(body) });
  const data = await jsonPayload(upstream) as Record<string, unknown>;
  if (!upstream.ok) return NextResponse.json({ error: typeof data.error === "string" ? data.error : "ACCOUNT_REQUEST_FAILED" }, { status: upstream.status, headers });
  if (stage === "start") return typeof data.challengeID === "string" ? NextResponse.json({ ok: true, challengeID: data.challengeID, expiresAt: data.expiresAt }, { headers }) : NextResponse.json({ error: "INVALID_ACCOUNT_RESPONSE" }, { status: 502, headers });
  const account = normalizedAccount(data.account);
  const session = data.session && typeof data.session === "object" ? data.session as Record<string, unknown> : {};
  const token = typeof session.token === "string" ? session.token : "";
  if (!account || !token) return NextResponse.json({ error: "INVALID_ACCOUNT_RESPONSE" }, { status: 502, headers });
  const response = NextResponse.json({ ok: true, account }, { headers });
  response.cookies.set(IUMRAH_ACCOUNT_COOKIE, token, accountCookieOptions());
  return response;
 } catch { return NextResponse.json({ error: "BACKEND_UNAVAILABLE" }, { status: 503, headers }); }
}
