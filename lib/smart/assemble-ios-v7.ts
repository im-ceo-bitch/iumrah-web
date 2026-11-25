/** Supplier-verified Smart package assembly. Parallels SmartConfiguratorStore.assemble:
 * published flight -> Nuitee city rooms -> transfer -> trusted PackageEngine quote.
 * Never synthesize a quote or substitute a catalogue price for an authorized price.
 */
import { listNuiteeHotels, listNuiteeRates, roomSelection, validateSupplierRooms, type NuiteeListHotel, type NuiteeRoomSelection } from "@/lib/nuitee/web-quote-contract";
import { fetchPricePage, validUsdRate } from "@/lib/hotels/price-hydration";
import { resolvePublishedSelection, requestPackageQuote, stayPlanForJourney, type HotelSummary, type MealSelection, type PackageTier, type StayPlan, type WebPackageDraft } from "@/lib/web-package";
import { smartPartyCounts, smartTodayKey, type SmartPreferences } from "./ios-v7-contract";
import type { SmartFlightCandidate } from "@/lib/smart-plan";

import {smartAviasalesJourney} from "./aviasales-identity";
import type {SmartPlanResponse} from "./ios-v7-contract";
import type {DirectJourneyOption} from "@/lib/web-package";

type City = "makkah" | "madinah";
export type SmartAssemblyPhase = "flights" | "hotels" | "transfer" | "price" | "ready";
const stars:Record<PackageTier,readonly number[]>={economy:[2,1],standard:[3],comfort:[4],luxury:[5]};

