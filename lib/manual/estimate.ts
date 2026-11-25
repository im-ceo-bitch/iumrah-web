import type { CuratedFlightRecommendation, StorefrontLeg } from "../web-package";
import type { NuiteeRoomSelection } from "../nuitee/web-quote-contract";

// Wire shape of IumrahManualEstimateRequest.swift. Estimates never authorize booking.
export type EstimateFlight = { identity: string; origin: string; destination: string; departureDate: string; cabin: string };
export type ManualEstimateRequest = {
  adults: number; includeMadinah: boolean; start: string; end: string;
  transferVehicle: "malibu" | "carnival" | "yukon" | null;
  haramain: {enabled:boolean;fareClass:"economy"|"business";ticketCount:number};
  rooms: NuiteeRoomSelection[]; flights: EstimateFlight[];
};
export type ManualEstimate = { totalPackagePrice:number;pricePerPerson:number;currency:string;bookingAllowed:false;pairedFareIncluded:boolean;provisionalTier:boolean };
function flight(item:CuratedFlightRecommendation,leg:StorefrontLeg,day:string):EstimateFlight {
  return {identity:`curated:${item.id}`,origin:leg.origin,destination:leg.destination,departureDate:day.slice(0,10),cabin:item.cabinClass||"economy"};
}
export function estimateFlights(complete?:CuratedFlightRecommendation,out?:CuratedFlightRecommendation,inbound?:CuratedFlightRecommendation):EstimateFlight[] {
  if(complete?.inbound && complete.inboundDate) return [flight(complete,complete.outbound,complete.outboundDate),flight(complete,complete.inbound,complete.inboundDate)];
  return [...(out?[flight(out,out.outbound,out.outboundDate)]:[]),...(inbound?[flight(inbound,inbound.outbound,inbound.outboundDate)]:[])];
}
export function validEstimateRequest(input:ManualEstimateRequest):boolean {
  return Number.isInteger(input.adults)&&input.adults>=1&&input.adults<=6&&
    /^\d{4}-\d{2}-\d{2}$/.test(input.start)&&/^\d{4}-\d{2}-\d{2}$/.test(input.end)&&input.end>input.start&&
    (input.flights.length>0||input.rooms.length>0)&&input.flights.length<=2&&
    input.rooms.length<=(input.includeMadinah?2:1)&&input.rooms.every(r=>r.adults===input.adults&&r.children.length===0&&r.checkout>r.checkin)&&
    input.flights.every(f=>(/^(?:curated:[A-Za-z0-9_-]+|aviasales:ow:[A-Z]{3}:[A-Z]{3}:\d{4}-\d{2}-\d{2}:-:[A-Z0-9]+:[A-Z0-9]+:-:-)$/.test(f.identity))&&/^[A-Z]{3}$/.test(f.origin)&&/^[A-Z]{3}$/.test(f.destination));
}
export async function requestManualEstimate(input:ManualEstimateRequest,signal?:AbortSignal):Promise<ManualEstimate> {
  if(!validEstimateRequest(input)) throw Error("MANUAL_ESTIMATE_INVALID");
  const response=await fetch("/api/package/estimate",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(input),cache:"no-store",signal});
  const data=await response.json().catch(()=>null) as {ok?:boolean;estimate?:Omit<ManualEstimate,"bookingAllowed">;error?:string}|null;
  const estimate=data?.estimate;
  if(!response.ok||!data?.ok||!estimate||!Number.isFinite(estimate.totalPackagePrice)||estimate.totalPackagePrice<0||!Number.isFinite(estimate.pricePerPerson)||estimate.pricePerPerson<0||estimate.currency!=="USD")throw Error(data?.error||"MANUAL_ESTIMATE_UNAVAILABLE");
  return {totalPackagePrice:estimate.totalPackagePrice,pricePerPerson:estimate.pricePerPerson,currency:estimate.currency,bookingAllowed:false,pairedFareIncluded:estimate.pairedFareIncluded===true,provisionalTier:estimate.provisionalTier===true};
}
