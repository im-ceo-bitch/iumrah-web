"use client";

import { useEffect, useRef, useState } from "react";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { Symbol } from "@/components/design/Symbol";
import { TelegramConsentControl } from "@/components/telegram/TelegramConsentControl";
import { PublicButton } from "@/components/public-ui";
import { generatorDateLocale } from "@/lib/generator-i18n";
import { tripStatusLabel } from "@/lib/guest-trip-status";
import { guestCopy } from "@/lib/guest-booking-copy";
import { type StoredWebBooking } from "@/lib/web-package";
import { availabilityRemaining, drawBookingDome, ESTIMATE_SECONDS, isCheckingAvailability, playBookingCreatedSound, replayBookingCreatedSound } from "@/lib/booking-created-experience";
import { actions, copy } from "./booking-created-copy";
import styles from "./BookingCreatedExperience.module.css";

type TripStatus = { status?: string; createdAt?: string; availabilityStartedAt?: string; availabilityDeadlineAt?: string };

function SpectralDome() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el=canvas.current, ctx=el?.getContext("2d");
    if (!el || !ctx) return;
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0, last=-Infinity, width=0, height=0;
    const resize=()=>{
      const rect=el.getBoundingClientRect(); width=rect.width; height=rect.height;
      if (!width || !height) return;
      const scale=Math.min(window.devicePixelRatio||1,3);
      el.width=Math.round(width*scale); el.height=Math.round(height*scale); ctx.setTransform(el.width/width,0,0,el.height/height,0,0);
      drawBookingDome(ctx,width,height,motion.matches ? .85 :(Date.now()/1000-978307200));
    };
    const render=(now:number)=>{
      if (document.hidden || motion.matches) return;
      if (width && height && now-last>=1000/30) {last=now;drawBookingDome(ctx,width,height,Date.now()/1000-978307200);}
      frame=requestAnimationFrame(render);
    };
    const restart=()=>{cancelAnimationFrame(frame);resize();if (!document.hidden&&!motion.matches) frame=requestAnimationFrame(render);};
    const observer=new ResizeObserver(resize);observer.observe(el);document.addEventListener("visibilitychange",restart);motion.addEventListener("change",restart);restart();
    return ()=>{cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener("visibilitychange",restart);motion.removeEventListener("change",restart);};
  },[]);
  return <canvas ref={canvas} className={styles.dome} aria-hidden="true" />;
}

