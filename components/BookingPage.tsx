"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Language, PackageCustomization, PackageServiceId } from "@/lib/domain";
import {
  ArrowRightIcon,
  BedIcon,
  BookingIcon,
  CalendarIcon,
  CheckIcon,
  HeadsetIcon,
  PeopleIcon,
  PlaneIcon,
  RouteIcon,
  ShieldCheckIcon,
  SparkIcon,
} from "@/components/Icons";
import { JourneyItinerary } from "@/components/JourneyItinerary";
import { BookingTravelerForm, type CheckoutDraft } from "@/components/BookingTravelerForm";

const STORAGE_KEY = "iumrah.booking.v1";
const STORAGE_KEY_V2 = "iumrah.booking.v2";
const PENDING_KEY = "iumrah.booking.pending.v1";
const STORAGE_EVENT = "iumrah-booking-storage";
const EMPTY = "";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => { window.removeEventListener("storage", callback); window.removeEventListener(STORAGE_EVENT, callback); };
}
function getSnapshot() { return window.localStorage.getItem(STORAGE_KEY_V2) ?? window.localStorage.getItem(STORAGE_KEY) ?? EMPTY; }
function getPendingSnapshot() { return window.localStorage.getItem(PENDING_KEY) ?? EMPTY; }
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

const defaultCustomization: PackageCustomization = {
  accompaniment: false,
  guideMeetingPoint: "hotel",
  ziyaratMakkah: false,
  ziyaratMadinah: false,
  meals: false,
  esim: false,
};

const packageServiceIds = new Set<PackageServiceId>([
  "flight", "makkahHotel", "madinahHotel", "visa", "meals", "transfer",
  "accompaniment", "ziyaratMakkah", "ziyaratMadinah", "care", "esim",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
function asString(value: unknown, fallback = "") { return typeof value === "string" ? value : fallback; }
function asNumber(value: unknown, fallback = 0) { return typeof value === "number" && Number.isFinite(value) ? value : fallback; }

function normalizeBooking(raw: string): BookingDraft | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !isRecord(parsed.input) || !isRecord(parsed.route) || !isRecord(parsed.stay)) return null;

    const input = parsed.input;
    const travelers = isRecord(input.travelers) ? input.travelers : null;
    const route = parsed.route;
    const stay = parsed.stay;
    if (!travelers) return null;

    const originCode = asString(route.originCode);
    const outboundDestination = asString(route.outboundDestination);
    const returnOrigin = asString(route.returnOrigin);
    const startDate = asString(input.startDate);
    const endDate = asString(input.endDate);
    if (!originCode || !startDate || !endDate || !["JED", "MED"].includes(outboundDestination) || !["JED", "MED"].includes(returnOrigin)) return null;

    const rawCustomization = isRecord(parsed.customization) ? parsed.customization : null;
    const customization: PackageCustomization = rawCustomization ? {
      accompaniment: Boolean(rawCustomization.accompaniment),
      guideMeetingPoint: rawCustomization.guideMeetingPoint === "airport" ? "airport" : "hotel",
      ziyaratMakkah: Boolean(rawCustomization.ziyaratMakkah),
      ziyaratMadinah: Boolean(rawCustomization.ziyaratMadinah),
      meals: Boolean(rawCustomization.meals),
      esim: Boolean(rawCustomization.esim),
    } : defaultCustomization;

    const rawHotelNames = isRecord(parsed.hotelNames) ? parsed.hotelNames : {};
    const includedServices = Array.isArray(parsed.includedServices)
      ? parsed.includedServices.filter((item): item is PackageServiceId => typeof item === "string" && packageServiceIds.has(item as PackageServiceId))
      : [];

    return {
      id: asString(parsed.id, "IUMRAH"),
      status: asString(parsed.status, "PACKAGE_GENERATED"),
      createdAt: asString(parsed.createdAt),
      planId: asString(parsed.planId, "economy"),
      totalUsd: Math.max(0, asNumber(parsed.totalUsd)),
      perPilgrimUsd: Math.max(0, asNumber(parsed.perPilgrimUsd)),
      input: {
        startDate,
        endDate,
        from: asString(input.from),
        travelers: {
          adults: Math.max(0, asNumber(travelers.adults)),
          children: Math.max(0, asNumber(travelers.children)),
          infants: Math.max(0, asNumber(travelers.infants)),
          rooms: Math.max(1, asNumber(travelers.rooms, 1)),
        },
      },
      route: {
        originCode,
        outboundDestination: outboundDestination as "JED" | "MED",
        returnOrigin: returnOrigin as "JED" | "MED",
      },
      stay: {
        totalDays: Math.max(0, asNumber(stay.totalDays)),
        totalNights: Math.max(0, asNumber(stay.totalNights)),
        makkahCheckIn: asString(stay.makkahCheckIn, startDate),
        makkahCheckOut: asString(stay.makkahCheckOut, endDate),
        makkahNights: Math.max(0, asNumber(stay.makkahNights)),
        madinahCheckIn: typeof stay.madinahCheckIn === "string" ? stay.madinahCheckIn : null,
        madinahCheckOut: typeof stay.madinahCheckOut === "string" ? stay.madinahCheckOut : null,
        madinahNights: Math.max(0, asNumber(stay.madinahNights)),
      },
      customization,
      includedServices,
      hotelNames: { makkah: asString(rawHotelNames.makkah), madinah: asString(rawHotelNames.madinah) },
      flight: asString(parsed.flight),
    };
  } catch {
    return null;
  }
}

