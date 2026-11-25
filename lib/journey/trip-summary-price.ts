/** Public contract from TripSummaryPublicPrice in iOS and Business trip-summary-pricing.mjs.
 * Render only server-supplied amounts. Integer cents check mirrors the native gate. */
export type TripSummaryPrice={version:string;currency:string;components:{code:string;label:string;amountUsd:number;cancellationPolicy?:string}[];servicesSubtotalUsd:number;supportRate:number;supportAmountUsd:number;paymentRate:number;paymentAmountUsd:number;roundingUsd:number;totalUsd:number;perPilgrimUsd:number};
const cents=(n:number)=>Math.round(n*100);
export function verifiedTripSummary(quote:{totalPackagePrice:number;pricePerPerson:number;currency:string;tripSummary?:TripSummaryPrice}):TripSummaryPrice|null{
 const p=quote.tripSummary;
 if(!p||p.version!=='trip-summary-v2'||p.currency!=='USD'||quote.currency!==p.currency||p.supportRate!==.09||p.paymentRate!==.02||!Array.isArray(p.components)||!p.components.length||p.components.length>100)return null;
 if(p.components.some(x=>!x||typeof x.code!=='string'||!x.code||typeof x.label!=='string'||!Number.isFinite(x.amountUsd)||x.amountUsd<0)||new Set(p.components.map(x=>x.code)).size!==p.components.length)return null;
 if(![p.servicesSubtotalUsd,p.supportAmountUsd,p.paymentAmountUsd,p.roundingUsd,p.totalUsd,p.perPilgrimUsd,quote.totalPackagePrice,quote.pricePerPerson].every(Number.isFinite)||p.totalUsd<=0||p.perPilgrimUsd<=0||p.servicesSubtotalUsd<0||p.supportAmountUsd<0||p.paymentAmountUsd<0)return null;
 const subtotal=cents(p.servicesSubtotalUsd),support=cents(p.supportAmountUsd),payment=cents(p.paymentAmountUsd),total=cents(p.totalUsd);
 if(cents(quote.totalPackagePrice)!==total||cents(quote.pricePerPerson)!==cents(p.perPilgrimUsd)||p.components.reduce((n,x)=>n+cents(x.amountUsd),0)!==subtotal||subtotal+support+payment+cents(p.roundingUsd)!==total||Math.round(subtotal*9/100)!==support||Math.round(total*2/100)!==payment)return null;
 return p;
}
export type ItineraryPreviewItem={id:string;dateLocal:string;title:string;subtitle:string;icon:string;location:string;timeLocal?:string|null;endTimeLocal?:string|null;kind?:string|null};
