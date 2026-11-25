import type { CuratedFlightRecommendation, DirectJourneyOption, StorefrontLeg } from '../web-package';
import type { EstimateFlight } from './estimate';
import { departureInstant } from '../flights/validity';
import type { FlightOffer } from '../flights/discovery';

export type ManualFlight = { id: string; identity: string; source: 'published'|'data'; day: string; leg: StorefrontLeg; paired: boolean };
const cabinKey = (s: string) => s.trim().toLowerCase().replace(/[ -]/g,"_");
const token = (s:string) => s.toUpperCase().replace(/[^A-Z0-9]/g,'');
const dayPattern=/^\d{4}-\d{2}-\d{2}$/;
export function manualPublishedFlight(row:CuratedFlightRecommendation, direction:'outbound'|'inbound'='outbound'):ManualFlight|null {
 const leg=direction==='inbound'?row.inbound:row.outbound;
 const day=(direction==='inbound'?row.inboundDate:row.outboundDate)?.slice(0,10);
 if(!leg||!day||!dayPattern.test(day)||!row.id)return null;
 return {id:row.id,identity:`curated:${row.id}`,source:'published',day,leg,paired:!!row.inbound};
}
export function manualDataFlight(offer:FlightOffer,from:string,to:string,day:string,now=Date.now()):ManualFlight|null {
 if(!offer||offer.returnAt||offer.origin!==from||offer.destination!==to||
 (offer.originAirport&&offer.originAirport!==from)||(offer.destinationAirport&&offer.destinationAirport!==to)||
 !dayPattern.test(day)||offer.departureAt?.slice(0,10)!==day||!Number.isFinite(offer.price)||offer.price<=0||
 !Number.isInteger(offer.durationMinutes)||offer.durationMinutes<=0||offer.durationMinutes>4320||
 !Number.isInteger(offer.transfers)||offer.transfers<0||offer.transfers>5||
 typeof offer.airlineCode!=='string'||typeof offer.flightNumber!=='string')return null;
 const start=departureInstant(offer.departureAt,from);
 const airline=token(offer.airlineCode), number=token(offer.flightNumber);
 if(start===null||start<now+180*60000||!airline||!number)return null;
 const identity=['aviasales','ow',from,to,day,'-',airline,number,'-','-'].join(':');
 return {id:identity,identity,source:'data',day,paired:false,leg:{airline:airline,airline_code:airline,flight_number:offer.flightNumber,origin:from,destination:to,departure_at:offer.departureAt,arrival_at:new Date(start+offer.durationMinutes*60000).toISOString(),duration_minutes:offer.durationMinutes,stops:offer.transfers,cabin_class:'economy'}};
}
export async function fetchManualDataFlights(from:string,to:string,day:string,signal?:AbortSignal):Promise<ManualFlight[]> {
 const q=new URLSearchParams({origin:from,destination:to,departure:day});
 const r=await fetch(`/discovery-data/fares?${q}`,{signal,cache:'no-store'});
 const data=await r.json().catch(()=>null) as {ok?:boolean;offers?:FlightOffer[]}|null;
 if(!r.ok||data?.ok!==true||!Array.isArray(data.offers))throw Error('MANUAL_DATA_UNAVAILABLE');
 const result=new Map<string,ManualFlight>();
 for(const row of data.offers){const f=manualDataFlight(row,from,to,day);if(f&&!result.has(f.id))result.set(f.id,f);}
 return [...result.values()];
}
export function manualFlightEstimate(f:ManualFlight):EstimateFlight{return {identity:f.identity,origin:f.leg.origin,destination:f.leg.destination,departureDate:f.day,cabin:f.leg.cabin_class||'economy'};}
/** iOS IumrahManualJourneyStore.sourceCompatible and JourneyStore.aviasalesProviderIdentity.
 * Never split a linked fare or combine a linked pair with a standalone leg. */
export function manualJourneyIdentity(out:ManualFlight,back:ManualFlight):string|null {
 if(out.leg.origin!==back.leg.destination||!['JED','MED'].includes(out.leg.destination)||!['JED','MED'].includes(back.leg.origin)||back.day<=out.day)return null;
 const a=departureInstant(out.leg.arrival_at,out.leg.destination),b=departureInstant(back.leg.departure_at,back.leg.origin);
 if(a===null||b===null||b<=a)return null;
 if(cabinKey(out.leg.cabin_class)!==cabinKey(back.leg.cabin_class))return null;
 if(out.paired||back.paired)return out.paired&&back.paired&&out.identity===back.identity?out.identity:null;
 if(out.source==='published'&&back.source==='published')return out.id!==back.id?'published':null;
 if(cabinKey(out.leg.cabin_class)!=='economy'||cabinKey(back.leg.cabin_class)!=='economy')return null;
 if(out.source!==back.source)return `mixed:${out.identity}~${back.identity}`;
 const parts=['aviasales','pair',out.leg.origin,out.leg.destination,out.day,back.day,token(out.leg.airline_code),token(out.leg.flight_number),token(back.leg.airline_code),token(back.leg.flight_number)];
 if(back.leg.origin!==out.leg.destination)parts.push(back.leg.origin,back.leg.destination);
 return parts.join(':');
}
export function manualExternalJourney(out:ManualFlight,back:ManualFlight):DirectJourneyOption {
 const id=manualJourneyIdentity(out,back);
 if(!id||(!id.startsWith('aviasales:')&&!id.startsWith('mixed:'))||id.length>220)throw Error('MANUAL_FLIGHT_MISMATCH');
 return {id,providerItineraryId:id,outboundOfferId:out.id,inboundOfferId:back.id,outbound:out.leg,inbound:back.leg,currency:'USD',observedAt:new Date().toISOString()};
}
