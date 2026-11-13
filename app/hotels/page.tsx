import type { Viewport } from "next";
import { redirect } from "next/navigation";
import { HotelsPage } from "@/components/hotels/HotelsPage";

export const viewport: Viewport = { themeColor: "#09090a", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default async function Hotels({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const p=await searchParams;
  if(typeof p.hotel==="string"&&p.hotel.length>0&&p.hotel.length<=180){const q=new URLSearchParams({id:p.hotel});for(const k of ["city","checkin","nights","adults","manual","rooms","ages"])if(typeof p[k]==="string")q.set(k,p[k]);redirect(`/hotels/detail?${q}`)}
  return <HotelsPage />;
}
