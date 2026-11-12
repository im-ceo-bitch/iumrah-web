import type { RecommendedFlight, RecommendationLeg } from "@/lib/flights/discovery";

const BACKEND = "https://iumrah.app"; // AppConfig.apiBaseURL in iOS
const direct = (leg: RecommendationLeg | null | undefined) => !!leg && leg.stops === 0 && typeof leg.departure_at === "string";
/** Mirrors iOS: read both D1 projections, deduplicate by published ID, prefer recommendations. */
export async function loadPublishedFlights(origin: string, from?: string, to?: string, limit = "1000") {
  const params = new URLSearchParams({ umrah_origin: origin, limit });
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const request = async (path: string) => {
    const response = await fetch(new URL(path, BACKEND), { cache: "no-store", headers: { accept: "application/json" } });
    if (!response.ok) throw new Error("Published source unavailable");
    return response.json();
  };
  const [primary, board] = await Promise.allSettled([request(`/api/package/flights/recommendations?${params}`), request(`/api/package/storefront/flights?origin=${encodeURIComponent(origin)}`)]);
  const result = new Map<string, RecommendedFlight>();
  const include = (item: RecommendedFlight) => {
    if (!item?.id || !direct(item.outbound) || (item.inbound && !direct(item.inbound)) || item.nonstop === false) return;
    if ((from && item.outboundDate < from) || (to && item.outboundDate > to)) return;
    result.set(item.id, { id: item.id, outboundDate: item.outboundDate, inboundDate: item.inboundDate, outbound: item.outbound, inbound: item.inbound, journeyRole: item.journeyRole, offerType: item.offerType, recommendationLabel: item.recommendationLabel, nonstop: true });
  };
  const primaryOK = primary.status === "fulfilled" && primary.value?.ok && Array.isArray(primary.value.recommendations);
  const boardOK = board.status === "fulfilled" && board.value?.ok && Array.isArray(board.value.options);
  if (primaryOK && primary.status === "fulfilled") for (const item of primary.value.recommendations as RecommendedFlight[]) include(item);
  if (boardOK && board.status === "fulfilled") {
    for (const item of board.value.options as Array<{ id: string; outbound: RecommendationLeg; inbound?: RecommendationLeg | null }>) {
      if (!item?.id || result.has(item.id) || !direct(item.outbound)) continue;
      const outbound = item.outbound;
      const inbound = item.inbound ?? null;
      const role = inbound ? (outbound.origin === origin && inbound.destination === origin ? "complete" : null) : outbound.origin === origin ? "outbound" : outbound.destination === origin ? "return" : null;
      if (!role) continue;
      include({ id: item.id, outboundDate: outbound.departure_at.slice(0, 10), inboundDate: inbound?.departure_at.slice(0, 10) ?? null, outbound, inbound, journeyRole: role, nonstop: true, offerType: inbound ? "paired_one_way" : "one_way", recommendationLabel: "iumrah recommends" });
    }
  }
  if (!primaryOK && !boardOK) throw new Error("Published flights unavailable");
  return Array.from(result.values()).sort((a,b)=>a.outboundDate.localeCompare(b.outboundDate)||a.id.localeCompare(b.id));
}
