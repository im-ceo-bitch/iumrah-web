"use client";

import Link from "next/link";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import styles from "./HomeConfiguratorModes.module.css";

type Item = {href:string;name:string;description:string;tag:string;icon:SymbolName};
const entries: Record<string, {title:string;subtitle:string;items:[string,string,string][]}> = {
 ru: {title:"Три способа собрать свою Умру",subtitle:"Один пакет и единый расчёт стоимости — выберите удобный способ организации.",items:[
  ["Официальный конфигуратор","Пошаговый подбор маршрута, отелей, рейсов и сервиса.","ПОШАГОВО"],
  ["Smart Configurator","Укажите месяц и длительность. Iumrah найдёт подходящие опубликованные рейсы.","УМНЫЙ ПОДБОР"],
  ["Ручной конфигуратор","Самостоятельно выбирайте перелёты, отели, номера и услуги.","ПОЛНЫЙ КОНТРОЛЬ"],
 ]},
 en: {title:"Three ways to build your Umrah",subtitle:"One booking and one verified pricing engine, with the planning style you prefer.",items:[
  ["Official configurator","A guided journey through flights, hotels and services.","GUIDED"],
  ["Smart Configurator","Choose a month and duration; Iumrah matches published flights.","SMART SEARCH"],
  ["Manual configurator","Choose your flights, hotels, rooms and services yourself.","FULL CONTROL"],
 ]},
 uz: {title:"Umrani tuzishning uch usuli",subtitle:"Bitta safar va yagona narx hisoblash tizimi — o‘zingizga qulay yo‘lni tanlang.",items:[
  ["Rasmiy konfigurator","Reyslar, mehmonxonalar va xizmatlarni bosqichma-bosqich tanlash.","BOSQICHMA-BOSQICH"],
  ["Smart Configurator","Oy va davomiylikni tanlang; tizim e’lon qilingan reyslarni topadi.","AQLLI TANLOV"],
  ["Qo‘lda tuzish","Reys, mehmonxona, xona va xizmatlarni o‘zingiz tanlang.","TO‘LIQ NAZORAT"],
 ]},
 "uz-Cyrl": {title:"Умрани тузишнинг уч усули",subtitle:"Битта сафар ва ягона нарх ҳисоблаш тизими — қулай йўлни танланг.",items:[
  ["Расмий конфигуратор","Рейслар, меҳмонхоналар ва хизматларни босқичма-босқич танлаш.","БОСҚИЧМА-БОСҚИЧ"],
  ["Smart Configurator","Ой ва давомийликни танланг; тизим эълон қилинган рейсларни топади.","АҚЛЛИ ТАНЛОВ"],
  ["Қўлда тузиш","Рейс, меҳмонхона, хона ва хизматларни ўзингиз танланг.","ТЎЛИҚ НАЗОРАТ"],
 ]},
};
const paths=["/generator","/smart","/manual"];
const icons:SymbolName[]=["calendar","sparkles","building"];
export function HomeConfiguratorModes(){
 const {locale}=useSiteLocale();
 const data=entries[locale]??entries.en;
 const items:Item[]=data.items.map(([name,description,tag],index)=>({href:paths[index],name,description,tag,icon:icons[index]}));
 return <section className={styles.section} aria-label={data.title}>
  <div className={styles.heading}><small>IUMRAH · CONFIGURATOR</small><h2>{data.title}</h2><p>{data.subtitle}</p></div>
  <div className={styles.grid}>{items.map((item,index)=><Link className={styles.card} key={item.href} href={item.href} data-kind={index}>
   <div className={styles.top}><span className={styles.icon}><Symbol name={item.icon} size={22}/></span><Symbol name="arrowRight" size={18}/></div>
   <small>{item.tag}</small><h3>{item.name}</h3><p>{item.description}</p>
  </Link>)}</div>
 </section>;
}
