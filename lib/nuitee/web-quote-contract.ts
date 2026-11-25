/** Exact Nuitee room identity and occupancy wire contract used by iOS V7 and PackageEngine.
 * The supplier total is informational; only /api/package/quote may authorize booking.
 */
export type NuiteeRoomSelection = {
  id: string;
  city: 'makkah' | 'madinah';
  hotelId: string;
  offerId: string;
  roomId: string;
  checkin: string;
  checkout: string;
  adults: number;
  children: number[];
  meals?: {breakfast?:boolean;lunch?:boolean;dinner?:boolean};
};
export type NuiteeListHotel = {
  id: string; name: string; city: string; address?: string;
  stars?: number | null; rating?:number|null; reviewCount?:number|null;
  coverImageURL?:string|null;previewImages?:string[]|null;
};
export type NuiteeRoomOffer = {
  offerId:string;roomId:string;roomName:string;mealPlan:string;
  price:number;currency:string;refundable:boolean;
  cancellationDescription?:string;
};
export type NuiteeRatesEnvelope = {
  ok:boolean;
  rates:NuiteeRoomOffer[];
  checkin:string;checkout:string;adults:number;
  availabilityConfirmed?:boolean;
  error?:string;
};
export type NuiteeListEnvelope = {ok:boolean;hotels:NuiteeListHotel[];error?:string};
export function validHotelOffer(rate:NuiteeRoomOffer) {
  return !!rate.offerId && typeof rate.roomId === "string" && rate.offerId.length <= 20000 &&
    Number.isFinite(rate.price) && rate.price>0 && rate.currency?.toUpperCase()==='USD';
}
export function roomSelection(input:{city:'makkah'|'madinah';hotelId:string;checkin:string;checkout:string;adults:number;children:number[];rate:NuiteeRoomOffer}):NuiteeRoomSelection {
  if(!validHotelOffer(input.rate)||!/^lp[a-z0-9]{1,50}$/i.test(input.hotelId)||
      !/^\d{4}-\d{2}-\d{2}$/.test(input.checkin)||!/^\d{4}-\d{2}-\d{2}$/.test(input.checkout)||
      input.checkout <= input.checkin||!Number.isInteger(input.adults)||input.adults<1||input.adults>6||
      input.children.some(age=>!Number.isInteger(age)||age<0||age>17)) throw new Error('NUITEE_INVALID_SELECTED_RATE');
  return {id:`${input.city}:0`,city:input.city,hotelId:input.hotelId,offerId:input.rate.offerId,
    roomId:input.rate.roomId,checkin:input.checkin,checkout:input.checkout,
    adults:input.adults,children:[...input.children]};
}
export function validateSupplierRooms(
  rooms:readonly NuiteeRoomSelection[],
  expected:{adults:number;children:number;infants:number;rooms:number;includeMadinah:boolean;
    stays:{makkahCheckIn:string;makkahCheckOut:string;madinahCheckIn:string;madinahCheckOut:string}}
):boolean {
  const cities: Array<'makkah'|'madinah'> = expected.includeMadinah?['makkah','madinah']:['makkah'];
  if(rooms.length!==expected.rooms*cities.length)return false;
  if(new Set(rooms.map(x=>x.id)).size!==rooms.length)return false;
  for (const city of cities){
    const selected=rooms.filter(x=>x.city===city);
    if(selected.length!==expected.rooms ||new Set(selected.map(x=>x.hotelId)).size!==1 ||
       selected.some(x=>!x.hotelId||!x.offerId||typeof x.roomId !== "string"||x.offerId.length>20000||
         x.checkin!==expected.stays[`${city}CheckIn`] || x.checkout!==expected.stays[`${city}CheckOut`] ||
         x.checkout<=x.checkin||!Number.isInteger(x.adults)||x.adults<1||!Array.isArray(x.children)||
         x.children.some(a=>!Number.isInteger(a)||a<0||a>17)))return false;
    if(selected.reduce((s,r)=>s+r.adults,0)!==expected.adults ||
      selected.reduce((s,r)=>s+r.children.length,0)!==expected.children+expected.infants) return false;
  }
  return true;
}
export async function listNuiteeHotels(city:'makkah'|'madinah', stay:{checkin:string;checkout:string;adults:number},signal?:AbortSignal):Promise<NuiteeListHotel[]>{
  const url = new URLSearchParams({city,checkin:stay.checkin,checkout:stay.checkout,adults:String(stay.adults),catalogOnly:'1'});
  const response=await fetch(`/discovery-data/hotels?${url}`,{signal,cache:'no-store'});
  const payload=await response.json().catch(()=>null) as NuiteeListEnvelope|null;
  if(!response.ok||payload?.ok!==true||!Array.isArray(payload.hotels))throw new Error(payload?.error||'NUITEE_CATALOG_UNAVAILABLE');
  return [...new Map(payload.hotels.filter(h=>h.id&&h.name).map(h=>[h.id,h])).values()];
}
export async function listNuiteeRates(hotelId:string,stay:{checkin:string;checkout:string;adults:number;children:number[]},signal?:AbortSignal):Promise<NuiteeRoomOffer[]>{
  const query = new URLSearchParams({hotelId,checkin:stay.checkin,checkout:stay.checkout,adults:String(stay.adults),children:stay.children.join(',')});
  const response=await fetch(`/discovery-data/rates?${query}`,{signal,cache:'no-store'});
  const payload=await response.json().catch(()=>null) as NuiteeRatesEnvelope|null;
  if(!response.ok||payload?.ok!==true||!Array.isArray(payload.rates)||payload.availabilityConfirmed===false)throw new Error(payload?.error||'NUITEE_RATES_UNAVAILABLE');
  return payload.rates.filter(validHotelOffer).sort((a,b)=>a.price-b.price);
}
