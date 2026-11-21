"use client";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { GuestBookingAccess } from "@/components/booking/GuestBookingAccess";
import { AccountExperience } from "./AccountExperience";
import { AccountSecurityPanel } from "./AccountSecurityPanel";
import { AccountBenefitsPanel, type BenefitsMode } from "./AccountBenefitsPanel";
import { SavedTripLinks } from "./SavedTripLinks";
import styles from "./AccountHub.module.css";

type Panel="overview"|"identity"|"saved"|"guest"|"settings"|"rewards"|"security";
type Row={label:string;subtitle?:string;icon:SymbolName;href?:string;panel?:Panel;benefitsMode?:BenefitsMode};
type Group={id:string;title:string;rows:Row[]};
const local={
 ru:{title:"Аккаунт",subtitle:"Путешествия, личные данные и сервисы в одном месте.",back:"Назад",identity:"Данные профиля и iumrah ID",saved:"Сохранённые путешествия",guest:"Найти бронирование",settings:"Настройки",rewards:"Бонусы",privacy:"Персональные данные защищены. Управление поездкой доступно только владельцу.",notReady:"Для данных этого раздела нужна подтверждённая сессия iumrah ID. Здесь не показываются неподтверждённые бонусы или балансы.",tip:"Автоматические подсказки",recommendations:"Персональные рекомендации",language:"Язык интерфейса",reset:"Очистить недавние действия на этом устройстве",confirm:"Очистить локальную историю?",cancel:"Отмена",yes:"Очистить",groups:["Ваши путешествия","Личные данные","Бонусы","Настройки","Помощь и информация","Сервисы"],rows:["Бронирования","Текущие и прошлые поездки","Сохранённые путешествия","Избранные отели","Найти бронирование","Доступ без аккаунта","Данные профиля","Мои паломники","Карта паломника","iumrah Balance","iumrah Rewards","Пригласите друга","Язык","Оформление","Уведомления","Безопасность аккаунта","Подсказки","Рекомендации","Очистить недавние действия","Поддержка iumrah","Telegram","Оплата","Возвраты","Конфиденциальность","iumrah Flights","Зияраты","iumrah eSIM"]},
 en:{title:"Account",subtitle:"Journeys, identity and services in one place.",back:"Back",identity:"Profile and iumrah ID",saved:"Saved journeys",guest:"Find booking",settings:"Settings",rewards:"Benefits",privacy:"Personal details are protected. Only an owner can manage the booking.",notReady:"Verified Iumrah ID access is required here. Unconfirmed balances or rewards are never displayed.",tip:"Automatic tips",recommendations:"Personal recommendations",language:"Language",reset:"Clear recent activity on this device",confirm:"Clear your local history?",cancel:"Cancel",yes:"Clear",groups:["Your journeys","Personal details","Benefits","Settings","Help & information","Services"],rows:["Bookings","Current and past trips","Saved journeys","Saved hotels","Find booking","Access without an account","Profile details","My pilgrims","Digital pilgrim ID","iumrah Balance","iumrah Rewards","Invite a friend","Language","Appearance","Notifications","Account security","Tips","Recommendations","Clear recent activity","iumrah Support","Telegram","Payment","Refunds","Privacy","iumrah Flights","Ziyarats","iumrah eSIM"]},
 uz:{title:"Akkaunt",subtitle:"Safarlar, shaxsiy ma’lumotlar va xizmatlar.",back:"Orqaga",identity:"Profil va iumrah ID",saved:"Saqlangan safarlar",guest:"Bronni topish",settings:"Sozlamalar",rewards:"Bonuslar",privacy:"Shaxsiy ma’lumotlar himoyalangan. Bronni faqat egasi boshqaradi.",notReady:"Bu bo‘lim uchun tasdiqlangan iumrah ID talab etiladi. Tasdiqlanmagan balans ko‘rsatilmaydi.",tip:"Avtomatik maslahatlar",recommendations:"Shaxsiy tavsiyalar",language:"Til",reset:"Ushbu qurilmadagi tarixni tozalash",confirm:"Mahalliy tarixni tozalaysizmi?",cancel:"Bekor qilish",yes:"Tozalash",groups:["Safarlaringiz","Shaxsiy ma’lumotlar","Bonuslar","Sozlamalar","Yordam va ma’lumot","Xizmatlar"],rows:["Bronlar","Faol va oldingi safarlar","Saqlangan safarlar","Sevimli mehmonxonalar","Bronni topish","Akkauntsiz kirish","Profil ma’lumotlari","Ziyoratchilarim","Ziyoratchi kartasi","iumrah Balance","iumrah Rewards","Do‘stni taklif qilish","Til","Ko‘rinish","Bildirishnomalar","Akkaunt xavfsizligi","Maslahatlar","Tavsiyalar","So‘nggi tarixni tozalash","iumrah Yordam","Telegram","To‘lov","Qaytarish","Maxfiylik","iumrah Flights","Ziyoratlar","iumrah eSIM"]},
 "uz-Cyrl":{title:"Аккаунт",subtitle:"Сафарлар, шахсий маълумотлар ва хизматлар.",back:"Орқага",identity:"Профиль ва iumrah ID",saved:"Сақланган сафарлар",guest:"Бронни топиш",settings:"Созламалар",rewards:"Бонуслар",privacy:"Шахсий маълумотлар ҳимояланган. Бронни фақат эгаси бошқаради.",notReady:"Бу бўлим учун тасдиқланган iumrah ID талаб этилади. Тасдиқланмаган баланс кўрсатилмайди.",tip:"Автоматик маслаҳатлар",recommendations:"Шахсий тавсиялар",language:"Тил",reset:"Ушбу қурилмадаги тарихни тозалаш",confirm:"Маҳаллий тарихни тозалайсизми?",cancel:"Бекор қилиш",yes:"Тозалаш",groups:["Сафарларингиз","Шахсий маълумотлар","Бонуслар","Созламалар","Ёрдам ва маълумот","Хизматлар"],rows:["Бронлар","Фаол ва олдинги сафарлар","Сақланган сафарлар","Севимли меҳмонхоналар","Бронни топиш","Аккаунтсиз кириш","Профиль маълумотлари","Зиёратчиларим","Зиёратчи картаси","iumrah Balance","iumrah Rewards","Дўстни таклиф қилиш","Тил","Кўриниш","Билдиришномалар","Аккаунт хавфсизлиги","Маслаҳатлар","Тавсиялар","Сўнгги тарихни тозалаш","iumrah Ёрдам","Telegram","Тўлов","Қайтариш","Махфийлик","iumrah Flights","Зиёратлар","iumrah eSIM"]}
} as const;
const SETTINGS_EVENT="iumrah.web:preferences-changed";
function readBoolean(key:string,def:boolean){if(typeof window==="undefined")return def;try{const value=window.localStorage.getItem(key);return value===null?def:value==="true"}catch{return def}}
function persist(key:string,value:boolean){try{window.localStorage.setItem(key,String(value));window.dispatchEvent(new Event(SETTINGS_EVENT))}catch{/* Private browser */}}
function subscribePreferences(notify:()=>void){window.addEventListener("storage",notify);window.addEventListener(SETTINGS_EVENT,notify);return()=>{window.removeEventListener("storage",notify);window.removeEventListener(SETTINGS_EVENT,notify)}}
function usePreference(key:string){return useSyncExternalStore(subscribePreferences,()=>readBoolean(key,true),()=>true)}
export function AccountHub(){
 const {locale,setLocale}=useSiteLocale();const t=local[locale as keyof typeof local]??local.en;
 const [panel,setPanel]=useState<Panel>("overview");
 const [benefitsMode,setBenefitsMode]=useState<BenefitsMode>("balance");
 const tips=usePreference("iumrah.web.auto-tips");
 const recommendations=usePreference("iumrah.web.recommendations");
 const [confirmClear,setConfirmClear]=useState(false);
 const groups:Group[]=[
  {id:"journeys",title:t.groups[0],rows:[{label:t.rows[0],subtitle:t.rows[1],icon:"calendar",href:"/booking"},{label:t.rows[2],icon:"archive",panel:"saved"},{label:t.rows[3],icon:"heart",href:"/hotels?favorites=1"},{label:t.rows[4],subtitle:t.rows[5],icon:"magnify",panel:"guest"}]},
  {id:"personal",title:t.groups[1],rows:[{label:t.rows[6],icon:"person",panel:"identity"},{label:t.rows[7],icon:"people",panel:"identity"},{label:t.rows[8],icon:"creditCard",panel:"identity"}]},
  {id:"benefits",title:t.groups[2],rows:[{label:t.rows[9],icon:"creditCard",panel:"rewards",benefitsMode:"balance"},{label:t.rows[10],icon:"star",panel:"rewards",benefitsMode:"rewards"},{label:t.rows[11],icon:"personAdd",panel:"rewards",benefitsMode:"friends"}]},
  {id:"settings",title:t.groups[3],rows:[{label:t.rows[12],icon:"globe",panel:"settings"},{label:t.rows[13],icon:"sparkles",panel:"settings"},{label:t.rows[14],icon:"message",panel:"settings"},{label:t.rows[15],icon:"lock",panel:"security"},{label:t.rows[16],icon:"shield",panel:"settings"},{label:t.rows[17],icon:"star",panel:"settings"},{label:t.rows[18],icon:"refresh",panel:"settings"}]},
  {id:"help",title:t.groups[4],rows:[{label:t.rows[19],icon:"heart",href:"/support"},{label:t.rows[20],icon:"message",href:"/integrations/telegram"},{label:t.rows[21],icon:"creditCard",href:"/terms"},{label:t.rows[22],icon:"refund",href:"/refund"},{label:t.rows[23],icon:"shield",href:"/privacy"}]},
  {id:"services",title:t.groups[5],rows:[{label:t.rows[24],icon:"airplane",href:"/hotels?mode=flights"},{label:t.rows[25],icon:"map",href:"/plan"},{label:t.rows[26],icon:"globe",href:"/support"}]},
 ];
 const title:Record<Panel,string>={overview:t.title,identity:t.identity,saved:t.saved,guest:t.guest,settings:t.settings,rewards:benefitsMode==="balance"?t.rows[9]:benefitsMode==="rewards"?t.rows[10]:t.rows[11],security:t.rows[15]};
 function flip(key:string,value:boolean){persist(key,value)}
 return <main className={styles.page} data-ios-profile="six-groups">
  <header className={styles.intro}><span>IUMRAH · PROFILE 2.0</span><h1>{title[panel]}</h1><p>{panel==="overview"?t.subtitle:t.privacy}</p></header>
  {panel!=="overview"&&<button type="button" className={styles.back} onClick={()=>setPanel("overview")}><Symbol name="arrowLeft" size={18}/>{t.back}</button>}
  {panel==="overview"?<div className={styles.groups}>
    <button type="button" className={styles.identitySummary} onClick={()=>setPanel("identity")}><span className={styles.avatar}><Symbol name="person" size={25}/></span><span><strong>iumrah ID</strong><small>{t.identity}</small></span><Symbol name="chevronRight" size={18}/></button>
    {groups.map(group=><section className={styles.group} key={group.id} data-profile-group={group.id}><h2>{group.title}</h2><div className={styles.groupCard}>{group.rows.map((row,i)=>{
      const content=<><span className={styles.rowIcon}><Symbol name={row.icon} size={18}/></span><span className={styles.rowLabel}><strong>{row.label}</strong>{row.subtitle&&<small>{row.subtitle}</small>}</span><Symbol name="chevronRight" size={15}/></>;
      return row.href?<Link className={styles.groupRow} key={`${group.id}-${i}`} href={row.href}>{content}</Link>:<button className={styles.groupRow} type="button" key={`${group.id}-${i}`} onClick={()=>{if(row.benefitsMode)setBenefitsMode(row.benefitsMode);if(row.panel)setPanel(row.panel)}}>{content}</button>;
    })}</div></section>)}
  </div>:<div className={styles.content}>
    {panel==="identity"&&<AccountExperience/>}
    {panel==="saved"&&<><SavedTripLinks/><Link className={styles.action} href="/generator">{locale==="ru"?"Собрать новую Умру":"Create a new Umrah"}<Symbol name="arrowRight" size={17}/></Link></>}
    {panel==="guest"&&<GuestBookingAccess/>}
    {panel==="security"&&<AccountSecurityPanel/>}
    {panel==="rewards"&&<AccountBenefitsPanel mode={benefitsMode}/>}
    {panel==="settings"&&<div className={styles.settings}>
      <label>{t.language}<select value={locale} onChange={e=>setLocale(e.target.value as typeof locale)}><option value="ru">{"Русский"}</option><option value="uz">O‘zbek</option><option value="uz-Cyrl">{"Ўзбек"}</option><option value="en">English</option></select></label>
      <label className={styles.settingToggle}>{t.tip}<input type="checkbox" checked={tips} onChange={e=>flip("iumrah.web.auto-tips",e.target.checked)}/></label>
      <label className={styles.settingToggle}>{t.recommendations}<input type="checkbox" checked={recommendations} onChange={e=>flip("iumrah.web.recommendations",e.target.checked)}/></label>
      <button type="button" className={styles.reset} onClick={()=>setConfirmClear(true)}>{t.reset}</button>
      {confirmClear&&<div className={styles.confirm} role="alertdialog" aria-label={t.confirm}><strong>{t.confirm}</strong><div><button type="button" onClick={()=>setConfirmClear(false)}>{t.cancel}</button><button type="button" onClick={()=>{try{window.localStorage.removeItem("iumrah.web.recent-flights");window.localStorage.removeItem("iumrah.web.recent-hotels")}catch{}setConfirmClear(false)}}>{t.yes}</button></div></div>}
    </div>}
  </div>}
 </main>;
}
