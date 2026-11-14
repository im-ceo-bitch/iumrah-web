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
import styles from "./FinalPackageStep.module.css";
import { GuestVerification, type ContactProof } from "@/components/booking/GuestVerification";
import { TelegramConsentControl } from "@/components/telegram/TelegramConsentControl";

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
        cabinClass: draft.journey.outbound.cabin_class.toLowerCase() === "business" ? "business" : "economy",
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

function ProfileSheet({ busy, onClose, onContinue }: { busy: boolean; onClose: () => void; onContinue: (profile: BookingContactProfile, ticket: string, proof: ContactProof) => void }) {
  const { locale } = useSiteLocale();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [telegram, setTelegram] = useState("");
  const [telegramConsentTicket, setTelegramConsentTicket] = useState("");
  const [proof, setProof] = useState<ContactProof | null>(null);
  const valid = Boolean(firstName.trim() && lastName.trim() && proof);
  return <div className={styles.sheetBackdrop} role="presentation" onMouseDown={(event: MouseEvent<HTMLDivElement>) => { if (event.currentTarget === event.target) onClose(); }}>
    <section className={`${styles.infoSheet} ${styles.profileSheet}`} role="dialog" aria-modal="true" aria-label={localizeGeneratorText("Данные паломника", locale)}>
      <span className={styles.sheetHandle} />
      <div className={styles.sheetTopbar}><button type="button" onClick={onClose} aria-label={localizeGeneratorText("Закрыть", locale)}><Cupertino name="xmark" size={20} /></button><strong>{localizeGeneratorText("ДАННЫЕ ПАЛОМНИКА", locale)}</strong><span /></div>
      <div className={styles.sheetHero}><span><Cupertino name="person_crop_circle_fill" size={24} /></span><h2>{localizeGeneratorText("Как с Вами связаться?", locale)}</h2><p>{localizeGeneratorText("Имя и контакт нужны iumrah Care только для этой поездки.", locale)}</p></div>
      <div className={styles.profileFields}>
        <label><span>{localizeGeneratorText("Имя", locale)}</span><input value={firstName} onChange={(e: ChangeEvent<HTMLInputElement>) => setFirstName(e.target.value)} autoComplete="given-name" placeholder={localizeGeneratorText("Ваше имя", locale)} /></label>
        <label><span>{localizeGeneratorText("Фамилия", locale)}</span><input value={lastName} onChange={(e: ChangeEvent<HTMLInputElement>) => setLastName(e.target.value)} autoComplete="family-name" placeholder={localizeGeneratorText("Ваша фамилия", locale)} /></label>
        <label><span>WhatsApp</span><input value={whatsapp} onChange={(e: ChangeEvent<HTMLInputElement>) => setWhatsapp(e.target.value)} autoComplete="tel" inputMode="tel" placeholder="+998 …" /></label>
        <label><span>Telegram</span><input value={telegram} onChange={(e: ChangeEvent<HTMLInputElement>) => setTelegram(e.target.value)} autoCapitalize="none" placeholder={localizeGeneratorText("@username (необязательно)", locale)} /></label>
      </div>
      <GuestVerification locale={locale} onVerified={setProof} busy={busy} />
      <TelegramConsentControl locale={locale} compact onTicket={(ticket) => setTelegramConsentTicket(ticket)} />
      <button type="button" className={styles.sheetDone} disabled={!valid || busy} onClick={() => { if (proof) onContinue({ firstName: firstName.trim(), lastName: lastName.trim(), phone: proof.channel === "sms" ? proof.contact : undefined, whatsapp: whatsapp.trim(), telegram: telegram.trim() }, telegramConsentTicket, proof); }}>{localizeGeneratorText(busy ? localizeGeneratorText("Создаём бронирование…", locale) : localizeGeneratorText("Сохранить и продолжить", locale), locale)}</button>
    </section>
  </div>;
}

function bookingReference(booking: StoredWebBooking) {
  if (booking.bookingDisplayNumber?.trim()) return booking.bookingDisplayNumber.trim();
  if (typeof booking.bookingNumber === "number" && Number.isFinite(booking.bookingNumber)) return `#${String(Math.trunc(booking.bookingNumber)).padStart(4, "0")}`;
  return "—";
}

