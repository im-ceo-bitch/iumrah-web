import { NextResponse } from "next/server";

function moved() {
  return NextResponse.json(
    {
      error: "GENERATOR_MOVED_TO_PACKAGE_ENGINE",
      endpoint: "/api/package/quote",
    },
    {
      status: 410,
      headers: { "Cache-Control": "no-store" },
    },
  );
}

export async function GET() {
  return moved();
}

export async function POST() {
  return moved();
}
