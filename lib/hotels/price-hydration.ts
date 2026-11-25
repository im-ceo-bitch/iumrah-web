/**
 * iOS V7 NuiteeCatalogModel: 40-ID supplier price pages in concurrent pairs,
 * then bounded three-at-a-time detail rate recovery. Never re-order cards or
 * use an unverified quote as a supplier price.
 */
export type RateSummary = { price:number; currency:string; hotelId?:string };
export type PriceRow = {id:string;minimumRate?:RateSummary;rateStatus?:string};
export type PricePage = {ok:boolean;hotels:PriceRow[];sandbox?:boolean;pricesStale?:boolean;rateError?:string;error?:string};
export type PriceRequest = {city:"makkah"|"madinah";checkin:string;checkout:string;adults:number;childrenAges:number[]};
export const NUITEE_BULK_SIZE = 40;
export const NUITEE_BULK_CONCURRENCY = 2;
export const NUITEE_RECOVERY_CONCURRENCY = 3;
export const NUITEE_PRICE_CACHE_TTL = 900_000;

export function scopeKey(req:PriceRequest){return `${req.city}:${req.checkin}:${req.checkout}:${req.adults}:${req.childrenAges.join(',')}`;}
export function validUsdRate(rate?:RateSummary|null){return !!rate&&rate.currency?.toUpperCase()==='USD'&&Number.isFinite(rate.price)&&rate.price>0;}
export function missingRates(ids:readonly string[],rows:readonly PriceRow[]){
 const prices=new Map(rows.map(r=>[r.id,r]));
 return ids.filter(id=>!validUsdRate(prices.get(id)?.minimumRate) || prices.get(id)?.rateStatus==='cached');
}
export async function fetchPricePage(req:PriceRequest,ids:string[],signal:AbortSignal):Promise<PricePage>{
 const q = new URLSearchParams({city:req.city,checkin:req.checkin,checkout:req.checkout,
    adults:String(req.adults),hotelIds:ids.join(','),children:req.childrenAges.join(',')});
 const response=await fetch(`/discovery-data/hotel-prices?${q}`,{signal,cache:'no-store'});
 const body=await response.json().catch(()=>null) as PricePage|null;
 if(response.status===429||body?.rateError==='NUITEE_RATE_LIMIT'||body?.error==='NUITEE_RATE_LIMIT')throw Error('NUITEE_RATE_LIMIT');
 if(!response.ok||body?.ok!==true||!Array.isArray(body.hotels))throw Error(body?.rateError||body?.error||'NUITEE_RATES_UNAVAILABLE');
 return body;
}
export type DetailRates={ok:boolean;rates:Array<{price:number;currency:string;roomId?:string;offerId?:string}>;availabilityConfirmed?:boolean;rateError?:string};
export async function recoverHotelRate(req:PriceRequest,id:string,signal:AbortSignal):Promise<PriceRow>{
 const params = new URLSearchParams({hotelId:id,checkin:req.checkin,checkout:req.checkout,adults:String(req.adults),children:req.childrenAges.join(',')});
 const response=await fetch(`/discovery-data/rates?${params}`,{signal,cache:'no-store'});
 const body=await response.json().catch(()=>null) as DetailRates|null;
 if(!response.ok||body?.ok!==true||!Array.isArray(body.rates)) return {id,rateStatus:'provider_error'};
 const available=body.rates.filter(rate=>validUsdRate(rate)).sort((a,b)=>a.price-b.price)[0];
 if(available)return {id,minimumRate:{price:available.price,currency:'USD',hotelId:id},rateStatus:'available'};
 return {id,rateStatus:body.availabilityConfirmed?'no_availability':'provider_error'};
}
export async function hydrateHotelPrices(
 req:PriceRequest,ids:readonly string[],signal:AbortSignal,
 onBatch:(rows:PriceRow[],options:{pricesStale?:boolean;rateError?:string})=>void,
 onError:(code:string)=>void,
):Promise<void>{
 const unique=[...new Set(ids.filter(Boolean))];
 const pages:Array<string[]>=[];for(let i=0;i<unique.length;i+=NUITEE_BULK_SIZE)pages.push(unique.slice(i,i+NUITEE_BULK_SIZE));
 const unresolved:string[]=[];
 for(let index=0;index<pages.length;index+=NUITEE_BULK_CONCURRENCY){
   if(signal.aborted)return;
   const pair=pages.slice(index,index+NUITEE_BULK_CONCURRENCY);
   const results=await Promise.allSettled(pair.map(ids=>fetchPricePage(req,ids,signal)));
   if(signal.aborted)return;
   for(let i=0;i<results.length;i++){
     const ids=pair[i], result=results[i];
     if(result.status==='rejected'){
       const code=result.reason instanceof Error?result.reason.message:'NUITEE_RATES_UNAVAILABLE';
       if(code==='NUITEE_RATE_LIMIT'){onError(code);return;}
       unresolved.push(...ids);onError('NUITEE_RATES_UNAVAILABLE');continue;
     }
     const response=result.value;
     const rows=response.hotels.filter(row=>ids.includes(row.id));
     onBatch(rows,{pricesStale:response.pricesStale,rateError:response.rateError});
     unresolved.push(...missingRates(ids,rows));
     if(response.rateError==='NUITEE_RATE_LIMIT'){
       onError('NUITEE_RATE_LIMIT');return;
     }
   }
 }
 // Per-hotel provider fallback, just like the detail page. Each group is at
 // most 3 concurrent; a rate-limit error is not retried in an infinite loop.
 for(let i=0;i<unresolved.length;i+=NUITEE_RECOVERY_CONCURRENCY){
   if(signal.aborted)return;
   const group=unresolved.slice(i,i+NUITEE_RECOVERY_CONCURRENCY);
   const results=await Promise.allSettled(group.map(id=>recoverHotelRate(req,id,signal)));
   if(signal.aborted)return;
   const recovered=results.map((r,index)=>r.status==='fulfilled'?r.value:{id:group[index],rateStatus:'provider_error'});
   onBatch(recovered,{});
 }
}
