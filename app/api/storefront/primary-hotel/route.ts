import { BACKEND_ORIGIN, backendFetch } from "@/lib/backend-server";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
const BACKEND = BACKEND_ORIGIN;

export async function GET(request: NextRequest) {
  try {
    const url = new URL("/api/package/primary-hotel", BACKEND);
    for (const key of ["tier", "stars", "city"]) {
      const value = request.nextUrl.searchParams.get(key);
      if (value) url.searchParams.set(key, value);
    }
    const response = await backendFetch(url, { cache: "no-store" });
    const body = await response.json();
    return NextResponse.json(body, { status: response.status, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[storefront-primary-hotel] proxy failed", error);
    return NextResponse.json({ ok: false, error: "HOTEL_UNAVAILABLE" }, { status: 503 });
  }
}
