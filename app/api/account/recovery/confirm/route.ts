import { NextResponse } from "next/server";
import { accountUpstream, jsonPayload } from "@/lib/iumrah-account";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { challengeID?: unknown; code?: unknown; newPassword?: unknown } | null;
  if (!body?.challengeID || !body.code || !body.newPassword) {
    return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  const upstream = await accountUpstream("/api/package/client/account/password/recovery/confirm", {
    method: "POST",
    body: JSON.stringify(body),
  });
  const payload = await jsonPayload(upstream);
  return NextResponse.json(payload, { status: upstream.status, headers: { "Cache-Control": "no-store" } });
}
