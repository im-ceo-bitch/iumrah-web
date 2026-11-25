import { manualExternalJourney, manualJourneyIdentity, type ManualFlight } from './flight-sources';
import { quoteReadyForBooking, requestPackageQuote, resolvePublishedSelection, stayPlanForJourney, type HotelSummary, type MealSelection, type PackageTier, type StayPlan, type TravelerSelection, type WebPackageDraft } from '../web-package';
import { validateSupplierRooms, type NuiteeRoomSelection } from '../nuitee/web-quote-contract';
export type ManualHotel = {hotel:HotelSummary;roomId:string;room:NuiteeRoomSelection};
export type ManualQuoteInput = {origin:string;scope:'makkah'|'both';arrival:'JED'|'MED';returnOrigin:'JED'|'MED';party:TravelerSelection;out:ManualFlight;back:ManualFlight;makkah:ManualHotel;madinah:ManualHotel|null;transfer:'malibu'|'carnival'|'yukon';meals:MealSelection;haramain:boolean;fareClass:'economy'|'business';trainTickets:number};
const add=(day:string,count:number)=>{const d=new Date(`${day}T00:00:00Z`);d.setUTCDate(d.getUTCDate()+count);return d.toISOString().slice(0,10);};
export function manualStay(base:StayPlan,scope:'makkah'|'both',arrival:'MED'|'JED'):StayPlan {
 if(scope==='makkah')return {...base,makkahNights:base.totalNights,makkahCheckIn:base.startDate,makkahCheckOut:base.endDate,madinahNights:0,madinahCheckIn:base.endDate,madinahCheckOut:base.endDate};
 if(arrival==='JED')return {...base,makkahCheckIn:base.startDate,makkahCheckOut:add(base.startDate,base.makkahNights),madinahCheckIn:add(base.startDate,base.makkahNights),madinahCheckOut:base.endDate};
 return base;
}
export function manualTier(makkah:ManualHotel|null,madinah:ManualHotel|null):PackageTier {
 const stars=Math.max(makkah?.hotel.stars??0,madinah?.hotel.stars??0);
 return stars===0?'standard':stars<=2?'economy':stars===3?'standard':stars===4?'comfort':'luxury';
}
export function manualMeals(tier:PackageTier,both:boolean,meals:MealSelection):MealSelection {
 return tier==='economy'||tier==='standard'?{makkahLunch:true,makkahDinner:true,madinahDinner:both}:{...meals,madinahDinner:both&&meals.madinahDinner};
}
export function manualRooms(makkah:ManualHotel|null,madinah:ManualHotel|null,meals:MealSelection):NuiteeRoomSelection[] {
 return [...(makkah?[makkah.room]:[]),...(madinah?[madinah.room]:[])].map(room=>({...room,meals:{breakfast:true,lunch:room.city==='makkah'&&meals.makkahLunch,dinner:room.city==='makkah'?meals.makkahDinner:meals.madinahDinner}}));
}
export async function buildManualQuote(input:ManualQuoteInput,signal?:AbortSignal):Promise<WebPackageDraft> {
 const {out,back,scope,arrival,returnOrigin,party,makkah,madinah,transfer,origin}=input;
 const both=scope==='both';
 if(!manualJourneyIdentity(out,back)||out.leg.origin!==origin||out.leg.destination!==arrival||back.leg.origin!==returnOrigin||back.leg.destination!==origin||(!both&&(arrival!=='JED'||returnOrigin!=='JED'))||party.adults<1||party.adults>5||party.children!==0||party.infants!==0||party.rooms!==1||({malibu:3,carnival:7,yukon:6}[transfer]<party.adults)||both&&!madinah)throw Error('MANUAL_INCOMPLETE');
 const journey=out.source==='data'||back.source==='data'?manualExternalJourney(out,back):await resolvePublishedSelection({selection:{completeID:out.paired?out.id:null,outboundID:out.paired?null:out.id,returnID:out.paired?null:back.id},travelerCount:party.adults,origin,outboundDestination:arrival,returnOrigin});
 if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
 const stay=manualStay(stayPlanForJourney(journey),scope,arrival);
 const tier=manualTier(makkah,both?madinah:null),meals=manualMeals(tier,both,input.meals),nuiteeRooms=manualRooms(makkah,both?madinah:null,meals);
 if(!validateSupplierRooms(nuiteeRooms,{...party,includeMadinah:both,stays:stay}))throw Error('NUITEE_ROOM_SELECTION_INCOMPLETE');
 const haramainEnabled=input.haramain&&both,haramainTicketCount=Math.min(input.trainTickets,party.adults);
 const quote=await requestPackageQuote({tier,travelers:party,journey,stay,meals,transferVehicle:transfer,haramainEnabled,haramainFareClass:input.fareClass,haramainTicketCount,makkahHotelId:makkah.hotel.id,makkahRoomId:makkah.roomId,madinahHotelId:both?madinah?.hotel.id??null:null,madinahRoomId:both?madinah?.roomId??null:null,nuiteeRooms});
 if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
 if(quote.resolvedTier&&quote.resolvedTier!==tier)throw Error('PACKAGE_TIER_MISMATCH');
 const draft:WebPackageDraft={version:1,createdAt:new Date().toISOString(),originCode:origin,tier,travelers:party,journey,stay,meals,transferVehicle:transfer,haramainEnabled,haramainFareClass:input.fareClass,haramainTicketCount,makkahHotel:makkah.hotel,madinahHotel:madinah?.hotel??makkah.hotel,makkahRoomId:makkah.roomId,madinahRoomId:both?madinah?.roomId??null:null,nuiteeRooms,quote};
 if(!quoteReadyForBooking(draft))throw Error('UNVERIFIED_QUOTE');
 return draft;
}
