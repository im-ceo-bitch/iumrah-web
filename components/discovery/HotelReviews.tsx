"use client";
import {useEffect,useState,useRef} from "react";
import {useDetailCopy} from "./DetailShared";
import styles from "./Detail.module.css";
type Review={id:string;name?:string;date?:string;rating?:number|null;headline?:string;pros?:string;cons?:string};
type Snapshot={items:Review[];next:number|null;at:number};
const cache=new Map<string,Snapshot>(),pending=new Map<string,Promise<{reviews:Review[];nextOffset:number|null}>>();
function page(id:string,locale:string,offset:number){const key=`${id}:${locale}:${offset}`;const active=pending.get(key);if(active)return active;const promise=fetch(`/api/package/nuitee/reviews?${new URLSearchParams({hotelId:id,language:locale,offset:String(offset)})}`,{cache:"no-store"}).then(async r=>{const d=await r.json();if(!r.ok||!Array.isArray(d.reviews))throw Error();return {reviews:d.reviews as Review[],nextOffset:typeof d.nextOffset==="number"&&d.nextOffset>offset?d.nextOffset:null};}).finally(()=>pending.delete(key));pending.set(key,promise);return promise;}
export function HotelReviews({id,locale}:{id:string;locale:string}){const {t}=useDetailCopy();const key=`${id}:${locale}`;const [snapshot,setSnapshot]=useState<Snapshot|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(false),[expanded,setExpanded]=useState(false);const lock=useRef(false),alive=useRef(true);useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[]);
 function toggleReviews(){
  setExpanded(!expanded);
  if(expanded||busy)return;
  const cached=cache.get(key);
  if(cached&&Date.now()-cached.at<1800000){setSnapshot(cached);setError(false);return;}
  void load(0);
 }
 async function load(offset:number){if(lock.current)return;lock.current=true;setBusy(true);setError(false);try{const d=await page(id,locale,offset);if(!alive.current)return;const items=[...new Map([...(offset?snapshot?.items??[]:[]),...d.reviews].map(r=>[r.id,r])).values()];const v={items,next:d.nextOffset,at:Date.now()};cache.set(key,v);while(cache.size>80){const first=cache.keys().next().value;if(first===undefined)break;cache.delete(first);}setSnapshot(v);}catch{if(alive.current)setError(true);}finally{lock.current=false;if(alive.current)setBusy(false);}}
 if(!/^lp[a-zA-Z0-9]{1,50}$/.test(id))return null;
 return <section className={styles.card}><h2>{t(["Отзывы гостей","Guest reviews","Mehmonlar sharhlari","Меҳмонлар шарҳлари"])}</h2><button type="button" className={styles.secondary} onClick={toggleReviews}>{expanded?t(["Свернуть","Hide","Yopish","Ёпиш"]):t(["Читать отзывы","Read reviews","Sharhlarni o‘qish","Шарҳларни ўқиш"])}</button>{expanded&&<>{busy&&<p role="status">…</p>}{error&&<button className={styles.secondary} onClick={()=>void load(snapshot?.next??0)}>{t(["Повторить","Retry","Qayta urinish","Қайта уриниш"])}</button>}{snapshot?.items.map(r=><article key={r.id}><strong>{r.name||"—"}{r.rating!=null?` · ${r.rating}/10`:""}</strong>{r.date&&<small> · {r.date}</small>}{r.headline&&<p><b>{r.headline}</b></p>}{r.pros&&<p>{r.pros}</p>}{r.cons&&<p>{r.cons}</p>}</article>)}{snapshot&&!snapshot.items.length&&<p>{t(["Отзывов пока нет","No reviews yet","Sharhlar yo‘q","Шарҳлар йўқ"])}</p>}{snapshot?.next!=null&&<button disabled={busy} className={styles.secondary} onClick={()=>void load(snapshot.next!)}>{t(["Показать ещё","Show more","Yana ko‘rsatish","Яна кўрсатиш"])}</button>}</>}</section>;
}
