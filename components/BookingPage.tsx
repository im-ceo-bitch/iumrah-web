"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { Language } from "@/lib/domain";
import { BookingIcon, CheckIcon, HeadsetIcon, PackageIcon, PlaneIcon, ShieldCheckIcon } from "@/components/Icons";

const EMPTY = "";
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}
function getSnapshot() { return window.localStorage.getItem("iumrah.booking.v1") ?? EMPTY; }
function getServerSnapshot() { return EMPTY; }

type BookingDraft = {
  id: string;
  status: string;
  createdAt: string;
  planId: string;
  totalUsd: number;
  perPilgrimUsd: number;
  input: { startDate: string; endDate: string; from: string; travelers: { adults: number; children: number; infants: number; rooms: number } };
  route: { originCode: string; outboundDestination: string; returnOrigin: string };
  stay: { totalDays: number; totalNights: number };
  hotelNames: { makkah: string; madinah: string };
  flight: string;
};

const copy = {
  ru: { title: "Booking", empty: "Активной поездки пока нет", emptySub: "Сначала соберите пакет. После выбора здесь появится весь путь — от генерации до завершения поездки.", build: "Собрать пакет", summary: "Ваша поездка", total: "Итого", care: "iumrah Care", careSub: "Сотрудники iumrah сопровождают вас удалённо на каждом этапе поездки.", support: "Открыть Support" },
  en: { title: "Booking", empty: "No active journey yet", emptySub: "Build a package first. Your journey status from generation to completion will appear here.", build: "Build package", summary: "Your journey", total: "Total", care: "iumrah Care", careSub: "iumrah staff support you remotely at every stage of the journey.", support: "Open Support" },
} as const;

const stagesRu = [
  ["PACKAGE_GENERATED", "Пакет собран", "Вариант поездки выбран"],
  ["AVAILABILITY_CHECK", "Подтверждаем наличие", "Проверяем актуальность рейса и проживания"],
  ["PAYMENT_PENDING", "Ожидает оплаты", "После подтверждения наличия"],
  ["BOOKING_CONFIRMED", "Всё подтверждено", "Бронирование получено и подтверждено"],
  ["READY_TO_TRAVEL", "Готово к поездке", "Документы и маршрут готовы"],
  ["COMPLETED", "Завершено", "Поездка завершена"],
] as const;
const stagesEn = [
  ["PACKAGE_GENERATED", "Package generated", "Journey option selected"],
  ["AVAILABILITY_CHECK", "Checking availability", "Verifying flight and stay availability"],
  ["PAYMENT_PENDING", "Payment pending", "After availability is confirmed"],
  ["BOOKING_CONFIRMED", "Everything confirmed", "Booking received and confirmed"],
  ["READY_TO_TRAVEL", "Ready to travel", "Documents and route are ready"],
  ["COMPLETED", "Completed", "Journey completed"],
] as const;

function money(value: number) { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value); }

export function BookingPage({ lang }: { lang: Language }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const text = lang === "en" ? copy.en : copy.ru;
  let booking: BookingDraft | null = null;
  if (raw) { try { booking = JSON.parse(raw) as BookingDraft; } catch { booking = null; } }

  if (!booking) return <main className="app-page booking-page empty-booking">
    <div className="empty-state-icon"><BookingIcon /></div><h1>{text.empty}</h1><p>{text.emptySub}</p><Link className="primary-button" href={`/${lang}/build`}><PackageIcon />{text.build}</Link>
  </main>;

  const stages = lang === "en" ? stagesEn : stagesRu;
  const currentIndex = Math.max(0, stages.findIndex(([id]) => id === booking?.status));
  const count = booking.input.travelers.adults + booking.input.travelers.children + booking.input.travelers.infants;

  return <main className="app-page booking-page">
    <header className="app-page-header"><p className="eyebrow">IUMRAH BOOKING</p><h1>{text.title}</h1><p>{booking.id}</p></header>
    <section className="booking-status-card">
      <div className="booking-status-top"><span className="status-check"><CheckIcon /></span><div><small>{stages[currentIndex][2]}</small><h2>{stages[currentIndex][1]}</h2></div></div>
      <div className="booking-timeline">{stages.map(([id, label], index) => <div key={id} className={index < currentIndex ? "done" : index === currentIndex ? "active" : ""}><span>{index <= currentIndex ? <CheckIcon /> : index + 1}</span><small>{label}</small></div>)}</div>
    </section>
    <section className="booking-summary-card"><h2>{text.summary}</h2><div className="booking-route"><span className="color-icon blue"><PlaneIcon /></span><div><strong>{booking.route.originCode} → {booking.route.outboundDestination}</strong><small>{booking.route.returnOrigin} → {booking.route.originCode} · {booking.flight}</small></div></div><div className="booking-facts"><span>{booking.input.startDate} — {booking.input.endDate}</span><span>{count} pilgrims · {booking.input.travelers.rooms} room(s)</span><span>{booking.hotelNames.makkah}{booking.hotelNames.madinah ? ` · ${booking.hotelNames.madinah}` : ""}</span></div><div className="booking-price"><small>{text.total}</small><strong>{money(booking.totalUsd)}</strong><span>{money(booking.perPilgrimUsd)} / pilgrim</span></div></section>
    <section className="care-panel"><span className="color-icon green"><ShieldCheckIcon /></span><div><h3>{text.care}</h3><p>{text.careSub}</p></div><HeadsetIcon /></section>
    <Link className="secondary-cta booking-support-link" href={`/${lang}/support`}>{text.support}</Link>
  </main>;
}
