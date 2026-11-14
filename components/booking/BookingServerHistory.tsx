"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { GuestVerification, type ContactProof } from "./GuestVerification";
import { maskBookingContact } from "@/lib/booking-created-experience";
import { reconcileStoredBooking, saveBooking, type StoredWebBooking } from "@/lib/web-package";
import styles from "./BookingClient.module.css";

type Trip = { bookingID: string; bookingDisplayNumber?: string; bookingNumber?: number; pilgrimID?: string; status?: string; startDate?: string; endDate?: string };
const labels = {
 ru: ["Ваши бронирования", "Войдите, чтобы увидеть поездки с других устройств", "Войти", "Обновить", "Не удалось загрузить поездки", "Проверяем доступность", "Ожидает оплаты", "Подтверждено", "Документы готовы", "В поездке", "Завершено", "Отменено", "Статус уточняется", "Привязать к аккаунту", "Подтвердить контакт для этой брони", "Синхронизировать существующую бронь", "Номер формируется", "История поездок"],
 en: ["Your bookings", "Sign in to see trips from other devices", "Sign in", "Refresh", "Could not load trips", "Checking availability", "Payment pending", "Confirmed", "Documents ready", "In trip", "Completed", "Cancelled", "Status pending", "Link to account", "Verify contact for this booking", "Sync existing booking", "Number pending", "Trip history"],
 uz: ["Bronlaringiz", "Boshqa qurilmalardagi safarlarni ko‘rish uchun kiring", "Kirish", "Yangilash", "Safarlar yuklanmadi", "Mavjudlik tekshirilmoqda", "To‘lov kutilmoqda", "Tasdiqlangan", "Hujjatlar tayyor", "Safarda", "Yakunlangan", "Bekor qilingan", "Holat aniqlanmoqda", "Akkauntga bog‘lash", "Bron kontaktini tasdiqlash", "Mavjud bronni sinxronlash", "Raqam tayyorlanmoqda", "Safarlar tarixi"],
 "uz-Cyrl": ["Бронларингиз", "Бошқа қурилмалардаги сафарларни кўриш учун киринг", "Кириш", "Янгилаш", "Сафарлар юкланмади", "Мавжудлик текширилмоқда", "Тўлов кутилмоқда", "Тасдиқланган", "Ҳужжатлар тайёр", "Сафарда", "Якунланган", "Бекор қилинган", "Ҳолат аниқланмоқда", "Аккаунтга боғлаш", "Брон контактини тасдиқлаш", "Мавжуд бронни синхронлаш", "Рақам тайёрланмоқда", "Сафарлар тарихи"],
 tr: ["Rezervasyonlarınız", "Diğer cihazlardaki seyahatleri görmek için giriş yapın", "Giriş yap", "Yenile", "Seyahatler yüklenemedi", "Uygunluk kontrolü", "Ödeme bekleniyor", "Onaylandı", "Belgeler hazır", "Seyahatte", "Tamamlandı", "İptal edildi", "Durum bekleniyor", "Hesaba bağla", "Rezervasyon iletişimini doğrula", "Rezervasyonu eşitle", "Numara bekleniyor", "Seyahat geçmişi"],
 id: ["Pemesanan Anda", "Masuk untuk melihat perjalanan dari perangkat lain", "Masuk", "Segarkan", "Perjalanan gagal dimuat", "Memeriksa ketersediaan", "Menunggu pembayaran", "Dikonfirmasi", "Dokumen siap", "Dalam perjalanan", "Selesai", "Dibatalkan", "Status menunggu", "Tautkan ke akun", "Verifikasi kontak pemesanan", "Sinkronkan pemesanan", "Nomor menunggu", "Riwayat perjalanan"],
 ms: ["Tempahan anda", "Log masuk untuk melihat perjalanan dari peranti lain", "Log masuk", "Muat semula", "Perjalanan gagal dimuatkan", "Menyemak ketersediaan", "Menunggu bayaran", "Disahkan", "Dokumen sedia", "Dalam perjalanan", "Selesai", "Dibatalkan", "Status menunggu", "Pautkan ke akaun", "Sahkan hubungan tempahan", "Segerakkan tempahan", "Nombor belum tersedia", "Sejarah perjalanan"],
};
const statusKeys = ["availability_check", "payment_pending", "booking_confirmed", "ready_to_travel", "in_trip", "completed", "cancelled"];
export function BookingServerHistory({ booking, onChange, fallback }: { booking?: StoredWebBooking; onChange?: (booking: StoredWebBooking) => void; fallback?: ReactNode }) {
 const { locale } = useSiteLocale();
 const t = labels[locale];
 const [trips, setTrips] = useState<Trip[]>([]);
 const [guestTrip, setGuestTrip] = useState<Trip | null>(null);
 const [account, setAccount] = useState(false);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState(false);
 const [busy, setBusy] = useState(false);
 const id = booking?.id;
 const token = booking?.accessToken;
 const refresh = useCallback(async (signal?: AbortSignal) => {
  setLoading(true); setError(false);
  try {
   const response = await fetch("/api/account/trips", { cache: "no-store", signal });
   if (response.status === 401) { setAccount(false); setTrips([]); }
   else if (response.ok) { const data = await response.json() as { trips: Trip[] }; setAccount(true); setTrips(data.trips); }
   else { setAccount(false); setTrips([]); setError(true); }
   if (id && token) {
    const guest = await fetch(`/api/catalog/hotels/client/trips/${encodeURIComponent(id)}`, { cache: "no-store", headers: { "x-booking-token": token }, signal });
    if (guest.ok) { const data = await guest.json() as { trip?: Trip }; setGuestTrip(data.trip ?? null); }
    else { setGuestTrip(null); if (guest.status !== 404) setError(true); }
   }
  } catch { if (!signal?.aborted) { setAccount(false); setTrips([]); setGuestTrip(null); setError(true); } }
  finally { if (!signal?.aborted) setLoading(false); }
 }, [id, token]);
 useEffect(() => { const controller = new AbortController(); const timer = window.setTimeout(() => { void refresh(controller.signal); }, 0); return () => { window.clearTimeout(timer); controller.abort(); }; }, [refresh]);
 async function sync(link = false, proof?: ContactProof) {
  if (!booking || busy) return;
  setBusy(true); setError(false);
  try {
   const current = proof ? { ...booking, pendingContact: { channel: proof.channel, verificationToken: proof.verificationToken, locale: proof.locale, expiresAt: proof.expiresAt, destination: maskBookingContact(proof.channel, proof.contact) }, contactVerificationPending: true } : booking;
   saveBooking(current);
   const result = await reconcileStoredBooking(current, link);
   onChange?.(result.booking);
   await refresh();
   if (!result.syncOk || !result.commitOk) setError(true);
  } catch { setError(true); } finally { setBusy(false); }
 }
 const visible = guestTrip && !trips.some(t => t.bookingID === guestTrip.bookingID) ? [guestTrip, ...trips] : trips;
 const status = (value?: string) => { const index = statusKeys.indexOf((value ?? "").toLowerCase()); return index >= 0 ? t[5 + index] : t[12]; };
 return <section className={styles.stateCard} style={{ margin: "16px auto", maxWidth: 840 }}>
  <h2>{t[0]}</h2>
  {loading ? <p aria-live="polite">…</p> : null}
  {error ? <p role="alert">{t[4]}</p> : null}
  {!loading && !account ? <p>{t[1]} <Link href="/account">{t[2]}</Link></p> : null}
  {!loading && !visible.length && !booking ? fallback : null}
  {visible.map(trip => <article key={trip.bookingID} style={{ textAlign: "left", borderTop: "1px solid #ddd", padding: "12px 0", width: "100%" }}><strong>{trip.bookingDisplayNumber ?? (trip.bookingNumber ? `#${String(trip.bookingNumber).padStart(4, "0")}` : t[16])}</strong><p>{status(trip.status)}</p>{trip.startDate && trip.endDate ? <small>{trip.startDate} — {trip.endDate}</small> : null}{trip.pilgrimID ? <p>iumrah ID · {trip.pilgrimID}</p> : null}</article>)}
  {booking && (booking.pendingQuoteProof || booking.pendingIdentitySync || !booking.pilgrimID || booking.contactVerificationPending) ? <button type="button" className={styles.secondaryLink} disabled={busy} onClick={() => void sync()}>{t[15]}</button> : null}
  {booking && account && !booking.linkedAccountID && !trips.some(trip => trip.bookingID === booking.id) ? <button type="button" className={styles.secondaryLink} disabled={busy} onClick={() => void sync(true)}>{t[13]}</button> : null}
  {booking?.contactVerificationPending && !booking.pendingContact ? <div><p>{t[14]}</p><GuestVerification locale={locale} busy={busy} onVerified={proof => { if (proof) void sync(false, proof); }} /></div> : null}
  <button type="button" className={styles.secondaryLink} disabled={busy || loading} onClick={() => void refresh()}>{t[3]}</button>
 </section>;
}
