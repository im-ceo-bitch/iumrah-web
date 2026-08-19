"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { Language, PackageCustomization, PackageServiceId } from "@/lib/domain";
import { BookingIcon, CheckIcon, PackageIcon, PlaneIcon, ShieldCheckIcon } from "@/components/Icons";
import { JourneyItinerary } from "@/components/JourneyItinerary";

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
  input: {
    startDate: string;
    endDate: string;
    from: string;
    travelers: { adults: number; children: number; infants: number; rooms: number };
  };
  route: { originCode: string; outboundDestination: "JED" | "MED"; returnOrigin: "JED" | "MED" };
  stay: {
    totalDays: number;
    totalNights: number;
    makkahCheckIn: string;
    makkahCheckOut: string;
    makkahNights: number;
    madinahCheckIn: string | null;
    madinahCheckOut: string | null;
    madinahNights: number;
  };
  customization: PackageCustomization;
  includedServices: PackageServiceId[];
  hotelNames: { makkah: string; madinah: string };
  flight: string;
};

const copy = {
  ru: {
    eyebrow: "БРОНИРОВАНИЕ IUMRAH",
    title: "Бронирование",
    empty: "Активной поездки пока нет",
    emptySub: "Сначала соберите пакет. После выбора здесь появится путь от проверки наличия до завершения поездки.",
    build: "Собрать поездку",
    summary: "Ваша поездка",
    total: "Итого",
    per: "за паломника",
    pilgrims: "паломников",
    rooms: "комнат",
    care: "iumrah Care 24/7",
    careSub: "Сотрудники iumrah сопровождают вас удалённо на каждом этапе поездки.",
  },
  uz: {
    eyebrow: "IUMRAH BRONI",
    title: "Bron qilish",
    empty: "Hozircha faol safar yo‘q",
    emptySub: "Avval paketni yig‘ing. Tanlovdan keyin bu yerda mavjudlik tekshiruvidan safar yakunigacha bo‘lgan holat ko‘rinadi.",
    build: "Safarni yig‘ish",
    summary: "Safaringiz",
    total: "Jami",
    per: "ziyoratchiga",
    pilgrims: "ziyoratchi",
    rooms: "xona",
    care: "iumrah Care 24/7",
    careSub: "iumrah xodimlari safarning har bir bosqichida sizni masofadan qo‘llab-quvvatlaydi.",
  },
  "uz-cyrl": {
    eyebrow: "IUMRAH БРОНИ",
    title: "Брон қилиш",
    empty: "Ҳозирча фаол сафар йўқ",
    emptySub: "Аввал пакетни йиғинг. Танловдан кейин бу ерда мавжудлик текширувидан сафар якунигача бўлган ҳолат кўринади.",
    build: "Сафарни йиғиш",
    summary: "Сафарингиз",
    total: "Жами",
    per: "зиёратчига",
    pilgrims: "зиёратчи",
    rooms: "хона",
    care: "iumrah Care 24/7",
    careSub: "iumrah ходимлари сафарнинг ҳар бир босқичида сизни масофадан қўллаб-қувватлайди.",
  },
  en: {
    eyebrow: "IUMRAH BOOKING",
    title: "Booking",
    empty: "No active journey yet",
    emptySub: "Build a package first. After selection, this page will track the journey from availability check to completion.",
    build: "Build journey",
    summary: "Your journey",
    total: "Total",
    per: "per pilgrim",
    pilgrims: "pilgrims",
    rooms: "rooms",
    care: "iumrah Care 24/7",
    careSub: "iumrah staff support you remotely at every stage of the journey.",
  },
} as const;

