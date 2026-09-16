import { NextResponse } from "next/server";
import { accountAuthedUpstream, jsonPayload } from "@/lib/iumrah-account";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const upstream = await accountAuthedUpstream(request, "/api/package/client/account/public-card");
  if (!upstream) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  const payload = await jsonPayload(upstream);
  return NextResponse.json(payload, { status: upstream.status, headers: { "Cache-Control": "no-store" } });
}
