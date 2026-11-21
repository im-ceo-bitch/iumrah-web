import { redirect } from "next/navigation";

// Legacy flight landing is retired. Preserve old links while routing every
// visitor to the same Nuitee/Aviasales catalogue as the current iOS tab.
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const old=await searchParams;
 const query=new URLSearchParams({mode:"flights"});
 const first=(key:string)=>typeof old[key]==="string"?old[key] as string:"";
 const origin=first("origin").toUpperCase();
 if(/^[A-Z]{3}$/.test(origin))query.set("origin",origin);
 const destination=first("destination").toUpperCase();
 if(destination==="JED"||destination==="MED")query.set("destination",destination);
 if(first("direction")==="back")query.set("direction","back");
 const date=first("day")||first("departure");
 if(/^\d{4}-\d{2}-\d{2}$/.test(date))query.set("day",date);
 redirect(`/hotels?${query}`);
}