type BookingStoredV2 = {
  id: string;
  accessToken: string;
  booking: unknown;
};

function parseStoredV2(raw: string): BookingStoredV2 | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value) || typeof value.id !== "string" || typeof value.accessToken !== "string" || !("booking" in value)) return null;
    return { id: value.id, accessToken: value.accessToken, booking: value.booking };
  } catch {
    return null;
  }
}


function parseCheckoutDraft(raw: string): CheckoutDraft | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value) || !isRecord(value.input) || !isRecord(value.route) || !isRecord(value.stay) || !isRecord(value.input.travelers)) return null;
    if (typeof value.planId !== "string" || typeof value.totalUsd !== "number" || typeof value.perPilgrimUsd !== "number") return null;
    if (typeof value.input.startDate !== "string" || typeof value.input.endDate !== "string") return null;
    return value as unknown as CheckoutDraft;
  } catch { return null; }
}

const content = {
  ru: {
    eyebrow: "IUMRAH BOOKING",
    title: "Ваша поездка под контролем.",
    subtitle: "Статус бронирования, детали пакета и каждый следующий шаг — в одном месте.",
    empty: "Активной поездки пока нет",
    emptySub: "Сначала соберите пакет. После выбора здесь появится его статус, итоговая стоимость и этап подтверждения.",
    build: "Собрать поездку",
    current: "ТЕКУЩИЙ СТАТУС", next: "Следующий шаг", request: "Номер запроса", created: "Создан",
    process: "Путь бронирования", processSub: "Вы всегда видите, что уже готово и что будет дальше.",
    plan: "Пакет", total: "Итого", per: "за паломника", route: "Маршрут", dates: "Даты", pilgrims: "Паломники", rooms: "Размещение", room: "комн.", flight: "Перелёт", hotel: "Отель", nights: "ночей",
    edit: "Изменить поездку", included: "В вашем пакете", itinerary: "Маршрут по дням", itinerarySub: "Открыть предварительный план поездки",
    noPay: "Сейчас ничего оплачивать не нужно.", noPaySub: "Сначала подтверждается наличие рейса и проживания и проверяется итоговая сумма. После подтверждения откроется следующий шаг.",
    confirmTitle: "Сначала подтверждение. Потом оплата.", confirmSub: "Так вы принимаете решение уже по проверенному варианту, а не оплачиваете пакет вслепую.",
    care: "iumrah Care остаётся рядом", careSub: "Если во время подтверждения появится вопрос или потребуется помощь, команда iumrah будет на связи.",
    supportSub: "Есть вопрос по пакету или следующему шагу? iumrah Care поможет завершить оформление.", supportCta: "Написать iumrah Care",
    status: {
      PACKAGE_GENERATED: ["Ожидаем подтверждение наличия", "Запрос принят. Сейчас проверяется доступность рейса, проживания и остальных компонентов пакета."],
      AVAILABILITY_CHECK: ["Ожидаем подтверждения наличия", "Сейчас проверяется актуальная доступность рейса, проживания и остальных компонентов пакета перед оплатой."],
      PAYMENT_PENDING: ["Готово к оплате", "Наличие подтверждено. Можно переходить к следующему этапу оформления."],
      BOOKING_CONFIRMED: ["Бронирование подтверждено", "Рейс и проживание подтверждены для вашей поездки."],
      READY_TO_TRAVEL: ["Готово к поездке", "Маршрут и основные детали поездки подготовлены."],
      COMPLETED: ["Поездка завершена", "Статус поездки завершён."],
    },
    stages: [
      ["PACKAGE_GENERATED", "Запрос", "Пакет сохранён"],
      ["AVAILABILITY_CHECK", "Наличие", "Рейс + отель"],
      ["PAYMENT_PENDING", "Оплата", "После подтверждения"],
      ["BOOKING_CONFIRMED", "Бронь", "Всё подтверждено"],
      ["READY_TO_TRAVEL", "Поездка", "Документы и маршрут"],
      ["COMPLETED", "Готово", "Поездка завершена"],
    ],
  },
  uz: {
    eyebrow: "IUMRAH BRONI",
    title: "Safaringiz nazoratda.",
    subtitle: "Bron holati, paket tafsilotlari va keyingi qadamlar — barchasi bir joyda.",
    empty: "Hozircha faol safar yo‘q",
    emptySub: "Avval paketni yig‘ing. Tanlovdan keyin bu yerda uning holati, yakuniy narxi va tasdiqlash bosqichi ko‘rinadi.",
    build: "Safarni yig‘ish",
    current: "JORIY HOLAT", next: "Keyingi qadam", request: "So‘rov raqami", created: "Yaratildi",
    process: "Bron jarayoni", processSub: "Nima tayyorligini va keyin nima bo‘lishini doim ko‘rib turasiz.",
    plan: "Paket", total: "Jami", per: "har bir ziyoratchiga", route: "Yo‘nalish", dates: "Sanalar", pilgrims: "Ziyoratchilar", rooms: "Joylashuv", room: "xona", flight: "Parvoz", hotel: "Mehmonxona", nights: "tun",
    edit: "Safarni o‘zgartirish", included: "Paketingiz ichida", itinerary: "Kunlar bo‘yicha yo‘nalish", itinerarySub: "Dastlabki safar rejasini ochish",
    noPay: "Hozir hech narsa to‘lamaysiz.", noPaySub: "Avval parvoz va yashash mavjudligi hamda yakuniy summa tasdiqlanadi. Shundan keyin keyingi bosqich ochiladi.",
    confirmTitle: "Avval tasdiqlash. Keyin to‘lov.", confirmSub: "Shunda siz tekshirilgan variant bo‘yicha qaror qilasiz va paketni ko‘r-ko‘rona to‘lamaysiz.",
    care: "iumrah Care siz bilan qoladi", careSub: "Tasdiqlash vaqtida savol tug‘ilsa yoki yordam kerak bo‘lsa, iumrah jamoasi siz bilan aloqada bo‘ladi.",
    supportSub: "Paket yoki keyingi qadam bo‘yicha savol bormi? iumrah Care rasmiylashtirishni yakunlashga yordam beradi.", supportCta: "iumrah Care’ga yozish",
    status: {
      PACKAGE_GENERATED: ["Mavjudlik tasdig‘i kutilmoqda", "So‘rov qabul qilindi. Hozir parvoz, yashash va paket komponentlarining mavjudligi tekshiriladi."],
      AVAILABILITY_CHECK: ["Mavjudlik tasdig‘i kutilmoqda", "Hozir to‘lovdan oldin parvoz, yashash va paketning qolgan qismlari mavjudligi tekshirilmoqda."],
      PAYMENT_PENDING: ["To‘lovga tayyor", "Mavjudlik tasdiqlandi. Rasmiylashtirishning keyingi bosqichiga o‘tishingiz mumkin."],
      BOOKING_CONFIRMED: ["Bron tasdiqlandi", "Parvoz va yashash safaringiz uchun tasdiqlandi."],
      READY_TO_TRAVEL: ["Safarga tayyor", "Yo‘nalish va safarning asosiy tafsilotlari tayyor."],
      COMPLETED: ["Safar yakunlandi", "Safar holati yakunlandi."],
    },
    stages: [
      ["PACKAGE_GENERATED", "So‘rov", "Paket saqlandi"],
      ["AVAILABILITY_CHECK", "Mavjudlik", "Parvoz + mehmonxona"],
      ["PAYMENT_PENDING", "To‘lov", "Tasdiqdan keyin"],
      ["BOOKING_CONFIRMED", "Bron", "Hammasi tasdiqlandi"],
      ["READY_TO_TRAVEL", "Safar", "Hujjatlar va yo‘nalish"],
      ["COMPLETED", "Tayyor", "Safar yakunlandi"],
    ],
  },
  "uz-cyrl": {
    eyebrow: "IUMRAH БРОНИ",
    title: "Сафарингиз назоратда.",
    subtitle: "Брон ҳолати, пакет тафсилотлари ва кейинги қадамлар — барчаси бир жойда.",
    empty: "Ҳозирча фаол сафар йўқ",
    emptySub: "Аввал пакетни йиғинг. Танловдан кейин бу ерда унинг ҳолати, якуний нархи ва тасдиқлаш босқичи кўринади.",
    build: "Сафарни йиғиш",
    current: "ЖОРИЙ ҲОЛАТ", next: "Кейинги қадам", request: "Сўров рақами", created: "Яратилди",
    process: "Брон жараёни", processSub: "Нима тайёрлигини ва кейин нима бўлишини доим кўриб турасиз.",
    plan: "Пакет", total: "Жами", per: "ҳар бир зиёратчига", route: "Йўналиш", dates: "Саналар", pilgrims: "Зиёратчилар", rooms: "Жойлашув", room: "хона", flight: "Парвоз", hotel: "Меҳмонхона", nights: "тун",
    edit: "Сафарни ўзгартириш", included: "Пакетингиз ичида", itinerary: "Кунлар бўйича йўналиш", itinerarySub: "Дастлабки сафар режасини очиш",
    noPay: "Ҳозир ҳеч нарса тўламайсиз.", noPaySub: "Аввал парвоз ва яшаш мавжудлиги ҳамда якуний сумма тасдиқланади. Шундан кейин кейинги босқич очилади.",
    confirmTitle: "Аввал тасдиқлаш. Кейин тўлов.", confirmSub: "Шунда сиз текширилган вариант бўйича қарор қиласиз ва пакетни кўр-кўрона тўламайсиз.",
    care: "iumrah Care сиз билан қолади", careSub: "Тасдиқлаш вақтида савол туғилса ёки ёрдам керак бўлса, iumrah жамоаси сиз билан алоқада бўлади.",
    supportSub: "Пакет ёки кейинги қадам бўйича савол борми? iumrah Care расмийлаштиришни якунлашга ёрдам беради.", supportCta: "iumrah Care’га ёзиш",
    status: {
      PACKAGE_GENERATED: ["Мавжудлик тасдиғи кутилмоқда", "Сўров қабул қилинди. Ҳозир парвоз, яшаш ва пакет компонентларининг мавжудлиги текширилади."],
      AVAILABILITY_CHECK: ["Мавжудлик тасдиғи кутилмоқда", "Ҳозир тўловдан олдин парвоз, яшаш ва пакетнинг қолган қисмлари мавжудлиги текширилмоқда."],
      PAYMENT_PENDING: ["Тўловга тайёр", "Мавжудлик тасдиқланди. Расмийлаштиришнинг кейинги босқичига ўтишингиз мумкин."],
      BOOKING_CONFIRMED: ["Брон тасдиқланди", "Парвоз ва яшаш сафарингиз учун тасдиқланди."],
      READY_TO_TRAVEL: ["Сафарга тайёр", "Йўналиш ва сафарнинг асосий тафсилотлари тайёр."],
      COMPLETED: ["Сафар якунланди", "Сафар ҳолати якунланди."],
    },
    stages: [
      ["PACKAGE_GENERATED", "Сўров", "Пакет сақланди"],
      ["AVAILABILITY_CHECK", "Мавжудлик", "Парвоз + меҳмонхона"],
      ["PAYMENT_PENDING", "Тўлов", "Тасдиқдан кейин"],
      ["BOOKING_CONFIRMED", "Брон", "Ҳаммаси тасдиқланди"],
      ["READY_TO_TRAVEL", "Сафар", "Ҳужжатлар ва йўналиш"],
      ["COMPLETED", "Тайёр", "Сафар якунланди"],
    ],
  },
  en: {
    eyebrow: "IUMRAH BOOKING",
    title: "Your journey is in view.",
    subtitle: "Booking status, package details, and every next step — all in one place.",
    empty: "No active journey yet",
    emptySub: "Build a package first. After selection, its status, total and confirmation stage will appear here.",
    build: "Build journey",
    current: "CURRENT STATUS", next: "Next step", request: "Request number", created: "Created",
    process: "Booking journey", processSub: "You can always see what is ready and what happens next.",
    plan: "Package", total: "Total", per: "per pilgrim", route: "Route", dates: "Dates", pilgrims: "Pilgrims", rooms: "Stay", room: "rooms", flight: "Flight", hotel: "Hotel", nights: "nights",
    edit: "Edit journey", included: "Inside your package", itinerary: "Journey by day", itinerarySub: "Open the preliminary itinerary",
    noPay: "Nothing to pay right now.", noPaySub: "Flight and stay availability and the final total are confirmed first. The next step opens after confirmation.",
    confirmTitle: "Confirmation first. Payment second.", confirmSub: "You decide on a verified option instead of paying for a package blindly.",
    care: "iumrah Care stays with you", careSub: "If a question comes up during confirmation or you need help, the iumrah team is available to support you.",
    supportSub: "Have a question about the package or next step? iumrah Care can help you finish the booking.", supportCta: "Message iumrah Care",
    status: {
      PACKAGE_GENERATED: ["Awaiting availability confirmation", "Your request is received. Flight, stay, and package component availability are now being checked."],
      AVAILABILITY_CHECK: ["Waiting for availability confirmation", "Flight, stay, and the remaining package components are being checked before payment."],
      PAYMENT_PENDING: ["Ready for payment", "Availability is confirmed. You can continue to the next booking step."],
      BOOKING_CONFIRMED: ["Booking confirmed", "Flight and stay are confirmed for your journey."],
      READY_TO_TRAVEL: ["Ready to travel", "Your route and key journey details are prepared."],
      COMPLETED: ["Journey completed", "Your journey status is complete."],
    },
    stages: [
      ["PACKAGE_GENERATED", "Request", "Package saved"],
      ["AVAILABILITY_CHECK", "Availability", "Flight + hotel"],
      ["PAYMENT_PENDING", "Payment", "After confirmation"],
      ["BOOKING_CONFIRMED", "Booked", "Everything confirmed"],
      ["READY_TO_TRAVEL", "Travel", "Documents and route"],
      ["COMPLETED", "Done", "Journey completed"],
    ],
  },
} as const;

