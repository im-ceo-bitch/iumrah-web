"use client";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { localizedDate } from "@/lib/ui-dates";
import { customerRoomName } from "@/lib/ui-room-name";
import type { SiteLocale } from "@/lib/site-i18n";
import { localizeGeneratorText, generatorTemplate, generatorDateLocale } from "@/lib/generator-i18n";
/* eslint-disable @next/next/no-img-element */

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type ReactNode, type ChangeEvent, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import {
  buildGeneratorTrace,
  guestRequestID, validGuestContact, normalizeGuestPhone,
  clearPackageDraft,
  formatMoney,
  formatTime,
  reconcileStoredBooking,
  saveBooking,
  type BookingContactProfile,
  type DirectJourneyOption,
  type HotelSummary,
  type MealSelection,
  type PackageQuote,
  type PackageTier,
  type StoredWebBooking,
  type WebPackageDraft,
} from "@/lib/web-package";
import type { NuiteeRoomSelection } from "@/lib/nuitee/web-quote-contract";
import { verifiedTripSummary } from "@/lib/journey/trip-summary-price";
import { normalizedCabin, quoteReadyForBooking } from "@/lib/web-package";
import styles from "./FinalPackageStep.module.css";
import { guestCopy } from "@/lib/guest-booking-copy";
import { BookingCreatedExperience } from "@/components/booking/BookingCreatedExperience";
import { prepareBookingCreatedSound } from "@/lib/booking-created-experience";
import { TelegramConsentControl } from "@/components/telegram/TelegramConsentControl";

type HotelBundleLike = {
  makkahHotel: HotelSummary;
  madinahHotel: HotelSummary;
  makkahRoomId: string | null;
  madinahRoomId: string | null;
};

type ComparisonOptionLike = { tier: PackageTier; quote: PackageQuote; hotels: HotelBundleLike; nuiteeRooms:NuiteeRoomSelection[]; issuedAt:string };
type TransferVehicle = "malibu" | "carnival" | "yukon";
type SheetKind = "visa" | "guide" | "care" | "refund" | "payment" | null;
type ExpandedService = "outbound" | "makkah" | "madinah" | "return" | "transfer" | "haramain" | "visa" | "meals" | null;


const tierMeta: Record<PackageTier, { title: string; stars: string; position: string; body: string; benefits: string[]; className: string }> = {
  economy: {
    title: "Economy", stars: "2★ / 1★", position: "Максимальная экономия",
    body: "Практичная личная Umrah без ухода в удалённые от Харама районы.",
    benefits: ["Практичное размещение 1–2★ / Primary Hotel", "Прямые опубликованные рейсы остаются теми же", "Visa · Transfer · Ziyarat · Care внутри пакета"], className: styles.tierEconomy,
  },
  standard: {
    title: "Standard", stars: "3★", position: "Оптимальный баланс",
    body: "Хороший комфорт и честная цена без лишней переплаты.",
    benefits: ["Primary Hotel 3★", "Оптимальная логистика поездки", "Прямые рейсы · Visa · Transfer · Ziyarat · Care"], className: styles.tierStandard,
  },
  comfort: {
    title: "Comfort", stars: "4★", position: "Больше комфорта каждый день",
    body: "Ближе к Хараму и комфортнее по качеству проживания.",
    benefits: ["Primary Hotel 4★", "Завтрак включён без доплаты", "Прямые рейсы · Visa · Transfer · Ziyarat · Care"], className: styles.tierComfort,
  },
  luxury: {
    title: "Luxury", stars: "5★", position: "Премиальная Umrah без компромиссов",
    body: "Премиальное расположение и высокий класс каждой части поездки.",
    benefits: ["Primary Hotel 5★", "Премиальный уровень проживания", "Прямые рейсы · Visa · Transfer · Ziyarat · Care"], className: styles.tierLuxury,
  },
};

const transferMeta: Record<TransferVehicle, { name: string; asset: string; people: number; luggage: number; label: string }> = {
  malibu: { name: "Chevrolet Malibu", asset: "/iumrah/transfer-malibu.png", people: 3, luggage: 2, label: "iumrah Transfer" },
  carnival: { name: "Kia Carnival", asset: "/iumrah/transfer-carnival.png", people: 7, luggage: 5, label: "iumrah Transfer" },
  yukon: { name: "GMC Yukon", asset: "/iumrah/transfer-yukon.png", people: 6, luggage: 5, label: "VIP Transfer" },
};

function Cupertino({ name, size = 18 }: { name: string; size?: number }) {
  return <span aria-hidden="true" style={{ width: size, height: size, flex: `0 0 ${size}px`, display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: "IumrahCupertinoIcons", fontSize: size, lineHeight: 1, fontWeight: 400, fontStyle: "normal", fontFeatureSettings: '"liga"', WebkitFontFeatureSettings: '"liga"', WebkitFontSmoothing: "antialiased" }}>{name}</span>;
}

function roomName(hotel: HotelSummary, roomId: string | null, locale: SiteLocale) {
  const room = hotel.rooms.find((item) => item.id === roomId);
  return customerRoomName(room?.name ?? localizeGeneratorText("Подходящий номер", locale), roomId, locale, room?.beds, room?.maxGuests);
}

function cover(hotel: HotelSummary) {
  return hotel.images.find((image) => image.isCover)?.url ?? hotel.images[0]?.url ?? "/iumrah/hotels-showcase.jpeg";
}

function bookingPayload(draft: WebPackageDraft, profile: BookingContactProfile, locale: SiteLocale) {
  const trace = buildGeneratorTrace(draft);
  return {
    lang: locale === "uz-Cyrl" ? "uz-cyrl" : locale,
    quoteProof: draft.quote.quoteProof,
    booking: {
      planId: draft.tier,
      totalUsd: draft.quote.totalPackagePrice,
      perPilgrimUsd: draft.quote.pricePerPerson,
      input: {
        from: draft.originCode,
        originCode: draft.originCode,
        arrivalAirportCode: draft.journey.outbound.destination,
        cabinClass: normalizedCabin(draft.journey.outbound.cabin_class),
        preferredPlan: draft.tier,
        startDate: draft.stay.startDate,
        endDate: draft.stay.endDate,
        flexibleDays: 0,
        hotelPreference: String(draft.makkahHotel.stars ?? 3),
        includeMadinah: draft.stay.madinahNights > 0,
        travelers: draft.travelers,
      },
      route: { originCode: draft.originCode, outboundDestination: draft.journey.outbound.destination, returnOrigin: draft.journey.inbound.origin },
      stay: draft.stay,
      selection: { flightId: `${draft.journey.outboundOfferId}|${draft.journey.inboundOfferId}`, makkahHotelId: draft.makkahHotel.id, madinahHotelId: draft.stay.madinahNights > 0 ? draft.madinahHotel.id : null, makkahRoomId: draft.makkahRoomId, madinahRoomId: draft.stay.madinahNights > 0 ? draft.madinahRoomId : null },
      customization: { accompaniment: true, guideMeetingPoint: "airport", ziyaratMakkah: true, ziyaratMadinah: draft.stay.madinahNights > 0, meals: true, esim: true },
      includedServices: ["flight", "makkahHotel", ...(draft.stay.madinahNights > 0 ? ["madinahHotel"] : []), "visa", "meals", "transfer", ...(draft.haramainEnabled ? ["haramainTrain"] : []), "accompaniment", "ziyaratMakkah", ...(draft.stay.madinahNights > 0 ? ["ziyaratMadinah"] : []), "care", "esim"],
      hotelNames: { makkah: draft.makkahHotel.name, madinah: draft.stay.madinahNights > 0 ? draft.madinahHotel.name : "" },
      flight: `${draft.journey.outbound.airline} ${draft.journey.outbound.flight_number} / ${draft.journey.inbound.airline} ${draft.journey.inbound.flight_number}`,
      generatorTrace: trace,
      ...(draft.nuiteeRooms?.length ? {nuiteeRooms: draft.nuiteeRooms} : {}),
      pilgrimProfile: profile,
    },
  };
}

