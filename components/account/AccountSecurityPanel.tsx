"use client";
import {useCallback,useEffect,useState,type FormEvent} from "react";
import {useSiteLocale} from "@/components/site/SiteLocaleProvider";
import {Symbol} from "@/components/design/Symbol";
import styles from "./AccountSecurityPanel.module.css";

type Session={id:string;deviceName:string;model:string;platform:string;lastActiveAt:string;city:string;country:string;isCurrent:boolean;isPrimary:boolean;canTerminate:boolean};
type Overview={ok:true;iumrahID:string;currentDeviceIsPrimary:boolean;loginPhone:{phone:string;verifiedAt:string|null}|null;loginEmail:{email:string;verifiedAt:string|null}|null;apple:{linked:boolean};google:{linked:boolean};sessions:Session[]};
const strings={
 ru:{title:"Безопасность аккаунта",help:"Ваши активные устройства и способы входа. Данные получены из защищённого iumrah backend.",notReady:"Войдите в iumrah ID на этом устройстве для просмотра защищённого раздела.",loading:"Проверяем устройства…",refresh:"Обновить",current:"Это устройство",primary:"Основное устройство",unknown:"Расположение не указано",sessions:"Активные сеансы",methods:"Способы входа",linked:"Подключено",unlinked:"Не подключено",logout:"Завершить сеанс",confirm:"Завершить этот сеанс?",cancel:"Отмена",yes:"Завершить",password:"Изменить пароль",oldPassword:"Текущий пароль",newPassword:"Новый пароль (от 8 символов)",change:"Изменить пароль",changed:"Пароль обновлён. Другие сеансы завершены.",error:"Не удалось выполнить операцию. Обновите раздел или войдите заново.",note:"Для других устройств требуются права основного устройства."},
 en:{title:"Account security",help:"Your active devices and sign-in methods from the protected iumrah backend.",notReady:"Sign in to your iumrah ID on this device to view account security.",loading:"Checking devices…",refresh:"Refresh",current:"This device",primary:"Primary device",unknown:"Location unavailable",sessions:"Active sessions",methods:"Sign-in methods",linked:"Connected",unlinked:"Not connected",logout:"End session",confirm:"End this session?",cancel:"Cancel",yes:"End session",password:"Change password",oldPassword:"Current password",newPassword:"New password (8+ characters)",change:"Change password",changed:"Password changed. Other sessions signed out.",error:"Unable to complete the operation. Refresh or sign in again.",note:"Managing other devices requires primary-device permissions."},
 uz:{title:"Akkaunt xavfsizligi",help:"Ulangan qurilmalar va kirish usullari. Ma’lumotlar iumrah serveridan olinadi.",notReady:"Xavfsizlik bo‘limini ko‘rish uchun ushbu qurilmada iumrah ID ga kiring.",loading:"Qurilmalar tekshirilmoqda…",refresh:"Yangilash",current:"Ushbu qurilma",primary:"Asosiy qurilma",unknown:"Joylashuv ko‘rsatilmagan",sessions:"Faol seanslar",methods:"Kirish usullari",linked:"Ulangan",unlinked:"Ulanmagan",logout:"Seansni tugatish",confirm:"Ushbu seans tugatilsinmi?",cancel:"Bekor qilish",yes:"Tugatish",password:"Parolni o‘zgartirish",oldPassword:"Joriy parol",newPassword:"Yangi parol (kamida 8 belgi)",change:"Parolni o‘zgartirish",changed:"Parol o‘zgartirildi. Boshqa seanslar tugatildi.",error:"Amal bajarilmadi. Sahifani yangilang yoki qayta kiring.",note:"Boshqa qurilmalarni boshqarish uchun asosiy qurilma huquqi kerak."},
 "uz-Cyrl":{title:"Аккаунт хавфсизлиги",help:"Уланган қурилмалар ва кириш усуллари. Маълумотлар iumrah серверидан олинади.",notReady:"Хавфсизлик бўлимини кўриш учун ушбу қурилмада iumrah ID га киринг.",loading:"Қурилмалар текширилмоқда…",refresh:"Янгилаш",current:"Ушбу қурилма",primary:"Асосий қурилма",unknown:"Жойлашув кўрсатилмаган",sessions:"Фаол сеанслар",methods:"Кириш усуллари",linked:"Уланган",unlinked:"Уланмаган",logout:"Сеансни тугатиш",confirm:"Ушбу сеанс тугатилсинми?",cancel:"Бекор қилиш",yes:"Тугатиш",password:"Паролни ўзгартириш",oldPassword:"Жорий парол",newPassword:"Янги парол (камида 8 белги)",change:"Паролни ўзгартириш",changed:"Парол ўзгартирилди. Бошқа сеанслар тугатилди.",error:"Амал бажарилмади. Саҳифани янгиланг ёки қайта киринг.",note:"Бошқа қурилмаларни бошқариш учун асосий қурилма ҳуқуқи керак."}
} as const;
function deviceHeaders(){
 try{const id=localStorage.getItem("iumrah.web.installation.v1")||"";
 const secret=localStorage.getItem("iumrah.web.device-secret.v1")||"";
 if(!/^[A-Za-z0-9-]{20,80}$/.test(id)||!/^[A-Za-z0-9_-]{32,180}$/.test(secret))return null;
 return {"x-iumrah-device-id":id,"x-iumrah-device-secret":secret};}catch{return null}
}
export function AccountSecurityPanel(){
 const {locale}=useSiteLocale();const t=strings[locale as keyof typeof strings] ?? strings.en;
 const [data,setData]=useState<Overview|null>(null);const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");const [target,setTarget]=useState<string|null>(null);
 const [oldPassword,setOldPassword]=useState("");const [newPassword,setNewPassword]=useState("");const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");
 const load=useCallback(async(signal?:AbortSignal)=>{
  const headers=deviceHeaders();if(!headers){setError(t.notReady);setLoading(false);return;}
  setLoading(true);setError("");
  try{const response=await fetch("/api/account/security",{headers,cache:"no-store",signal});const result=await response.json() as Overview & {error?:string};
   if(!response.ok||result.ok!==true)throw Error(result.error||"ACCOUNT_SECURITY_UNAVAILABLE");
   if(!signal?.aborted)setData(result);
  }catch(ex){if(!signal?.aborted)setError(ex instanceof Error&&ex.message==="ACCOUNT_SESSION_REQUIRED"?t.notReady:t.error)}
  finally{if(!signal?.aborted)setLoading(false)}
 },[t.error,t.notReady]);
 useEffect(()=>{const controller=new AbortController();const timer=window.setTimeout(()=>{void load(controller.signal)},0);return()=>{controller.abort();window.clearTimeout(timer)}},[load]);
 const terminate=async(id:string)=>{
  const headers=deviceHeaders();if(!headers)return;
  setBusy(true);setError("");try{
   const response=await fetch(`/api/account/security/sessions/${encodeURIComponent(id)}`,{method:"DELETE",headers,cache:"no-store"});
   if(!response.ok)throw Error("SESSION_TERMINATION_FAILED");
   setTarget(null);const endedSelf=data?.sessions.some(s=>s.id===id&&s.isCurrent);
   if(endedSelf){await fetch("/api/account/logout",{method:"POST"}).catch(()=>{});window.location.assign("/account");return;}
   await load();
  }catch{setError(t.error)}finally{setBusy(false)}
 };
 const changePassword=async(event:FormEvent)=>{
  event.preventDefault();const headers=deviceHeaders();if(!headers||newPassword.length<8||!oldPassword)return;
  setBusy(true);setError("");setMessage("");
  try{const response=await fetch("/api/account/security/password/change",{method:"POST",headers:{...headers,"content-type":"application/json"},body:JSON.stringify({currentPassword:oldPassword,newPassword})});
   if(!response.ok)throw Error("PASSWORD_CHANGE_FAILED");setOldPassword("");setNewPassword("");setMessage(t.changed);await load();
  }catch{setError(t.error)}finally{setBusy(false)}
 };
 return <section className={styles.page} data-account-security="backend-protected">
  <header><h2>{t.title}</h2><p>{t.help}</p></header>
  {loading&&<p role="status">{t.loading}</p>}{error&&<p role="alert" className={styles.error}>{error}</p>}{message&&<p role="status">{message}</p>}
  {data&&<><section className={styles.group}><div className={styles.groupTitle}><h3>{t.sessions}</h3><button type="button" disabled={loading} onClick={()=>void load()}>{t.refresh}</button></div>
    {data.sessions.map(session=><article key={session.id} className={styles.session}>
      <span className={styles.deviceIcon}><Symbol name="phone" size={21}/></span><span className={styles.sessionText}><strong>{session.deviceName||session.platform||"Iumrah"}</strong><small>{session.model||session.platform}{session.isCurrent?` · ${t.current}`:""}{session.isPrimary?` · ${t.primary}`:""}</small><small>{[session.city,session.country].filter(Boolean).join(", ")||t.unknown}</small>{session.lastActiveAt&&<small><time dateTime={session.lastActiveAt}>{new Date(session.lastActiveAt).toLocaleString(locale === "ru" ? "ru-RU" : locale === "en" ? "en-US" : "uz-UZ")}</time></small>}</span>
      {session.canTerminate&&<button type="button" disabled={busy} className={styles.end} onClick={()=>setTarget(session.id)} aria-label={t.logout}><Symbol name="arrowRight" size={18}/></button>}
    </article>)}
    <p className={styles.caption}>{t.note}</p>
  </section><section className={styles.group}><h3>{t.methods}</h3><p>Email: {data.loginEmail?.email||"—"}</p><p>Phone: {data.loginPhone?.phone||"—"}</p><p>Apple: {data.apple.linked?t.linked:t.unlinked}</p><p>Google: {data.google.linked?t.linked:t.unlinked}</p></section>
  <form className={styles.group} onSubmit={event=>void changePassword(event)}><h3>{t.password}</h3><input aria-label={t.oldPassword} type="password" autoComplete="current-password" required maxLength={128} value={oldPassword} onChange={event=>setOldPassword(event.target.value)} placeholder={t.oldPassword}/><input aria-label={t.newPassword} type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={newPassword} onChange={event=>setNewPassword(event.target.value)} placeholder={t.newPassword}/><button type="submit" disabled={busy||newPassword.length<8||!oldPassword}>{t.change}</button></form></>}
  {target&&<div className={styles.overlay} role="alertdialog" aria-modal="true" aria-label={t.confirm}><div className={styles.dialog}><strong>{t.confirm}</strong><div><button type="button" onClick={()=>setTarget(null)}>{t.cancel}</button><button type="button" disabled={busy} onClick={()=>void terminate(target)}>{t.yes}</button></div></div></div>}
 </section>;
}