export function BookingCreatedExperience({ booking, celebrate=false, telegramFailed=false, warning, onOpen, onDone }: { booking: StoredWebBooking; celebrate?: boolean; telegramFailed?: boolean; warning?: string; onOpen:()=>void; onDone?:()=>void }) {
  const {locale}=useSiteLocale();
  const t=copy[locale], a=actions[locale];
  const g=guestCopy(locale);
  const [shared,setShared]=useState(false);
  const [now,setNow]=useState(()=>Date.now());
  const [live,setLive]=useState<{id:string;trip:TripStatus}|null>(null);
  const [soundBlocked,setSoundBlocked]=useState(false);
  const played=useRef(false);
  const current=live?.id===booking.id?live.trip:undefined;
  const checking=isCheckingAvailability(current?.status??booking.status);
  const seconds=availabilityRemaining(current?.availabilityStartedAt??booking.availabilityStartedAt,current?.createdAt??booking.createdAt,current?.availabilityDeadlineAt??booking.availabilityDeadlineAt,now);
  const delayed=seconds===0;
  const pending=Boolean(booking.pendingContact||booking.contactVerificationPending||booking.pendingIdentitySync||booking.pendingQuoteProof);
  const reference=booking.bookingDisplayNumber||(booking.bookingNumber?`#${String(booking.bookingNumber).padStart(4,"0")}`:null);
  const contact=booking.verifiedNotificationContact;
  const people=booking.draft.travelers.adults+booking.draft.travelers.children+booking.draft.travelers.infants;
  const money=(n:number)=>new Intl.NumberFormat(generatorDateLocale(locale), {style:"currency",currency:booking.draft.quote.currency,maximumFractionDigits:0}).format(n);
  useEffect(()=>{
    if (!checking) return;
    const tick=()=>setNow(Date.now());
    const timer=window.setInterval(tick,1000); document.addEventListener("visibilitychange",tick);
    return ()=>{window.clearInterval(timer);document.removeEventListener("visibilitychange",tick);};
  },[checking]);
  const id=booking.id, token=booking.accessToken;
  useEffect(()=>{
    let stopped=false, busy=false; const controller=new AbortController();
    async function refresh(){
      if (stopped||busy||document.hidden) return; busy=true;
      try {
        const response=await fetch(`/api/catalog/hotels/client/trips/${encodeURIComponent(id)}`,{headers:{"x-booking-token":token},cache:"no-store",signal:controller.signal});
        if (!response.ok) return;
        const payload=await response.json() as {trip?:TripStatus;statusHistory?:Array<{newStatus?:string;createdAt?:string}>};
        if (!stopped&&payload.trip) {
          const latest=payload.statusHistory?.filter(entry=>entry.newStatus&&isCheckingAvailability(entry.newStatus)&&entry.createdAt&&Number.isFinite(Date.parse(entry.createdAt))).sort((a,b)=>Date.parse(b.createdAt!)-Date.parse(a.createdAt!))[0]?.createdAt;
          setLive({id,trip:{...payload.trip,availabilityStartedAt:payload.trip.availabilityStartedAt??latest}});
        }
      } catch { /* Preserve last known status on connection errors. */ } finally {busy=false;}
    }
    void refresh(); const timer=window.setInterval(()=>void refresh(),20_000);const visible=()=>void refresh();document.addEventListener("visibilitychange",visible);
    return ()=>{stopped=true;controller.abort();window.clearInterval(timer);document.removeEventListener("visibilitychange",visible);};
  },[id,token]);
  const animate=celebrate&&!pending;
  useEffect(()=>{
    if (!animate||played.current) return;
    let active=true;
    const delay=window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:360;
    const timer=window.setTimeout(()=>{
      played.current=true;
      if (document.visibilityState!=="visible") return;
      try { if (typeof navigator.vibrate==="function") navigator.vibrate(18); } catch { /* No native haptics in Safari. */ }
      void playBookingCreatedSound().then(ok=>{if(active&&!ok)setSoundBlocked(true);});
    },delay);
    return ()=>{active=false;window.clearTimeout(timer);};
  },[animate]);
  return <section className={styles.experience} data-celebrate={animate} aria-label={t[4]}>
    <div className={styles.bookingCard}>
      <div className={styles.cardTop}><strong>iumrah</strong>{reference?<span>{reference}</span>:<small>{a[5]}</small>}</div>
      <SpectralDome />
      <div className={styles.cardBottom}>
        <div className={styles.cardRow}><div><small>{t[0]}</small><strong>{people} · {t[1]}</strong></div><div><small>{t[2]}</small><strong className={styles.price}>{money(booking.draft.quote.totalPackagePrice)}</strong></div></div>
        <div className={styles.cardMeta}>{booking.pilgrimID||booking.iumrahID?<span>iumrah ID · {booking.pilgrimID||booking.iumrahID}</span>:<span/>}<span>{t[3]} {money(booking.draft.quote.pricePerPerson)}</span></div>
      </div>
    </div>
    <div className={styles.confirmation}>
      <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" className={styles.seal}><circle className={styles.ring} cx="32" cy="32" r="30.8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" pathLength="1" transform="rotate(-90 32 32)"/><path className={styles.tick} d="M17 32 L28 43 L47 22" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" pathLength="1"/></svg>
      <h1>{checking?t[4]:tripStatusLabel(current?.status??booking.status,locale)}</h1><p>{checking?t[5]:t[12]}</p>
      {soundBlocked?<button className={styles.sound} type="button" onClick={()=>void replayBookingCreatedSound().then(ok=>{if(ok)setSoundBlocked(false);})}><Symbol name="speaker" size={16}/>{a[3]}</button>:null}
      {pending||warning?<p className={styles.notice} role="status">{warning||a[6]}</p>:null}
    </div>
    <section className={styles.panel} aria-label={t[6]}>
      <div className={styles.timerHeading}><div><h2>{checking?(delayed?t[9]:t[6]):tripStatusLabel(current?.status??booking.status,locale)}</h2>{checking&&!delayed?<strong className={seconds===null?styles.estimate:styles.countdown} aria-label={t[7]}>{seconds===null?t[7]:`${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`}</strong>:null}</div><Symbol name={checking?"clock":"refresh"} size={24}/></div>
      {checking&&seconds!==null&&seconds>0?<div className={styles.progress} aria-hidden="true"><div style={{width:`${seconds/ESTIMATE_SECONDS*100}%`}}/></div>:null}
      <p>{checking?(delayed?t[10]:t[8]):t[12]}</p>
    </section>
    <section className={styles.panel}>
      <h2>{t[13]}</h2>
      {contact&&!booking.pendingContact&&!booking.contactVerificationPending?<><div className={styles.contact}><span className={styles.icon}><Symbol name={contact.channel==="email"?"envelope":"message"} size={21}/></span><div><strong>{contact.channel==="email"?t[14]:"SMS"}</strong>{contact.destination?<p>{contact.destination}</p>:null}</div><span className={styles.verified} aria-label={t[15]}><Symbol name="checkSeal" size={22}/></span></div><p>{t[16]}</p><hr/></>:pending?<p role="status">{a[2]}</p>:null}
      {booking.guestCheckout&&booking.profile?<p>{g[12]}: {booking.profile.phone} · {booking.profile.email}</p>:null}
      {telegramFailed?<p role="status">{a[4]}</p>:null}
      <TelegramConsentControl key={id} locale={locale} bookingId={id} bookingToken={token} appearance="confirmation" />
      <p>{t[17]}</p>
    </section>
    <section className={styles.panel}><h2>{t[18]}</h2>{[[t[6],t[19]],[t[20],t[21]],[t[22],t[23]]].map(([title,detail],i)=><div className={styles.step} key={title}><span>{i+1}</span><div><strong>{title}</strong><p>{detail}</p></div></div>)}</section>
    <div className={styles.buttons}>{reference?<PublicButton tone="quiet" onClick={()=>{const text=`iumrah · ${reference} · https://iumrah.uz/booking`;if(navigator.share){void navigator.share({text}).catch(()=>{});}else if(navigator.clipboard){void navigator.clipboard.writeText(text).then(()=>setShared(true)).catch(()=>{});}}}>{shared?g[14]:g[11]}</PublicButton>:null}<PublicButton onClick={onOpen}>{a[0]}</PublicButton>{onDone?<PublicButton tone="quiet" onClick={onDone}>{a[1]}</PublicButton>:null}</div>
  </section>;
}
