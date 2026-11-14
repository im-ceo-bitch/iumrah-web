"use client";
import { useState, type FormEvent } from "react";
import { PublicButton, PublicTextField } from "@/components/public-ui/PublicUI";
import type { SiteLocale } from "@/lib/site-i18n";
import styles from "./AccountExperience.module.css";
const labels = {
 ru: ["Телефон", "Электронная почта", "Имя", "Фамилия", "Получить код", "Код подтверждения", "Продолжить", "Изменить данные", "Не удалось подтвердить данные. Повторите попытку.", "Код отправлен"],
 en: ["Phone", "Email", "First name", "Last name", "Send code", "Verification code", "Continue", "Change details", "Verification failed. Try again.", "Code sent"],
 uz: ["Telefon", "Elektron pochta", "Ism", "Familiya", "Kod olish", "Tasdiqlash kodi", "Davom etish", "Ma’lumotlarni o‘zgartirish", "Tasdiqlanmadi. Qayta urining.", "Kod yuborildi"],
 "uz-Cyrl": ["Телефон", "Электрон почта", "Исм", "Фамилия", "Код олиш", "Тасдиқлаш коди", "Давом этиш", "Маълумотларни ўзгартириш", "Тасдиқланмади. Қайта урининг.", "Код юборилди"],
 tr: ["Telefon", "E-posta", "Ad", "Soyad", "Kod gönder", "Doğrulama kodu", "Devam et", "Bilgileri değiştir", "Doğrulama başarısız. Tekrar deneyin.", "Kod gönderildi"],
 id: ["Telepon", "Email", "Nama depan", "Nama belakang", "Kirim kode", "Kode verifikasi", "Lanjutkan", "Ubah data", "Verifikasi gagal. Coba lagi.", "Kode dikirim"],
 ms: ["Telefon", "E-mel", "Nama pertama", "Nama keluarga", "Hantar kod", "Kod pengesahan", "Teruskan", "Ubah butiran", "Pengesahan gagal. Cuba lagi.", "Kod dihantar"],
} satisfies Record<SiteLocale, string[]>;
export function AccountCodeAuth({ mode, locale, device, onSuccess, message }: { mode: "login" | "register"; locale: SiteLocale; device: () => unknown; onSuccess: () => Promise<void>; message: (code: string) => string }) {
 const t = labels[locale];
 const [channel, setChannel] = useState<"email" | "sms">("email");
 const [contact, setContact] = useState("");
 const [firstName, setFirstName] = useState("");
 const [lastName, setLastName] = useState("");
 const [challenge, setChallenge] = useState("");
 const [code, setCode] = useState("");
 const [working, setWorking] = useState(false);
 const [error, setError] = useState("");
 const normalized = channel === "sms" ? `+${contact.replace(/\D/g, "")}` : contact.trim().toLowerCase();
 const valid = (channel === "sms" ? /^\+998\d{9}$/.test(normalized) : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) && (mode !== "register" || Boolean(firstName.trim() && lastName.trim()));
 async function submit(event: FormEvent) {
  event.preventDefault(); if (working || (challenge ? code.length !== 6 : !valid)) return;
  setWorking(true); setError("");
  try {
   const body = challenge ? { challengeID: challenge, code, firstName: firstName.trim(), lastName: lastName.trim(), device: device() } : { [channel === "email" ? "email" : "phone"]: normalized, firstName: firstName.trim(), lastName: lastName.trim(), locale: locale === "uz-Cyrl" ? "uz-cyrl" : locale };
   const response = await fetch(`/api/account/otp/${mode}/${channel}/${challenge ? "confirm" : "start"}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
   const data = await response.json() as { challengeID?: string; error?: string; ok?: boolean };
   if (!response.ok || !data.ok) { setError(data.error ? message(data.error) : t[8]); return; }
   if (challenge) { await onSuccess(); }
   else if (data.challengeID) setChallenge(data.challengeID);
   else setError(t[8]);
  } catch { setError(t[8]); } finally { setWorking(false); }
 }
 return <form className={styles.form} onSubmit={submit}>
  {!challenge ? <><div className={styles.authTabs}><button type="button" data-active={channel === "email" ? "true" : "false"} disabled={working} onClick={() => { setChannel("email"); setContact(""); setError(""); }}>{t[1]}</button><button type="button" data-active={channel === "sms" ? "true" : "false"} disabled={working} onClick={() => { setChannel("sms"); setContact(""); setError(""); }}>{t[0]}</button></div>
  {mode === "register" ? <div className={styles.nameGrid}><PublicTextField label={t[2]} value={firstName} onChange={e => setFirstName(e.target.value)} autoComplete="given-name" required /><PublicTextField label={t[3]} value={lastName} onChange={e => setLastName(e.target.value)} autoComplete="family-name" required /></div> : null}
  <PublicTextField label={channel === "email" ? t[1] : t[0]} value={contact} onChange={e => setContact(e.target.value)} type={channel === "email" ? "email" : "tel"} autoComplete={channel === "email" ? "email" : "tel"} placeholder={channel === "sms" ? "+998 …" : "name@example.com"} required /> </> : <><p className={styles.notice}>{t[9]} · {normalized}</p><PublicTextField label={t[5]} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" required /><button type="button" className={styles.textAction} disabled={working} onClick={() => { setChallenge(""); setCode(""); setError(""); }}>{t[7]}</button></>}
  {error ? <p className={styles.error} role="alert">{error}</p> : null}
  <PublicButton type="submit" disabled={working || (challenge ? code.length !== 6 : !valid)} trailingIcon="arrowRight">{challenge ? t[6] : t[4]}</PublicButton>
 </form>;
}