function PackageSheet({ kind, onClose }: { kind: Exclude<SheetKind, null>; onClose: () => void }) {
  const { locale } = useSiteLocale();
  const content: Record<Exclude<SheetKind, null>, { eyebrow: string; title: string; subtitle: string; icon: string; rows: Array<[string, string, string]> }> = {
    visa: {
      eyebrow: localizeGeneratorText("ВИЗА UMRAH-ПОЕЗДКИ", locale), title: localizeGeneratorText("Туристическая eVisa", locale), subtitle: localizeGeneratorText("Что входит в пакет и какие правила важно знать заранее.", locale), icon: "doc_text_fill",
      rows: [["calendar", localizeGeneratorText("Срок действия", locale), localizeGeneratorText("Туристическая eVisa обычно действует 1 год с даты выдачи.", locale)], ["arrow_2_circlepath", localizeGeneratorText("Въезд", locale), localizeGeneratorText("Как правило, виза предусматривает многократный въезд, если в самой визе не указано иное.", locale)], ["clock_fill", localizeGeneratorText("Пребывание", locale), localizeGeneratorText("Разрешённый срок пребывания — до 90 дней.", locale)]],
    },
    guide: {
      eyebrow: "IUMRAH GUIDE", title: localizeGeneratorText("Персональное сопровождение", locale), subtitle: localizeGeneratorText("Не массовая группа, а поддержка вокруг Вашего собственного маршрута.", locale), icon: "person_2_fill",
      rows: [["airplane", localizeGeneratorText("Встреча по маршруту", locale), localizeGeneratorText("Помощь по прибытию, первые ориентиры и логика перемещений по Вашей программе.", locale)], ["building_2_fill", localizeGeneratorText("Поддержка по отелю", locale), localizeGeneratorText("Заселение, ключевые точки поездки и координация по маршруту.", locale)], ["person_2_fill", localizeGeneratorText("Индивидуальный формат", locale), localizeGeneratorText("Guide привязан к Вашему бронированию как персональное сопровождение.", locale)]],
    },
    care: {
      eyebrow: "IUMRAH CARE", title: localizeGeneratorText("Как iumrah собирает вашу поездку", locale), subtitle: localizeGeneratorText("iumrah — не просто сервис бронирования. Перелёты, проживание, трансферы, сопровождение и ключевые этапы Umrah собираются как одна связанная поездка.", locale), icon: "heart_fill",
      rows: [["square_stack_3d_up_fill", localizeGeneratorText("Поездка просчитывается как единая система", locale), localizeGeneratorText("Даты, число паломников, ночи в Мекке и Медине и выбранные услуги связываются заранее, чтобы избежать лишних ночей и разрывов маршрута.", locale)], ["airplane", localizeGeneratorText("Рейс оценивается внутри всей поездки", locale), localizeGeneratorText("Если даты гибкие или выбранный рейс заметно повышает цену, iumrah Care помогает найти более сбалансированный маршрут.", locale)], ["building_2_fill", localizeGeneratorText("Отели закрепляются под реальные ночи", locale), localizeGeneratorText("Отель связан с точными ночами поездки ещё во время расчёта и оформляется как часть одного Umrah-пакета.", locale)], ["person_2_fill", localizeGeneratorText("Сопровождение привязано к вашей Umrah", locale), localizeGeneratorText("Трансферы и Guide координируются вокруг Вашего фактического маршрута: прилёта, городов, Umrah и вылета домой.", locale)]],
    },
    refund: {
      eyebrow: localizeGeneratorText("ПОЛИТИКА ВОЗВРАТА", locale), title: localizeGeneratorText("Возврат Umrah-пакета", locale), subtitle: localizeGeneratorText("Каждый компонент рассчитывается отдельно по своим условиям.", locale), icon: "arrow_uturn_left_circle_fill",
      rows: [["airplane", localizeGeneratorText("Авиабилеты", locale), localizeGeneratorText("По базовому тарифу невозвратные, если конкретный тариф не предусматривает иное.", locale)], ["building_2_fill", localizeGeneratorText("Отели", locale), localizeGeneratorText("Базовая ставка невозвратная, если у выбранного тарифа нет бесплатной отмены.", locale)], ["car_fill", localizeGeneratorText("Трансфер", locale), localizeGeneratorText("Полный возврат при отмене минимум за 120 часов; позже применяется сбор $100.", locale)], ["checkmark_circle_fill", localizeGeneratorText("Сервисы iumrah", locale), localizeGeneratorText("Неиспользованные услуги возвращаются полностью до начала конкретной услуги.", locale)]],
    },
    payment: {
      eyebrow: localizeGeneratorText("ПЕРВЫЕ 35 ДНЕЙ ЗАПУСКА", locale), title: localizeGeneratorText("Как защищена ручная оплата", locale), subtitle: localizeGeneratorText("Платёжный провайдер проходит серверное подключение. До его включения платёж фиксируется внутри Вашего бронирования.", locale), icon: "wrench_fill",
      rows: [["doc_text_fill", localizeGeneratorText("Инвойс", locale), localizeGeneratorText("Реквизиты и сумма привязаны к конкретному номеру бронирования.", locale)], ["checkmark_seal_fill", localizeGeneratorText("Подтверждение", locale), localizeGeneratorText("После оплаты чек прикрепляется к поездке и проверяется iumrah.", locale)], ["shield_fill", localizeGeneratorText("История", locale), localizeGeneratorText("Статус, сумма и подтверждение остаются в истории бронирования.", locale)]],
    },
  };
  const item = content[kind];
  return <div className={styles.sheetBackdrop} role="presentation" onMouseDown={(event: MouseEvent<HTMLDivElement>) => { if (event.currentTarget === event.target) onClose(); }}>
    <section className={styles.infoSheet} role="dialog" aria-modal="true" aria-label={item.title}>
      <span className={styles.sheetHandle} />
      <div className={styles.sheetTopbar}><button type="button" onClick={onClose} aria-label={localizeGeneratorText("Закрыть", locale)}><Cupertino name="xmark" size={20} /></button><strong>{localizeGeneratorText(item.eyebrow, locale)}</strong><span /></div>
      <div className={styles.sheetHero}><span><Cupertino name={item.icon} size={22} /></span><h2>{localizeGeneratorText(item.title, locale)}</h2><p>{localizeGeneratorText(item.subtitle, locale)}</p></div>
      {localizeGeneratorText(kind === "care" ? <Image src="/iumrah/care-price-support.jpeg" alt="iumrah Care" width={1200} height={650} className={styles.sheetCareImage} /> : null, locale)}
      <div className={styles.sheetRows}>{localizeGeneratorText(item.rows.map(([icon, title, body]) => <article key={title}><span><Cupertino name={icon} size={17} /></span><div><strong>{localizeGeneratorText(title, locale)}</strong><p>{localizeGeneratorText(body, locale)}</p></div></article>), locale)}</div>
      {localizeGeneratorText(kind === "visa" ? <p className={styles.sheetLegal}>{localizeGeneratorText("Итоговое решение о выдаче визы и разрешении на въезд всегда остаётся за компетентными органами Саудовской Аравии.", locale)}</p> : null, locale)}
      {localizeGeneratorText(kind === "care" ? <div className={styles.sheetCareNote}><strong>{localizeGeneratorText("Наша задача — забота, а не просто бронь", locale)}</strong><p>{localizeGeneratorText("Основная сборка поездки выполняется системой автоматически. iumrah Care подключается как дополнительный уровень заботы, когда Вам нужно сбалансировать цену, рейс, отель или маршрут.", locale)}</p></div> : null, locale)}
      <button type="button" className={styles.sheetDone} onClick={onClose}>{localizeGeneratorText("Готово", locale)}</button>
    </section>
  </div>;
}

