import type { RecommendedFlight, RecommendationLeg } from "@/lib/flights/discovery";
import { backendFetch } from "@/lib/unified-backend";

type BoardOption = { id: string; outbound: RecommendationLeg; inbound?: RecommendationLeg | null; currency?: string; perTravelerFare?: number };
export type PublishedRecommendation = RecommendedFlight & { oneWayPriceUSD?: number; catalogSource?: "flight_hub" };
const saudi = new Set(["JED", "MED"]);
function validLeg(leg: RecommendationLeg | null | undefined, origin: string): leg is RecommendationLeg {
  return !!leg && leg.stops === 0 && typeof leg.departure_at === "string" && /^\d{4}-\d{2}-\d{2}T/.test(leg.departure_at)
    && ((leg.origin === origin && saudi.has(leg.destination)) || (leg.destination === origin && saudi.has(leg.origin)));
}
async function read<T>(path: string, field: string): Promise<T[]> {
  const response = await backendFetch(path);
  const data = await response.json() as Record<string, unknown>;
  if (!response.ok || data.ok !== true || !Array.isArray(data[field])) throw new Error(`PUBLISHED_${field.toUpperCase()}_${response.status}`);
  return data[field] as T[];
}
/** The same two published D1 projections as CuratedFlightRecommendationService.swift. */
export async function publishedCatalog(origin: string, from: string, to: string) {
  const q = new URLSearchParams({umrah_origin: origin, from, to, limit: "1000"});
  const boardQuery = new URLSearchParams({origin});
  const [recs, board] = await Promise.allSettled([
    read<RecommendedFlight>(`/api/package/flights/recommendations?${q}`, "recommendations"),
    read<BoardOption>(`/api/package/storefront/flights?${boardQuery}`, "options"),
  ]);
  const merged = new Map<string, PublishedRecommendation>();
  const inRange = (leg: RecommendationLeg) => leg.departure_at.slice(0,10) >= from && leg.departure_at.slice(0,10) <= to;
  const accept = (r: RecommendedFlight) => typeof r.id === "string" && r.id.length > 0 && validLeg(r.outbound, origin)
    && (!r.inbound || (validLeg(r.inbound, origin) && r.outbound.origin === origin && r.inbound.destination === origin))
    && (inRange(r.outbound) || (!!r.inbound && inRange(r.inbound)));
  if (recs.status === "fulfilled") for (const r of recs.value) if (r && accept(r)) merged.set(r.id, r);
  if (board.status === "fulfilled") for (const o of board.value) {
    if (!o || !o.outbound) continue;
    const r: PublishedRecommendation = {id:o.id,outbound:o.outbound,inbound:o.inbound??null,outboundDate:o.outbound.departure_at?.slice(0,10)??"",inboundDate:o.inbound?.departure_at?.slice(0,10)??null,nonstop:true,offerType:o.inbound?"paired_one_way":"one_way",journeyRole:o.inbound?"complete":o.outbound.origin===origin?"outbound":"return",recommendationLabel:"iumrah recommends"};
    if (!accept(r)) continue;
    const previous=merged.get(r.id);
    // A round-trip amount is never displayed as a single-leg fare.
    const price = !o.inbound && !previous?.inbound && o.currency?.toUpperCase()==="USD" && typeof o.perTravelerFare==="number" && Number.isFinite(o.perTravelerFare) && o.perTravelerFare>0 ? o.perTravelerFare : undefined;
    merged.set(r.id,{...(previous??r),...(price===undefined?{}:{oneWayPriceUSD:price})});
  }
  if (!merged.size && (recs.status === "rejected" || board.status === "rejected")) throw new Error("PUBLISHED_FLIGHTS_UNAVAILABLE");
  return {ok:true,recommendations:[...merged.values()].sort((a,b)=>a.outboundDate.localeCompare(b.outboundDate)||a.id.localeCompare(b.id)),partial:recs.status==="rejected"||board.status==="rejected"};
}