const stages = {
  ru: [
    ["PACKAGE_GENERATED", "Пакет собран", "Выбран вариант поездки"],
    ["AVAILABILITY_CHECK", "Подтверждаем наличие", "Проверяем актуальность рейса и проживания"],
    ["PAYMENT_PENDING", "Ожидает оплаты", "После подтверждения наличия"],
    ["BOOKING_CONFIRMED", "Всё подтверждено", "Бронирование получено и подтверждено"],
    ["READY_TO_TRAVEL", "Готово к поездке", "Документы и маршрут готовы"],
    ["COMPLETED", "Завершено", "Поездка завершена"],
  ],
  uz: [
    ["PACKAGE_GENERATED", "Paket yig‘ildi", "Safar varianti tanlandi"],
    ["AVAILABILITY_CHECK", "Mavjudlikni tasdiqlayapmiz", "Parvoz va yashash mavjudligini tekshiryapmiz"],
    ["PAYMENT_PENDING", "To‘lov kutilmoqda", "Mavjudlik tasdiqlangandan keyin"],
    ["BOOKING_CONFIRMED", "Hammasi tasdiqlandi", "Bron qabul qilindi va tasdiqlandi"],
    ["READY_TO_TRAVEL", "Safarga tayyor", "Hujjatlar va yo‘nalish tayyor"],
    ["COMPLETED", "Yakunlandi", "Safar yakunlandi"],
  ],
  "uz-cyrl": [
    ["PACKAGE_GENERATED", "Пакет йиғилди", "Сафар варианти танланди"],
    ["AVAILABILITY_CHECK", "Мавжудликни тасдиқлаяпмиз", "Парвоз ва яшаш мавжудлигини текширяпмиз"],
    ["PAYMENT_PENDING", "Тўлов кутилмоқда", "Мавжудлик тасдиқлангандан кейин"],
    ["BOOKING_CONFIRMED", "Ҳаммаси тасдиқланди", "Брон қабул қилинди ва тасдиқланди"],
    ["READY_TO_TRAVEL", "Сафарга тайёр", "Ҳужжатлар ва йўналиш тайёр"],
    ["COMPLETED", "Якунланди", "Сафар якунланди"],
  ],
  en: [
    ["PACKAGE_GENERATED", "Package generated", "Journey option selected"],
    ["AVAILABILITY_CHECK", "Checking availability", "Verifying flight and stay availability"],
    ["PAYMENT_PENDING", "Payment pending", "After availability is confirmed"],
    ["BOOKING_CONFIRMED", "Everything confirmed", "Booking received and confirmed"],
    ["READY_TO_TRAVEL", "Ready to travel", "Documents and route are ready"],
    ["COMPLETED", "Completed", "Journey completed"],
  ],
} as const;

const planNames: Record<Language, Record<string, string>> = {
  ru: { economy: "Эконом", standard: "Стандарт", comfort: "Комфорт", luxury: "Люкс" },
  uz: { economy: "Ekonom", standard: "Standart", comfort: "Komfort", luxury: "Lyuks" },
  "uz-cyrl": { economy: "Эконом", standard: "Стандарт", comfort: "Комфорт", luxury: "Люкс" },
  en: { economy: "Economy", standard: "Standard", comfort: "Comfort", luxury: "Luxury" },
};

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

export function BookingPage({ lang }: { lang: Language }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const text = copy[lang];
  let booking: BookingDraft | null = null;
  if (raw) {
    try { booking = JSON.parse(raw) as BookingDraft; } catch { booking = null; }
  }

  if (!booking) return <main className="app-page booking-page empty-booking">
    <div className="empty-state-icon"><BookingIcon /></div>
    <h1>{text.empty}</h1>
    <p>{text.emptySub}</p>
    <Link className="primary-button" href={`/${lang}/build`}><PackageIcon />{text.build}</Link>
  </main>;

  const stageList = stages[lang];
  const foundIndex = stageList.findIndex(([id]) => id === booking?.status);
  const currentIndex = foundIndex >= 0 ? foundIndex : 1;
  const count = booking.input.travelers.adults + booking.input.travelers.children + booking.input.travelers.infants;

  return <main className="app-page booking-page">
    <header className="app-page-header">
      <p className="eyebrow">{text.eyebrow}</p>
      <h1>{text.title}</h1>
      <p>{booking.id}</p>
    </header>

    <section className="booking-status-card">
      <div className="booking-status-top"><span className="status-check"><CheckIcon /></span><div><small>{stageList[currentIndex][2]}</small><h2>{stageList[currentIndex][1]}</h2></div></div>
      <div className="booking-timeline">{stageList.map(([id, label], index) => <div key={id} className={index < currentIndex ? "done" : index === currentIndex ? "active" : ""}><span>{index <= currentIndex ? <CheckIcon /> : index + 1}</span><small>{label}</small></div>)}</div>
    </section>

    <section className="booking-summary-card">
      <div className="booking-summary-head"><h2>{text.summary}</h2><span>{planNames[lang][booking.planId] ?? booking.planId}</span></div>
      <div className="booking-route"><span className="color-icon blue"><PlaneIcon /></span><div><strong>{booking.route.originCode} → {booking.route.outboundDestination}</strong><small>{booking.route.returnOrigin} → {booking.route.originCode} · {booking.flight}</small></div></div>
      <div className="booking-facts"><span>{booking.input.startDate} — {booking.input.endDate}</span><span>{count} {text.pilgrims} · {booking.input.travelers.rooms} {text.rooms}</span><span>{booking.hotelNames.makkah}{booking.hotelNames.madinah ? ` · ${booking.hotelNames.madinah}` : ""}</span></div>
      <div className="booking-price"><small>{text.total}</small><strong>{money(booking.totalUsd)}</strong><span>{money(booking.perPilgrimUsd)} / {text.per}</span></div>
    </section>

    <JourneyItinerary
      lang={lang}
      input={{
        startDate: booking.input.startDate,
        endDate: booking.input.endDate,
        route: booking.route,
        stay: booking.stay,
        customization: booking.customization,
      }}
    />

    <section className="care-panel"><span className="color-icon green"><ShieldCheckIcon /></span><div><h3>{text.care}</h3><p>{text.careSub}</p></div></section>
  </main>;
}