function ProfileSheet({ busy, onClose, onContinue }: { busy: boolean; onClose: () => void; onContinue: (profile: BookingContactProfile, ticket: string) => void }) {
  const { locale } = useSiteLocale();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const g=guestCopy(locale);
  const [telegramConsentTicket, setTelegramConsentTicket] = useState("");
  const valid = validGuestContact(firstName,lastName,phone,email);
  return <div className={styles.sheetBackdrop} role="presentation" onMouseDown={(event: MouseEvent<HTMLDivElement>) => { if (event.currentTarget === event.target) onClose(); }}>
    <section className={`${styles.infoSheet} ${styles.profileSheet}`} role="dialog" aria-modal="true" aria-label={localizeGeneratorText("Данные паломника", locale)}>
      <span className={styles.sheetHandle} />
      <div className={styles.sheetTopbar}><button type="button" onClick={onClose} aria-label={localizeGeneratorText("Закрыть", locale)}><Cupertino name="xmark" size={20} /></button><strong>{localizeGeneratorText("ДАННЫЕ ПАЛОМНИКА", locale)}</strong><span /></div>
      <div className={styles.sheetHero}><span><Cupertino name="person_crop_circle_fill" size={24} /></span><h2>{localizeGeneratorText("Как с Вами связаться?", locale)}</h2><p>{localizeGeneratorText("Имя и контакт нужны iumrah Care только для этой поездки.", locale)}</p></div>
      <div className={styles.profileFields}>
        <label><span>{g[1]}</span><input value={firstName} onChange={(e: ChangeEvent<HTMLInputElement>) => setFirstName(e.target.value)} autoComplete="given-name" placeholder={localizeGeneratorText("Ваше имя", locale)} /></label>
        <label><span>{g[2]}</span><input value={lastName} onChange={(e: ChangeEvent<HTMLInputElement>) => setLastName(e.target.value)} autoComplete="family-name" placeholder={localizeGeneratorText("Ваша фамилия", locale)} /></label>
        <label><span>{g[17]}</span><input value={phone} onChange={e=>setPhone(e.target.value)} autoComplete="tel" type="tel" placeholder="+998 …" /></label>
        <label><span>{g[0]}</span><input value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" type="email" placeholder="name@example.com" /></label>
      </div>
      <p>{g[3]}</p>
      <TelegramConsentControl locale={locale} compact onTicket={(ticket) => setTelegramConsentTicket(ticket)} />
      <button type="button" className={styles.sheetDone} disabled={!valid || busy} onClick={() => { if (valid) onContinue({ firstName: firstName.trim(), lastName: lastName.trim(), phone: normalizeGuestPhone(phone), email:email.trim().toLowerCase(), whatsapp:"", telegram:"" }, telegramConsentTicket); }}>{localizeGeneratorText(busy ? localizeGeneratorText("Создаём бронирование…", locale) : g[4], locale)}</button>
    </section>
  </div>;
}

