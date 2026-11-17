import {loadBookings,loadBooking,type StoredWebBooking} from "@/lib/web-package";
export type GuestReference={id:string;accessToken:string;number:string;status?:string};
const key="iumrah.web.recovered-bookings.v1";
export function readReferences():GuestReference[]{try{const items:unknown=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(items)?items.filter((r):r is GuestReference=>!!r&&typeof r.id==="string"&&typeof r.accessToken==="string"&&typeof r.number==="string"):[];}catch{return [];}}
export function remember(ref:GuestReference){try{localStorage.setItem(key,JSON.stringify([ref,...readReferences().filter(r=>r.id!==ref.id)].slice(0,50)));}catch{/* Session remains usable. */}}
export type ChatBooking=Pick<StoredWebBooking,"id"|"accessToken"> & {draft?:StoredWebBooking["draft"];bookingDisplayNumber?:string|null;recovered?:boolean};
export function getChatBooking(id?:string|null):ChatBooking|null{const stored=id?loadBookings().find(b=>b.id===id):loadBooking();if(stored)return stored;const refs=readReferences(),ref=id?refs.find(r=>r.id===id):refs[0];return ref?{id:ref.id,accessToken:ref.accessToken,bookingDisplayNumber:ref.number,recovered:true}:null;}
