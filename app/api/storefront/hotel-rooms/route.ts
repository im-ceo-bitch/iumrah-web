import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
const BACKEND = "https://iumrah.app";

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id")?.trim() ?? "";
  if (!id || id.length > 180) return NextResponse.json({ ok: false, error: "INVALID_HOTEL" }, { status: 400 });
  try {
    const response = await fetch(new URL(`/api/package/hotel/${encodeURIComponent(id)}/room-categories`, BACKEND), { cache: "no-store" });
    const body = await response.json();
    return NextResponse.json(body, { status: response.status, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[storefront-hotel-rooms] proxy failed", error);
    return NextResponse.json({ ok: false, error: "ROOMS_UNAVAILABLE" }, { status: 503 });
  }
}
