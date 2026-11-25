"use client";
import Link from "next/link";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { Symbol } from "@/components/design/Symbol";
import styles from "./ConfiguratorModeNav.module.css";
const modes=[{id:"official",href:"/generator",icon:"sparkles"},{id:"manual",href:"/manual",icon:"box"},{id:"smart",href:"/smart",icon:"function"}] as const;
const labels={ru:["Официальный","Ручной","Smart"],en:["Official","Manual","Smart"],uz:["Rasmiy","Qo‘lda","Smart"],"uz-Cyrl":["Расмий","Қўлда","Smart"],tr:["Resmî","Manuel","Smart"],id:["Resmi","Manual","Smart"],ms:["Rasmi","Manual","Smart"]};
export function ConfiguratorModeNav({active}:{active:typeof modes[number]["id"]}){
 const {locale}=useSiteLocale();return <nav className={styles.navigation} aria-label="iumrah Configurator">{modes.map((mode,i)=><Link key={mode.id} href={mode.href} aria-current={active===mode.id?"page":undefined} className={styles.link}><Symbol name={mode.icon} size={17}/><span>{labels[locale][i]}</span></Link>)}</nav>;
}
