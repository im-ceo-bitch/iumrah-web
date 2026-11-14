"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteLocale } from "@/lib/site-i18n";
import { localizeCopy } from "@/lib/web-locale-bridge";
import { Symbol } from "@/components/design/Symbol";
import styles from "./TelegramConsentControl.module.css";

type LoginResult = { id_token?: string; error?: string };
type TelegramLogin = { auth: (options: { client_id: number; scope: string[]; nonce: string; lang: string }, callback: (result: LoginResult) => void) => void };
declare global { interface Window { Telegram?: { Login?: TelegramLogin } } }

type Copy = { label: string; body: string; button: string; verifying: string; connected: string; ready: string; error: string; unavailable: string; retry: string; note: string };
const TEXT: Record<SiteLocale, Copy> = {
  ru: { label: "Уведомления в Telegram", body: "Статус брони, подтверждение оплаты и готовность документов — в Telegram, даже без аккаунта iumrah.", button: "Получать уведомления в Telegram", verifying: "Подключаем Telegram…", connected: "Telegram подключён", ready: "Разрешение получено. Уведомления придут после создания брони.", error: "Не удалось подключить Telegram. Попробуйте ещё раз.", unavailable: "Уведомления Telegram временно недоступны.", retry: "Повторить", note: "Один раз подтвердите отправку сообщений в официальном окне Telegram. Нажимать /start не нужно." },
  en: { label: "Telegram notifications", body: "Booking status, payment confirmation and document updates in Telegram — even without an iumrah account.", button: "Get Telegram notifications", verifying: "Connecting Telegram…", connected: "Telegram connected", ready: "Permission saved. Updates start when your booking is created.", error: "Could not connect Telegram. Please try again.", unavailable: "Telegram notifications are currently unavailable.", retry: "Try again", note: "Authorize messages in Telegram's official popup once. No /start needed." },
  uz: { label: "Telegram xabarnomalari", body: "Bron holati, to‘lov tasdig‘i va hujjatlar tayyorligi — iumrah akkauntisiz ham Telegram’da.", button: "Telegram xabarnomalarini olish", verifying: "Telegram ulanmoqda…", connected: "Telegram ulandi", ready: "Ruxsat olindi. Bron yaratilgandan keyin xabarlar keladi.", error: "Telegram’ni ulab bo‘lmadi. Qayta urinib ko‘ring.", unavailable: "Telegram xabarnomalari hozircha mavjud emas.", retry: "Qayta urinish", note: "Telegram’ning rasmiy oynasida xabar yuborishga bir marta ruxsat bering. /start kerak emas." },
  "uz-Cyrl": { label: "Telegram хабарномалари", body: "Брон ҳолати, тўлов тасдиғи ва ҳужжатлар тайёрлиги — iumrah аккаунтисиз ҳам Telegram’да.", button: "Telegram хабарномаларини олиш", verifying: "Telegram уланмоқда…", connected: "Telegram уланди", ready: "Рухсат олинди. Брон яратилгандан кейин хабарлар келади.", error: "Telegram’ни улаб бўлмади. Қайта уриниб кўринг.", unavailable: "Telegram хабарномалари ҳозирча мавжуд эмас.", retry: "Қайта уриниш", note: "Telegram’нинг расмий ойнасида хабар юборишга бир марта рухсат беринг. /start керак эмас." },
  tr: { label: "Telegram bildirimleri", body: "Rezervasyon durumu, ödeme onayı ve belgeler — iumrah hesabı olmadan da Telegram’da.", button: "Telegram bildirimlerini al", verifying: "Telegram bağlanıyor…", connected: "Telegram bağlandı", ready: "İzin alındı. Bildirimler rezervasyon oluşturulduğunda başlayacak.", error: "Telegram bağlanamadı. Tekrar deneyin.", unavailable: "Telegram bildirimleri şu anda kullanılamıyor.", retry: "Tekrar dene", note: "Resmî Telegram penceresinde botun mesaj göndermesine bir kez izin verin. /start gerekmez." },
  id: { label: "Notifikasi Telegram", body: "Status pemesanan, konfirmasi pembayaran, dan dokumen — tanpa akun iumrah sekalipun.", button: "Terima notifikasi Telegram", verifying: "Menghubungkan Telegram…", connected: "Telegram terhubung", ready: "Izin diberikan. Notifikasi dimulai setelah pemesanan dibuat.", error: "Gagal menghubungkan Telegram. Coba lagi.", unavailable: "Notifikasi Telegram sementara tidak tersedia.", retry: "Coba lagi", note: "Berikan izin pesan di jendela resmi Telegram satu kali. Tidak perlu /start." },
  ms: { label: "Pemberitahuan Telegram", body: "Status tempahan, pengesahan bayaran dan dokumen — walaupun tanpa akaun iumrah.", button: "Terima pemberitahuan Telegram", verifying: "Menyambungkan Telegram…", connected: "Telegram disambungkan", ready: "Kebenaran diterima. Makluman bermula selepas tempahan dibuat.", error: "Tidak dapat menyambungkan Telegram. Cuba lagi.", unavailable: "Pemberitahuan Telegram tidak tersedia buat masa ini.", retry: "Cuba lagi", note: "Benarkan bot menghantar mesej dalam tetingkap rasmi Telegram sekali sahaja. Tidak perlu /start." },
};