function BookingCelebration({ booking, onOpen, onHome, telegramFailed = false }: { booking: StoredWebBooking; onOpen: () => void; onHome: () => void; telegramFailed?: boolean }) {
  const { locale } = useSiteLocale();
  const comingSoon = { ru: "Скоро", en: "Coming soon", uz: "Tez kunda", "uz-Cyrl": "Тез кунда", tr: "Yakında", id: "Segera hadir", ms: "Akan datang" }[locale];
  const [now, setNow] = useState(() => Date.now());
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const deadline = booking.availabilityDeadlineAt ? Date.parse(booking.availabilityDeadlineAt) : now;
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
    <span className={styles.celebrationEyebrow}>{localizeGeneratorText("БРОНИРОВАНИЕ СОЗДАНО", locale)}</span>
    <h1>{localizeGeneratorText("Ваша Umrah создана", locale)}</h1>
    <p className={styles.celebrationLead}>{localizeGeneratorText("Бронирование передано на проверку наличия. Статус обновится автоматически — продолжать поездку удобнее в мобильном приложении iumrah.", locale)}</p>
    {booking.pendingIdentitySync || booking.pendingQuoteProof || booking.contactVerificationPending ? <p role="status">{({ru:"Бронь сохранена. Номер и контакт ещё синхронизируются. Откройте бронирования для повторной синхронизации.",en:"Booking saved. Number and contact are still syncing. Open bookings to retry.",uz:"Bron saqlandi. Raqam va kontakt sinxronlanmoqda. Qayta urinish uchun bronlarni oching.","uz-Cyrl":"Брон сақланди. Рақам ва контакт синхронланмоқда. Қайта уриниш учун бронларни очинг.",tr:"Rezervasyon kaydedildi. Numara ve iletişim eşitleniyor. Tekrar denemek için rezervasyonları açın.",id:"Pemesanan disimpan. Nomor dan kontak masih disinkronkan. Buka pemesanan untuk mencoba lagi.",ms:"Tempahan disimpan. Nombor dan hubungan sedang disegerakkan. Buka tempahan untuk mencuba lagi."})[locale]}</p> : null}
    {telegramFailed ? <p role="status" style={{ padding: 15, borderRadius: 14, background: "#fff1db", color: "#88541a" }}>{({ ru: "Бронь создана, но Telegram не подтвердил доставку. Откройте бронирование и подключите Telegram повторно.", uz: "Bron yaratildi, ammo Telegram xabar yetkazilganini tasdiqlamadi. Bronni ochib qayta ulang.", "uz-Cyrl": "Брон яратилди, аммо Telegram хабар етказилганини тасдиқламади. Бронни очиб қайта уланг.", en: "Booking created, but Telegram delivery was not confirmed. Open the booking to reconnect.", tr: "Rezervasyon oluşturuldu, ancak Telegram mesajın ulaştığını doğrulamadı. Yeniden bağlanmak için rezervasyonu açın.", id: "Pemesanan dibuat, tetapi pengiriman pesan Telegram belum dikonfirmasi. Buka pemesanan untuk menghubungkan kembali.", ms: "Tempahan dibuat, tetapi penghantaran mesej Telegram belum disahkan. Buka tempahan untuk menyambung semula." })[locale]}</p> : null}

    {booking.availabilityDeadlineAt && (!booking.status || booking.status.toLowerCase() === "availability_check") ? <div className={styles.availabilityTimer}>
      <span>{localizeGeneratorText("ПРОВЕРКА НАЛИЧИЯ", locale)}</span>
      <strong>{localizeGeneratorText(countdown, locale)}</strong>
      <p>{localizeGeneratorText("После проверки наличия iumrah обновит статус рейсов, отелей и остальных компонентов бронирования.", locale)}</p>
    </div> : null}

    <section className={styles.bookingReferenceCard}>
      <div className={styles.bookingReferenceTop}>
        <div><span>{localizeGeneratorText("НОМЕР БРОНИРОВАНИЯ", locale)}</span><strong>{localizeGeneratorText(reference, locale)}</strong></div>
        <button type="button" disabled={reference === "—"} onClick={() => void copyBookingReference()} aria-label={localizeGeneratorText("Скопировать номер бронирования", locale)}><Cupertino name={copied ? "checkmark" : "doc_on_doc"} size={19} />{localizeGeneratorText(copied ? localizeGeneratorText("Скопировано", locale) : localizeGeneratorText("Копировать", locale), locale)}</button>
      </div>
      <p>{localizeGeneratorText("Сохраните этот номер. В мобильном приложении вставьте его в разделе подключения бронирования, затем войдите или зарегистрируйте email — существующий iumrah ID будет связан с вашим единым аккаунтом.", locale)}</p>
      <div className={styles.bookingReferenceMeta}>
        <span>Web ID <b>{localizeGeneratorText(booking.id, locale)}</b></span>
        {localizeGeneratorText(iumrahID ? <span>iumrah ID <b>{localizeGeneratorText(iumrahID, locale)}</b></span> : null, locale)}
      </div>
    </section>

    <section className={styles.mobileContinueCard}>
      <div className={styles.mobileContinueHead}>
        <Image src="/iumrah/booking-app-icon.png" alt="iumrah" width={132} height={132} className={styles.mobileAppIcon} priority />
        <div><span>{localizeGeneratorText("ПРОДОЛЖИТЬ В ПРИЛОЖЕНИИ", locale)}</span><h2>{localizeGeneratorText("Вся поездка — всегда с вами", locale)}</h2><p>{localizeGeneratorText("В приложении удобнее получать обновления и хранить всё, что относится к вашей Umrah.", locale)}</p></div>
      </div>
      <div className={styles.mobileBenefits}>
        <span><Cupertino name="bell_fill" size={17} /> {localizeGeneratorText(" Статусы бронирования и уведомления", locale)}</span>
        <span><Cupertino name="airplane" size={17} /> {localizeGeneratorText(" Изменения и статусы авиарейсов", locale)}</span>
        <span><Cupertino name="doc_text_fill" size={17} /> {localizeGeneratorText(" Документы и номера подтверждений", locale)}</span>
        <span><Cupertino name="person_crop_circle_fill" size={17} /> {localizeGeneratorText(" Активация iumrah ID и единого аккаунта", locale)}</span>
      </div>
      <div className={styles.mobileSteps}>
        <span><b>1</b><em>{localizeGeneratorText("Установите iumrah", locale)}</em></span>
        <span><b>2</b><em>{localizeGeneratorText("Выберите «У меня есть бронирование»", locale)}</em></span>
        <span><b>3</b><em>{localizeGeneratorText("Вставьте номер ", locale)}{localizeGeneratorText(reference, locale)}</em></span>
      </div>
      <div className={styles.storeActions}>
        <a href={APP_STORE_URL} target="_blank" rel="noreferrer" className={styles.appStoreButton}><span className={styles.appleMark}></span><span><small>{localizeGeneratorText("Загрузить в", locale)}</small><strong>App Store</strong></span></a>
        <button type="button" className={styles.googlePlayButton} disabled><Cupertino name="play_fill" size={18} /><span><small>Google Play</small><strong>{comingSoon}</strong></span></button>
      </div>
    </section>

    <div className={styles.celebrationActions}>
      <button type="button" className={styles.celebrationPrimary} onClick={onOpen}>{localizeGeneratorText("Открыть бронирование ", locale)}<Cupertino name="arrow_right" size={16} /></button>
      <button type="button" className={styles.celebrationHome} onClick={onHome}><Cupertino name="house_fill" size={15} /> {localizeGeneratorText(" На главную", locale)}</button>
    </div>

    {localizeGeneratorText(copied ? <div className={styles.copyToast} role="status"><span><Cupertino name="checkmark_circle_fill" size={18} /></span><div><strong>{localizeGeneratorText("Номер бронирования скопирован", locale)}</strong><small>{localizeGeneratorText("Вставьте этот номер брони в мобильном приложении iumrah.", locale)}</small></div></div> : null, locale)}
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
  const focusedOption = useMemo(() => comparisons[focusedTier] ?? (focusedTier === currentTier ? { tier: currentTier, quote: draft.quote, hotels: { makkahHotel: draft.makkahHotel, madinahHotel: draft.madinahHotel, makkahRoomId: draft.makkahRoomId, madinahRoomId: draft.madinahRoomId } } : undefined), [comparisons, focusedTier, currentTier, draft.quote, draft.makkahHotel, draft.madinahHotel, draft.makkahRoomId, draft.madinahRoomId]);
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

  async function createBooking(profile: BookingContactProfile, telegramConsentTicket: string, proof: ContactProof) {
    if (submitting || bookingSubmitLock.current) return;
    bookingSubmitLock.current = true;
    setSubmitting(true);
    setBookingError("");
    try {
      if (draft.quote.bookingAllowed === false || !draft.quote.quoteId?.startsWith("server-") || !draft.quote.quoteProof?.trim()) throw new Error("AUTHORITATIVE_QUOTE_REQUIRED");
      const response = await fetch("/api/bookings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...bookingPayload(draft, profile, locale), telegramConsentTicket }) });
      const result = await response.json() as { booking?: { id?: string }; accessToken?: string; error?: string; telegramNotification?: string; telegramConsentExpired?: boolean };
      const id = result.booking?.id ?? "";
      const accessToken = result.accessToken ?? "";
      if (!response.ok || !id || !accessToken) throw new Error(result.error || "BOOKING_CREATE_FAILED");
      setTelegramNoticeFailed(Boolean(telegramConsentTicket && (result.telegramConsentExpired || result.telegramNotification !== "sent")));
      const safeDraft: StoredWebBooking["draft"] = { ...draft, quote: { totalPackagePrice: draft.quote.totalPackagePrice, pricePerPerson: draft.quote.pricePerPerson, currency: draft.quote.currency, isEstimated: draft.quote.isEstimated, quoteId: draft.quote.quoteId } };
      const pending: StoredWebBooking = { id, accessToken, createdAt: new Date().toISOString(), draft: safeDraft, profile, generatorTrace: buildGeneratorTrace(draft), pendingQuoteProof: draft.quote.quoteProof, pendingIdentitySync: true, pendingContact: { channel: proof.channel, verificationToken: proof.verificationToken, locale: proof.locale, expiresAt: proof.expiresAt } };
      saveBooking(pending);
      clearPackageDraft();
      setProfileOpen(false);
      setCreatedBooking(pending);
      try {
        const reconciled = await reconcileStoredBooking(pending, true);
        setCreatedBooking(reconciled.booking);
      } catch {
        // The booking itself is already saved; reconciliation can retry later from /booking.
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      // Server diagnostics must never appear untranslated (or expose internals).
      setBookingError(localizeGeneratorText("Не удалось создать бронирование. Проверьте соединение и попробуйте ещё раз.", locale));
    } finally { bookingSubmitLock.current = false; setSubmitting(false); }
  }

  if (createdBooking) return <BookingCelebration booking={createdBooking} telegramFailed={telegramNoticeFailed} onOpen={() => router.push("/booking")} onHome={() => router.push("/")} />;

  return <div className={styles.finalPage}>
    <header className={styles.finalHeader}>
      <span className={styles.readySeal}><Cupertino name="checkmark" size={22} /></span>
      <span className={styles.eyebrow}>{localizeGeneratorText("ПАКЕТ ГОТОВ", locale)}</span>
      <h1>{localizeGeneratorText("Ваша приватная Umrah собрана.", locale)}</h1>
      <p>{localizeGeneratorText("Все компоненты проверены сервером. Сравните уровни поездки и закрепите выбранный пакет бронированием.", locale)}</p>
    </header>

    <section className={styles.tierSection}>
      <div className={styles.sectionHeading}><h2>{localizeGeneratorText("Уровень поездки", locale)}</h2><span>{localizeGeneratorText("Свайпните для сравнения", locale)}</span></div>
      <div className={styles.carouselBleed}>
        <div className={styles.tierCarousel} ref={carouselRef} onScroll={focusFromScroll}>
          {localizeGeneratorText((["economy", "standard", "comfort", "luxury"] as PackageTier[]).map((tier) => {
            const meta = tierMeta[tier];
            const option = comparisons[tier] ?? (tier === currentTier ? { tier, quote: draft.quote, hotels: { makkahHotel: draft.makkahHotel, madinahHotel: draft.madinahHotel, makkahRoomId: draft.makkahRoomId, madinahRoomId: draft.madinahRoomId } } : undefined);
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
      <div className={styles.tierIndicator}>{(["economy", "standard", "comfort", "luxury"] as PackageTier[]).map((tier) => <button key={tier} type="button" data-active={tier === focusedTier ? "true" : "false"} onClick={() => scrollToTier(tier)}>{localizeGeneratorText(tierMeta[tier].title, locale)}</button>)}</div>
      <div className={styles.fixedFlightNote}><Cupertino name="airplane" size={14} /> {localizeGeneratorText(" Выбранный авиабилет и даты не меняются при сравнении", locale)}</div>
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

    <section className={styles.supportCard}>
      <h2>{localizeGeneratorText("Важные пояснения по поездке", locale)}</h2><p>{localizeGeneratorText("Если хотите заранее понять детали, откройте пояснения по визе, iumrah Care и iumrah Guide.", locale)}</p>
      <div className={styles.supportButtons}>
        <button type="button" onClick={() => setSheet("visa")}><span><Cupertino name="doc_text_fill" size={16} /></span><p><strong>{localizeGeneratorText("Виза для поездки", locale)}</strong><small>{localizeGeneratorText("Срок действия, въезд и что именно входит в Ваш пакет.", locale)}</small></p><Cupertino name="arrow_up_right" size={14} /></button>
        <button type="button" onClick={() => setSheet("care")}><span><Cupertino name="heart_fill" size={16} /></span><p><strong>iumrah Care</strong><small>{localizeGeneratorText("Как работает дополнительная поддержка по Вашей поездке.", locale)}</small></p><Cupertino name="arrow_up_right" size={14} /></button>
        <button type="button" onClick={() => setSheet("guide")}><span><Cupertino name="person_2_fill" size={16} /></span><p><strong>iumrah Guide</strong><small>{localizeGeneratorText("Что включает персональное сопровождение по маршруту.", locale)}</small></p><Cupertino name="arrow_up_right" size={14} /></button>
      </div>
    </section>

    <section className={styles.includedCard}>
      <h2>{localizeGeneratorText("Включено в пакет", locale)}</h2>
      <ServiceRow icon="airplane" title={localizeGeneratorText("Перелёт туда", locale)} subtitle={`${draft.journey.outbound.airline} · ${draft.journey.outbound.flight_number}`} expanded={expanded === "outbound"} onToggle={() => setExpanded(expanded === "outbound" ? null : "outbound")}>
        <FlightDetail leg={draft.journey.outbound} />
      </ServiceRow>
      <ServiceRow icon="building_2_fill" title={localizeGeneratorText("Отель в Мекке", locale)} subtitle={draft.makkahHotel.name} expanded={expanded === "makkah"} onToggle={() => setExpanded(expanded === "makkah" ? null : "makkah")}><HotelDetail hotel={draft.makkahHotel} city="Makkah" room={roomName(draft.makkahHotel, draft.makkahRoomId, locale)} /></ServiceRow>
      {localizeGeneratorText(draft.stay.madinahNights > 0 ? <ServiceRow icon="building_2_fill" title={localizeGeneratorText("Отель в Медине", locale)} subtitle={draft.madinahHotel.name} expanded={expanded === "madinah"} onToggle={() => setExpanded(expanded === "madinah" ? null : "madinah")}><HotelDetail hotel={draft.madinahHotel} city="Madinah" room={roomName(draft.madinahHotel, draft.madinahRoomId, locale)} /></ServiceRow> : null, locale)}
      <ServiceRow icon="airplane" title={localizeGeneratorText("Перелёт обратно", locale)} subtitle={`${draft.journey.inbound.airline} · ${draft.journey.inbound.flight_number}`} expanded={expanded === "return"} onToggle={() => setExpanded(expanded === "return" ? null : "return")}><FlightDetail leg={draft.journey.inbound} /></ServiceRow>
      <ServiceRow icon="car_fill" title={localizeGeneratorText("Полный трансфер", locale)} subtitle={currentVehicle.name} expanded={expanded === "transfer"} onToggle={() => setExpanded(expanded === "transfer" ? null : "transfer")}><TransferDetail vehicle={currentVehicle} journey={draft.journey} includesMadinah={draft.stay.madinahNights > 0} train={draft.haramainEnabled} /></ServiceRow>
      {localizeGeneratorText(draft.haramainEnabled ? <ServiceRow icon="train_style_one" title="Haramain High Speed Railway" subtitle={generatorTemplate(locale)`Мекка ↔ Медина · ${localizeGeneratorText(draft.haramainFareClass === "business" ? "Business" : "Standard", locale)} · ${draft.haramainTicketCount} бил.`} expanded={expanded === "haramain"} onToggle={() => setExpanded(expanded === "haramain" ? null : "haramain")}><HaramainDetail count={draft.haramainTicketCount} fare={draft.haramainFareClass} /></ServiceRow> : null, locale)}
      <StaticService icon="location_fill" title={localizeGeneratorText("Зиярат · Мекка", locale)} />
      {localizeGeneratorText(draft.stay.madinahNights > 0 ? <StaticService icon="location_fill" title={localizeGeneratorText("Зиярат · Медина", locale)} /> : null, locale)}
      <StaticService icon="heart_fill" title="iumrah Care" />
      <StaticService icon="person_2_fill" title="iumrah Guide" />
      <ServiceRow icon="doc_text_fill" title={localizeGeneratorText("Виза", locale)} subtitle={localizeGeneratorText("Включено", locale)} expanded={expanded === "visa"} onToggle={() => setExpanded(expanded === "visa" ? null : "visa")}><VisaDetail /></ServiceRow>
      <ServiceRow icon="leaf_arrow_circlepath" title={localizeGeneratorText("Питание", locale)} subtitle={mealSummary} expanded={expanded === "meals"} onToggle={() => setExpanded(expanded === "meals" ? null : "meals")}><MealsDetail meals={draft.meals} tier={currentTier} includesMadinah={draft.stay.madinahNights > 0} /></ServiceRow>
      <div className={styles.staticService}><span className={styles.checkCircle}><Cupertino name="checkmark" size={11} /></span><Image src="/iumrah/umrah-mobile-logo.png" alt="iumrah Mobile" width={38} height={30} /><p><strong>iumrah Mobile eSIM</strong><small>{localizeGeneratorText("Включено", locale)}</small></p></div>
    </section>

    <button type="button" className={styles.refundCard} onClick={() => setSheet("refund")}><span><Cupertino name="arrow_uturn_left_circle_fill" size={19} /></span><p><strong>{localizeGeneratorText("Возврат Umrah-пакета", locale)}</strong><small>{localizeGeneratorText("Каждый компонент рассчитывается отдельно по своим условиям.", locale)}</small></p><Cupertino name="chevron_right" size={15} /></button>

    <section className={styles.paymentNotice}><span><Cupertino name="wrench_fill" size={18} /></span><div><small>{localizeGeneratorText("ПЕРВЫЕ 35 ДНЕЙ ЗАПУСКА", locale)}</small><h2>{localizeGeneratorText("Временная ручная оплата", locale)}</h2><p>{localizeGeneratorText("Платёжный провайдер проходит серверное подключение и будет включён в следующем обновлении. Пока оплата выполняется вручную только по реквизитам внутри Вашего бронирования.", locale)}</p><div className={styles.paymentChips}><span><Cupertino name="doc_text_fill" size={12} /> {localizeGeneratorText(" Инвойс", locale)}</span><span><Cupertino name="checkmark_seal_fill" size={12} /> {localizeGeneratorText(" Чек", locale)}</span></div><button type="button" onClick={() => setSheet("payment")}>{localizeGeneratorText("Как защищена ручная оплата ", locale)}<Cupertino name="chevron_right" size={12} /></button></div></section>

    <section className={styles.careCard}><Image src="/iumrah/care-price-support.jpeg" alt="iumrah Care" width={1200} height={650} className={styles.careImage} /><div><span><Cupertino name="heart_fill" size={12} /> iumrah Care</span><h2>{localizeGeneratorText("Мы проверим баланс цены и маршрута", locale)}</h2><p>{localizeGeneratorText("Если текущая цена выше ожидаемой или даты гибкие, специалисты iumrah Care дополнительно проверят более удобные прямые рейсы, логичное распределение ночей и отели ближе к ключевым местам — без потери качества поездки.", locale)}</p><button type="button" onClick={() => setSheet("care")}>{localizeGeneratorText("Как это работает ", locale)}<Cupertino name="arrow_up_right" size={14} /></button></div></section>

    <section className={styles.notificationCard}><span><Cupertino name={notificationAllowed ? "bell_fill" : "bell"} size={19} /></span><div><strong>{localizeGeneratorText("Уведомления по бронированию", locale)}</strong><p>{localizeGeneratorText(notificationAllowed ? localizeGeneratorText("Уведомления разрешены. iumrah сможет сообщить об изменении статуса поездки.", locale) : localizeGeneratorText("Разрешите уведомления, чтобы не пропустить подтверждение наличия и изменения по поездке.", locale), locale)}</p></div>{localizeGeneratorText(!notificationAllowed ? <button type="button" onClick={() => void requestNotifications()}><Cupertino name="arrow_up_right" size={14} /></button> : null, locale)}</section>

    {localizeGeneratorText(bookingError ? <div className={styles.error}>{localizeGeneratorText(bookingError, locale)}</div> : null, locale)}

    {localizeGeneratorText(focusedTier === currentTier ? <button type="button" className={styles.primaryAction} onClick={() => setProfileOpen(true)} disabled={submitting}><span>{localizeGeneratorText(submitting ? localizeGeneratorText("Создаём бронирование…", locale) : localizeGeneratorText("Продолжить бронирование", locale), locale)}</span><Cupertino name="arrow_right" size={15} /></button> : focusedOption ? <button type="button" className={styles.primaryAction} onClick={() => applyComparison(focusedOption)}><span>{localizeGeneratorText("Выбрать ", locale)}{localizeGeneratorText(tierMeta[focusedTier].title, locale)}{localizeGeneratorText(focusedOption.quote ? ` · ${focusedOption.quote.totalPackagePrice >= currentQuote.totalPackagePrice ? "+" : "−"}${formatMoney(Math.abs(focusedOption.quote.totalPackagePrice - currentQuote.totalPackagePrice), focusedOption.quote.currency)}` : "", locale)}</span><Cupertino name="arrow_right" size={15} /></button> : null, locale)}

    {localizeGeneratorText(sheet ? <PackageSheet kind={sheet} onClose={() => setSheet(null)} /> : null, locale)}
    {localizeGeneratorText(profileOpen ? <ProfileSheet busy={submitting} onClose={() => setProfileOpen(false)} onContinue={(profile, ticket, proof) => void createBooking(profile, ticket, proof)} /> : null, locale)}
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
  return <div className={styles.transferDetail}><div className={styles.transferVisual}><Image src={vehicle.asset} alt={vehicle.name} width={700} height={430} /></div><div className={styles.transferIdentity}><span><strong>{localizeGeneratorText(vehicle.name, locale)}</strong><small>{localizeGeneratorText(vehicle.label, locale)}</small></span><em><Cupertino name="person_2_fill" size={13} /> {localizeGeneratorText(vehicle.people, locale)}</em></div><div className={styles.routeStrip}><span><Cupertino name="airplane" size={14} />{localizeGeneratorText(journey.outbound.destination, locale)}</span><i /> <span><Cupertino name="building_2_fill" size={14} />Makkah</span>{localizeGeneratorText(includesMadinah ? <><i /><span><Cupertino name={train ? "train_style_one" : "car_fill"} size={14} />{localizeGeneratorText(train ? "Train" : "Intercity", locale)}</span><i /><span><Cupertino name="building_2_fill" size={14} />Madinah</span></> : null, locale)}<i /><span><Cupertino name="airplane" size={14} />{localizeGeneratorText(journey.inbound.destination, locale)}</span></div></div>;
}

function HaramainDetail({ count, fare }: { count: number; fare: "economy" | "business" }) {
  const { locale } = useSiteLocale();
  return <div className={styles.haramainDetail}><div className={styles.haramainGallery}>{localizeGeneratorText(["/iumrah/haramain-hero.jpg", "/iumrah/haramain-gallery-station.jpg", "/iumrah/haramain-gallery-interior.jpg", "/iumrah/haramain-gallery-train.png"].map((src) => <Image key={src} src={src} alt="" width={420} height={250} />), locale)}</div><div className={styles.detailChips}><span><Cupertino name="speedometer" size={13} />300 km/h</span><span><Cupertino name="clock_fill" size={13} />{localizeGeneratorText("≈ 2ч 20м", locale)}</span><span><Cupertino name="wifi" size={13} />Wi‑Fi</span></div><div className={styles.trainCost}><span><strong>{localizeGeneratorText(fare === "business" ? "Business" : "Standard", locale)}</strong><small>{localizeGeneratorText(count, locale)} × ${localizeGeneratorText(fare === "business" ? 200 : 150, locale)}</small></span><b>+${localizeGeneratorText(count * (fare === "business" ? 200 : 150), locale)}</b></div></div>;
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