function plusDays(day:string,n:number):string { const d=new Date(`${day}T00:00:00Z`);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10); }
export function smartStayWindows(stay:StayPlan,scope:"makkah"|"both",firstCity:"JED"|"MED"):StayPlan {
  if(scope==="makkah") return {...stay,makkahNights:stay.totalNights,makkahCheckIn:stay.startDate,makkahCheckOut:stay.endDate,madinahNights:0,madinahCheckIn:stay.endDate,madinahCheckOut:stay.endDate};
  if(firstCity==="JED")return {...stay,makkahCheckIn:stay.startDate,makkahCheckOut:plusDays(stay.startDate,stay.makkahNights),madinahCheckIn:plusDays(stay.startDate,stay.makkahNights),madinahCheckOut:stay.endDate};
  return stay;
}
export function splitSmartOccupancy(adults:number,childAges:readonly number[],count:number) {
  if(count<1||count>adults||adults+childAges.length>6)throw Error("SMART_ROOM_CAPACITY_UNAVAILABLE");
  return Array.from({length:count},(_,i)=>({adults:Math.floor(adults/count)+(i<adults%count?1:0),children:childAges.filter((_,idx)=>idx%count===i)}));
}
function summary(h:NuiteeListHotel):HotelSummary{
  const unique=[...new Set([h.coverImageURL,...(h.previewImages??[])].filter((x):x is string=>!!x))];
  return {id:h.id,name:h.name,city:h.city,country:"SA",address:h.address??"",description:"",checkIn:null,checkOut:null,status:"available",amenities:[],stars:h.stars??null,rating:h.rating??null,reviewCount:h.reviewCount??null,images:unique.map((url,i)=>({id:`${h.id}:${i}`,url,isCover:i===0,position:i})),rooms:[]};
}
function signalCheck(signal?:AbortSignal){ if(signal?.aborted)throw new DOMException("Cancelled","AbortError"); }
async function selectRooms(
  city:City,stay:StayPlan, preferences:SmartPreferences,tier:PackageTier,count:number,signal?:AbortSignal,excluding:readonly string[]=[]
):Promise<{hotel:HotelSummary;rooms:NuiteeRoomSelection[]}>{
  const checkin=city==="makkah"?stay.makkahCheckIn:stay.madinahCheckIn;
  const checkout=city==="makkah"?stay.makkahCheckOut:stay.madinahCheckOut;
  if(checkout<=checkin)throw Error("SMART_INVALID_STAY");
  const occupancy=splitSmartOccupancy(preferences.party.adults,preferences.party.childAges,count);
  const largest=occupancy.reduce((a,b)=>a.adults+a.children.length>=b.adults+b.children.length?a:b);
  const hotels=await listNuiteeHotels(city,{checkin,checkout,adults:largest.adults},signal);
  const candidates=hotels.filter(h=>stars[tier].includes(h.stars??3)&&!excluding.includes(h.id));
  let networkFailure=false;
  // iOS V7 traverses the entire eligible city snapshot in 40-item batches.
  for(let start=0;start<candidates.length;start+=40){
    signalCheck(signal);
    const group=candidates.slice(start,start+40);
    // SwiftUI Smart V7 ranks each eligible 40-hotel page by supplier USD
    // minimum and rating before it requests full offers. Do not book against
    // the minimum preview: rates() below still resolves real offer IDs.
    let ordered=group;
    let availability=new Map<string,string>();
    try{
      const priced=await fetchPricePage({city,checkin,checkout,adults:largest.adults,childrenAges:largest.children},group.map(h=>h.id),signal??new AbortController().signal);
      signalCheck(signal);
      const byID=new Map(priced.hotels.map(row=>[row.id,row]));
      availability=new Map(priced.hotels.map(row=>[row.id,row.rateStatus??""]));
      const score=(hotel:NuiteeListHotel)=>{
        const rate=byID.get(hotel.id)?.minimumRate;
        return validUsdRate(rate)?rate!.price:Infinity;
      };
      ordered=[...group].sort((a,b)=>score(a)-score(b)||(b.rating??0)-(a.rating??0));
    }catch(error){
      if(signal?.aborted)throw error;
      if(error instanceof Error&&/RATE_LIMIT|429/.test(error.message))throw Error("SMART_HOTEL_NETWORK_UNAVAILABLE");
      networkFailure=true; // Try detail offers rather than treating estimates as live rates.
    }
    for(const hotel of ordered){
      if(availability.get(hotel.id)==="no_availability")continue;
      signalCheck(signal);
      const rooms:NuiteeRoomSelection[]=[];
      const roomDetails:HotelSummary["rooms"]=[];
      try{
        const cache=new Map<string,Awaited<ReturnType<typeof listNuiteeRates>>>();
        for(let i=0;i<occupancy.length;i++){
          const o=occupancy[i];const key=`${o.adults}:${o.children.join(",")}`;
          let rates=cache.get(key);
          if(!rates){rates=await listNuiteeRates(hotel.id,{checkin,checkout,...o},signal);cache.set(key,rates);}
          signalCheck(signal);
          const available=rates.find(r=>r.currency.toUpperCase()==="USD"&&r.price>0&&r.offerId);
          if(!available)break;
          rooms.push({...roomSelection({city,hotelId:hotel.id,checkin,checkout,...o,rate:available}),id:`${city}:${i}`});
          roomDetails.push({id:available.roomId,name:available.roomName,maxGuests:o.adults+o.children.length,beds:null});
        }
      }catch(error){
        if(signal?.aborted)throw error;
        networkFailure=true;
        if(error instanceof Error && /RATE_LIMIT|429/.test(error.message))throw Error("SMART_HOTEL_NETWORK_UNAVAILABLE");
        continue;
      }
      if(rooms.length===count)return {hotel:{...summary(hotel),rooms:roomDetails},rooms};
    }
  }
  throw Error(networkFailure?"SMART_HOTEL_NETWORK_UNAVAILABLE":"SMART_ROOM_UNAVAILABLE");
}
export async function assembleSmartPublished(
  candidate:SmartFlightCandidate, preferences:SmartPreferences,tier:PackageTier,
  onPhase:(phase:SmartAssemblyPhase)=>void,signal?:AbortSignal
):Promise<WebPackageDraft>{
  signalCheck(signal);
  const party=smartPartyCounts(preferences.party);
  const first=preferences.scope==="makkah"?"JED":preferences.firstCity;
  const last=preferences.scope==="both"&&preferences.firstCity==="JED"?"MED":"JED";
  onPhase("flights");
  const journey=await resolvePublishedSelection({selection:candidate.selection,travelerCount:party.adults+party.children+party.infants,origin:preferences.origin,outboundDestination:first,returnOrigin:last});
  signalCheck(signal);
  if(journey.outbound.stops!==0||journey.inbound.stops!==0||journey.outbound.origin!==preferences.origin||journey.outbound.destination!==first||journey.inbound.origin!==last||journey.inbound.destination!==preferences.origin)throw Error("SMART_FLIGHT_VERIFICATION_FAILED");
  return assembleSmartVerifiedJourney(journey,preferences,tier,onPhase,signal);
}