const planNames: Record<Language, Record<string, string>> = {
  ru: { economy: "Эконом", standard: "Стандарт", comfort: "Комфорт", luxury: "Люкс" },
  uz: { economy: "Ekonom", standard: "Standart", comfort: "Komfort", luxury: "Lyuks" },
  "uz-cyrl": { economy: "Эконом", standard: "Стандарт", comfort: "Комфорт", luxury: "Люкс" },
  en: { economy: "Economy", standard: "Standard", comfort: "Comfort", luxury: "Luxury" },
};

const serviceNames: Record<Language, Partial<Record<PackageServiceId, string>>> = {
  ru: { flight: "Перелёт", makkahHotel: "Отель · Мекка", madinahHotel: "Отель · Медина", visa: "Виза", meals: "Питание", transfer: "Трансфер", accompaniment: "Сопровождение", ziyaratMakkah: "Зиярат · Мекка", ziyaratMadinah: "Зиярат · Медина", care: "iumrah Care 24/7", esim: "eSIM" },
  uz: { flight: "Parvoz", makkahHotel: "Mehmonxona · Makka", madinahHotel: "Mehmonxona · Madina", visa: "Viza", meals: "Ovqatlanish", transfer: "Transfer", accompaniment: "Hamrohlik", ziyaratMakkah: "Ziyorat · Makka", ziyaratMadinah: "Ziyorat · Madina", care: "iumrah Care 24/7", esim: "eSIM" },
  "uz-cyrl": { flight: "Парвоз", makkahHotel: "Меҳмонхона · Макка", madinahHotel: "Меҳмонхона · Мадина", visa: "Виза", meals: "Овқатланиш", transfer: "Трансфер", accompaniment: "Ҳамроҳлик", ziyaratMakkah: "Зиёрат · Макка", ziyaratMadinah: "Зиёрат · Мадина", care: "iumrah Care 24/7", esim: "eSIM" },
  en: { flight: "Flight", makkahHotel: "Makkah hotel", madinahHotel: "Madinah hotel", visa: "Visa", meals: "Meals", transfer: "Transfer", accompaniment: "Accompaniment", ziyaratMakkah: "Makkah Ziyarat", ziyaratMadinah: "Madinah Ziyarat", care: "iumrah Care 24/7", esim: "eSIM" },
};

