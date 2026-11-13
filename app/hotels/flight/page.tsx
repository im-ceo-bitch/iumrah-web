import type {Metadata,Viewport} from "next";
import {PublishedFlightDetail} from "@/components/discovery/PublishedFlightDetail";
export const metadata:Metadata={robots:{index:false,follow:true},title:"Flight · iumrah"};
export const viewport:Viewport={themeColor:"#09090a",viewportFit:"cover",width:"device-width",initialScale:1};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){const p=await searchParams;const get=(k:string)=>typeof p[k]==="string"?p[k] as string:undefined;return <PublishedFlightDetail id={get("id")?.slice(0,200)??""} origin={get("origin")??""} departure={get("departure")??""} airport={get("airport")??""} out={get("out")} back={get("back")} adults={get("adults")} childCount={get("children")} infants={get("infants")} cabin={get("cabin")} flex={get("flex")}/>}
