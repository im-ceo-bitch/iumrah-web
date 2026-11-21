"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Symbol } from "@/components/design/Symbol";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { loadBookings, type StoredWebBooking } from "@/lib/web-package";
import { readSharedBookmarks, type SharedBookmark } from "@/lib/saved-shared-trips";
import styles from "./HomeRecentActivity.module.css";
export function HomeRecentActivity(){
 const {locale}=useSiteLocale();const [bookings,setBookings]=useState<StoredWebBooking[]|null>(null);const [saved,setSaved]=useState<SharedBookmark[]>([]);
 useEffect(()=>{const t=window.setTimeout(()=>{setBookings(loadBookings());setSaved(readSharedBookmarks())},0);return()=>clearTimeout(t)},[]);
 if(!bookings?.length&&!saved.length)return null;
 const text=locale==="ru"?{title:"Продолжить путешествие",booking:"Моя поездка",saved:"Сохранённое предложение",open:"Открыть"}:locale==="uz"||locale==="uz-Cyrl"?{title:"Safarni davom ettirish",booking:"Mening safarim",saved:"Saqlangan taklif",open:"Ochish"}:{title:"Continue your journey",booking:"My trip",saved:"Saved offer",open:"Open"};
 return <section className={styles.section}><header><span>IUMRAH · RECENT</span><h2>{text.title}</h2></header><div className={styles.rail}>
 {bookings?.slice(0,1).map(b=><Link key={b.id} className={styles.card} href="/booking"><Symbol name="calendar" size={22}/><strong>{text.booking}</strong><small>{b.bookingDisplayNumber??b.id.slice(0,10)} · {b.status??"—"}</small><span>{text.open} <Symbol name="arrowRight" size={16}/></span></Link>)}
 {saved.slice(0,3).map(s=><Link key={s.token} className={styles.card} href={`/s/${encodeURIComponent(s.token)}`}><Symbol name="archive" size={22}/><strong>{text.saved}</strong><small>{s.start??"—"} — {s.end??"—"}</small><span>{text.open} <Symbol name="arrowRight" size={16}/></span></Link>)}
 </div></section>;
}