function localeFor(lang: Language) {
  if (lang === "uz-cyrl") return "uz-Cyrl-UZ";
  if (lang === "uz") return "uz-Latn-UZ";
  if (lang === "ru") return "ru-RU";
  return "en-US";
}
function money(value: number) { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value); }
function formatDate(iso: string, lang: Language) {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(localeFor(lang), { day: "numeric", month: "short", timeZone: "UTC" }).format(date);
}
function formatCreated(iso: string, lang: Language) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(localeFor(lang), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(date);
}

export function BookingPage({ lang }: { lang: Language }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const pendingRaw = useSyncExternalStore(subscribe, getPendingSnapshot, getServerSnapshot);
  const pendingBooking = parseCheckoutDraft(pendingRaw);
  const text = content[lang];
  const storedBooking = parseStoredV2(raw);
  const localBooking = storedBooking
    ? normalizeBooking(JSON.stringify(storedBooking.booking))
    : normalizeBooking(raw);
  const [remoteBooking, setRemoteBooking] = useState<BookingDraft | null>(null);
  const booking = storedBooking && remoteBooking?.id === storedBooking.id
    ? remoteBooking
    : localBooking;

  useEffect(() => {
    const stored = parseStoredV2(raw);
    if (!stored) return;
    const bookingId = stored.id;
    const accessToken = stored.accessToken;
    let active = true;
    let timer: number | null = null;

    async function refresh() {
      if (!active || document.visibilityState === "hidden") return;
      try {
        const response = await fetch(`/api/bookings/${encodeURIComponent(bookingId)}`, {
          headers: { "x-booking-token": accessToken },
          cache: "no-store",
        });
        const data = await response.json() as { booking?: unknown };
        if (!response.ok || !data.booking) throw new Error("BOOKING_SYNC_FAILED");
        const normalized = normalizeBooking(JSON.stringify(data.booking));
        if (!active || !normalized) return;
        setRemoteBooking(normalized);
        localStorage.setItem(STORAGE_KEY_V2, JSON.stringify({ ...stored, booking: data.booking }));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data.booking));
      } catch {
        // Keep the locally stored booking visible while connectivity recovers.
      }
    }

    void refresh();
    timer = window.setInterval(() => { void refresh(); }, 20_000);
    const onVisible = () => { if (document.visibilityState === "visible") void refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      if (timer !== null) window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [raw]);

  if (pendingBooking) return <BookingTravelerForm lang={lang} draft={pendingBooking} />;

  if (!booking) return <main className="app-page booking-v4-page booking-v4-empty">
    <section className="booking-v4-empty-card">
      <span className="booking-v4-empty-icon"><BookingIcon /></span>
      <p className="eyebrow">{text.eyebrow}</p>
      <h1>{text.empty}</h1>
      <p>{text.emptySub}</p>
      <Link className="booking-v4-primary" href={`/${lang}/build`}><SparkIcon />{text.build}<ArrowRightIcon /></Link>
    </section>
  </main>;

  const stageList = text.stages;
  const foundIndex = stageList.findIndex(([id]) => id === booking.status);
  const currentIndex = foundIndex >= 0 ? foundIndex : 0;
  // A newly submitted package is already in the availability-confirmation phase
  // from the pilgrim's point of view. Keep the stored status untouched while
  // presenting the correct customer-facing state.
  const displayIndex = booking.status === "PACKAGE_GENERATED" ? 1 : currentIndex;
  const status = text.status[booking.status as keyof typeof text.status] ?? text.status.PACKAGE_GENERATED;
  const bannerTitle = displayIndex <= 1 ? text.noPay : status[0];
  const bannerText = displayIndex <= 1 ? text.noPaySub : status[1];
  const count = booking.input.travelers.adults + booking.input.travelers.children + booking.input.travelers.infants;
  const routeSummary = `${booking.route.originCode} → ${booking.route.outboundDestination} · ${booking.route.returnOrigin} → ${booking.route.originCode}`;
  const dateSummary = `${formatDate(booking.input.startDate, lang)} — ${formatDate(booking.input.endDate, lang)}`;
  const hotelSummary = [booking.hotelNames.makkah, booking.hotelNames.madinah].filter(Boolean).join(" · ") || `${booking.stay.totalNights} ${text.nights}`;
  const services = booking.includedServices.length ? booking.includedServices : (["flight", "makkahHotel", "visa", "transfer", "care"] as PackageServiceId[]);

  return <main className="app-page booking-v4-page">
    <header className="booking-v4-intro">
      <p className="eyebrow">{text.eyebrow}</p>
      <h1>{text.title}</h1>
      <p>{text.subtitle}</p>
    </header>

    <section className="booking-v4-status-hero">
      <div className="booking-v4-status-meta">
        <span>{text.current}</span>
        <span className="booking-v4-live-pill"><i />{status[0]}</span>
      </div>
      <div className="booking-v4-status-copy">
        <span className="booking-v4-status-icon"><CheckIcon /></span>
        <div><h2>{status[0]}</h2><p>{status[1]}</p></div>
      </div>
      <div className="booking-v4-request-row">
        <div><small>{text.request}</small><strong>{booking.id}</strong></div>
        <div><small>{text.created}</small><strong>{formatCreated(booking.createdAt, lang)}</strong></div>
      </div>
      <div className="booking-v4-no-payment"><ShieldCheckIcon /><div><strong>{bannerTitle}</strong><span>{bannerText}</span></div></div>
    </section>

    <section className="booking-v4-progress-card booking-v6-progress-card">
      <div className="booking-v4-section-head booking-v6-progress-head"><div><small>{text.next.toUpperCase()}</small><h2>{text.process}</h2></div><p>{text.processSub}</p></div>
      <div className="booking-v6-progress-chain" role="list" aria-label={text.process}>
        {stageList.map(([id, label, hint], index) => {
          const done = index < displayIndex;
          const active = index === displayIndex;
          return <div key={id} role="listitem" className={`booking-v6-chain-step${done ? " done" : ""}${active ? " active" : ""}`}>
            <div className="booking-v6-chain-node">
              <span>{done ? <CheckIcon /> : index + 1}</span>
              {index < stageList.length - 1 ? <i aria-hidden="true" /> : null}
            </div>
            <strong>{label}</strong>
            <small>{hint}</small>
          </div>;
        })}
      </div>
    </section>

    <section className="booking-v4-summary-card">
      <div className="booking-v4-summary-top">
        <div><small>{text.plan.toUpperCase()}</small><h2>{planNames[lang][booking.planId] ?? booking.planId}</h2></div>
        <div className="booking-v4-price"><small>{text.total}</small><strong>{money(booking.totalUsd)}</strong><span>{money(booking.perPilgrimUsd)} · {text.per}</span></div>
      </div>
      <div className="booking-v4-facts">
        <div className="booking-v4-fact wide"><span><RouteIcon /></span><div><small>{text.route}</small><strong>{routeSummary}</strong></div></div>
        <div className="booking-v4-fact"><span><CalendarIcon /></span><div><small>{text.dates}</small><strong>{dateSummary}</strong></div></div>
        <div className="booking-v4-fact"><span><PeopleIcon /></span><div><small>{text.pilgrims}</small><strong>{count}</strong></div></div>
        <div className="booking-v4-fact"><span><BedIcon /></span><div><small>{text.rooms}</small><strong>{booking.input.travelers.rooms} {text.room}</strong></div></div>
        <div className="booking-v4-fact"><span><PlaneIcon /></span><div><small>{text.flight}</small><strong>{booking.flight || routeSummary}</strong></div></div>
      </div>
      <div className="booking-v4-hotel"><span><BedIcon /></span><div><small>{text.hotel}</small><strong>{hotelSummary}</strong></div></div>
      <Link className="booking-v4-edit" href={`/${lang}/build`}><SparkIcon />{text.edit}<ArrowRightIcon /></Link>
    </section>

    <section className="booking-v4-included-card">
      <div className="booking-v4-section-head compact"><div><small>IUMRAH PACKAGE</small><h2>{text.included}</h2></div></div>
      <div className="booking-v4-service-grid">
        {services.map((service) => <div key={service}><span><CheckIcon /></span><strong>{serviceNames[lang][service] ?? service}</strong></div>)}
      </div>
      <details className="booking-v4-itinerary">
        <summary><span><RouteIcon /></span><div><strong>{text.itinerary}</strong><small>{text.itinerarySub}</small></div><ArrowRightIcon /></summary>
        <JourneyItinerary lang={lang} compact input={{ startDate: booking.input.startDate, endDate: booking.input.endDate, route: booking.route, stay: booking.stay, customization: booking.customization }} />
      </details>
    </section>

    <section className="booking-v4-confirm-first booking-v6-confirm-first">
      <div className="booking-v6-confirm-copy">
        <div className="booking-v4-confirm-art"><ShieldCheckIcon /><span>01</span></div>
        <div><small>IUMRAH CONFIRMATION</small><h2>{text.confirmTitle}</h2><p>{text.confirmSub}</p></div>
      </div>
      <div className="booking-v4-confirm-flow booking-v6-confirm-flow">
        <span><b>01</b><em>{stageList[1][1]}</em></span><i>→</i>
        <span><b>02</b><em>{stageList[2][1]}</em></span><i>→</i>
        <span><b>03</b><em>{stageList[3][1]}</em></span>
      </div>
    </section>

    <section className="booking-v4-care-card">
      <span className="booking-v4-care-icon"><HeadsetIcon /></span>
      <div><small>IUMRAH CARE 24/7</small><h2>{text.care}</h2><p>{text.careSub}</p></div>
      <span className="booking-v4-care-state"><i />Online</span>
    </section>

    <section className="booking-v4-final-card">
      <div><small>{text.total}</small><strong>{money(booking.totalUsd)}</strong><span>{text.supportSub}</span></div>
      <Link href={`/${lang}/support`}><HeadsetIcon />{text.supportCta}<ArrowRightIcon /></Link>
    </section>
  </main>;
}
