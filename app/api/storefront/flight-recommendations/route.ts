import { NextRequest, NextResponse } from "next/server";
import { publishedCatalog } from "@/lib/flights/published-catalog";
export const dynamic = "force-dynamic";
const headers={"Cache-Control":"no-store"};
function day(s: string) { return /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s; }
export async function GET(request: NextRequest) {
  const q=request.nextUrl.searchParams, origin=(q.get("umrah_origin")??"TAS").trim().toUpperCase();
  const now=new Date(), end=new Date(now.getTime()+365*86400000);
  const from=q.get("from")??now.toISOString().slice(0,10), to=q.get("to")??end.toISOString().slice(0,10);
  if (!/^[A-Z]{3}$/.test(origin)||!day(from)||!day(to)||from>to||(Date.parse(to)-Date.parse(from))/86400000>366) return NextResponse.json({ok:false,error:"INVALID_FLIGHT_SEARCH"},{status:400,headers});
  try { return NextResponse.json(await publishedCatalog(origin,from,to),{headers}); }
  catch(error) { console.error("[published-flights]",error instanceof Error?error.message:"unknown"); return NextResponse.json({ok:false,error:"FLIGHTS_UNAVAILABLE"},{status:503,headers}); }
}
