"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { Symbol } from "@/components/design/Symbol";
import { readSharedBookmarks, removeSharedBookmark, type SharedBookmark } from "@/lib/saved-shared-trips";
import styles from "./SavedTripLinks.module.css";
const locales={
 ru:{title:"Сохранённые предложения",description:"Здесь хранятся ссылки на пакеты, которыми с вами поделились. Это не бронирования; управлять чужой поездкой нельзя.",empty:"Вы ещё не сохранили ссылки на предложения.",open:"Посмотреть предложение",remove:"Убрать",dates:"Даты"},
 en:{title:"Saved offers",description:"Read-only trip links you've saved. These are not bookings and don't provide management rights.",empty:"No shared offers saved yet.",open:"View offer",remove:"Remove",dates:"Dates"},
 uz:{title:"Saqlangan takliflar",description:"Siz bilan ulashilgan safar havolalari. Bu bron emas va boshqa safarni boshqarish huquqini bermaydi.",empty:"Hozircha saqlangan taklif yo‘q.",open:"Taklifni ko‘rish",remove:"Olib tashlash",dates:"Sanalar"},
 "uz-Cyrl":{title:"Сақланган таклифлар",description:"Сиз билан улашилган сафар ҳаволалари. Бу брон эмас ва бошқа сафарни бошқариш ҳуқуқини бермайди.",empty:"Ҳозирча сақланган таклиф йўқ.",open:"Таклифни кўриш",remove:"Ўчириш",dates:"Саналар"},
} as const;
export function SavedTripLinks(){
 const {locale}=useSiteLocale();const t=locales[locale as keyof typeof locales]??locales.en;
 const [items,setItems]=useState<SharedBookmark[]|null>(null);
 useEffect(()=>{const timer=window.setTimeout(()=>setItems(readSharedBookmarks()),0);return()=>clearTimeout(timer)},[]);
 const remove=(token:string)=>{removeSharedBookmark(token);setItems(readSharedBookmarks())};
 return <section className={styles.wrap}><header><span>IUMRAH · SAVED</span><h2>{t.title}</h2><p>{t.description}</p></header>
  {items?.length?<div className={styles.items}>{items.map(item=><article key={item.token} className={styles.item}><div><Symbol name="map" size={22}/><strong>Individual Umrah</strong><small>{t.dates}: {item.start||"—"} — {item.end||"—"}</small></div><div className={styles.actions}><Link href={`/s/${item.token}`}>{t.open}<Symbol name="arrowRight" size={16}/></Link><button type="button" onClick={()=>remove(item.token)}>{t.remove}</button></div></article>)}</div>:items?.length===0?<p className={styles.empty}>{t.empty}</p>:null}
 </section>
}
