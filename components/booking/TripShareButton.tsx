"use client";

import { useState } from "react";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import styles from "./BookingClient.module.css";

const COPY = {
  ru: ["Поделиться поездкой", "Создать ссылку для просмотра", "Скопировать ссылку", "Ссылка скопирована", "Закрыть общий доступ", "Публичная ссылка отключена", "Не удалось создать ссылку", "Друг увидит маршрут, отели, рейсы и статусы, но не личные документы и не сможет управлять бронированием.", "Срок действия: 180 дней"],
  en: ["Share this trip", "Create a view-only link", "Copy share link", "Link copied", "Disable sharing", "Share links revoked", "Could not create link", "Others see your itinerary, hotels, flights and status, but never personal documents or booking controls.", "Expires in 180 days"],
  uz: ["Safarni ulashish", "Faqat ko‘rish uchun havola", "Havolani nusxalash", "Havola nusxalandi", "Ulashishni to‘xtatish", "Havolalar bekor qilindi", "Havola yaratilmadi", "Boshqalar marshrut, mehmonxona, reys va holatni ko‘radi, lekin hujjatlarni yoki boshqaruvni emas.", "180 kun amal qiladi"],
  "uz-Cyrl": ["Сафарни улашиш", "Фақат кўриш учун ҳавола", "Ҳаволани нусхалаш", "Ҳавола нусхаланди", "Улашишни тўхтатиш", "Ҳаволалар бекор қилинди", "Ҳавола яратилмади", "Бошқалар йўналиш, меҳмонхона, рейс ва ҳолатни кўради, лекин ҳужжатлар ва бошқарувни эмас.", "180 кун амал қилади"],
} as const;

export function TripShareButton({ bookingId, accessToken }: { bookingId: string; accessToken: string }) {
  const { locale } = useSiteLocale();
  const t: readonly string[] = COPY[locale as keyof typeof COPY] ?? COPY.en;
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [revoked, setRevoked] = useState(false);
  const endpoint = `/api/package/booking/${encodeURIComponent(bookingId)}/share`;
  async function create() {
    if (busy || !accessToken) return;
    setBusy(true); setError(false); setRevoked(false);
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "x-booking-token": accessToken }, cache: "no-store" });
      const body: {shareURL?: string} = await res.json();
      if (!res.ok || !body.shareURL || !/^https:\/\/iumrah\.app\/s\/[A-Za-z0-9_-]{43}$/.test(body.shareURL)) throw new Error("SHARE_UNAVAILABLE");
      setLink(body.shareURL);
    } catch { setError(true); } finally { setBusy(false); }
  }
  async function revoke() {
    if (busy) return;
    setBusy(true); setError(false);
    try {
      const res = await fetch(endpoint, { method: "DELETE", headers: { "x-booking-token": accessToken }, cache: "no-store" });
      if (!res.ok) throw new Error("SHARE_UNAVAILABLE");
      setLink(""); setRevoked(true); setCopied(false);
    } catch { setError(true); } finally { setBusy(false); }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(link); setCopied(true); } catch { setError(true); }
  }
  return <section className={styles.form} aria-label={t[0]}>
    <h3>{t[0]}</h3>
    <p>{t[7]}</p>
    {link ? <>
      <input aria-label={t[2]} value={link} readOnly onFocus={e => e.target.select()} />
      <button type="button" className={styles.primaryLink} onClick={() => void copy()}>{copied ? t[3] : t[2]}</button>
      <small>{t[8]}</small>
      <button type="button" className={styles.secondaryLink} disabled={busy} onClick={() => void revoke()}>{t[4]}</button>
    </> : <button type="button" className={styles.secondaryLink} disabled={busy} onClick={() => void create()}>{busy ? "…" : t[1]}</button>}
    {revoked && <p role="status">{t[5]}</p>}
    {error && <p role="alert">{t[6]}</p>}
  </section>;
}
