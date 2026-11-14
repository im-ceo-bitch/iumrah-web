import { backendFetch } from "@/lib/unified-backend";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ ok: false, error: "INVALID_JSON" }, { status: 400 }); }

  try {
    const response = await backendFetch("/api/package/quote", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const result = await response.json();
    return NextResponse.json(result, { status: response.status, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[storefront-package-quote] proxy failed", error);
    return NextResponse.json({ ok: false, error: "QUOTE_UNAVAILABLE" }, { status: 503 });
  }
}
