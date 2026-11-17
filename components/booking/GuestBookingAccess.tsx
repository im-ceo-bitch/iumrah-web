"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { guestCopy } from "@/lib/guest-booking-copy";
import { clearPackageDraft, loadBookings, saveBooking, type StoredWebBooking } from "@/lib/web-package";
import { GuestVerification, type ContactProof } from "./GuestVerification";
import { TripActions } from "./TripActions";
import styles from "./BookingClient.module.css";

import {readReferences,remember,type GuestReference as Reference} from "@/lib/guest-booking-reference";
import { tripStatusLabel } from "@/lib/guest-trip-status";
export function GuestBookingAccess({onSelect,activeID}:{onSelect?:(booking:StoredWebBooking)=>void;activeID?:string}){
 const {locale}=useSiteLocale(),g=guestCopy(locale);
 const [saved,setSaved]=useState<StoredWebBooking[]>([]),[refs,setRefs]=useState<Reference[]>([]),[opened,setOpened]=useState<Reference|null>(null),[number,setNumber]=useState(""),[proof,setProof]=useState<ContactProof|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(false),[attempt,setAttempt]=useState(0);
 useEffect(()=>{const timer=window.setTimeout(()=>{setSaved(loadBookings());const refs=readReferences();setRefs(refs);const selected=new URLSearchParams(window.location.search).get("booking");if(selected)setOpened(refs.find(r=>r.id===selected)??null);},0);return()=>window.clearTimeout(timer);},[activeID]);
 async function recover(){if(!proof||busy||!/^\d{4,9}$/.test(number.trim()))return;setBusy(true);setError(false);try{const r=await fetch("/api/package/booking-contact/recover",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({bookingNumber:number.trim(),channel:proof.channel,verificationToken:proof.verificationToken})});const data=await r.json() as {ok?:boolean;accessToken?:string;booking?:{id?:string;status?:string}};if(!r.ok||!data.ok||!data.accessToken||!data.booking?.id)throw Error();const ref={id:data.booking.id,accessToken:data.accessToken,number:`#${number.trim()}`,status:data.booking.status};remember(ref);setRefs(readReferences());setOpened(ref);setNumber("");}catch{setError(true);}finally{setProof(null);setAttempt(i=>i+1);setBusy(false);}}
 return <section className={styles.stateCard} style={{margin:"16px auto",maxWidth:840}}><h2>{g[10]}</h2>
 {(saved.length>0||refs.length>0)?<div className={styles.form}><strong>{g[15]}</strong>{saved.map(b=><button key={b.id} type="button" className={styles.secondaryLink} disabled={b.id===activeID} onClick={()=>{saveBooking(b);clearPackageDraft();if(onSelect)onSelect(b);else window.location.assign("/booking");}}>{b.bookingDisplayNumber??(b.bookingNumber?`#${String(b.bookingNumber).padStart(4,"0")}`:b.id)} · {tripStatusLabel(b.status,locale)}</button>)}{refs.filter(r=>!saved.some(b=>b.id===r.id)).map(r=><button key={r.id} type="button" className={styles.secondaryLink} onClick={()=>setOpened(r)}>{r.number} · {g[8]}</button>)}</div>:null}
 {opened?<TripActions key={opened.id} id={opened.id} token={opened.accessToken} reference={opened.number} initialStatus={opened.status} showSummary/>:null}
 <div className={styles.form}><h3>{g[5]}</h3><p>{g[7]}</p><label><span>{g[6]}</span><input value={number} onChange={e=>setNumber(e.target.value.replace(/\D/g,"").slice(0,9))} inputMode="numeric" placeholder="0000" /></label><GuestVerification key={attempt} locale={locale} onVerified={setProof} busy={busy}/><button type="button" className={styles.primaryLink} disabled={!proof||busy||!/^\d{4,9}$/.test(number)} onClick={()=>void recover()}>{busy?"…":g[8]}</button>{error?<p role="alert">{g[9]}</p>:null}</div>
 <Link href="/generator" className={styles.secondaryLink}>{g[4]}</Link></section>;
}
