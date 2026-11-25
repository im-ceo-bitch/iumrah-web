/** Official JourneyStore parity: Nuitee offers are chosen for exact guest composition.
 * No supplier inventory, rooms or prices are invented or reused across different stays.
 */
import { listNuiteeHotels, listNuiteeRates, roomSelection, type NuiteeListHotel, type NuiteeRoomOffer, type NuiteeRoomSelection } from "../nuitee/web-quote-contract";
import { type HotelSummary, type PackageTier, type StayPlan, type TravelerSelection } from "../web-package";
import { smartStayWindows } from "../smart/assemble-ios-v7";

export type UmrahCity = "makkah" | "madinah";
export const allowedStars: Record<PackageTier, readonly number[]> = {
  economy:[2,1], standard:[3], comfort:[4], luxury:[5],
};
export function officialStayWindows(
  original: StayPlan, scope: "makkah"|"both", firstCity: "JED"|"MED"
): StayPlan { return smartStayWindows(original,scope,firstCity); }

/** Child ages are compulsory supplier inputs; never invent an age. */
export function officialGuestDistribution(party: TravelerSelection, ages: readonly number[]): Array<{adults:number;children:number[]}> {
  const {adults,children,infants,rooms}=party;
  if(!Number.isInteger(adults)||adults<1||adults>9||!Number.isInteger(rooms)||rooms<1||rooms>adults||
    children<0||infants<0||adults+children+infants>9||infants>adults||
    ages.length!==children+infants||ages.some((age,i)=>!Number.isInteger(age)|| (i<children ? age<2||age>11 : age<0||age>1)))
    throw Error("OFFICIAL_GUEST_AGES_REQUIRED");
  const allocation=Array.from({length:rooms},(_,i)=>({adults:Math.floor(adults/rooms)+(i<adults%rooms?1:0),children:[] as number[]}));
  ages.forEach((age,i)=>allocation[i%rooms].children.push(age));
  if(allocation.some(room=>room.adults<1||room.adults>5))throw Error("OFFICIAL_ROOM_OCCUPANCY_UNAVAILABLE");
  return allocation;
}

export function officialHotelSummary(hotel:NuiteeListHotel):HotelSummary {
  const images=[hotel.coverImageURL,...(hotel.previewImages??[])].filter((url):url is string=>typeof url==="string"&&/^https:\/\//.test(url));
  const unique=[...new Set(images)];
  return {id:hotel.id,name:hotel.name,city:hotel.city,country:"SA",stars:hotel.stars??null,rating:hotel.rating??null,
    reviewCount:hotel.reviewCount??null,address:hotel.address??"",description:"",checkIn:null,checkOut:null,status:"catalog",
    amenities:[],rooms:[],images:unique.map((url,i)=>({id:`${hotel.id}:${i}`,url,position:i,isCover:i===0}))};
}

export async function officialHotelCatalog(city:UmrahCity,tier:PackageTier,stay:StayPlan,party:TravelerSelection,signal?:AbortSignal):Promise<HotelSummary[]> {
  const checkin=city==="makkah"?stay.makkahCheckIn:stay.madinahCheckIn;
  const checkout=city==="makkah"?stay.makkahCheckOut:stay.madinahCheckOut;
  if(checkout<=checkin)throw Error("OFFICIAL_INVALID_CITY_STAY");
  const raw=await listNuiteeHotels(city,{checkin,checkout,adults:Math.max(1,Math.ceil(party.adults/party.rooms))},signal);
  const allowed=allowedStars[tier];
  return raw.filter(h=>/^lp[a-z0-9]{1,50}$/i.test(h.id)&&allowed.includes(h.stars??-1)).map(officialHotelSummary);
}

export type OfficialRoomChoice = {occupancy:{adults:number;children:number[]};rates:NuiteeRoomOffer[]};
export async function officialRatesForHotel(
  city:UmrahCity, hotelId:string, stay:StayPlan, party:TravelerSelection, ages:readonly number[], signal?:AbortSignal,
):Promise<OfficialRoomChoice[]> {
  if(!/^lp[a-z0-9]{1,50}$/i.test(hotelId))throw Error("OFFICIAL_NUITEE_HOTEL_REQUIRED");
  const checkin=city==="makkah"?stay.makkahCheckIn:stay.madinahCheckIn;
  const checkout=city==="makkah"?stay.makkahCheckOut:stay.madinahCheckOut;
  const occupancy=officialGuestDistribution(party,ages);
  const cache=new Map<string,NuiteeRoomOffer[]>();
  const result:OfficialRoomChoice[]=[];
  for(const room of occupancy){
    if(signal?.aborted)throw Error("OFFICIAL_CANCELLED");
    const key=`${room.adults}:${room.children.join(",")}`;
    let rates=cache.get(key);
    if(!rates){rates=await listNuiteeRates(hotelId,{checkin,checkout,adults:room.adults,children:room.children},signal);cache.set(key,rates);}
    if(!rates.length)throw Error("OFFICIAL_NO_AVAILABLE_ROOMS");
    result.push({occupancy:room,rates});
  }
  return result;
}

export function officialSelectedRooms(
  city:UmrahCity,hotelId:string,stay:StayPlan,options:readonly OfficialRoomChoice[],selected:readonly number[]
):NuiteeRoomSelection[] {
  if(options.length!==selected.length||options.length<1)throw Error("OFFICIAL_INCOMPLETE_RATE_SELECTION");
  const checkin=city==="makkah"?stay.makkahCheckIn:stay.madinahCheckIn;
  const checkout=city==="makkah"?stay.makkahCheckOut:stay.madinahCheckOut;
  return options.map((room,i)=>{
    const rate=room.rates[selected[i]];
    if(!rate)throw Error("OFFICIAL_INCOMPLETE_RATE_SELECTION");
    return {...roomSelection({city,hotelId,checkin,checkout,...room.occupancy,rate}),id:`${city}:${i}`};
  });
}
