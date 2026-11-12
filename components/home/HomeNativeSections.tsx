"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useHomeCopy } from "./HomeJourneySearch";
import type { StorefrontPackage } from "@/lib/storefront-packages";
import { isCurrentStorefrontPackage } from "@/lib/storefront-validity";
import { PlatformMediaNav } from "@/components/platform/PlatformMediaNav";
import styles from "./HomeNative.module.css";

type Copy = [string, string, string, string];
const services: {id:string; image:string; name:Copy; desc:Copy; href?:string}[] = [
  {id:"visa",image:"visa.jpg",name:["Виза","Visa","Viza","Виза"],desc:["Оформление визы в Саудовскую Аравию. Тип визы и срок пребывания зависят от условий поездки.","Saudi visa arrangements. Visa type and permitted stay depend on your trip.","Saudiya vizasini rasmiylashtirish. Viza turi va qolish muddati safarga bog‘liq.","Саудия визасини расмийлаштириш. Виза тури ва қолиш муддати сафарга боғлиқ."]},
  {id:"flights",image:"service-flights.jpg",name:["Авиабилеты","Flights","Aviachiptalar","Авиачипталар"],desc:["Перелёт туда и обратно по выбранному маршруту.","Outbound and return flights for your route.","Tanlangan yo‘nalishda borish va qaytish reyslari.","Танланган йўналишда бориш ва қайтиш рейслари."],href:"/flights"},
  {id:"hotels",image:"service-hotels.jpg",name:["Отели","Hotels","Mehmonxonalar","Меҳмонхоналар"],desc:["Отели в Мекке и Медине с выбором номера.","Hotels in Makkah and Madinah with room selection.","Makka va Madinada xona tanlash imkoniyati.","Макка ва Мадинада хона танлаш имконияти."],href:"/hotels"},
  {id:"transfer",image:"transfer-carnival.png",name:["Трансфер","Transfer","Transfer","Трансфер"],desc:["Встреча в аэропорту и поездки по маршруту.","Airport pickup and transport along your itinerary.","Aeroportda kutib olish va yo‘nalish bo‘ylab transport.","Аэропортда кутиб олиш ва йўналиш бўйлаб транспорт."]},
  {id:"guide",image:"service-guide.jpg",name:["Гид","Guide","Gid","Гид"],desc:["Индивидуальное сопровождение во время умры.","Personal assistance during Umrah.","Umra davomida individual hamrohlik.","Умра давомида индивидуал ҳамроҳлик."]},
  {id:"ziyarat",image:"ziyarat-1.jpg",name:["Зияраты","Ziyarat","Ziyoratlar","Зиёратлар"],desc:["Посещение значимых мест Мекки и Медины.","Visits to significant places in Makkah and Madinah.","Makka va Madinaning muhim joylariga tashrif.","Макка ва Мадинанинг муҳим жойларига ташриф."]},
  {id:"haramain",image:"service-train.jpg",name:["Haramain","Haramain","Haramain","Haramain"],desc:["Скоростной поезд между городами, если выбран в пакете.","High-speed train between cities when selected in your package.","Paketda tanlansa, shaharlar orasida tezyurar poyezd.","Пакетда танланса, шаҳарлар орасида тезюрар поезд."]},
  {id:"support",image:"ziyarat-3.jpg",name:["Поддержка","Care","Yordam","Ёрдам"],desc:["Помощь до поездки и во время путешествия.","Assistance before and during your journey.","Safardan oldin va safar davomida yordam.","Сафардан олдин ва сафар давомида ёрдам."],href:"/support"},
  {id:"digital",image:"esim.png",name:["Цифровые сервисы","Digital services","Raqamli servislar","Рақамли сервислар"],desc:["eSIM и цифровые инструменты в зависимости от пакета.","eSIM and digital tools depending on your package.","Paketga qarab eSIM va raqamli vositalar.","Пакетга қараб eSIM ва рақамли воситалар."]},
];
export function HomeServices() {
  const {tr}=useHomeCopy();
  const [selected,setSelected]=useState<string|null>(null);
  return <section className={styles.nativeSection}><h2>{tr(["Сервисы iumrah","iumrah Services","iumrah servislar","iumrah сервислари"])}</h2><p>{tr(["Всё необходимое для вашей умры в одном пакете.","Everything you need for Umrah in one package.","Umra uchun kerakli xizmatlar bitta paketda.","Умра учун керакли хизматлар битта пакетда."])}</p><div className={styles.rail}>{services.map(service=><button type="button" key={service.id} className={styles.serviceCard} onClick={()=>setSelected(v=>v===service.id?null:service.id)} aria-expanded={selected===service.id}><Image src={`/iumrah/home/${service.image}`} alt="" width={282} height={190}/><div><strong>{tr(service.name)}</strong><p>{tr(service.desc)}</p></div></button>)}</div>{selected && <div className={styles.detail}>{services.filter(s=>s.id===selected).map(service=><div key={service.id}><strong>{tr(service.name)}</strong><p>{tr(service.desc)}</p>{service.href && <Link href={service.href}>{tr(["Открыть","Open","Ochish","Очиш"])} →</Link>}</div>)}<button type="button" onClick={()=>setSelected(null)}>{tr(["Закрыть","Close","Yopish","Ёпиш"])}</button></div>}</section>;
}
export function HomeStories() {
  const {tr}=useHomeCopy();
  const [open,setOpen]=useState(false);
  useEffect(()=>{if(!open)return;const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};const previous=document.body.style.overflow;document.body.style.overflow="hidden";window.addEventListener("keydown",onKey);return()=>{document.body.style.overflow=previous;window.removeEventListener("keydown",onKey);};},[open]);
  return <section className={styles.nativeSection}><div className={styles.prompt}><h2>{tr(["Почувствуйте перед поездкой","Feel it before your journey","Safardan oldin his eting","Сафардан олдин ҳис этинг"])}</h2><button type="button" className={styles.cta} onClick={()=>setOpen(v=>!v)} aria-expanded={open}>{tr(["Почувствовать сейчас","Experience now","Hozir his eting","Ҳозир ҳис этинг"])}</button></div>{!open && <div className={styles.stories}><PlatformMediaNav /></div>}{open && <div className={styles.storyModal} role="dialog" aria-modal="true" aria-label={tr(["Истории умры","Umrah stories","Umra hikoyalari","Умра ҳикоялари"])}><button autoFocus type="button" onClick={()=>setOpen(false)}>{tr(["Закрыть","Close","Yopish","Ёпиш"])}</button><PlatformMediaNav /></div>}</section>;
}
type Package = StorefrontPackage;
export function HomeReadyPackages() {
  const {tr,locale}=useHomeCopy();
  const [items,setItems]=useState<Package[]>([]);
  const [state,setState]=useState<"loading"|"ready"|"error">("loading");
  const [revision,setRevision]=useState(0);
  useEffect(()=>{const c=new AbortController();fetch("/api/storefront/packages?mode=flight-first&limit=12",{signal:c.signal,cache:"no-store"}).then(async r=>{const b=await r.json();if(!r.ok||!b.ok||!Array.isArray(b.items))throw Error("packages");if(!c.signal.aborted){setItems(b.items.filter((i:Package)=>i.status==="ready"&&isCurrentStorefrontPackage(i)&&typeof i.pricePerPerson==="number"&&i.pricePerPerson>0&&!!i.id));setState("ready");}}).catch(()=>{if(!c.signal.aborted)setState("error");});return()=>c.abort();},[revision]);
  return <section className={styles.nativeSection}><h2>{tr(["Готовые пакеты","Ready-made packages","Tayyor paketlar","Тайёр пакетлар"])}</h2><p>{tr(["Перелёт, отели и сервисы в одной поездке.","Flights, hotels and services in one journey.","Parvoz, mehmonxona va servislar bitta safarda.","Парвоз, меҳмонхона ва сервислар битта сафарда."])}</p>{items.length?<div className={styles.rail}>{items.map(item=><Link className={styles.packageCard} key={item.id} href={`/flights/package/${encodeURIComponent(item.id)}`}>{item.imageUrl && /^https:\/\//.test(item.imageUrl) ? <div className={styles.packagePhoto} style={{backgroundImage:`url(${JSON.stringify(item.imageUrl)})`}} aria-hidden="true" /> : <Image src="/iumrah/home/service-hotels.jpg" alt="" width={318} height={132}/>}<div><small>{item.startDate} — {item.endDate}</small><strong>{item.hotelName}</strong><p>{item.routeSummary}</p><b>{new Intl.NumberFormat(locale,{style:"currency",currency:/^[A-Z]{3}$/.test(item.currency)?item.currency:"USD",maximumFractionDigits:0}).format(item.pricePerPerson!)} <small>{tr(["/ чел.","/ person","/ kishi","/ киши"])}</small></b><small>{tr(["Цена требует подтверждения","Price subject to confirmation","Narx tasdiqlanishi kerak","Нарх тасдиқланиши керак"])}</small></div></Link>)}</div>:<div className={styles.detail} aria-live="polite">{state==="loading"?tr(["Подбираем актуальные пакеты…","Loading current packages…","Paketlar yuklanmoqda…","Пакетлар юкланмоқда…"]):state==="error"?<button type="button" onClick={()=>{setState("loading");setRevision(v=>v+1);}}>{tr(["Не удалось загрузить. Повторить","Unable to load. Retry","Qayta urinish","Қайта уриниш"])}</button>:tr(["Готовых пакетов пока нет.","No ready packages yet.","Hozircha tayyor paketlar yo‘q.","Ҳозирча тайёр пакетлар йўқ."])}</div>}<Link className={styles.textLink} href="/flights">{tr(["Все предложения","All offers","Barcha takliflar","Барча таклифлар"])} →</Link></section>;
}
export function HomeIntegrations() {
  const {tr}=useHomeCopy();
  const items:{title:Copy; image:string;href?:string}[]=[{title:["Календарь поездки","Journey calendar","Safar taqvimi","Сафар тақвими"],image:"integration-calendar.jpg",href:"/plan"},{title:["Telegram","Telegram","Telegram","Telegram"],image:"integration-telegram.jpg",href:"/integrations/telegram"},{title:["Скоро","Coming soon","Tez orada","Тез орада"],image:"integration-soon.jpg"}];
  return <section className={styles.nativeSection}><h2>{tr(["Интеграции iumrah","iumrah Integrations","iumrah integratsiyalari","iumrah интеграциялари"])}</h2><div className={styles.rail}>{items.map(item=><article key={item.image} className={styles.serviceCard}><Image src={`/iumrah/home/${item.image}`} alt="" width={282} height={190}/><div><strong>{tr(item.title)}</strong>{item.href&&<Link className={styles.textLink} href={item.href}>{tr(["Открыть","Open","Ochish","Очиш"])} →</Link>}</div></article>)}</div></section>;
}