/** Aviasales Data flight identity is re-resolved by PackageEngine against the
 * live supplier before an actual quote is granted. Adult-only per iOS V7. */
export async function assembleSmartDataPair(
  pair:NonNullable<SmartPlanResponse["dataPairs"]>[number],preferences:SmartPreferences,tier:PackageTier,
  onPhase:(phase:SmartAssemblyPhase)=>void,signal?:AbortSignal
):Promise<WebPackageDraft>{
  signalCheck(signal);onPhase("flights");
  const journey=smartAviasalesJourney(pair,preferences,smartTodayKey());
  return assembleSmartVerifiedJourney(journey,preferences,tier,onPhase,signal);
}

async function assembleSmartVerifiedJourney(
  journey:DirectJourneyOption,preferences:SmartPreferences,tier:PackageTier,
  onPhase:(phase:SmartAssemblyPhase)=>void,signal?:AbortSignal
):Promise<WebPackageDraft>{
  signalCheck(signal);
  const party=smartPartyCounts(preferences.party);
  const stay=smartStayWindows(stayPlanForJourney(journey),preferences.scope,preferences.firstCity);
  if(stay.totalNights<(preferences.scope==="both"?2:1))throw Error("SMART_INVALID_STAY");
  onPhase("hotels");
  const cities:City[]=preferences.scope==="both"?["makkah","madinah"]:["makkah"];
  const min=Math.max(1,Math.ceil(party.adults/5));
  const fallback=Math.min(party.adults,Math.max(min,Math.ceil((party.adults+party.children+party.infants+1)/2)));
  let found: {hotel:HotelSummary;rooms:NuiteeRoomSelection[]}[]|null=null;
  let count=min;
  for(let attempt=min;attempt<=fallback;attempt++){
    signalCheck(signal);
    try{found=[];for(const city of cities)found.push(await selectRooms(city,stay,preferences,tier,attempt,signal));count=attempt;break;}
    catch(error){found=null;if(signal?.aborted)throw error;if(attempt===fallback)throw error;}
  }
  if(!found?.length)throw Error("SMART_ROOM_UNAVAILABLE");
  const travelers={...party,rooms:count};
  const nuiteeRooms=found.flatMap(f=>f.rooms);
  if(!validateSupplierRooms(nuiteeRooms,{...travelers,includeMadinah:preferences.scope==="both",stays:stay}))throw Error("SMART_ROOM_OCCUPANCY_MISMATCH");
  const makkah=found[0].hotel;
  const madinah=preferences.scope==="both"?found[1].hotel:makkah;
  onPhase("transfer");
  const transferVehicle="carnival" as const; // JourneyStore.recommendedTransferVehicle()
  const meals:MealSelection={makkahLunch:tier==="economy"||tier==="standard",makkahDinner:tier==="economy"||tier==="standard",madinahDinner:preferences.scope==="both"&&(tier==="economy"||tier==="standard")};
  onPhase("price");
  const quote=await requestPackageQuote({tier,travelers,journey,stay,meals,transferVehicle,haramainEnabled:false,haramainFareClass:"economy",haramainTicketCount:party.adults+party.children,makkahHotelId:makkah.id,makkahRoomId:nuiteeRooms.find(r=>r.city==="makkah")?.roomId??null,madinahHotelId:preferences.scope==="both"?madinah.id:null,madinahRoomId:nuiteeRooms.find(r=>r.city==="madinah")?.roomId??null,nuiteeRooms});
  signalCheck(signal);
  if(quote.resolvedTier&&quote.resolvedTier!==tier)throw Error("SMART_TIER_MISMATCH");
  if(!quote.quoteId?.startsWith("server-")||!quote.quoteProof?.trim()||quote.bookingAllowed!==true||!Number.isFinite(quote.totalPackagePrice)||quote.totalPackagePrice<=0)throw Error("SMART_QUOTE_UNAVAILABLE");
  onPhase("ready");
  return {version:1,createdAt:new Date().toISOString(),originCode:preferences.origin,tier,travelers,journey,stay,meals,transferVehicle,haramainEnabled:false,haramainFareClass:"economy",haramainTicketCount:party.adults+party.children,makkahHotel:makkah,madinahHotel:madinah,makkahRoomId:nuiteeRooms.find(r=>r.city==="makkah")?.roomId??null,madinahRoomId:nuiteeRooms.find(r=>r.city==="madinah")?.roomId??null,nuiteeRooms,quote};
}