export function FinalPackageStep({
  draft,
  comparisons,
  comparisonLoading,
  currentTier,
  onSelectComparison,
  singleMode = false,
  onEdit,
}: {
  draft: WebPackageDraft;
  comparisons: Partial<Record<PackageTier, ComparisonOptionLike>>;
  comparisonLoading: boolean;
  currentTier: PackageTier;
  onSelectComparison: (option: ComparisonOptionLike) => void;
  singleMode?: boolean;
  onEdit?: (section: "guests" | "flights" | "makkah" | "madinah" | "transfer") => void;
}) {
  const { locale } = useSiteLocale();
  const router = useRouter();
  const carouselRef = useRef<HTMLDivElement>(null);
  const [focusedTier, setFocusedTier] = useState<PackageTier>(currentTier);
  const [expanded, setExpanded] = useState<ExpandedService>(null);
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const bookingSubmitLock = useRef(false);
  const [bookingError, setBookingError] = useState("");
  const [telegramNoticeFailed, setTelegramNoticeFailed] = useState(false);
  const [createdBooking, setCreatedBooking] = useState<StoredWebBooking | null>(null);
  const [notificationAllowed, setNotificationAllowed] = useState(false);

  const people = draft.travelers.adults + draft.travelers.children + draft.travelers.infants;
  const focusedOption = useMemo(() => comparisons[focusedTier] ?? (focusedTier === currentTier ? { tier: currentTier, quote: draft.quote, hotels: { makkahHotel: draft.makkahHotel, madinahHotel: draft.madinahHotel, makkahRoomId: draft.makkahRoomId, madinahRoomId: draft.madinahRoomId }, nuiteeRooms: draft.nuiteeRooms ?? [], issuedAt: draft.createdAt } : undefined), [comparisons, focusedTier, currentTier, draft.quote, draft.makkahHotel, draft.madinahHotel, draft.makkahRoomId, draft.madinahRoomId, draft.nuiteeRooms, draft.createdAt]);
  const focusedMeta = tierMeta[focusedTier];
  const currentQuote = draft.quote;
  const publicPrice = verifiedTripSummary(currentQuote);
  const tr = (ru:string,en:string,uz:string,cy:string) => locale === "ru" ? ru : locale === "uz" ? uz : locale === "uz-Cyrl" ? cy : en;
  const differenceTarget = useMemo(() => {
    if (focusedTier !== currentTier) return focusedOption;
    const order: PackageTier[] = ["economy", "standard", "comfort", "luxury"];
    const currentIndex = order.indexOf(currentTier);
    for (let index = currentIndex + 1; index < order.length; index += 1) {
      const option = comparisons[order[index]];
      if (option) return option;
    }
    for (let index = currentIndex - 1; index >= 0; index -= 1) {
      const option = comparisons[order[index]];
      if (option) return option;
    }
    return undefined;
  }, [comparisons, currentTier, focusedOption, focusedTier]);
  const currentVehicle = transferMeta[draft.transferVehicle ?? "carnival"];

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const node = carouselRef.current?.querySelector<HTMLElement>(`[data-tier="${currentTier}"]`);
      node?.scrollIntoView({ behavior: "auto", inline: "center", block: "nearest" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [currentTier]);

  const mealSummary = useMemo(() => {
    const selectable = currentTier === "comfort" || currentTier === "luxury";
    const makkah = selectable ? 1 + Number(draft.meals.makkahLunch) + Number(draft.meals.makkahDinner) : 3;
    const madinah = selectable ? 1 + Number(draft.meals.madinahDinner) : 2;
    return draft.stay.madinahNights > 0 ? generatorTemplate(locale)`Мекка · ${makkah}×/день · Медина · ${madinah}×/день` : generatorTemplate(locale)`Мекка · ${makkah}×/день`;
  }, [currentTier, draft.meals, draft.stay.madinahNights, locale]);

  function focusFromScroll() {
    const scroller = carouselRef.current;
    if (!scroller) return;
    const center = scroller.scrollLeft + scroller.clientWidth / 2;
    const cards = Array.from(scroller.querySelectorAll<HTMLElement>("[data-tier]"));
    let best: { tier: PackageTier; distance: number } | null = null;
    for (const card of cards) {
      const tier = card.dataset.tier as PackageTier;
      const distance = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
      if (!best || distance < best.distance) best = { tier, distance };
    }
    if (best && best.tier !== focusedTier) setFocusedTier(best.tier);
  }

  function scrollToTier(tier: PackageTier) {
    setFocusedTier(tier);
    const node = carouselRef.current?.querySelector<HTMLElement>(`[data-tier="${tier}"]`);
    node?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }

  function applyComparison(option: ComparisonOptionLike) {
    onSelectComparison(option);
    setFocusedTier(option.tier);
  }

  async function requestNotifications() {
    try {
      if (!("Notification" in window)) return;
      const permission = await Notification.requestPermission();
      setNotificationAllowed(permission === "granted");
    } catch { /* Browser may not expose notification permission in all modes. */ }
  }

  async function createBooking(profile: BookingContactProfile, telegramConsentTicket: string) {
    if (submitting || bookingSubmitLock.current) return;
    bookingSubmitLock.current = true;
    prepareBookingCreatedSound();
    setSubmitting(true);
    setBookingError("");
    try {
      if (!quoteReadyForBooking(draft)) throw new Error("AUTHORITATIVE_QUOTE_REQUIRED");
      if (!verifiedTripSummary(draft.quote)) throw new Error("PACKAGE_PRICE_BREAKDOWN_UNAVAILABLE");
      const response = await fetch("/api/bookings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...bookingPayload(draft, profile, locale), telegramConsentTicket, guestRequestID:guestRequestID(draft.quote.quoteId) }) });
      const result = await response.json() as { booking?: { id?: string; createdAt?: string; status?: string; availabilityStartedAt?: string; availabilityDeadlineAt?: string }; accessToken?: string; error?: string; telegramNotification?: string; telegramConsentExpired?: boolean };
      const id = result.booking?.id ?? "";
      const accessToken = result.accessToken ?? "";
      if (!response.ok || !id || !accessToken) throw new Error(result.error || "BOOKING_CREATE_FAILED");
      setTelegramNoticeFailed(Boolean(telegramConsentTicket && (result.telegramConsentExpired || result.telegramNotification !== "sent")));
      const safeDraft: StoredWebBooking["draft"] = { ...draft, quote: { totalPackagePrice: draft.quote.totalPackagePrice, pricePerPerson: draft.quote.pricePerPerson, currency: draft.quote.currency, isEstimated: draft.quote.isEstimated, quoteId: draft.quote.quoteId } };
      const pending: StoredWebBooking = { id, accessToken, createdAt: result.booking?.createdAt || new Date().toISOString(), status: result.booking?.status, availabilityStartedAt: result.booking?.availabilityStartedAt, availabilityDeadlineAt: result.booking?.availabilityDeadlineAt, draft: safeDraft, profile, generatorTrace: buildGeneratorTrace(draft), pendingQuoteProof: draft.quote.quoteProof, pendingIdentitySync: true, guestCheckout:true };
      saveBooking(pending);
      clearPackageDraft();
      setProfileOpen(false);
      try {
        const reconciled = await reconcileStoredBooking(pending);
        setCreatedBooking(reconciled.booking);
      } catch {
        // The booking itself is already saved; reconciliation can retry later from /booking.
        setCreatedBooking(pending);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      // Server diagnostics must never appear untranslated (or expose internals).
      setBookingError(localizeGeneratorText("Не удалось создать бронирование. Проверьте соединение и попробуйте ещё раз.", locale));
    } finally { bookingSubmitLock.current = false; setSubmitting(false); }
  }

  if (createdBooking) return <BookingCreatedExperience booking={createdBooking} celebrate telegramFailed={telegramNoticeFailed} onOpen={() => router.push("/booking")} onDone={() => router.push("/")} />;

  return <div className={styles.finalPage}>
    <section className={styles.nativeHero}>
      <div className={styles.nativeHeroPhoto}><Image src="/iumrah/configurator-trip-summary-kaaba.jpeg" alt="" fill sizes="(max-width: 760px) 100vw, 760px" /></div>
      <div className={styles.nativeHeroBody}><small>{tr("Индивидуальная умра","Individual Umrah","Individual umra","Индивидуал умра").toUpperCase()} · {tierMeta[currentTier].title.toUpperCase()}</small><h1>{tr("Ваше путешествие","Your journey","Safaringiz","Сафарингиз")}</h1><p>{draft.stay.startDate} — {draft.stay.endDate}</p><small>{draft.journey.outbound.origin} → {draft.journey.outbound.destination} · {draft.journey.inbound.origin} → {draft.journey.inbound.destination}</small>
        <div className={styles.nativeMetrics}><div><b>{draft.stay.totalDays}</b><span>{tr("дней","days","kun","кун")}</span></div><div><b>{draft.stay.makkahNights}</b><span>{tr("ночей в Мекке","nights in Makkah","Makkada tun","Маккада тун")}</span></div>{draft.stay.madinahNights>0&&<div><b>{draft.stay.madinahNights}</b><span>{tr("ночей в Медине","nights in Madinah","Madinada tun","Мадинада тун")}</span></div>}</div>
        <div className={styles.nativePricePair}><div><small>{tr("За всех паломников","For all pilgrims","Barcha ziyoratchilar","Барча зиёратчилар")}</small><strong>{publicPrice?formatMoney(publicPrice.totalUsd,"USD"):"—"}</strong></div><div><small>{tr("На человека","Per person","Kishi uchun","Киши учун")}</small><b>{publicPrice?formatMoney(publicPrice.perPilgrimUsd,"USD"):"—"}</b></div></div>
      </div>
    </section>
    <section className={styles.nativeSurface}><div className={styles.nativeHeading}><div><h2>{tr("Паломники и размещение","Guests and rooms","Ziyoratchilar va xonalar","Зиёратчилар ва хоналар")}</h2><p>{tr(`${draft.travelers.adults} взр. · ${draft.travelers.children} дет. · ${draft.travelers.infants} млад. · ${draft.travelers.rooms} ном.`,`${draft.travelers.adults} adults · ${draft.travelers.children} children · ${draft.travelers.infants} infants · ${draft.travelers.rooms} rooms`,`${draft.travelers.adults} katta · ${draft.travelers.children} bola · ${draft.travelers.infants} chaqaloq · ${draft.travelers.rooms} xona`,`${draft.travelers.adults} катта · ${draft.travelers.children} бола · ${draft.travelers.infants} чақалоқ · ${draft.travelers.rooms} хона`)}</p></div>{onEdit&&<button type="button" className={styles.nativeChange} onClick={()=>onEdit("guests")}>{tr("Изменить","Change","O‘zgartirish","Ўзгартириш")}</button>}</div></section>
    {!publicPrice&&<div role="alert" className={styles.error}>{tr("Сервер не вернул согласованную детализацию. Обновите расчёт перед бронированием.","The backend did not return a reconciled price breakdown. Refresh the quote before booking.","Narx tafsilotlari tasdiqlanmadi. Bronlashdan oldin hisobni yangilang.","Нарх тафсилотлари тасдиқланмади. Бронлашдан олдин ҳисобни янгиланг.")}</div>}
    {!singleMode&&<details className={styles.nativeComparison}><summary>{tr("Сравнить категории","Compare categories","Toifalarni solishtirish","Тоифаларни солиштириш")}</summary>
    <section className={styles.tierSection}>
      <div className={styles.sectionHeading}><h2>{localizeGeneratorText("Уровень поездки", locale)}</h2>{!singleMode&&<span>{localizeGeneratorText("Свайпните для сравнения", locale)}</span>}</div>
      <div className={styles.carouselBleed}>
        <div className={styles.tierCarousel} ref={carouselRef} onScroll={focusFromScroll}>
          {localizeGeneratorText((singleMode ? [currentTier] : ["economy", "standard", "comfort", "luxury"] as PackageTier[]).map((tier) => {
            const meta = tierMeta[tier];
            const option = comparisons[tier] ?? (tier === currentTier ? { tier, quote: draft.quote, hotels: { makkahHotel: draft.makkahHotel, madinahHotel: draft.madinahHotel, makkahRoomId: draft.makkahRoomId, madinahRoomId: draft.madinahRoomId }, nuiteeRooms: draft.nuiteeRooms ?? [], issuedAt: draft.createdAt } : undefined);
            const isCurrent = tier === currentTier;
            const isFocused = tier === focusedTier;
            const delta = option ? option.quote.totalPackagePrice - currentQuote.totalPackagePrice : null;
            return <article key={tier} data-tier={tier} className={`${styles.tierCard} ${meta.className} ${isFocused ? styles.tierFocused : ""} ${isCurrent ? styles.tierCurrent : ""}`} onClick={() => setFocusedTier(tier)}>
              <div className={styles.tierTop}><span>{localizeGeneratorText(meta.title.toUpperCase(), locale)}</span>{localizeGeneratorText(isCurrent ? <b>{localizeGeneratorText("Ваш пакет", locale)}</b> : null, locale)}<em><Cupertino name="person_fill" size={11} /> {localizeGeneratorText(people, locale)}</em></div>
              {localizeGeneratorText(option ? <>
                <strong className={styles.tierPrice}>{localizeGeneratorText(formatMoney(option.quote.totalPackagePrice, option.quote.currency), locale)}</strong>
                <span className={styles.tierPer}>{localizeGeneratorText(formatMoney(option.quote.pricePerPerson, option.quote.currency), locale)} {localizeGeneratorText(" / чел. · пакет для ", locale)}{localizeGeneratorText(people, locale)}</span>
                {localizeGeneratorText(!isCurrent && delta !== null ? <span className={styles.tierDelta}>{localizeGeneratorText(delta > 0 ? generatorTemplate(locale)`+${formatMoney(delta, option.quote.currency)} к Вашему пакету` : generatorTemplate(locale)`Экономия ${formatMoney(-delta, option.quote.currency)}`, locale)}</span> : null, locale)}
              </> : <><strong className={styles.tierUnavailable}>{localizeGeneratorText("Цена обновляется", locale)}</strong><span className={styles.tierPer}>{localizeGeneratorText("Для этого уровня сейчас нет подтверждённой цены Primary Hotel.", locale)}</span></>, locale)}
              <h3>{localizeGeneratorText(meta.position, locale)}</h3><p>{localizeGeneratorText(meta.body, locale)}</p>
              <ul>{localizeGeneratorText(meta.benefits.map((benefit) => <li key={benefit}><Cupertino name="checkmark_circle_fill" size={14} /><span>{localizeGeneratorText(benefit, locale)}</span></li>), locale)}</ul>
              <div className={styles.tierSpacer} />
              {localizeGeneratorText(isCurrent ? <div className={styles.continueBelow}><Cupertino name="arrow_down_circle_fill" size={15} /> {localizeGeneratorText(" Продолжение — внизу страницы", locale)}</div> : option ? <button type="button" className={styles.tierChoose} onClick={(event: MouseEvent<HTMLButtonElement>) => { event.stopPropagation(); applyComparison(option); }}>{localizeGeneratorText("Выбрать ", locale)}{localizeGeneratorText(meta.title, locale)}<Cupertino name="arrow_right" size={13} /></button> : null, locale)}
            </article>;
          }), locale)}
        </div>
      </div>
      {!singleMode&&<div className={styles.tierIndicator}>{(["economy", "standard", "comfort", "luxury"] as PackageTier[]).map((tier) => <button key={tier} type="button" data-active={tier === focusedTier ? "true" : "false"} onClick={() => scrollToTier(tier)}>{localizeGeneratorText(tierMeta[tier].title, locale)}</button>)}</div>}
      {!singleMode&&<div className={styles.fixedFlightNote}><Cupertino name="airplane" size={14} /> {localizeGeneratorText(" Выбранный авиабилет и даты не меняются при сравнении", locale)}</div>}
      {localizeGeneratorText(comparisonLoading ? <div className={styles.comparisonLoading}><span /> {localizeGeneratorText(" Сравниваем уровни по Вашим датам…", locale)}</div> : null, locale)}
    </section>

    <section className={styles.recommendationCard}>
      <div><Cupertino name="sparkles" size={15} /><strong>{localizeGeneratorText("РЕКОМЕНДАЦИЯ IUMRAH", locale)}</strong>{localizeGeneratorText(focusedTier === currentTier ? <span>{localizeGeneratorText("Ваш пакет", locale)}</span> : null, locale)}</div>
      <h2>{localizeGeneratorText(focusedMeta.position, locale)}</h2>
      <p>{localizeGeneratorText(focusedTier === "economy" ? localizeGeneratorText("Если приоритет — минимальная цена, Economy сохраняет ключевые сервисы и упрощает проживание.", locale) : focusedTier === "standard" ? localizeGeneratorText("Standard даёт лучший баланс стоимости, логистики и уровня размещения для большинства самостоятельных паломников.", locale) : focusedTier === "comfort" ? localizeGeneratorText("Comfort повышает уровень отелей и ежедневный комфорт, не переводя поездку в премиальный бюджет Luxury.", locale) : localizeGeneratorText("Luxury выбирают, когда расположение, класс отелей и максимальный комфорт важнее экономии.", locale), locale)}</p>
    </section>

    {localizeGeneratorText(differenceTarget ? <section className={styles.differenceCard}>
      <div className={styles.cardHeading}><div><h2>{localizeGeneratorText("Что изменится с ", locale)}{localizeGeneratorText(tierMeta[differenceTarget.tier].title, locale)}</h2>{localizeGeneratorText(differenceTarget.quote ? <span>{localizeGeneratorText(differenceTarget.quote.totalPackagePrice >= currentQuote.totalPackagePrice ? `+${formatMoney(differenceTarget.quote.totalPackagePrice - currentQuote.totalPackagePrice, differenceTarget.quote.currency)}` : `−${formatMoney(currentQuote.totalPackagePrice - differenceTarget.quote.totalPackagePrice, differenceTarget.quote.currency)}`, locale)}</span> : null, locale)}</div><Cupertino name={differenceTarget.quote && differenceTarget.quote.totalPackagePrice >= currentQuote.totalPackagePrice ? "arrow_up_right" : "arrow_down_right"} size={18} /></div>
      <div className={styles.differenceRows}><div><small>{localizeGeneratorText("Отель в Мекке", locale)}</small><p><span>{localizeGeneratorText(draft.makkahHotel.name, locale)}</span><Cupertino name="arrow_right" size={12} /><strong>{localizeGeneratorText(differenceTarget.hotels.makkahHotel.name, locale)}</strong></p></div>{localizeGeneratorText(draft.stay.madinahNights > 0 ? <div><small>{localizeGeneratorText("Отель в Медине", locale)}</small><p><span>{localizeGeneratorText(draft.madinahHotel.name, locale)}</span><Cupertino name="arrow_right" size={12} /><strong>{localizeGeneratorText(differenceTarget.hotels.madinahHotel.name, locale)}</strong></p></div> : null, locale)}<div><small>{localizeGeneratorText("Уровень проживания", locale)}</small><p><span>{localizeGeneratorText(tierMeta[currentTier].stars, locale)}</span><Cupertino name="arrow_right" size={12} /><strong>{localizeGeneratorText(tierMeta[differenceTarget.tier].stars, locale)}</strong></p></div><div><small>{localizeGeneratorText("Питание", locale)}</small><p><span>{localizeGeneratorText(currentTier === "comfort" || currentTier === "luxury" ? localizeGeneratorText("Завтрак включён", locale) : localizeGeneratorText("Питание в пакете", locale), locale)}</span><Cupertino name="arrow_right" size={12} /><strong>{localizeGeneratorText(differenceTarget.tier === "comfort" || differenceTarget.tier === "luxury" ? localizeGeneratorText("Завтрак включён", locale) : localizeGeneratorText("Питание в пакете", locale), locale)}</strong></p></div></div>
    </section> : null, locale)}

    </details>}

    <section className={styles.nativeGroup}><h2>{localizeGeneratorText("Авиабилеты",locale)}</h2>{([['outbound',draft.journey.outbound,tr("Рейс туда","Outbound flight","Borish reysi","Бориш рейси")],['return',draft.journey.inbound,tr("Обратный рейс","Return flight","Qaytish reysi","Қайтиш рейси")]] as const).map(([id,leg,title])=><article key={id} className={styles.nativeSurface}><div className={styles.nativeHeading}><div><small>{title} · {leg.departure_at.slice(0,10)}</small><h3>{leg.airline} · {leg.flight_number}</h3></div>{onEdit&&<button type="button" className={styles.nativeChange} onClick={()=>onEdit("flights")}>{tr("Изменить","Change","O‘zgartirish","Ўзгартириш")}</button>}</div><FlightDetail leg={leg}/><details className={styles.nativeDisclosure}><summary>{tr("Тариф и багаж","Fare and baggage","Tarif va bagaj","Тариф ва багаж")}</summary><p>{tr("Багаж и возврат — по условиям тарифа.","Baggage and refunds are subject to fare terms.","Bagaj va qaytarish tarif shartlariga muvofiq.","Багаж ва қайтариш тариф шартларига мувофиқ.")}</p></details></article>)}</section>
    <section className={styles.nativeGroup}><h2>{tr("Проживание","Accommodation","Mehmonxonalar","Меҳмонхоналар")}</h2>{([['makkah',draft.makkahHotel,draft.makkahRoomId,draft.stay.makkahCheckIn,draft.stay.makkahCheckOut],...(draft.stay.madinahNights>0?[['madinah',draft.madinahHotel,draft.madinahRoomId,draft.stay.madinahCheckIn,draft.stay.madinahCheckOut] as const]:[])] as const).map(([city,hotel,room,checkin,checkout])=><article key={city} className={styles.nativeSurface}><div className={styles.nativeHeading}><div><small>{city==='makkah'?tr("Мекка","Makkah","Makka","Макка"):tr("Медина","Madinah","Madina","Мадина")}</small><h3>{hotel.name}</h3></div>{onEdit&&<button className={styles.nativeChange} type="button" onClick={()=>onEdit(city)}>{tr("Изменить","Change","O‘zgartirish","Ўзгартириш")}</button>}</div><HotelDetail hotel={hotel} city={hotel.city} room={roomName(hotel,room,locale)}/><div className={styles.nativeStay}><span>{tr("Заезд","Check-in","Kirish","Кириш")}<strong>{checkin}</strong></span><span>{tr("Выезд","Check-out","Chiqish","Чиқиш")}<strong>{checkout}</strong></span></div>{draft.nuiteeRooms?.filter(r=>r.city===city).map((r,i)=><p key={r.id}>{tr("Номер","Room","Xona","Хона")} {i+1} · {roomName(hotel,r.roomId,locale)} · {r.adults} {tr("взр.","adults","katta","катта")}{r.children.length>0?` · ${r.children.length} ${tr("дет.","children","bola","бола")}`:""}</p>)}</article>)}</section>
    <section className={styles.supportCard}>
      <h2>{localizeGeneratorText("Важные пояснения по поездке", locale)}</h2><p>{localizeGeneratorText("Если хотите заранее понять детали, откройте пояснения по визе, iumrah Care и iumrah Guide.", locale)}</p>
      <div className={styles.supportButtons}>
        <button type="button" onClick={() => setSheet("visa")}><span><Cupertino name="doc_text_fill" size={16} /></span><p><strong>{localizeGeneratorText("Виза для поездки", locale)}</strong><small>{localizeGeneratorText("Срок действия, въезд и что именно входит в Ваш пакет.", locale)}</small></p><Cupertino name="arrow_up_right" size={14} /></button>
        <button type="button" onClick={() => setSheet("care")}><span><Cupertino name="heart_fill" size={16} /></span><p><strong>iumrah Care</strong><small>{localizeGeneratorText("Как работает дополнительная поддержка по Вашей поездке.", locale)}</small></p><Cupertino name="arrow_up_right" size={14} /></button>
        <button type="button" onClick={() => setSheet("guide")}><span><Cupertino name="person_2_fill" size={16} /></span><p><strong>iumrah Guide</strong><small>{localizeGeneratorText("Что включает персональное сопровождение по маршруту.", locale)}</small></p><Cupertino name="arrow_up_right" size={14} /></button>
      </div>
    </section>

    <section className={styles.includedCard}>
      <div className={styles.nativeHeading}><h2>{tr("Индивидуальное обслуживание","Private services","Individual xizmatlar","Индивидуал хизматлар")}</h2>{onEdit&&<button className={styles.nativeChange} type="button" onClick={()=>onEdit("transfer")}>{tr("Изменить","Change","O‘zgartirish","Ўзгартириш")}</button>}</div>
      <ServiceRow icon="car_fill" title={localizeGeneratorText("Полный трансфер", locale)} subtitle={currentVehicle.name} expanded={expanded === "transfer"} onToggle={() => setExpanded(expanded === "transfer" ? null : "transfer")}><TransferDetail vehicle={currentVehicle} journey={draft.journey} includesMadinah={draft.stay.madinahNights > 0} train={draft.haramainEnabled} /></ServiceRow>
      {localizeGeneratorText(draft.haramainEnabled ? <ServiceRow icon="train_style_one" title="Haramain High Speed Railway" subtitle={generatorTemplate(locale)`Мекка ↔ Медина · ${localizeGeneratorText(draft.haramainFareClass === "business" ? "Business" : "Standard", locale)} · ${draft.haramainTicketCount} бил.`} expanded={expanded === "haramain"} onToggle={() => setExpanded(expanded === "haramain" ? null : "haramain")}><HaramainDetail count={draft.haramainTicketCount} fare={draft.haramainFareClass} amount={publicPrice?.components.find(row => row.code === "haramain_train_addon")?.amountUsd} /></ServiceRow> : null, locale)}
      <StaticService icon="location_fill" title={localizeGeneratorText("Зиярат · Мекка", locale)} />
      {localizeGeneratorText(draft.stay.madinahNights > 0 ? <StaticService icon="location_fill" title={localizeGeneratorText("Зиярат · Медина", locale)} /> : null, locale)}
      <StaticService icon="heart_fill" title="iumrah Care" />
      <StaticService icon="person_2_fill" title="iumrah Guide" />
      <ServiceRow icon="doc_text_fill" title={localizeGeneratorText("Виза", locale)} subtitle={localizeGeneratorText("Включено", locale)} expanded={expanded === "visa"} onToggle={() => setExpanded(expanded === "visa" ? null : "visa")}><VisaDetail /></ServiceRow>
      <ServiceRow icon="leaf_arrow_circlepath" title={localizeGeneratorText("Питание", locale)} subtitle={mealSummary} expanded={expanded === "meals"} onToggle={() => setExpanded(expanded === "meals" ? null : "meals")}><MealsDetail meals={draft.meals} tier={currentTier} includesMadinah={draft.stay.madinahNights > 0} /></ServiceRow>
      <div className={styles.staticService}><span className={styles.checkCircle}><Cupertino name="checkmark" size={11} /></span><Image src="/iumrah/umrah-mobile-logo.png" alt="iumrah Mobile" width={38} height={30} /><p><strong>iumrah Mobile eSIM</strong><small>{localizeGeneratorText("Включено", locale)}</small></p></div>
    </section>

    <section className={styles.nativeSurface}><h2>{tr("Стоимость путешествия","Trip cost","Safar narxi","Сафар нархи")}</h2><small>{tr("За всех паломников · USD","For all pilgrims · USD","Barcha ziyoratchilar · USD","Барча зиёратчилар · USD")}</small>{publicPrice?<>{publicPrice.components.map(row=><div key={row.code} className={styles.nativeCostRow}><span>{localizeGeneratorText(row.label,locale)}</span><b>{formatMoney(row.amountUsd,"USD")}</b></div>)}{([[tr("Стоимость услуг","Services subtotal","Xizmatlar jami","Хизматлар жами"),publicPrice.servicesSubtotalUsd],[tr("Поддержка и комиссия · 9%","Support and fee · 9%","Yordam va komissiya · 9%","Ёрдам ва комиссия · 9%"),publicPrice.supportAmountUsd],[tr("Комиссия оплаты · 2%","Payment fee · 2%","To‘lov komissiyasi · 2%","Тўлов комиссияси · 2%"),publicPrice.paymentAmountUsd],[tr("Округление","Rounding","Yaxlitlash","Яхлитлаш"),publicPrice.roundingUsd]] as const).map(([label,n])=><div key={label} className={styles.nativeCostRow}><span>{label}</span><b>{formatMoney(n,"USD")}</b></div>)}<div className={styles.nativeCostRow}><strong>{tr("Итого","Total","Jami","Жами")}</strong><strong>{formatMoney(publicPrice.totalUsd,"USD")}</strong></div><details className={styles.nativeDisclosure}><summary>{tr("Диаграмма стоимости","Price distribution","Narx diagrammasi","Нарх диаграммаси")}</summary><div className={styles.nativeChart} aria-hidden="true">{publicPrice.components.filter(r=>r.amountUsd>0).map((r,i)=><span key={r.code} style={{flexGrow:r.amountUsd,opacity:Math.max(.18,.95-i*.07)}}/>)}</div></details></>:<p>{tr("Расчёт стоимости пока недоступен.","Price breakdown unavailable.","Narx tafsilotlari mavjud emas.","Нарх тафсилотлари мавжуд эмас.")}</p>}</section>
    <section className={styles.nativeSurface}><h2>{tr("Расписание путешествия","Trip schedule","Safar jadvali","Сафар жадвали")}</h2>{Array.isArray(currentQuote.itineraryPreview)&&currentQuote.itineraryPreview.length>0?currentQuote.itineraryPreview.map(item=><div className={styles.nativeSchedule} key={item.id}><small>{item.dateLocal}{item.timeLocal?` · ${item.timeLocal}`:""}</small><strong>{localizeGeneratorText(item.title,locale)}</strong><span>{localizeGeneratorText(item.subtitle,locale)}</span></div>):<p>{tr("Расписание уточняется сервером.","The schedule is pending server confirmation.","Jadval server orqali aniqlanadi.","Жадвал сервер орқали аниқланади.")}</p>}</section>
    <button type="button" className={styles.refundCard} onClick={() => setSheet("refund")}><span><Cupertino name="arrow_uturn_left_circle_fill" size={19} /></span><p><strong>{localizeGeneratorText("Возврат Umrah-пакета", locale)}</strong><small>{localizeGeneratorText("Каждый компонент рассчитывается отдельно по своим условиям.", locale)}</small></p><Cupertino name="chevron_right" size={15} /></button>

    <section className={styles.paymentNotice}><span><Cupertino name="wrench_fill" size={18} /></span><div><small>{localizeGeneratorText("ПЕРВЫЕ 35 ДНЕЙ ЗАПУСКА", locale)}</small><h2>{localizeGeneratorText("Временная ручная оплата", locale)}</h2><p>{localizeGeneratorText("Платёжный провайдер проходит серверное подключение и будет включён в следующем обновлении. Пока оплата выполняется вручную только по реквизитам внутри Вашего бронирования.", locale)}</p><div className={styles.paymentChips}><span><Cupertino name="doc_text_fill" size={12} /> {localizeGeneratorText(" Инвойс", locale)}</span><span><Cupertino name="checkmark_seal_fill" size={12} /> {localizeGeneratorText(" Чек", locale)}</span></div><button type="button" onClick={() => setSheet("payment")}>{localizeGeneratorText("Как защищена ручная оплата ", locale)}<Cupertino name="chevron_right" size={12} /></button></div></section>

    <section className={styles.careCard}><Image src="/iumrah/care-price-support.jpeg" alt="iumrah Care" width={1200} height={650} className={styles.careImage} /><div><span><Cupertino name="heart_fill" size={12} /> iumrah Care</span><h2>{localizeGeneratorText("Мы проверим баланс цены и маршрута", locale)}</h2><p>{localizeGeneratorText("Если текущая цена выше ожидаемой или даты гибкие, специалисты iumrah Care дополнительно проверят более удобные прямые рейсы, логичное распределение ночей и отели ближе к ключевым местам — без потери качества поездки.", locale)}</p><button type="button" onClick={() => setSheet("care")}>{localizeGeneratorText("Как это работает ", locale)}<Cupertino name="arrow_up_right" size={14} /></button></div></section>

    <section className={styles.notificationCard}><span><Cupertino name={notificationAllowed ? "bell_fill" : "bell"} size={19} /></span><div><strong>{localizeGeneratorText("Уведомления по бронированию", locale)}</strong><p>{localizeGeneratorText(notificationAllowed ? localizeGeneratorText("Уведомления разрешены. iumrah сможет сообщить об изменении статуса поездки.", locale) : localizeGeneratorText("Разрешите уведомления, чтобы не пропустить подтверждение наличия и изменения по поездке.", locale), locale)}</p></div>{localizeGeneratorText(!notificationAllowed ? <button type="button" onClick={() => void requestNotifications()}><Cupertino name="arrow_up_right" size={14} /></button> : null, locale)}</section>

    {localizeGeneratorText(bookingError ? <div className={styles.error}>{localizeGeneratorText(bookingError, locale)}</div> : null, locale)}

    {localizeGeneratorText(focusedTier === currentTier ? <button type="button" className={styles.primaryAction} onClick={() => { if (quoteReadyForBooking(draft) && publicPrice) setProfileOpen(true); else setBookingError(tr("Обновите расчёт перед бронированием.","Refresh the quote before booking.","Bronlashdan oldin hisobni yangilang.","Бронлашдан олдин ҳисобни янгиланг.")); }} disabled={submitting}><span>{localizeGeneratorText(submitting ? localizeGeneratorText("Создаём бронирование…", locale) : localizeGeneratorText("Продолжить бронирование", locale), locale)}</span><Cupertino name="arrow_right" size={15} /></button> : focusedOption ? <button type="button" className={styles.primaryAction} onClick={() => applyComparison(focusedOption)}><span>{localizeGeneratorText("Выбрать ", locale)}{localizeGeneratorText(tierMeta[focusedTier].title, locale)}{localizeGeneratorText(focusedOption.quote ? ` · ${focusedOption.quote.totalPackagePrice >= currentQuote.totalPackagePrice ? "+" : "−"}${formatMoney(Math.abs(focusedOption.quote.totalPackagePrice - currentQuote.totalPackagePrice), focusedOption.quote.currency)}` : "", locale)}</span><Cupertino name="arrow_right" size={15} /></button> : null, locale)}

    {localizeGeneratorText(sheet ? <PackageSheet kind={sheet} onClose={() => setSheet(null)} /> : null, locale)}
    {localizeGeneratorText(profileOpen ? <ProfileSheet busy={submitting} onClose={() => setProfileOpen(false)} onContinue={(profile, ticket) => void createBooking(profile, ticket)} /> : null, locale)}
  </div>;
}

function ServiceRow({ icon, title, subtitle, expanded, onToggle, children }: { icon: string; title: string; subtitle: string; expanded: boolean; onToggle: () => void; children: ReactNode }) {
  const { locale } = useSiteLocale();
  return <div className={`${styles.serviceRow} ${expanded ? styles.serviceExpanded : ""}`}><button type="button" onClick={onToggle}><span className={styles.checkCircle}><Cupertino name="checkmark" size={11} /></span><span className={styles.serviceIcon}><Cupertino name={icon} size={16} /></span><p><strong>{localizeGeneratorText(title, locale)}</strong><small>{localizeGeneratorText(subtitle, locale)}</small></p><span className={styles.expandCircle}><Cupertino name={expanded ? "chevron_up" : "chevron_down"} size={13} /></span></button>{localizeGeneratorText(expanded ? <div className={styles.serviceBody}>{localizeGeneratorText(children, locale)}</div> : null, locale)}</div>;
}

function StaticService({ icon, title }: { icon: string; title: string }) {
  const { locale } = useSiteLocale();
  return <div className={styles.staticService}><span className={styles.checkCircle}><Cupertino name="checkmark" size={11} /></span><span className={styles.serviceIcon}><Cupertino name={icon} size={16} /></span><p><strong>{localizeGeneratorText(title, locale)}</strong><small>{localizeGeneratorText("Включено", locale)}</small></p></div>;
}

function FlightDetail({ leg }: { leg: DirectJourneyOption["outbound"] }) {
  const { locale } = useSiteLocale();
  return <div className={styles.flightDetail}><div><span><strong>{localizeGeneratorText(leg.origin, locale)}</strong><small>{localizeGeneratorText(localizedDate(new Date(leg.departure_at), generatorDateLocale(locale), { day: "numeric", month: "short" }), locale)}</small><b>{localizeGeneratorText(formatTime(leg.departure_at), locale)}</b></span><span className={styles.flightCenter}><Cupertino name="airplane" size={17} /><small>{localizeGeneratorText(Math.floor(leg.duration_minutes / 60), locale)}{localizeGeneratorText(locale === "tr" ? "sa. " : locale === "id" ? "jam " : locale === "ms" ? "jam " : locale === "en" ? "h " : locale === "uz" ? "soat " : locale === "uz-Cyrl" ? "соат " : "ч ", locale)}{localizeGeneratorText(leg.duration_minutes % 60 ? generatorTemplate(locale)`${leg.duration_minutes % 60}м` : "", locale)}</small></span><span className={styles.flightEnd}><strong>{localizeGeneratorText(leg.destination, locale)}</strong><small>{localizeGeneratorText(localizedDate(new Date(leg.arrival_at), generatorDateLocale(locale), { day: "numeric", month: "short" }), locale)}</small><b>{localizeGeneratorText(formatTime(leg.arrival_at), locale)}</b></span></div><div className={styles.detailChips}><span><Cupertino name="airplane" size={13} /> {localizeGeneratorText(leg.stops === 0 ? localizeGeneratorText("Прямой", locale) : generatorTemplate(locale)`${leg.stops} перес.`, locale)}</span>{localizeGeneratorText(leg.cabin_class ? <span><Cupertino name="person_crop_rectangle" size={13} /> {localizeGeneratorText(leg.cabin_class, locale)}</span> : null, locale)}</div></div>;
}

function HotelDetail({ hotel, city, room }: { hotel: HotelSummary; city: string; room: string }) {
  const { locale } = useSiteLocale();
  return <div className={styles.hotelDetail}><img src={cover(hotel)} alt="" /><div><span><strong>{localizeGeneratorText(hotel.name, locale)}</strong><small>{localizeGeneratorText(city, locale)}</small></span><em><Cupertino name="star_fill" size={12} /> {localizeGeneratorText(hotel.stars ?? "—", locale)}</em></div><span className={styles.detailChip}><Cupertino name="bed_double_fill" size={13} /> {localizeGeneratorText(room, locale)}</span></div>;
}

function TransferDetail({ vehicle, journey, includesMadinah, train }: { vehicle: { name: string; asset: string; people: number; luggage: number; label: string }; journey: DirectJourneyOption; includesMadinah: boolean; train: boolean }) {
  const { locale } = useSiteLocale();
  return <div className={styles.transferDetail}><div className={styles.transferVisual}><Image src={vehicle.asset} alt={vehicle.name} width={700} height={430} /></div><div className={styles.transferIdentity}><span><strong>{localizeGeneratorText(vehicle.name, locale)}</strong><small>{localizeGeneratorText(vehicle.label, locale)}</small></span><em><Cupertino name="person_2_fill" size={13} /> {localizeGeneratorText(vehicle.people, locale)}</em></div><div className={styles.routeStrip}><span><Cupertino name="airplane" size={14} />{localizeGeneratorText(journey.outbound.destination, locale)}</span><i /> <span><Cupertino name="building_2_fill" size={14} />{includesMadinah && journey.outbound.destination === "MED" ? "Madinah" : "Makkah"}</span>{localizeGeneratorText(includesMadinah ? <><i /><span><Cupertino name={train ? "train_style_one" : "car_fill"} size={14} />{localizeGeneratorText(train ? "Train" : "Intercity", locale)}</span><i /><span><Cupertino name="building_2_fill" size={14} />{journey.outbound.destination === "MED" ? "Makkah" : "Madinah"}</span></> : null, locale)}<i /><span><Cupertino name="airplane" size={14} />{localizeGeneratorText(journey.inbound.origin, locale)}</span></div></div>;
}

function HaramainDetail({ count, fare, amount }: { count: number; fare: "economy" | "business"; amount?: number }) {
  const { locale } = useSiteLocale();
  return <div className={styles.haramainDetail}><div className={styles.haramainGallery}>{localizeGeneratorText(["/iumrah/haramain-hero.jpg", "/iumrah/haramain-gallery-station.jpg", "/iumrah/haramain-gallery-interior.jpg", "/iumrah/haramain-gallery-train.png"].map((src) => <Image key={src} src={src} alt="" width={420} height={250} />), locale)}</div><div className={styles.detailChips}><span><Cupertino name="speedometer" size={13} />300 km/h</span><span><Cupertino name="clock_fill" size={13} />{localizeGeneratorText("≈ 2ч 20м", locale)}</span><span><Cupertino name="wifi" size={13} />Wi‑Fi</span></div><div className={styles.trainCost}><span><strong>{localizeGeneratorText(fare === "business" ? "Business" : "Standard", locale)}</strong><small>{localizeGeneratorText(count, locale)}</small></span><b>{amount === undefined ? "—" : formatMoney(amount, "USD")}</b></div></div>;
}

function VisaDetail() {
  const { locale } = useSiteLocale();
  return <div className={styles.visaDetail}><strong><Cupertino name="checkmark_seal_fill" size={16} /> {localizeGeneratorText(" Туристическая eVisa", locale)}</strong><p>{localizeGeneratorText("Электронная туристическая виза Саудовской Аравии действует один год с даты выдачи и предусматривает многократный въезд, если в самой визе не указано иное.", locale)}</p><div className={styles.detailChips}><span><Cupertino name="calendar" size={13} />{localizeGeneratorText("1 год", locale)}</span><span><Cupertino name="arrow_2_circlepath" size={13} />{localizeGeneratorText("Многократный въезд", locale)}</span><span><Cupertino name="clock_fill" size={13} />{localizeGeneratorText("до 90 дней", locale)}</span></div></div>;
}

function MealsDetail({ meals, tier, includesMadinah }: { meals: MealSelection; tier: PackageTier; includesMadinah: boolean }) {
  const { locale } = useSiteLocale();
  const selectable = tier === "comfort" || tier === "luxury";
  const makkah = selectable ? 1 + Number(meals.makkahLunch) + Number(meals.makkahDinner) : 3;
  const madinah = selectable ? 1 + Number(meals.madinahDinner) : 2;
  const urls = ["https://images.unsplash.com/photo-1679312061521-d7d619a8cfb7?auto=format&fit=crop&w=900&q=78", "https://images.unsplash.com/photo-1679312182375-28464cfc00d7?auto=format&fit=crop&w=900&q=78", "https://images.unsplash.com/photo-1760594308930-06b631dd916b?auto=format&fit=crop&w=900&q=78"];
  return <div className={styles.mealsDetail}><div className={styles.mealGallery}>{localizeGeneratorText(urls.map((url) => <img key={url} src={url} alt="" />), locale)}</div><div className={styles.detailChips}><span><Cupertino name="leaf_arrow_circlepath" size={13} />{localizeGeneratorText("Мекка · ", locale)}{localizeGeneratorText(makkah, locale)}×</span>{localizeGeneratorText(includesMadinah ? <span><Cupertino name="leaf_arrow_circlepath" size={13} />{localizeGeneratorText("Медина · ", locale)}{localizeGeneratorText(madinah, locale)}×</span> : null, locale)}</div><p>{localizeGeneratorText(selectable ? localizeGeneratorText("Завтрак включён без доплаты. В цену пакета входят только выбранные Вами обеды и ужины.", locale) : localizeGeneratorText("Питание включено в программу пакета. Конкретные рестораны и время приёмов пищи подтверждаются в деталях поездки.", locale), locale)}</p></div>;
}
