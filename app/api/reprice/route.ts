import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error: "PRICING_MOVED_TO_PACKAGE_ENGINE",
      endpoint: "/api/package/quote",
    },
    {
      status: 410,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
