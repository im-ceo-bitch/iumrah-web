import { NextRequest, NextResponse } from "next/server";
import { searchAirports } from "@/lib/airports/search";
import { backendFetch } from "@/lib/unified-backend";
import { discoveryCatalog } from "@/lib/flights/hub-catalog";

export const dynamic = "force-dynamic";
// Fixed backend origin, never forward between the two public Web hostnames.
const paths: Record<string, string> = {
  hotels: "/api/package/nuitee/hotels", "hotel-prices": "/api/package/nuitee/hotels", hotel: "/api/package/nuitee/hotel",
  rates: "/api/package/nuitee/rates", flights: "/api/package/flights/recommendations",
  fares: "/api/package/flights/data",
};
const date = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
const span = (a: string, b: string) => (Date.parse(b)-Date.parse(a))/86400000;
const integer = (s: string, min: number, max: number) => /^\d+$/.test(s) && Number(s)>=min && Number(s)<=max;
const hotelId = (s: string) => !!s && s.length <= 180 && !/[\x00-\x1f]/.test(s);
const iata = (s: string) => /^[A-Z]{3}$/.test(s);
function bad() { return NextResponse.json({ok:false,error:"INVALID_DISCOVERY_REQUEST"},{status:400}); }
async function forward(kind: string, params: URLSearchParams, body?: string) {
  try {
    if(kind === "flights") return NextResponse.json(await discoveryCatalog(params.get("umrah_origin")!,params.get("from")!,params.get("to")!),{headers:{"cache-control":"no-store","x-robots-tag":"noindex"}});
    const response = await backendFetch(`${paths[kind]}?${params}`,{method:body === undefined ? "GET":"POST",headers:{accept:"application/json",...(body===undefined?{}:{"content-type":"application/json"})},body});
    if (!(response.headers.get("content-type")??"").includes("json")) throw Error(`Invalid upstream response: HTTP ${response.status}`);
    if (!response.ok) console.error("[discovery-data] upstream",kind,response.status);
    return new NextResponse(await response.text(),{status:response.status,headers:{"content-type":"application/json","cache-control":"no-store","x-robots-tag":"noindex"}});
  } catch (error) { console.error("[discovery-data]",kind,error instanceof Error?error.message:"unknown"); return NextResponse.json({ok:false,error:"DISCOVERY_UNAVAILABLE"},{status:503,headers:{"cache-control":"no-store","x-robots-tag":"noindex"}}); }
}
export async function GET(req: NextRequest, {params}: {params:Promise<{kind:string}>}) {
  const {kind}=await params; const p=req.nextUrl.searchParams; const g=(k:string)=>p.get(k)??"";
  const q=new URLSearchParams(); const copy=(...keys:string[])=>keys.forEach(k=>q.set(k,g(k)));
  if(kind==="airports") {
    const query=g("q").trim().slice(0,120);const limit=Math.max(1,Math.min(12,Number(g("limit"))||8));
    return NextResponse.json({airports:query?searchAirports(query,Math.round(limit)):[]},{headers:{"cache-control":"public, max-age=3600","x-robots-tag":"noindex"}});
  } else if(kind==="rates") {
    // Rates are a read-only quote. The legacy edge only serves local GET/HEAD;
    // use the provider's original POST on the server, not the public domain.
    if(!hotelId(g("hotelId"))||!date(g("checkin"))||!date(g("checkout"))||g("checkout")<=g("checkin")||span(g("checkin"),g("checkout"))>28||!integer(g("adults"),1,6))return bad();
    const ages=g("children").split(",").filter(Boolean);if(ages.length>6||ages.some(a=>!integer(a,0,17)))return bad();
    return forward("rates",q,JSON.stringify({hotelId:g("hotelId"),checkin:g("checkin"),checkout:g("checkout"),adults:Number(g("adults")),children:ages.map(Number),language:g("language").slice(0,12)||"en"}));
  } else if(kind==="hotel-prices") {
    if(!["makkah","madinah"].includes(g("city"))||!date(g("checkin"))||!date(g("checkout"))||g("checkout")<=g("checkin")||span(g("checkin"),g("checkout"))>28||!integer(g("adults"),1,6))return bad();
    const ids=g("hotelIds").split(",").filter(Boolean);
    const ages=g("children").split(",").filter(Boolean);
    if(!ids.length||ids.length>40||new Set(ids).size!==ids.length||ids.some(id=>!hotelId(id)||id.includes(","))||ages.length>6||ages.some(a=>!integer(a,0,17)))return bad();
    copy("city","checkin","checkout","adults");
    q.set("hotelIds",ids.join(","));q.set("children",ages.join(","));
    q.set("pageSize",String(ids.length));q.set("ratesOnly","1");
  } else if(kind==="hotels") {
    if(!["makkah","madinah"].includes(g("city"))||!date(g("checkin"))||!date(g("checkout"))||g("checkout")<=g("checkin")||span(g("checkin"),g("checkout"))>28||!integer(g("adults"),1,12)||!["0","1"].includes(g("catalogOnly")))return bad();
    copy("city","checkin","checkout","adults","catalogOnly");
  } else if(kind==="hotel") {
    if(!hotelId(g("hotelId")))return bad(); copy("hotelId");q.set("language",g("language").slice(0,12)||"en");
  } else if(kind==="flights") {
    if(!iata(g("umrah_origin"))||!date(g("from"))||!date(g("to"))||g("to")<g("from")||span(g("from"),g("to"))>366)return bad(); copy("umrah_origin","from","to");q.set("limit","1000");
  } else if(kind==="fares") {
    if(!iata(g("origin"))||!iata(g("destination"))||g("origin")===g("destination")||!(date(g("departure"))||/^\d{4}-(0[1-9]|1[0-2])$/.test(g("departure"))))return bad();
    copy("origin","destination","departure");q.set("view","offers");q.set("currency","usd");q.set("limit","100");
  } else return bad();
  return forward(kind,q);
}
