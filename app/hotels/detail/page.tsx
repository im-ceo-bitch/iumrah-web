import type {Metadata,Viewport} from "next";
import {HotelDetail} from "@/components/discovery/HotelDetail";
export const metadata:Metadata={robots:{index:false,follow:true},title:"Hotel · iumrah"};
export const viewport:Viewport={themeColor:"#09090a",viewportFit:"cover",width:"device-width",initialScale:1};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){const p=await searchParams;const get=(k:string)=>typeof p[k]==="string"?p[k] as string:undefined;return <HotelDetail id={get("id")?.slice(0,180)??""} initialDate={get("checkin")} initialNights={get("nights")} initialAdults={get("adults")} initialManual={get("manual")==="1"} initialCity={get("city")} initialRooms={get("rooms")} initialAges={get("ages")}/>}
