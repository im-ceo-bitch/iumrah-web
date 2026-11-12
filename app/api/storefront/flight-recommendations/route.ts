import { NextRequest, NextResponse } from "next/server";
import { loadPublishedFlights } from "@/lib/published-flights";
export const dynamic = "force-dynamic";
const safeDay = (value: string | null) => value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const origin = (p.get("umrah_origin") ?? "TAS").trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(origin)) return NextResponse.json({ok:false,error:"INVALID_ORIGIN"},{status:400});
  const limit = Number(p.get("limit") ?? "500");
  try {
    const recommendations = await loadPublishedFlights(origin,safeDay(p.get("from")),safeDay(p.get("to")),String(Number.isFinite(limit)?Math.max(1,Math.min(1000,Math.trunc(limit))):500));
    return NextResponse.json({ ok:true,recommendations }, {headers:{"Cache-Control":"no-store"}});
  } catch {
    return NextResponse.json({ok:false,error:"FLIGHTS_UNAVAILABLE"},{status:503,headers:{"Cache-Control":"no-store"}});
  }
}
