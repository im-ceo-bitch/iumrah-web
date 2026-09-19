"use client";
/* eslint-disable @next/next/no-img-element */

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type ReactNode, type ChangeEvent, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import {
  buildGeneratorTrace,
  clearPackageDraft,
  formatMoney,
  formatTime,
  formatTripDate,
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
import styles from "./FinalPackageStep.module.css";

type HotelBundleLike = {
  makkahHotel: HotelSummary;
  madinahHotel: HotelSummary;
  makkahRoomId: string | null;
  madinahRoomId: string | null;
};

type ComparisonOptionLike = { tier: PackageTier; quote: PackageQuote; hotels: HotelBundleLike };
type TransferVehicle = "malibu" | "carnival" | "yukon";
type SheetKind = "visa" | "guide" | "care" | "refund" | "payment" | null;
type ExpandedService = "outbound" | "makkah" | "madinah" | "return" | "transfer" | "haramain" | "visa" | "meals" | null;

const APP_STORE_URL = "https://apps.apple.com/uz/app/iumrah-%D0%BF%D1%80%D0%B8%D0%B2%D0%B0%D1%82%D0%BD%D0%B0%D1%8F-%D1%83%D0%BC%D1%80%D0%B0/id6759577859?l=ru";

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

function roomName(hotel: HotelSummary, roomId: string | null) {
  return hotel.rooms.find((room) => room.id === roomId)?.name ?? "Подходящий номер";
}

function cover(hotel: HotelSummary) {
  return hotel.images.find((image) => image.isCover)?.url ?? hotel.images[0]?.url ?? "/iumrah/hotels-showcase.jpeg";
}

function bookingPayload(draft: WebPackageDraft, profile: BookingContactProfile) {
  const trace = buildGeneratorTrace(draft);
  return {
    lang: "ru",
    booking: {
      planId: draft.tier,
      totalUsd: draft.quote.totalPackagePrice,
      perPilgrimUsd: draft.quote.pricePerPerson,
      input: {
        from: draft.originCode,
        originCode: draft.originCode,
        arrivalAirportCode: draft.journey.outbound.destination,
        cabinClass: draft.journey.outbound.cabin_class || "economy",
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
      selection: { flightId: `${draft.journey.outboundOfferId}|${draft.journey.inboundOfferId}`, makkahHotelId: draft.makkahHotel.id, madinahHotelId: draft.madinahHotel.id },
      customization: { accompaniment: true, guideMeetingPoint: "airport", ziyaratMakkah: true, ziyaratMadinah: draft.stay.madinahNights > 0, meals: true, esim: true },
      includedServices: ["flight", "makkahHotel", ...(draft.stay.madinahNights > 0 ? ["madinahHotel"] : []), "visa", "meals", "transfer", ...(draft.haramainEnabled ? ["haramainTrain"] : []), "accompaniment", "ziyaratMakkah", ...(draft.stay.madinahNights > 0 ? ["ziyaratMadinah"] : []), "care", "esim"],
      hotelNames: { makkah: draft.makkahHotel.name, madinah: draft.madinahHotel.name },
      flight: `${draft.journey.outbound.airline} ${draft.journey.outbound.flight_number} / ${draft.journey.inbound.airline} ${draft.journey.inbound.flight_number}`,
      generatorTrace: trace,
      pilgrimProfile: profile,
    },
  };
}

function PackageSheet({ kind, onClose }: { kind: Exclude<SheetKind, null>; onClose: () => void }) {
  const content: Record<Exclude<SheetKind, null>, { eyebrow: string; title: string; subtitle: string; icon: string; rows: Array<[string, string, string]> }> = {
    visa: {
      eyebrow: "ВИЗА UMRAH-ПОЕЗДКИ", title: "Туристическая eVisa", subtitle: "Что входит в пакет и какие правила важно знать заранее.", icon: "doc_text_fill",
      rows: [["calendar", "Срок действия", "Туристическая eVisa обычно действует 1 год с даты выдачи."], ["arrow_2_circlepath", "Въезд", "Как правило, виза предусматривает многократный въезд, если в самой визе не указано иное."], ["clock_fill", "Пребывание", "Разрешённый срок пребывания — до 90 дней."]],
    },
    guide: {
      eyebrow: "IUMRAH GUIDE", title: "Персональное сопровождение", subtitle: "Не массовая группа, а поддержка вокруг Вашего собственного маршрута.", icon: "person_2_fill",
      rows: [["airplane", "Встреча по маршруту", "Помощь по прибытию, первые ориентиры и логика перемещений по Вашей программе."], ["building_2_fill", "Поддержка по отелю", "Заселение, ключевые точки поездки и координация по маршруту."], ["person_2_fill", "Индивидуальный формат", "Guide привязан к Вашему бронированию как персональное сопровождение."]],
    },
    care: {
      eyebrow: "IUMRAH CARE", title: "Как iumrah собирает вашу поездку", subtitle: "iumrah — не просто сервис бронирования. Перелёты, проживание, трансферы, сопровождение и ключевые этапы Umrah собираются как одна связанная поездка.", icon: "heart_fill",
      rows: [["square_stack_3d_up_fill", "Поездка просчитывается как единая система", "Даты, число паломников, ночи в Мекке и Медине и выбранные услуги связываются заранее, чтобы избежать лишних ночей и разрывов маршрута."], ["airplane", "Рейс оценивается внутри всей поездки", "Если даты гибкие или выбранный рейс заметно повышает цену, iumrah Care помогает найти более сбалансированный маршрут."], ["building_2_fill", "Отели закрепляются под реальные ночи", "Отель связан с точными ночами поездки ещё во время расчёта и оформляется как часть одного Umrah-пакета."], ["person_2_fill", "Сопровождение привязано к вашей Umrah", "Трансферы и Guide координируются вокруг Вашего фактического маршрута: прилёта, городов, Umrah и вылета домой."]],
    },
    refund: {
      eyebrow: "ПОЛИТИКА ВОЗВРАТА", title: "Возврат Umrah-пакета", subtitle: "Каждый компонент рассчитывается отдельно по своим условиям.", icon: "arrow_uturn_left_circle_fill",
      rows: [["airplane", "Авиабилеты", "По базовому тарифу невозвратные, если конкретный тариф не предусматривает иное."], ["building_2_fill", "Отели", "Базовая ставка невозвратная, если у выбранного тарифа нет бесплатной отмены."], ["car_fill", "Трансфер", "Полный возврат при отмене минимум за 120 часов; позже применяется сбор $100."], ["checkmark_circle_fill", "Сервисы iumrah", "Неиспользованные услуги возвращаются полностью до начала конкретной услуги."]],
    },
    payment: {
      eyebrow: "ПЕРВЫЕ 35 ДНЕЙ ЗАПУСКА", title: "Как защищена ручная оплата", subtitle: "Платёжный провайдер проходит серверное подключение. До его включения платёж фиксируется внутри Вашего бронирования.", icon: "wrench_fill",
      rows: [["doc_text_fill", "Инвойс", "Реквизиты и сумма привязаны к конкретному номеру бронирования."], ["checkmark_seal_fill", "Подтверждение", "После оплаты чек прикрепляется к поездке и проверяется iumrah."], ["shield_fill", "История", "Статус, сумма и подтверждение остаются в истории бронирования."]],
    },
  };
  const item = content[kind];
  return <div className={styles.sheetBackdrop} role="presentation" onMouseDown={(event: MouseEvent<HTMLDivElement>) => { if (event.currentTarget === event.target) onClose(); }}>
    <section className={styles.infoSheet} role="dialog" aria-modal="true" aria-label={item.title}>
      <span className={styles.sheetHandle} />
      <div className={styles.sheetTopbar}><button type="button" onClick={onClose} aria-label="Закрыть"><Cupertino name="xmark" size={20} /></button><strong>{item.eyebrow}</strong><span /></div>
      <div className={styles.sheetHero}><span><Cupertino name={item.icon} size={22} /></span><h2>{item.title}</h2><p>{item.subtitle}</p></div>
      {kind === "care" ? <Image src="/iumrah/care-price-support.jpeg" alt="iumrah Care" width={1200} height={650} className={styles.sheetCareImage} /> : null}
      <div className={styles.sheetRows}>{item.rows.map(([icon, title, body]) => <article key={title}><span><Cupertino name={icon} size={17} /></span><div><strong>{title}</strong><p>{body}</p></div></article>)}</div>
      {kind === "visa" ? <p className={styles.sheetLegal}>Итоговое решение о выдаче визы и разрешении на въезд всегда остаётся за компетентными органами Саудовской Аравии.</p> : null}
      {kind === "care" ? <div className={styles.sheetCareNote}><strong>Наша задача — забота, а не просто бронь</strong><p>Основная сборка поездки выполняется системой автоматически. iumrah Care подключается как дополнительный уровень заботы, когда Вам нужно сбалансировать цену, рейс, отель или маршрут.</p></div> : null}
      <button type="button" className={styles.sheetDone} onClick={onClose}>Готово</button>
    </section>
  </div>;
}

function ProfileSheet({ busy, onClose, onContinue }: { busy: boolean; onClose: () => void; onContinue: (profile: BookingContactProfile) => void }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [telegram, setTelegram] = useState("");
  const valid = Boolean(firstName.trim() && lastName.trim() && whatsapp.trim().length >= 6);
  return <div className={styles.sheetBackdrop} role="presentation" onMouseDown={(event: MouseEvent<HTMLDivElement>) => { if (event.currentTarget === event.target) onClose(); }}>
    <section className={`${styles.infoSheet} ${styles.profileSheet}`} role="dialog" aria-modal="true" aria-label="Данные паломника">
      <span className={styles.sheetHandle} />
      <div className={styles.sheetTopbar}><button type="button" onClick={onClose} aria-label="Закрыть"><Cupertino name="xmark" size={20} /></button><strong>ДАННЫЕ ПАЛОМНИКА</strong><span /></div>
      <div className={styles.sheetHero}><span><Cupertino name="person_crop_circle_fill" size={24} /></span><h2>Как с Вами связаться?</h2><p>Имя и контакт нужны iumrah Care только для этой поездки.</p></div>
      <div className={styles.profileFields}>
        <label><span>Имя</span><input value={firstName} onChange={(e: ChangeEvent<HTMLInputElement>) => setFirstName(e.target.value)} autoComplete="given-name" placeholder="Ваше имя" /></label>
        <label><span>Фамилия</span><input value={lastName} onChange={(e: ChangeEvent<HTMLInputElement>) => setLastName(e.target.value)} autoComplete="family-name" placeholder="Ваша фамилия" /></label>
        <label><span>WhatsApp</span><input value={whatsapp} onChange={(e: ChangeEvent<HTMLInputElement>) => setWhatsapp(e.target.value)} autoComplete="tel" inputMode="tel" placeholder="+998 …" /></label>
        <label><span>Telegram</span><input value={telegram} onChange={(e: ChangeEvent<HTMLInputElement>) => setTelegram(e.target.value)} autoCapitalize="none" placeholder="@username (необязательно)" /></label>
      </div>
      <button type="button" className={styles.sheetDone} disabled={!valid || busy} onClick={() => onContinue({ firstName: firstName.trim(), lastName: lastName.trim(), whatsapp: whatsapp.trim(), telegram: telegram.trim() })}>{busy ? "Создаём бронирование…" : "Сохранить и продолжить"}</button>
    </section>
  </div>;
}

function bookingReference(booking: StoredWebBooking) {
  if (booking.bookingDisplayNumber?.trim()) return booking.bookingDisplayNumber.trim();
  if (typeof booking.bookingNumber === "number" && Number.isFinite(booking.bookingNumber)) return `#${String(Math.trunc(booking.bookingNumber)).padStart(4, "0")}`;
  return booking.id;
}

function BookingCelebration({ booking, onOpen, onHome }: { booking: StoredWebBooking; onOpen: () => void; onHome: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const created = Date.parse(booking.createdAt);
  const deadline = Number.isFinite(created) ? created + 6 * 60 * 60 * 1000 : now + 6 * 60 * 60 * 1000;
  const seconds = Math.max(0, Math.floor((deadline - now) / 1000));
  const countdown = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60].map((value) => String(value).padStart(2, "0")).join(":");
  const reference = bookingReference(booking);
  const iumrahID = booking.iumrahID || booking.pilgrimID || null;

  async function copyBookingReference() {
    try {
      await navigator.clipboard.writeText(reference);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = reference;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2600);
  }

  return <section className={styles.celebration}>
    <div className={styles.successMark}><Cupertino name="checkmark" size={28} /></div>
    <span className={styles.celebrationEyebrow}>БРОНИРОВАНИЕ СОЗДАНО</span>
    <h1>Ваша Umrah создана</h1>
    <p className={styles.celebrationLead}>Бронирование передано на проверку наличия. Статус обновится автоматически — продолжать поездку удобнее в мобильном приложении iumrah.</p>

    <div className={styles.availabilityTimer}>
      <span>ПРОВЕРКА НАЛИЧИЯ</span>
      <strong>{countdown}</strong>
      <p>После проверки наличия iumrah обновит статус рейсов, отелей и остальных компонентов бронирования.</p>
    </div>

    <section className={styles.bookingReferenceCard}>
      <div className={styles.bookingReferenceTop}>
        <div><span>НОМЕР БРОНИРОВАНИЯ</span><strong>{reference}</strong></div>
        <button type="button" onClick={() => void copyBookingReference()} aria-label="Скопировать номер бронирования"><Cupertino name={copied ? "checkmark" : "doc_on_doc"} size={19} />{copied ? "Скопировано" : "Копировать"}</button>
      </div>
      <p>Сохраните этот номер. В мобильном приложении вставьте его в разделе подключения бронирования, затем войдите или зарегистрируйте email — существующий iumrah ID будет связан с вашим единым аккаунтом.</p>
      <div className={styles.bookingReferenceMeta}>
        <span>Web ID <b>{booking.id}</b></span>
        {iumrahID ? <span>iumrah ID <b>{iumrahID}</b></span> : null}
      </div>
    </section>

    <section className={styles.mobileContinueCard}>
      <div className={styles.mobileContinueHead}>
        <Image src="/iumrah/booking-app-icon.png" alt="iumrah" width={132} height={132} className={styles.mobileAppIcon} priority />
        <div><span>ПРОДОЛЖИТЬ В ПРИЛОЖЕНИИ</span><h2>Вся поездка — всегда с вами</h2><p>В приложении удобнее получать обновления и хранить всё, что относится к вашей Umrah.</p></div>
      </div>
      <div className={styles.mobileBenefits}>
        <span><Cupertino name="bell_fill" size={17} /> Статусы бронирования и уведомления</span>
        <span><Cupertino name="airplane" size={17} /> Изменения и статусы авиарейсов</span>
        <span><Cupertino name="doc_text_fill" size={17} /> Документы и номера подтверждений</span>
        <span><Cupertino name="person_crop_circle_fill" size={17} /> Активация iumrah ID и единого аккаунта</span>
      </div>
      <div className={styles.mobileSteps}>
        <span><b>1</b><em>Установите iumrah</em></span>
        <span><b>2</b><em>Выберите «У меня есть бронирование»</em></span>
        <span><b>3</b><em>Вставьте номер {reference}</em></span>
      </div>
      <div className={styles.storeActions}>
        <a href={APP_STORE_URL} target="_blank" rel="noreferrer" className={styles.appStoreButton}><span className={styles.appleMark}></span><span><small>Загрузить в</small><strong>App Store</strong></span></a>
        <button type="button" className={styles.googlePlayButton} disabled><Cupertino name="play_fill" size={18} /><span><small>Google Play</small><strong>Coming soon</strong></span></button>
      </div>
    </section>

    <div className={styles.celebrationActions}>
      <button type="button" className={styles.celebrationPrimary} onClick={onOpen}>Открыть бронирование <Cupertino name="arrow_right" size={16} /></button>
      <button type="button" className={styles.celebrationHome} onClick={onHome}><Cupertino name="house_fill" size={15} /> На главную</button>
    </div>

    {copied ? <div className={styles.copyToast} role="status"><span><Cupertino name="checkmark_circle_fill" size={18} /></span><div><strong>Номер бронирования скопирован</strong><small>Вставьте этот номер брони в мобильном приложении iumrah.</small></div></div> : null}
  </section>;
}

export function FinalPackageStep({
  draft,
  comparisons,
  comparisonLoading,
  currentTier,
  onSelectComparison,
}: {
  draft: WebPackageDraft;
  comparisons: Partial<Record<PackageTier, ComparisonOptionLike>>;
  comparisonLoading: boolean;
  currentTier: PackageTier;
  onSelectComparison: (option: ComparisonOptionLike) => void;
}) {
  const router = useRouter();
  const carouselRef = useRef<HTMLDivElement>(null);
  const [focusedTier, setFocusedTier] = useState<PackageTier>(currentTier);
  const [expanded, setExpanded] = useState<ExpandedService>(null);
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [createdBooking, setCreatedBooking] = useState<StoredWebBooking | null>(null);
  const [notificationAllowed, setNotificationAllowed] = useState(false);

  const people = draft.travelers.adults + draft.travelers.children + draft.travelers.infants;
  const focusedOption = comparisons[focusedTier] ?? (focusedTier === currentTier ? { tier: currentTier, quote: draft.quote, hotels: { makkahHotel: draft.makkahHotel, madinahHotel: draft.madinahHotel, makkahRoomId: draft.makkahRoomId, madinahRoomId: draft.madinahRoomId } } : undefined);
  const focusedMeta = tierMeta[focusedTier];
  const currentQuote = draft.quote;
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
    return draft.stay.madinahNights > 0 ? `Мекка · ${makkah}×/день · Медина · ${madinah}×/день` : `Мекка · ${makkah}×/день`;
  }, [currentTier, draft.meals, draft.stay.madinahNights]);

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

  async function createBooking(profile: BookingContactProfile) {
    if (submitting) return;
    setSubmitting(true);
    setBookingError("");
    try {
      const response = await fetch("/api/bookings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(bookingPayload(draft, profile)) });
      const result = await response.json() as { booking?: { id?: string }; accessToken?: string; error?: string };
      const id = result.booking?.id ?? "";
      const accessToken = result.accessToken ?? "";
      if (!response.ok || !id || !accessToken) throw new Error(result.error || "BOOKING_CREATE_FAILED");
      const safeDraft: StoredWebBooking["draft"] = { ...draft, quote: { totalPackagePrice: draft.quote.totalPackagePrice, pricePerPerson: draft.quote.pricePerPerson, currency: draft.quote.currency, isEstimated: draft.quote.isEstimated, quoteId: draft.quote.quoteId } };
      const pending: StoredWebBooking = { id, accessToken, createdAt: new Date().toISOString(), draft: safeDraft, profile, generatorTrace: buildGeneratorTrace(draft), pendingQuoteProof: draft.quote.quoteProof };
      saveBooking(pending);
      clearPackageDraft();
      setProfileOpen(false);
      setCreatedBooking(pending);
      try {
        const reconciled = await reconcileStoredBooking(pending);
        setCreatedBooking(reconciled.booking);
      } catch {
        // The booking itself is already saved; reconciliation can retry later from /booking.
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      const raw = error instanceof Error ? error.message : "";
      setBookingError(raw && !raw.includes("BOOKING_") ? raw : "Не удалось создать бронирование. Проверьте соединение и попробуйте ещё раз.");
    } finally { setSubmitting(false); }
  }

  if (createdBooking) return <BookingCelebration booking={createdBooking} onOpen={() => router.push("/booking")} onHome={() => router.push("/")} />;

  return <div className={styles.finalPage}>
    <header className={styles.finalHeader}>
      <span className={styles.readySeal}><Cupertino name="checkmark" size={22} /></span>
      <span className={styles.eyebrow}>ПАКЕТ ГОТОВ</span>
      <h1>Ваша приватная Umrah собрана.</h1>
      <p>Все компоненты проверены сервером. Сравните уровни поездки и закрепите выбранный пакет бронированием.</p>
    </header>

    <section className={styles.tierSection}>
      <div className={styles.sectionHeading}><h2>Уровень поездки</h2><span>Свайпните для сравнения</span></div>
      <div className={styles.carouselBleed}>
        <div className={styles.tierCarousel} ref={carouselRef} onScroll={focusFromScroll}>
          {(["economy", "standard", "comfort", "luxury"] as PackageTier[]).map((tier) => {
            const meta = tierMeta[tier];
            const option = comparisons[tier] ?? (tier === currentTier ? { tier, quote: draft.quote, hotels: { makkahHotel: draft.makkahHotel, madinahHotel: draft.madinahHotel, makkahRoomId: draft.makkahRoomId, madinahRoomId: draft.madinahRoomId } } : undefined);
            const isCurrent = tier === currentTier;
            const isFocused = tier === focusedTier;
            const delta = option ? option.quote.totalPackagePrice - currentQuote.totalPackagePrice : null;
            return <article key={tier} data-tier={tier} className={`${styles.tierCard} ${meta.className} ${isFocused ? styles.tierFocused : ""} ${isCurrent ? styles.tierCurrent : ""}`} onClick={() => setFocusedTier(tier)}>
              <div className={styles.tierTop}><span>{meta.title.toUpperCase()}</span>{isCurrent ? <b>Ваш пакет</b> : null}<em><Cupertino name="person_fill" size={11} /> {people}</em></div>
              {option ? <>
                <strong className={styles.tierPrice}>{formatMoney(option.quote.totalPackagePrice, option.quote.currency)}</strong>
                <span className={styles.tierPer}>{formatMoney(option.quote.pricePerPerson, option.quote.currency)} / чел. · пакет для {people}</span>
                {!isCurrent && delta !== null ? <span className={styles.tierDelta}>{delta > 0 ? `+${formatMoney(delta, option.quote.currency)} к Вашему пакету` : `Экономия ${formatMoney(-delta, option.quote.currency)}`}</span> : null}
              </> : <><strong className={styles.tierUnavailable}>Цена обновляется</strong><span className={styles.tierPer}>Для этого уровня сейчас нет подтверждённой цены Primary Hotel.</span></>}
              <h3>{meta.position}</h3><p>{meta.body}</p>
              <ul>{meta.benefits.map((benefit) => <li key={benefit}><Cupertino name="checkmark_circle_fill" size={14} /><span>{benefit}</span></li>)}</ul>
              <div className={styles.tierSpacer} />
              {isCurrent ? <div className={styles.continueBelow}><Cupertino name="arrow_down_circle_fill" size={15} /> Продолжение — внизу страницы</div> : option ? <button type="button" className={styles.tierChoose} onClick={(event: MouseEvent<HTMLButtonElement>) => { event.stopPropagation(); applyComparison(option); }}>Выбрать {meta.title}<Cupertino name="arrow_right" size={13} /></button> : null}
            </article>;
          })}
        </div>
      </div>
      <div className={styles.tierIndicator}>{(["economy", "standard", "comfort", "luxury"] as PackageTier[]).map((tier) => <button key={tier} type="button" data-active={tier === focusedTier ? "true" : "false"} onClick={() => scrollToTier(tier)}>{tierMeta[tier].title}</button>)}</div>
      <div className={styles.fixedFlightNote}><Cupertino name="airplane" size={14} /> Выбранный авиабилет и даты не меняются при сравнении</div>
      {comparisonLoading ? <div className={styles.comparisonLoading}><span /> Сравниваем уровни по Вашим датам…</div> : null}
    </section>

    <section className={styles.recommendationCard}>
      <div><Cupertino name="sparkles" size={15} /><strong>РЕКОМЕНДАЦИЯ IUMRAH</strong>{focusedTier === currentTier ? <span>Ваш пакет</span> : null}</div>
      <h2>{focusedMeta.position}</h2>
      <p>{focusedTier === "economy" ? "Если приоритет — минимальная цена, Economy сохраняет ключевые сервисы и упрощает проживание." : focusedTier === "standard" ? "Standard даёт лучший баланс стоимости, логистики и уровня размещения для большинства самостоятельных паломников." : focusedTier === "comfort" ? "Comfort повышает уровень отелей и ежедневный комфорт, не переводя поездку в премиальный бюджет Luxury." : "Luxury выбирают, когда расположение, класс отелей и максимальный комфорт важнее экономии."}</p>
    </section>

    {differenceTarget ? <section className={styles.differenceCard}>
      <div className={styles.cardHeading}><div><h2>Что изменится с {tierMeta[differenceTarget.tier].title}</h2>{differenceTarget.quote ? <span>{differenceTarget.quote.totalPackagePrice >= currentQuote.totalPackagePrice ? `+${formatMoney(differenceTarget.quote.totalPackagePrice - currentQuote.totalPackagePrice, differenceTarget.quote.currency)}` : `−${formatMoney(currentQuote.totalPackagePrice - differenceTarget.quote.totalPackagePrice, differenceTarget.quote.currency)}`}</span> : null}</div><Cupertino name={differenceTarget.quote && differenceTarget.quote.totalPackagePrice >= currentQuote.totalPackagePrice ? "arrow_up_right" : "arrow_down_right"} size={18} /></div>
      <div className={styles.differenceRows}><div><small>Отель в Мекке</small><p><span>{draft.makkahHotel.name}</span><Cupertino name="arrow_right" size={12} /><strong>{differenceTarget.hotels.makkahHotel.name}</strong></p></div>{draft.stay.madinahNights > 0 ? <div><small>Отель в Медине</small><p><span>{draft.madinahHotel.name}</span><Cupertino name="arrow_right" size={12} /><strong>{differenceTarget.hotels.madinahHotel.name}</strong></p></div> : null}<div><small>Уровень проживания</small><p><span>{tierMeta[currentTier].stars}</span><Cupertino name="arrow_right" size={12} /><strong>{tierMeta[differenceTarget.tier].stars}</strong></p></div><div><small>Питание</small><p><span>{currentTier === "comfort" || currentTier === "luxury" ? "Завтрак включён" : "Питание в пакете"}</span><Cupertino name="arrow_right" size={12} /><strong>{differenceTarget.tier === "comfort" || differenceTarget.tier === "luxury" ? "Завтрак включён" : "Питание в пакете"}</strong></p></div></div>
    </section> : null}

    <section className={styles.supportCard}>
      <h2>Важные пояснения по поездке</h2><p>Если хотите заранее понять детали, откройте пояснения по визе, iumrah Care и iumrah Guide.</p>
      <div className={styles.supportButtons}>
        <button type="button" onClick={() => setSheet("visa")}><span><Cupertino name="doc_text_fill" size={16} /></span><p><strong>Виза для поездки</strong><small>Срок действия, въезд и что именно входит в Ваш пакет.</small></p><Cupertino name="arrow_up_right" size={14} /></button>
        <button type="button" onClick={() => setSheet("care")}><span><Cupertino name="heart_fill" size={16} /></span><p><strong>iumrah Care</strong><small>Как работает дополнительная поддержка по Вашей поездке.</small></p><Cupertino name="arrow_up_right" size={14} /></button>
        <button type="button" onClick={() => setSheet("guide")}><span><Cupertino name="person_2_fill" size={16} /></span><p><strong>iumrah Guide</strong><small>Что включает персональное сопровождение по маршруту.</small></p><Cupertino name="arrow_up_right" size={14} /></button>
      </div>
    </section>

    <section className={styles.includedCard}>
      <h2>Включено в пакет</h2>
      <ServiceRow icon="airplane" title="Перелёт туда" subtitle={`${draft.journey.outbound.airline} · ${draft.journey.outbound.flight_number}`} expanded={expanded === "outbound"} onToggle={() => setExpanded(expanded === "outbound" ? null : "outbound")}>
        <FlightDetail leg={draft.journey.outbound} />
      </ServiceRow>
      <ServiceRow icon="building_2_fill" title="Отель в Мекке" subtitle={draft.makkahHotel.name} expanded={expanded === "makkah"} onToggle={() => setExpanded(expanded === "makkah" ? null : "makkah")}><HotelDetail hotel={draft.makkahHotel} city="Makkah" room={roomName(draft.makkahHotel, draft.makkahRoomId)} /></ServiceRow>
      {draft.stay.madinahNights > 0 ? <ServiceRow icon="building_2_fill" title="Отель в Медине" subtitle={draft.madinahHotel.name} expanded={expanded === "madinah"} onToggle={() => setExpanded(expanded === "madinah" ? null : "madinah")}><HotelDetail hotel={draft.madinahHotel} city="Madinah" room={roomName(draft.madinahHotel, draft.madinahRoomId)} /></ServiceRow> : null}
      <ServiceRow icon="airplane" title="Перелёт обратно" subtitle={`${draft.journey.inbound.airline} · ${draft.journey.inbound.flight_number}`} expanded={expanded === "return"} onToggle={() => setExpanded(expanded === "return" ? null : "return")}><FlightDetail leg={draft.journey.inbound} /></ServiceRow>
      <ServiceRow icon="car_fill" title="Полный трансфер" subtitle={currentVehicle.name} expanded={expanded === "transfer"} onToggle={() => setExpanded(expanded === "transfer" ? null : "transfer")}><TransferDetail vehicle={currentVehicle} journey={draft.journey} includesMadinah={draft.stay.madinahNights > 0} train={draft.haramainEnabled} /></ServiceRow>
      {draft.haramainEnabled ? <ServiceRow icon="train_style_one" title="Haramain High Speed Railway" subtitle={`Мекка ↔ Медина · ${draft.haramainFareClass === "business" ? "Business" : "Standard"} · ${draft.haramainTicketCount} бил.`} expanded={expanded === "haramain"} onToggle={() => setExpanded(expanded === "haramain" ? null : "haramain")}><HaramainDetail count={draft.haramainTicketCount} fare={draft.haramainFareClass} /></ServiceRow> : null}
      <StaticService icon="location_fill" title="Зиярат · Мекка" />
      {draft.stay.madinahNights > 0 ? <StaticService icon="location_fill" title="Зиярат · Медина" /> : null}
      <StaticService icon="heart_fill" title="iumrah Care" />
      <StaticService icon="person_2_fill" title="iumrah Guide" />
      <ServiceRow icon="doc_text_fill" title="Виза" subtitle="Включено" expanded={expanded === "visa"} onToggle={() => setExpanded(expanded === "visa" ? null : "visa")}><VisaDetail /></ServiceRow>
      <ServiceRow icon="leaf_arrow_circlepath" title="Питание" subtitle={mealSummary} expanded={expanded === "meals"} onToggle={() => setExpanded(expanded === "meals" ? null : "meals")}><MealsDetail meals={draft.meals} tier={currentTier} includesMadinah={draft.stay.madinahNights > 0} /></ServiceRow>
      <div className={styles.staticService}><span className={styles.checkCircle}><Cupertino name="checkmark" size={11} /></span><Image src="/iumrah/umrah-mobile-logo.png" alt="iumrah Mobile" width={38} height={30} /><p><strong>iumrah Mobile eSIM</strong><small>Включено</small></p></div>
    </section>

    <button type="button" className={styles.refundCard} onClick={() => setSheet("refund")}><span><Cupertino name="arrow_uturn_left_circle_fill" size={19} /></span><p><strong>Возврат Umrah-пакета</strong><small>Каждый компонент рассчитывается отдельно по своим условиям.</small></p><Cupertino name="chevron_right" size={15} /></button>

    <section className={styles.paymentNotice}><span><Cupertino name="wrench_fill" size={18} /></span><div><small>ПЕРВЫЕ 35 ДНЕЙ ЗАПУСКА</small><h2>Временная ручная оплата</h2><p>Платёжный провайдер проходит серверное подключение и будет включён в следующем обновлении. Пока оплата выполняется вручную только по реквизитам внутри Вашего бронирования.</p><div className={styles.paymentChips}><span><Cupertino name="doc_text_fill" size={12} /> Инвойс</span><span><Cupertino name="checkmark_seal_fill" size={12} /> Чек</span></div><button type="button" onClick={() => setSheet("payment")}>Как защищена ручная оплата <Cupertino name="chevron_right" size={12} /></button></div></section>

    <section className={styles.careCard}><Image src="/iumrah/care-price-support.jpeg" alt="iumrah Care" width={1200} height={650} className={styles.careImage} /><div><span><Cupertino name="heart_fill" size={12} /> iumrah Care</span><h2>Мы проверим баланс цены и маршрута</h2><p>Если текущая цена выше ожидаемой или даты гибкие, специалисты iumrah Care дополнительно проверят более удобные прямые рейсы, логичное распределение ночей и отели ближе к ключевым местам — без потери качества поездки.</p><button type="button" onClick={() => setSheet("care")}>Как это работает <Cupertino name="arrow_up_right" size={14} /></button></div></section>

    <section className={styles.notificationCard}><span><Cupertino name={notificationAllowed ? "bell_fill" : "bell"} size={19} /></span><div><strong>Уведомления по бронированию</strong><p>{notificationAllowed ? "Уведомления разрешены. iumrah сможет сообщить об изменении статуса поездки." : "Разрешите уведомления, чтобы не пропустить подтверждение наличия и изменения по поездке."}</p></div>{!notificationAllowed ? <button type="button" onClick={() => void requestNotifications()}><Cupertino name="arrow_up_right" size={14} /></button> : null}</section>

    {bookingError ? <div className={styles.error}>{bookingError}</div> : null}

    {focusedTier === currentTier ? <button type="button" className={styles.primaryAction} onClick={() => setProfileOpen(true)} disabled={submitting}><span>{submitting ? "Создаём бронирование…" : "Продолжить бронирование"}</span><Cupertino name="arrow_right" size={15} /></button> : focusedOption ? <button type="button" className={styles.primaryAction} onClick={() => applyComparison(focusedOption)}><span>Выбрать {tierMeta[focusedTier].title}{focusedOption.quote ? ` · ${focusedOption.quote.totalPackagePrice >= currentQuote.totalPackagePrice ? "+" : "−"}${formatMoney(Math.abs(focusedOption.quote.totalPackagePrice - currentQuote.totalPackagePrice), focusedOption.quote.currency)}` : ""}</span><Cupertino name="arrow_right" size={15} /></button> : null}

    {sheet ? <PackageSheet kind={sheet} onClose={() => setSheet(null)} /> : null}
    {profileOpen ? <ProfileSheet busy={submitting} onClose={() => setProfileOpen(false)} onContinue={(profile) => void createBooking(profile)} /> : null}
  </div>;
}

function ServiceRow({ icon, title, subtitle, expanded, onToggle, children }: { icon: string; title: string; subtitle: string; expanded: boolean; onToggle: () => void; children: ReactNode }) {
  return <div className={`${styles.serviceRow} ${expanded ? styles.serviceExpanded : ""}`}><button type="button" onClick={onToggle}><span className={styles.checkCircle}><Cupertino name="checkmark" size={11} /></span><span className={styles.serviceIcon}><Cupertino name={icon} size={16} /></span><p><strong>{title}</strong><small>{subtitle}</small></p><span className={styles.expandCircle}><Cupertino name={expanded ? "chevron_up" : "chevron_down"} size={13} /></span></button>{expanded ? <div className={styles.serviceBody}>{children}</div> : null}</div>;
}

function StaticService({ icon, title }: { icon: string; title: string }) {
  return <div className={styles.staticService}><span className={styles.checkCircle}><Cupertino name="checkmark" size={11} /></span><span className={styles.serviceIcon}><Cupertino name={icon} size={16} /></span><p><strong>{title}</strong><small>Включено</small></p></div>;
}

function FlightDetail({ leg }: { leg: DirectJourneyOption["outbound"] }) {
  return <div className={styles.flightDetail}><div><span><strong>{leg.origin}</strong><small>{formatTripDate(leg.departure_at)}</small><b>{formatTime(leg.departure_at)}</b></span><span className={styles.flightCenter}><Cupertino name="airplane" size={17} /><small>{Math.floor(leg.duration_minutes / 60)}ч {leg.duration_minutes % 60 ? `${leg.duration_minutes % 60}м` : ""}</small></span><span className={styles.flightEnd}><strong>{leg.destination}</strong><small>{formatTripDate(leg.arrival_at)}</small><b>{formatTime(leg.arrival_at)}</b></span></div><div className={styles.detailChips}><span><Cupertino name="airplane" size={13} /> {leg.stops === 0 ? "Прямой" : `${leg.stops} перес.`}</span>{leg.cabin_class ? <span><Cupertino name="person_crop_rectangle" size={13} /> {leg.cabin_class}</span> : null}</div></div>;
}

function HotelDetail({ hotel, city, room }: { hotel: HotelSummary; city: string; room: string }) {
  return <div className={styles.hotelDetail}><img src={cover(hotel)} alt="" /><div><span><strong>{hotel.name}</strong><small>{city}</small></span><em><Cupertino name="star_fill" size={12} /> {hotel.stars ?? "—"}</em></div><span className={styles.detailChip}><Cupertino name="bed_double_fill" size={13} /> {room}</span></div>;
}

function TransferDetail({ vehicle, journey, includesMadinah, train }: { vehicle: { name: string; asset: string; people: number; luggage: number; label: string }; journey: DirectJourneyOption; includesMadinah: boolean; train: boolean }) {
  return <div className={styles.transferDetail}><div className={styles.transferVisual}><Image src={vehicle.asset} alt={vehicle.name} width={700} height={430} /></div><div className={styles.transferIdentity}><span><strong>{vehicle.name}</strong><small>{vehicle.label}</small></span><em><Cupertino name="person_2_fill" size={13} /> {vehicle.people}</em></div><div className={styles.routeStrip}><span><Cupertino name="airplane" size={14} />{journey.outbound.destination}</span><i /> <span><Cupertino name="building_2_fill" size={14} />Makkah</span>{includesMadinah ? <><i /><span><Cupertino name={train ? "train_style_one" : "car_fill"} size={14} />{train ? "Train" : "Intercity"}</span><i /><span><Cupertino name="building_2_fill" size={14} />Madinah</span></> : null}<i /><span><Cupertino name="airplane" size={14} />{journey.inbound.destination}</span></div></div>;
}

function HaramainDetail({ count, fare }: { count: number; fare: "economy" | "business" }) {
  return <div className={styles.haramainDetail}><div className={styles.haramainGallery}>{["/iumrah/haramain-hero.jpg", "/iumrah/haramain-gallery-station.jpg", "/iumrah/haramain-gallery-interior.jpg", "/iumrah/haramain-gallery-train.png"].map((src) => <Image key={src} src={src} alt="" width={420} height={250} />)}</div><div className={styles.detailChips}><span><Cupertino name="speedometer" size={13} />300 km/h</span><span><Cupertino name="clock_fill" size={13} />≈ 2ч 20м</span><span><Cupertino name="wifi" size={13} />Wi‑Fi</span></div><div className={styles.trainCost}><span><strong>{fare === "business" ? "Business" : "Standard"}</strong><small>{count} × ${fare === "business" ? 200 : 150}</small></span><b>+${count * (fare === "business" ? 200 : 150)}</b></div></div>;
}

function VisaDetail() {
  return <div className={styles.visaDetail}><strong><Cupertino name="checkmark_seal_fill" size={16} /> Туристическая eVisa</strong><p>Электронная туристическая виза Саудовской Аравии действует один год с даты выдачи и предусматривает многократный въезд, если в самой визе не указано иное.</p><div className={styles.detailChips}><span><Cupertino name="calendar" size={13} />1 год</span><span><Cupertino name="arrow_2_circlepath" size={13} />Многократный въезд</span><span><Cupertino name="clock_fill" size={13} />до 90 дней</span></div></div>;
}

function MealsDetail({ meals, tier, includesMadinah }: { meals: MealSelection; tier: PackageTier; includesMadinah: boolean }) {
  const selectable = tier === "comfort" || tier === "luxury";
  const makkah = selectable ? 1 + Number(meals.makkahLunch) + Number(meals.makkahDinner) : 3;
  const madinah = selectable ? 1 + Number(meals.madinahDinner) : 2;
  const urls = ["https://images.unsplash.com/photo-1679312061521-d7d619a8cfb7?auto=format&fit=crop&w=900&q=78", "https://images.unsplash.com/photo-1679312182375-28464cfc00d7?auto=format&fit=crop&w=900&q=78", "https://images.unsplash.com/photo-1760594308930-06b631dd916b?auto=format&fit=crop&w=900&q=78"];
  return <div className={styles.mealsDetail}><div className={styles.mealGallery}>{urls.map((url) => <img key={url} src={url} alt="" />)}</div><div className={styles.detailChips}><span><Cupertino name="leaf_arrow_circlepath" size={13} />Мекка · {makkah}×</span>{includesMadinah ? <span><Cupertino name="leaf_arrow_circlepath" size={13} />Медина · {madinah}×</span> : null}</div><p>{selectable ? "Завтрак включён без доплаты. В цену пакета входят только выбранные Вами обеды и ужины." : "Питание включено в программу пакета. Конкретные рестораны и время приёмов пищи подтверждаются в деталях поездки."}</p></div>;
}