type Props = {
  locale: SiteLocale;
  /** A one-time ticket for the booking POST. Never a Telegram ID or bot token. */
  onTicket?: (ticket: string, username: string) => void;
  bookingId?: string;
  bookingToken?: string;
  compact?: boolean;
  appearance?: "confirmation";
};

let scriptPromise: Promise<void> | undefined;
function loadOfficialSdk() {
  if (typeof window !== "undefined" && window.Telegram?.Login?.auth) return Promise.resolve();
  if (!scriptPromise) scriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-login.js";
    script.async = true;
    script.onload = () => window.Telegram?.Login?.auth ? resolve() : reject(new Error("SDK_NOT_AVAILABLE"));
    script.onerror = () => reject(new Error("SDK_LOAD_FAILED"));
    document.head.appendChild(script);
  }).catch((error) => { scriptPromise = undefined; throw error; });
  return scriptPromise;
}

export function TelegramConsentControl({ locale, onTicket, bookingId, bookingToken, compact = false, appearance }: Props) {
  const t = localizeCopy(TEXT, locale, "telegramConsent");
  const [clientId, setClientId] = useState("");
  const [nonce, setNonce] = useState("");
  const [sdkReady, setSdkReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [error, setError] = useState(false);
  const [connected, setConnected] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [username, setUsername] = useState("");
  const live = useRef(true);
  useEffect(() => {
    if (!bookingId || !bookingToken) return;
    let ignore = false;
    void fetch(`/api/telegram/consent/attach?bookingId=${encodeURIComponent(bookingId)}`, {
      headers: { "x-booking-token": bookingToken }, cache: "no-store",
    }).then(async (response) => {
      if (!response.ok) return;
      const data = await response.json() as { connected?: boolean; username?: string };
      if (!ignore && data.connected) { setConnected(true); setUsername(data.username || ""); }
    }).catch(() => {});
    return () => { ignore = true; };
  }, [bookingId, bookingToken]);
  const busyRef = useRef(false);
  const authWatchdog = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    live.current = true;
    void loadOfficialSdk().then(() => { if (live.current) setSdkReady(true); }).catch(() => { if (live.current) setError(true); });
    return () => { live.current = false; if (authWatchdog.current) clearTimeout(authWatchdog.current); };
  }, []);

  useEffect(() => {
    let disposed = false;
    async function refresh() {
      try {
        const response = await fetch("/api/telegram/consent/challenge", { credentials: "same-origin", cache: "no-store" });
        const data = await response.json() as { enabled?: boolean; clientId?: string; nonce?: string };
        if (disposed) return;
        setEnabled(Boolean(response.ok && data.enabled));
        if (data.enabled && data.clientId && data.nonce) { setClientId(data.clientId); setNonce(data.nonce); }
      } catch { if (!disposed) setEnabled(false); }
    }
    void refresh();
    const interval = window.setInterval(() => { if (!busyRef.current) void refresh(); }, 8 * 60_000);
    return () => { disposed = true; window.clearInterval(interval); };
  }, []);

  async function disconnect() {
    if (!bookingId || !bookingToken || disconnecting) return;
    setDisconnecting(true);
    setError(false);
    try {
      const response = await fetch(`/api/telegram/consent/attach?bookingId=${encodeURIComponent(bookingId)}`, {
        method: "DELETE", headers: { "x-booking-token": bookingToken }, cache: "no-store",
      });
      if (!response.ok) throw new Error("DISCONNECT_FAILED");
      setConnected(false);
      setUsername("");
    } catch { setError(true); }
    finally { setDisconnecting(false); }
  }

  async function retry() {
    setError(false);
    try {
      await loadOfficialSdk();
      if (live.current) setSdkReady(true);
      const response = await fetch("/api/telegram/consent/challenge", { cache: "no-store", credentials: "same-origin" });
      const data = await response.json() as { enabled?: boolean; clientId?: string; nonce?: string };
      if (!response.ok || !data.enabled || !data.clientId || !data.nonce) throw new Error("CONFIG_UNAVAILABLE");
      if (live.current) { setClientId(data.clientId); setNonce(data.nonce); setEnabled(true); }
    } catch { if (live.current) setError(true); }
  }

  function connect() {
    if (busy || !nonce || !clientId || !sdkReady || !window.Telegram?.Login?.auth) return;
    busyRef.current = true;
    if (authWatchdog.current) clearTimeout(authWatchdog.current);
    authWatchdog.current = setTimeout(() => {
      if (live.current && busyRef.current) { busyRef.current = false; setBusy(false); setError(true); }
    }, 90_000);
    setBusy(true);
    setError(false);
    // Auth is initiated synchronously from the click — essential for popup blockers on mobile.
    try {
      window.Telegram.Login.auth({ client_id: Number(clientId), scope: ["profile", "write"], nonce, lang: locale === "uz-Cyrl" ? "uz" : locale.slice(0, 2) }, (result) => {
        if (!result?.id_token || result.error) { if (authWatchdog.current) clearTimeout(authWatchdog.current); if (live.current) { busyRef.current = false; setBusy(false); setError(Boolean(result.error)); } return; }
        void (async () => {
          try {
            const response = await fetch("/api/telegram/consent/verify", {
              method: "POST", credentials: "same-origin", cache: "no-store",
              headers: { "content-type": "application/json" }, body: JSON.stringify({ idToken: result.id_token }),
            });
            const payload = await response.json() as { ticket?: string; username?: string };
            if (!response.ok || !payload.ticket) throw new Error("VERIFY_FAILED");
            if (bookingId && bookingToken) {
              const linked = await fetch("/api/telegram/consent/attach", {
                method: "POST", cache: "no-store",
                headers: { "content-type": "application/json", "x-booking-token": bookingToken },
                body: JSON.stringify({ bookingId, ticket: payload.ticket }),
              });
              const attachStatus = await linked.json().catch(() => null) as { sent?: boolean } | null;
              if (!linked.ok || !attachStatus?.sent) throw new Error("TELEGRAM_DELIVERY_NOT_CONFIRMED");
            }
            if (live.current) {
              setConnected(true);
              setUsername(payload.username || "");
              onTicket?.(payload.ticket, payload.username || "");
            }
          } catch { if (live.current) setError(true); }
          finally { if (authWatchdog.current) clearTimeout(authWatchdog.current); if (live.current) { busyRef.current = false; setBusy(false); } }
        })();
      });
    } catch { if (authWatchdog.current) clearTimeout(authWatchdog.current); busyRef.current = false; setBusy(false); setError(true); }
  }

  return <div className={styles.control} data-compact={compact ? "true" : "false"} data-appearance={appearance}>
    <div className={styles.heading}><span aria-hidden="true" className={styles.icon}>{appearance === "confirmation" ? <Symbol name="message" size={21} /> : "✈"}</span><div><strong>{t.label}</strong><p>{t.body}</p></div></div>
    {enabled === false ? <small className={styles.unavailable}>{t.unavailable}</small> :
      <button type="button" className={styles.button} onClick={connect} disabled={busy || connected || !enabled || !sdkReady || !nonce}>
        <span aria-hidden="true">{appearance === "confirmation" ? <Symbol name={connected ? "check" : "arrowRight"} size={15} /> : connected ? "✓" : "↗"}</span>
        {connected ? `${t.connected}${username ? ` · @${username}` : ""}` : busy ? t.verifying : t.button}
      </button>}
    {connected && bookingId && bookingToken ? <button type="button" className={styles.disconnect} onClick={() => void disconnect()} disabled={disconnecting}>{locale === "ru" ? "Отключить уведомления" : locale.startsWith("uz") ? "Xabarnomalarni o‘chirish" : locale === "tr" ? "Bildirimleri kapat" : locale === "id" ? "Nonaktifkan notifikasi" : locale === "ms" ? "Matikan pemberitahuan" : "Disable notifications"}</button> : null}
    {connected ? <small className={styles.confirmed}>{bookingId ? t.connected : t.ready}</small> :
      <small className={styles.note}>{t.note}</small>}
    {error ? <div className={styles.error} role="status">{t.error} <button type="button" onClick={() => void retry()}>{t.retry}</button></div> : null}
  </div>;
}
