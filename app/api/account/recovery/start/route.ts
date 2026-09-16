import { NextResponse } from "next/server";
import { accountUpstream, jsonPayload } from "@/lib/iumrah-account";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { email?: unknown; locale?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().slice(0, 254) : "";
  const locale = typeof body?.locale === "string" ? body.locale.slice(0, 24) : "";
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "EMAIL_INVALID" }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  const upstream = await accountUpstream("/api/package/client/account/password/recovery/start", {
    method: "POST",
    body: JSON.stringify({ email, locale }),
  });
  const payload = await jsonPayload(upstream);
  return NextResponse.json(payload, { status: upstream.status, headers: { "Cache-Control": "no-store" } });
}