/** iOS Smart V7 hotel replacement is transactional. A supplier or quote failure
 * must leave the previous priced package intact and unmodified.
 */
export async function replaceSmartHotel(
  current:WebPackageDraft,preferences:SmartPreferences,city:City,
  excludedHotelIDs:readonly string[],onPhase:(phase:SmartAssemblyPhase)=>void,signal?:AbortSignal
):Promise<WebPackageDraft>{
  signalCheck(signal);
  if(city==="madinah"&&current.stay.madinahNights<=0)throw Error("SMART_INVALID_STAY");
  if(current.travelers.adults!==preferences.party.adults ||
    current.travelers.children!==smartPartyCounts(preferences.party).children ||
    current.travelers.infants!==smartPartyCounts(preferences.party).infants)throw Error("SMART_ROOM_OCCUPANCY_MISMATCH");
  onPhase("hotels");
  const selected=await selectRooms(city,current.stay,preferences,current.tier,current.travelers.rooms,signal,excludedHotelIDs);
  signalCheck(signal);
  const nuiteeRooms=[...(current.nuiteeRooms??[]).filter(room=>room.city!==city),...selected.rooms];
  if(!validateSupplierRooms(nuiteeRooms,{...current.travelers,includeMadinah:current.stay.madinahNights>0,stays:current.stay}))throw Error("SMART_ROOM_OCCUPANCY_MISMATCH");
  const makkah=city==="makkah"?selected.hotel:current.makkahHotel;
  const madinah=city==="madinah"?selected.hotel:current.madinahHotel;
  const makkahRoomId=nuiteeRooms.find(r=>r.city==="makkah")?.roomId??null;
  const madinahRoomId=current.stay.madinahNights>0?nuiteeRooms.find(r=>r.city==="madinah")?.roomId??null:null;
  onPhase("price");
  const quote=await requestPackageQuote({
    tier:current.tier,travelers:current.travelers,journey:current.journey,stay:current.stay,
    meals:current.meals,transferVehicle:current.transferVehicle,
    haramainEnabled:current.haramainEnabled,haramainFareClass:current.haramainFareClass,
    haramainTicketCount:current.haramainTicketCount,makkahHotelId:makkah.id,makkahRoomId,
    madinahHotelId:current.stay.madinahNights>0?madinah.id:null,madinahRoomId,nuiteeRooms
  });
  signalCheck(signal);
  if(quote.resolvedTier&&quote.resolvedTier!==current.tier)throw Error("SMART_TIER_MISMATCH");
  if(!quote.quoteId?.startsWith("server-")||!quote.quoteProof?.trim()||quote.bookingAllowed!==true||
     !Number.isFinite(quote.totalPackagePrice)||quote.totalPackagePrice<=0)throw Error("SMART_QUOTE_UNAVAILABLE");
  onPhase("ready");
  return {...current,createdAt:new Date().toISOString(),makkahHotel:makkah,madinahHotel:madinah,
    makkahRoomId,madinahRoomId,nuiteeRooms,quote};
}
