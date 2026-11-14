"use client";
import { useState } from "react";
import type { SiteLocale } from "@/lib/site-i18n";
export type ContactProof = { channel: "sms" | "email"; verificationToken: string; locale: string; contact: string; expiresAt?: string };
const copy = {
 ru: ["Подтвердите контакт", "Телефон", "Электронная почта", "Получить код", "Код подтверждения", "Подтвердить", "Контакт подтверждён", "Не удалось подтвердить. Проверьте данные и попробуйте снова.", "Изменить"],
 en: ["Verify your contact", "Phone", "Email", "Send code", "Verification code", "Verify", "Contact verified", "Verification failed. Check your details and try again.", "Change"],
 uz: ["Kontaktni tasdiqlang", "Telefon", "Elektron pochta", "Kod olish", "Tasdiqlash kodi", "Tasdiqlash", "Kontakt tasdiqlandi", "Tasdiqlanmadi. Ma’lumotlarni tekshirib, qayta urining.", "O‘zgartirish"],
 "uz-Cyrl": ["Контактни тасдиқланг", "Телефон", "Электрон почта", "Код олиш", "Тасдиқлаш коди", "Тасдиқлаш", "Контакт тасдиқланди", "Тасдиқланмади. Маълумотларни текшириб, қайта урининг.", "Ўзгартириш"],
 tr: ["İletişim bilginizi doğrulayın", "Telefon", "E-posta", "Kod gönder", "Doğrulama kodu", "Doğrula", "İletişim doğrulandı", "Doğrulama başarısız. Tekrar deneyin.", "Değiştir"],
 id: ["Verifikasi kontak Anda", "Telepon", "Email", "Kirim kode", "Kode verifikasi", "Verifikasi", "Kontak terverifikasi", "Verifikasi gagal. Coba lagi.", "Ubah"],
 ms: ["Sahkan hubungan anda", "Telefon", "E-mel", "Hantar kod", "Kod pengesahan", "Sahkan", "Hubungan disahkan", "Pengesahan gagal. Cuba lagi.", "Ubah"],
} satisfies Record<SiteLocale, string[]>;
export function GuestVerification({ locale, onVerified, busy = false }: { locale: SiteLocale; onVerified: (proof: ContactProof | null) => void; busy?: boolean }) {
 const t = copy[locale];
 const [channel, setChannel] = useState<"sms" | "email">("sms");
 const [contact, setContact] = useState("");
 const [challenge, setChallenge] = useState("");
 const [code, setCode] = useState("");
 const [verified, setVerified] = useState(false);
 const [working, setWorking] = useState(false);
 const [error, setError] = useState("");
 const blocked = busy || working;
 const normalized = channel === "sms" ? `+${contact.replace(/\D/g, "")}` : contact.trim().toLowerCase();
 const valid = channel === "sms" ? /^\+998\d{9}$/.test(normalized) : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized);
 function reset() { setChallenge(""); setCode(""); setVerified(false); setError(""); onVerified(null); }
 async function requestCode() {
  if (!valid || blocked) return;
  setWorking(true); setError("");
  try {
   const response = await fetch(`/api/package/booking-contact/${channel}/start`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ [channel === "sms" ? "phone" : "email"]: normalized, locale: locale === "uz-Cyrl" ? "uz-cyrl" : locale }) });
   const data = await response.json() as { challengeID?: string };
   if (!response.ok || !data.challengeID) throw new Error("CODE_START_FAILED");
   setChallenge(data.challengeID); setCode("");
  } catch { setError(t[7]); } finally { setWorking(false); }
 }
 async function confirm() {
  if (!challenge || !/^\d{6}$/.test(code) || blocked) return;
  setWorking(true); setError("");
  try {
   const response = await fetch(`/api/package/booking-contact/${channel}/confirm`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ challengeID: challenge, code }) });
   const data = await response.json() as { verificationToken?: string; phone?: string; email?: string; expiresAt?: string };
   if (!response.ok || !data.verificationToken || (channel === "sms" ? data.phone : data.email) !== normalized) throw new Error("VERIFICATION_FAILED");
   setVerified(true); setCode(""); onVerified({ channel, verificationToken: data.verificationToken, locale: locale === "uz-Cyrl" ? "uz-cyrl" : locale, contact: normalized, expiresAt: data.expiresAt });
  } catch { setError(t[7]); } finally { setWorking(false); }
 }
 return <fieldset style={{ border: "1px solid #ddd", borderRadius: 18, padding: 12, display: "grid", gap: 10, minWidth: 0 }} disabled={blocked}><legend>{t[0]}</legend>
  {!verified && !challenge ? <><div style={{ display: "flex", gap: 8 }}><button type="button" aria-pressed={channel === "sms"} onClick={() => { reset(); setChannel("sms"); setContact(""); }}>{t[1]}</button><button type="button" aria-pressed={channel === "email"} onClick={() => { reset(); setChannel("email"); setContact(""); }}>{t[2]}</button></div><label><span>{channel === "sms" ? t[1] : t[2]}</span><input type={channel === "sms" ? "tel" : "email"} autoComplete={channel === "sms" ? "tel" : "email"} placeholder={channel === "sms" ? "+998 …" : "name@example.com"} value={contact} onChange={e => setContact(e.target.value)} /></label><button type="button" disabled={!valid || blocked} onClick={() => void requestCode()}>{t[3]}</button></> : null}
  {challenge && !verified ? <><label><span>{t[4]}</span><input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ""))} /></label><button type="button" disabled={code.length !== 6 || blocked} onClick={() => void confirm()}>{t[5]}</button><button type="button" onClick={reset}>{t[8]}</button></> : null}
  {verified ? <><strong>{t[6]} · {normalized}</strong><button type="button" onClick={reset}>{t[8]}</button></> : null}
  {error ? <p role="alert">{error}</p> : null}
 </fieldset>;
}
