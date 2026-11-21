"use client";

import { localizeCopy } from "@/lib/web-locale-bridge";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { LegacySiteLocale, SiteLocale } from "@/lib/site-i18n";
import {buildGeneratorTrace,
  guestRequestID, validGuestContact, normalizeGuestPhone,
  clearPackageDraft,
  formatMoney,
  formatTripDate,
  hotelStarsForTier,
  loadBooking,
  loadPackageDraft,
  reconcileStoredBooking,
  saveBooking,
  type BookingContactProfile,
  type StoredWebBooking,
  type WebPackageDraft,
  quoteReadyForBooking } from "@/lib/web-package";
import styles from "./BookingClient.module.css";
import { BookingAppContinuation } from "./BookingAppContinuation";
import { GuestBookingAccess } from "./GuestBookingAccess";
import { TripActions } from "./TripActions";
import { BookingServerHistory } from "./BookingServerHistory";
import { BookingSchedulePanel } from "./BookingSchedulePanel";
import tabStyles from "./BookingSectionTabs.module.css";
import { guestCopy } from "@/lib/guest-booking-copy";
import { BookingCreatedExperience } from "@/components/booking/BookingCreatedExperience";
import { prepareBookingCreatedSound } from "@/lib/booking-created-experience";
import { TelegramConsentControl } from "@/components/telegram/TelegramConsentControl";

type Copy = {
  kicker: string; titleA: string; titleB: string; subtitle: string; packageLabel: string; pilgrims: string; pilgrim: string;
  serverVerified: string; total: string; perPerson: string; outbound: string; inbound: string; makkah: string; madinah: string; nights: string; room: string;
  paymentTitle: string; paymentKicker: string; paymentBody: string; invoice: string; receipt: string; paymentProtection: string; paymentProtectionBody: string;
  refundTitle: string; refundBody: string; nextTitle: string; next: string[]; tripTitle: string; tripSubtitle: string;
  flights: string; hotels: string; transfer: string; meals: string; care: string; travelers: string; included: string; notIncluded: string;
  cta: string; ctaLoading: string; legal: string; profileTitle: string; profileBody: string; profileSection: string; firstName: string; lastName: string; phone: string; telegram: string; whatsapp: string; save: string; close: string;
  emptyKicker: string; emptyTitle: string; emptyBody: string; buildTrip: string; successKicker: string; successTitle: string; successBody: string; newPackage: string; booking: string; syncing: string;
  createError: string; syncWarning: string; bookingId: string; flightFare: string; hotelFare: string; transferRefund: string; servicesRefund: string;
};

const COPY: Record<LegacySiteLocale, Copy> = {
  ru: {
    kicker: "ИТОГОВАЯ ПРОВЕРКА · IUMRAH", titleA: "Проверим", titleB: "Вашу поездку.", subtitle: "Перед подтверждением iumrah ещё раз проверит доступность выбранного отеля и перелётов.", packageLabel: "ПАКЕТ УМРЫ", pilgrims: "паломников", pilgrim: "паломник",
    serverVerified: "Проверено сервером", total: "Итого за пакет", perPerson: "на человека", outbound: "Туда", inbound: "Обратно", makkah: "Мекка", madinah: "Медина", nights: "ноч.", room: "Номер",
    paymentTitle: "Временная ручная оплата", paymentKicker: "ПЕРВЫЕ 35 ДНЕЙ ЗАПУСКА", paymentBody: "Платёжный провайдер проходит серверное подключение и будет включён в следующем обновлении. Пока оплата выполняется вручную только по реквизитам внутри Вашего бронирования.", invoice: "Инвойс", receipt: "Чек", paymentProtection: "Как защищена ручная оплата", paymentProtectionBody: "Реквизиты и сумма отображаются только внутри созданного бронирования. Инвойс и подтверждение платежа сохраняются вместе с поездкой и доступны iumrah Care.",
    refundTitle: "Возврат по Umrah-пакету", refundBody: "Условия по каждому компоненту", nextTitle: "Что произойдёт дальше", next: ["Поездка получит защищённый номер", "Начнётся проверка доступности", "Статус появится во вкладке «Бронирование»", "Чат iumrah Care будет связан с этой поездкой"], tripTitle: "Вся поездка перед Вами", tripSubtitle: "Это именно та конфигурация, которая будет записана в бронирование.",
    flights: "Прямые рейсы", hotels: "Отели", transfer: "Приватный трансфер", meals: "Питание", care: "iumrah Care", travelers: "Паломники", included: "Включено", notIncluded: "Не выбрано",
    cta: "Проверить и создать бронирование", ctaLoading: "Создаём бронирование…", legal: "Оплата и паспортные данные оформляются отдельным защищённым этапом после создания бронирования.", profileTitle: "Данные паломника", profileBody: "Перед бронированием добавьте имя, фамилию и хотя бы один контакт, чтобы поддержка видела, кто именно оформляет поездку.", profileSection: "Профиль", firstName: "Имя", lastName: "Фамилия", phone: "Телефон", telegram: "Telegram", whatsapp: "WhatsApp", save: "Сохранить", close: "Закрыть",
    emptyKicker: "IUMRAH · БРОНИРОВАНИЕ", emptyTitle: "Здесь появится Ваша поездка.", emptyBody: "Сначала соберите пакет с прямыми рейсами. Затем здесь можно проверить его и создать бронирование.", buildTrip: "Собрать Умру", successKicker: "ПОЕЗДКА СОЗДАНА", successTitle: "Бронь закреплена.", successBody: "iumrah проверяет доступность. Статус поездки и чат поддержки уже связаны с этим бронированием.", newPackage: "Новый пакет", booking: "Бронь", syncing: "Синхронизируем защищённый отчёт…",
    createError: "Не удалось создать бронирование. Проверьте соединение и попробуйте ещё раз.", syncWarning: "Бронь сохранена. Синхронизация отчёта продолжится автоматически.", bookingId: "Номер бронирования", flightFare: "Авиабилеты — по правилам выбранного тарифа авиакомпании.", hotelFare: "Отели — по условиям выбранного тарифа номера.", transferRefund: "Трансфер — полный возврат при отмене минимум за 120 часов; позже применяется сбор.", servicesRefund: "Неиспользованные iumrah Services возвращаются до начала соответствующей услуги.",
  },
  en: {
    kicker: "FINAL REVIEW · IUMRAH", titleA: "Let’s verify", titleB: "your trip.", subtitle: "Before confirmation, iumrah checks availability for your selected hotel and flights one more time.", packageLabel: "UMRAH PACKAGE", pilgrims: "pilgrims", pilgrim: "pilgrim",
    serverVerified: "Server verified", total: "Package total", perPerson: "per person", outbound: "Outbound", inbound: "Return", makkah: "Makkah", madinah: "Madinah", nights: "nights", room: "Room",
    paymentTitle: "Temporary manual payment", paymentKicker: "FIRST 35 DAYS AFTER LAUNCH", paymentBody: "The payment provider is undergoing server integration and will be enabled in the next update. Until then, payment is made manually only using the details inside your booking.", invoice: "Invoice", receipt: "Receipt", paymentProtection: "How manual payment is protected", paymentProtectionBody: "Payment details and the exact amount are shown only inside the created booking. The invoice and receipt stay attached to the trip and visible to iumrah Care.",
    refundTitle: "Umrah package refunds", refundBody: "Terms vary by component", nextTitle: "What happens next", next: ["Your trip gets a protected booking ID", "Availability checking starts", "Status appears in Booking", "iumrah Care chat links to this trip"], tripTitle: "Your complete trip", tripSubtitle: "This exact configuration will be written into the booking.",
    flights: "Direct flights", hotels: "Hotels", transfer: "Private transfer", meals: "Meals", care: "iumrah Care", travelers: "Pilgrims", included: "Included", notIncluded: "Not selected",
    cta: "Review and create booking", ctaLoading: "Creating booking…", legal: "Payment and passport details are handled in a separate secure step after the booking is created.", profileTitle: "Pilgrim details", profileBody: "Before booking, please add your first name, last name and at least one contact so support can recognize the pilgrim.", profileSection: "Profile", firstName: "First name", lastName: "Last name", phone: "Phone number", telegram: "Telegram", whatsapp: "WhatsApp", save: "Save", close: "Close",
    emptyKicker: "IUMRAH BOOKING", emptyTitle: "Your trip will appear here.", emptyBody: "Build a package with direct flights first. Then you can review it here and create the booking.", buildTrip: "Build Umrah", successKicker: "TRIP CREATED", successTitle: "Booking secured.", successBody: "iumrah is checking availability. Your trip status and support chat are now linked to this booking.", newPackage: "New package", booking: "Booking", syncing: "Syncing protected booking report…",
    createError: "Could not create the booking. Check your connection and try again.", syncWarning: "Booking saved. Report synchronization will continue automatically.", bookingId: "Booking ID", flightFare: "Flights follow the rules of the selected airline fare.", hotelFare: "Hotels follow the selected room-rate terms.", transferRefund: "Transfer is fully refundable at least 120 hours before pickup; a fee applies later.", servicesRefund: "Unused iumrah Services are refundable before the relevant service starts.",
  },
  uz: {
    kicker: "YAKUNIY TEKSHIRUV · IUMRAH", titleA: "Safaringizni", titleB: "tekshiramiz.", subtitle: "Tasdiqlashdan oldin iumrah tanlangan mehmonxona va parvozlar mavjudligini yana bir bor tekshiradi.", packageLabel: "UMRA PAKETI", pilgrims: "ziyoratchi", pilgrim: "ziyoratchi",
    serverVerified: "Serverda tekshirildi", total: "Paket jami", perPerson: "bir kishiga", outbound: "Borish", inbound: "Qaytish", makkah: "Makka", madinah: "Madina", nights: "tun", room: "Xona",
    paymentTitle: "Vaqtinchalik qo‘lda to‘lov", paymentKicker: "ISHGA TUSHGANDAN KEYINGI DASTLABKI 35 KUN", paymentBody: "To‘lov provayderi serverga ulanmoqda va keyingi yangilanishda yoqiladi. Hozircha to‘lov faqat broningiz ichidagi rekvizitlar bo‘yicha qo‘lda amalga oshiriladi.", invoice: "Invoice", receipt: "Chek", paymentProtection: "Qo‘lda to‘lov qanday himoyalanadi", paymentProtectionBody: "Rekvizitlar va aniq summa faqat yaratilgan bron ichida ko‘rsatiladi. Invoice va chek safarga biriktiriladi va iumrah Care uchun ko‘rinadi.",
    refundTitle: "Umra paketi qaytarilishi", refundBody: "Har bir komponent uchun alohida", nextTitle: "Keyin nima bo‘ladi", next: ["Safarga himoyalangan bron raqami beriladi", "Mavjudlik tekshiruvi boshlanadi", "Holat Bron bo‘limida paydo bo‘ladi", "iumrah Care chati shu safarga ulanadi"], tripTitle: "Butun safaringiz", tripSubtitle: "Aynan shu konfiguratsiya bron ichiga yoziladi.",
    flights: "To‘g‘ridan-to‘g‘ri reyslar", hotels: "Mehmonxonalar", transfer: "Shaxsiy transfer", meals: "Ovqatlanish", care: "iumrah Care", travelers: "Ziyoratchilar", included: "Kiritilgan", notIncluded: "Tanlanmagan",
    cta: "Tekshirish va bron yaratish", ctaLoading: "Bron yaratilmoqda…", legal: "To‘lov va pasport ma’lumotlari bron yaratilgandan keyin alohida himoyalangan bosqichda rasmiylashtiriladi.", profileTitle: "Ziyoratchi ma’lumotlari", profileBody: "Bron qilishdan oldin ism, familiya va kamida bitta kontaktni kiriting, shunda yordam jamoasi ziyoratchini taniydi.", profileSection: "Profil", firstName: "Ism", lastName: "Familiya", phone: "Telefon", telegram: "Telegram", whatsapp: "WhatsApp", save: "Saqlash", close: "Yopish",
    emptyKicker: "IUMRAH · BRON QILISH", emptyTitle: "Safaringiz shu yerda paydo bo‘ladi.", emptyBody: "Avval to‘g‘ridan-to‘g‘ri reyslar bilan paket tuzing. Keyin uni shu yerda tekshirib bron yaratasiz.", buildTrip: "Umra tuzish", successKicker: "SAFAR YARATILDI", successTitle: "Bron saqlandi.", successBody: "iumrah mavjudlikni tekshirmoqda. Safar holati va yordam chati shu bronga ulandi.", newPackage: "Yangi paket", booking: "Bron", syncing: "Himoyalangan hisobot sinxronlanmoqda…",
    createError: "Bron yaratilmadi. Internet aloqasini tekshirib, yana urinib ko‘ring.", syncWarning: "Bron saqlandi. Hisobot sinxronlanishi avtomatik davom etadi.", bookingId: "Bron raqami", flightFare: "Reyslar tanlangan aviakompaniya tarifi qoidalariga bog‘liq.", hotelFare: "Mehmonxona tanlangan xona tarifi shartlariga bog‘liq.", transferRefund: "Transfer kamida 120 soat oldin bekor qilinsa to‘liq qaytariladi; keyin yig‘im qo‘llanadi.", servicesRefund: "Boshlanmagan iumrah Services qaytariladi.",
  },
  "uz-Cyrl": {
    kicker: "ЯКУНИЙ ТЕКШИРУВ · IUMRAH", titleA: "Сафарингизни", titleB: "текширамиз.", subtitle: "Тасдиқлашдан олдин iumrah танланган отель ва парвозлар мавжудлигини яна бир бор текширади.", packageLabel: "УМРА ПАКЕТИ", pilgrims: "зиёратчи", pilgrim: "зиёратчи",
    serverVerified: "Серверда текширилди", total: "Пакет жами", perPerson: "бир кишига", outbound: "Бориш", inbound: "Қайтиш", makkah: "Макка", madinah: "Мадина", nights: "тун", room: "Хона",
    paymentTitle: "Вақтинчалик қўлда тўлов", paymentKicker: "ИШГА ТУШГАНДАН КЕЙИНГИ ДАСТЛАБКИ 35 КУН", paymentBody: "Тўлов провайдери серверга уланмоқда ва кейинги янгиланишда ёқилади. Ҳозирча тўлов фақат брон ичидаги реквизитлар бўйича қўлда амалга оширилади.", invoice: "Invoice", receipt: "Чек", paymentProtection: "Қўлда тўлов қандай ҳимояланади", paymentProtectionBody: "Реквизитлар ва аниқ сумма фақат яратилган брон ичида кўрсатилади. Invoice ва чек сафарга бириктирилади ва iumrah Care учун кўринади.",
    refundTitle: "Умра пакети қайтарилиши", refundBody: "Ҳар бир компонент учун алоҳида", nextTitle: "Кейин нима бўлади", next: ["Сафарга ҳимояланган брон рақами берилади", "Мавжудлик текшируви бошланади", "Ҳолат Брон бўлимида пайдо бўлади", "iumrah Care чати шу сафарга уланади"], tripTitle: "Бутун сафарингиз", tripSubtitle: "Айнан шу конфигурация брон ичига ёзилади.",
    flights: "Тўғридан-тўғри рейслар", hotels: "Меҳмонхоналар", transfer: "Шахсий трансфер", meals: "Овқатланиш", care: "iumrah Care", travelers: "Зиёратчилар", included: "Киритилган", notIncluded: "Танланмаган",
    cta: "Текшириш ва брон яратиш", ctaLoading: "Брон яратилмоқда…", legal: "Тўлов ва паспорт маълумотлари брон яратилгандан кейин алоҳида ҳимояланган босқичда расмийлаштирилади.", profileTitle: "Зиёратчи маълумотлари", profileBody: "Брон қилишдан олдин исм, фамилия ва камида битта контактни киритинг, шунда ёрдам жамоаси зиёратчини танийди.", profileSection: "Шахсий маълумотлар", firstName: "Исм", lastName: "Фамилияси", phone: "Телефон рақами", telegram: "Telegram", whatsapp: "WhatsApp", save: "Сақлаш", close: "Ёпиш",
    emptyKicker: "IUMRAH · БРОН ҚИЛИШ", emptyTitle: "Сафарингиз шу ерда пайдо бўлади.", emptyBody: "Аввал тўғридан-тўғри рейслар билан пакет тузинг. Кейин уни шу ерда текшириб брон яратасиз.", buildTrip: "Умра тузиш", successKicker: "САФАР ЯРАТИЛДИ", successTitle: "Брон сақланди.", successBody: "iumrah мавжудликни текширмоқда. Сафар ҳолати ва ёрдам чати шу бронга уланди.", newPackage: "Янги пакет", booking: "Брон", syncing: "Ҳимояланган ҳисобот синхронланмоқда…",
    createError: "Брон яратилмади. Интернет алоқасини текшириб, яна уриниб кўринг.", syncWarning: "Брон сақланди. Ҳисобот синхронланиши автоматик давом этади.", bookingId: "Брон рақами", flightFare: "Рейслар танланган авиакомпания тарифи қоидаларига боғлиқ.", hotelFare: "Меҳмонхона танланган хона тарифи шартларига боғлиқ.", transferRefund: "Трансфер камида 120 соат олдин бекор қилинса тўлиқ қайтарилади; кейин йиғим қўлланади.", servicesRefund: "Бошланмаган iumrah Services қайтарилади.",
  },
};

const BOOKING_PAGE_COPY: Record<LegacySiteLocale, {
  detailsTitle: string;
  detailsBody: string;
  profileCardTitle: string;
  editProfile: string;
  saveSuccess: string;
  saveError: string;
  notProvided: string;
  profileHint: string;
  contactChannel: string;
}> = {
  ru: { detailsTitle: "Данные бронирования", detailsBody: "Профиль паломника прикреплён к этому бронированию и синхронизируется с базой iumrah.", profileCardTitle: "Профиль паломника", editProfile: "Редактировать данные", saveSuccess: "Данные обновлены и сохранены в базе.", saveError: "Не удалось обновить данные бронирования.", notProvided: "Не указано", profileHint: "Изменения сохраняются и в интерфейсе, и в базе бронирований.", contactChannel: "Контакты" },
  en: { detailsTitle: "Booking details", detailsBody: "The pilgrim profile is attached to this booking and synced with the iumrah database.", profileCardTitle: "Pilgrim profile", editProfile: "Edit details", saveSuccess: "Booking profile updated in the database.", saveError: "Could not update booking details.", notProvided: "Not provided", profileHint: "Changes are saved both in the interface and in the booking database.", contactChannel: "Contacts" },
  uz: { detailsTitle: "Bron ma’lumotlari", detailsBody: "Ziyoratchi profili ushbu bron bilan bog‘langan va iumrah bazasi bilan sinxronlanadi.", profileCardTitle: "Ziyoratchi profili", editProfile: "Ma’lumotlarni tahrirlash", saveSuccess: "Ma’lumotlar bazada saqlandi.", saveError: "Bron ma’lumotlarini yangilab bo‘lmadi.", notProvided: "Ko‘rsatilmagan", profileHint: "O‘zgarishlar interfeysda ham, bron bazasida ham saqlanadi.", contactChannel: "Kontaktlar" },
  "uz-Cyrl": { detailsTitle: "Брон маълумотлари", detailsBody: "Зиёратчи профили ушбу бронга бириктирилган ва iumrah базаси билан синхронланади.", profileCardTitle: "Зиёратчи профили", editProfile: "Маълумотларни таҳрирлаш", saveSuccess: "Маълумотлар базада сақланди.", saveError: "Брон маълумотларини янгилаб бўлмади.", notProvided: "Кўрсатилмаган", profileHint: "Ўзгаришлар интерфейсда ҳам, брон базасида ҳам сақланади.", contactChannel: "Контактлар" },
};

function bookingPayload(draft: WebPackageDraft, profile: BookingContactProfile, locale: SiteLocale) {
  const trace = buildGeneratorTrace(draft);
  const includesMadinah = draft.stay.madinahNights > 0;
  const flightName = [
    `${draft.journey.outbound.airline} ${draft.journey.outbound.flight_number}`.trim(),
    `${draft.journey.inbound.airline} ${draft.journey.inbound.flight_number}`.trim(),
  ].filter(Boolean).join(" / ");
  const includedServices = ["flight", "makkahHotel", "visa", "meals", "transfer", ...(draft.haramainEnabled ? ["haramainTrain"] : []), "accompaniment", "ziyaratMakkah", "care", "esim"];
  if (includesMadinah) includedServices.splice(2, 0, "madinahHotel");
  if (includesMadinah) includedServices.splice(includedServices.length - 2, 0, "ziyaratMadinah");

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
        hotelPreference: String(hotelStarsForTier(draft.tier)),
        includeMadinah: includesMadinah,
        travelers: draft.travelers,
      },
      route: {
        originCode: draft.originCode,
        outboundDestination: draft.journey.outbound.destination,
        returnOrigin: draft.journey.inbound.origin,
      },
      stay: {
        totalDays: draft.stay.totalDays,
        totalNights: draft.stay.totalNights,
        makkahCheckIn: draft.stay.makkahCheckIn,
        makkahCheckOut: draft.stay.makkahCheckOut,
        makkahNights: draft.stay.makkahNights,
        madinahCheckIn: includesMadinah ? draft.stay.madinahCheckIn : null,
        madinahCheckOut: includesMadinah ? draft.stay.madinahCheckOut : null,
        madinahNights: includesMadinah ? draft.stay.madinahNights : 0,
      },
      selection: {
        flightId: `${draft.journey.outboundOfferId}|${draft.journey.inboundOfferId}`,
        makkahHotelId: draft.makkahHotel.id,
        madinahHotelId: includesMadinah ? draft.madinahHotel.id : null,
        makkahRoomId: draft.makkahRoomId,
        madinahRoomId: includesMadinah ? draft.madinahRoomId : null,
      },
      customization: {
        accompaniment: true,
        guideMeetingPoint: "airport",
        ziyaratMakkah: true,
        ziyaratMadinah: includesMadinah,
        meals: true,
        esim: true,
      },
      includedServices,
      hotelNames: { makkah: draft.makkahHotel.name, ...(includesMadinah ? { madinah: draft.madinahHotel.name } : {}) },
      flight: flightName,
      generatorTrace: trace,
      pilgrimProfile: profile,
    },
  };
}


function roomName(hotel: WebPackageDraft["makkahHotel"], roomId: string | null) {
  if (!roomId) return null;
  return hotel.rooms.find((room) => room.id === roomId)?.name ?? null;
}

export function BookingClient() {
  const { locale } = useSiteLocale();
  const t = localizeCopy(COPY, locale, "booking");
  const bookingUi = localizeCopy(BOOKING_PAGE_COPY, locale, "bookingPage");
  const [draft, setDraft] = useState<WebPackageDraft | null>(null);
  const [stored, setStored] = useState<StoredWebBooking | null>(null);
  const [bookingTab, setBookingTab] = useState<"booking" | "status" | "package" | "schedule">("booking");
  const [celebrate, setCelebrate] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [telegram, setTelegram] = useState("");
  const [telegramConsentTicket, setTelegramConsentTicket] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const bookingSubmitLock = useRef(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [error, setError] = useState("");
  const [commitWarning, setCommitWarning] = useState("");
  const [profileStatus, setProfileStatus] = useState("");

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const currentDraft = loadPackageDraft();
      const currentBooking = loadBooking();
      setDraft(currentDraft);
      setStored(currentBooking);
      if (currentBooking?.profile) {
        setFirstName(currentBooking.profile.firstName || "");
        setLastName(currentBooking.profile.lastName || "");
        setPhone(currentBooking.profile.phone || "");
        setEmail(currentBooking.profile.email || "");
        setWhatsapp(currentBooking.profile.whatsapp || "");
        setTelegram(currentBooking.profile.telegram || "");
      }
      if (currentBooking && (currentBooking.pendingQuoteProof || currentBooking.pendingIdentitySync || currentBooking.pendingContact || currentBooking.contactVerificationPending || !currentBooking.pilgrimID)) {
        void reconcileStoredBooking(currentBooking).then((result) => {
          if (cancelled) return;
          setStored(result.booking);
          if (!result.commitOk || !result.syncOk) setCommitWarning(t.syncWarning);
        }).catch(() => { if (!cancelled) setCommitWarning(t.syncWarning); });
      }
    });
    return () => { cancelled = true; };
  }, [t.syncWarning]);

  const valid = validGuestContact(firstName,lastName,phone,email);

  async function submitBooking() {
    if (!draft || !validGuestContact(firstName,lastName,phone,email) || submitting || bookingSubmitLock.current) return;
    bookingSubmitLock.current = true;
    prepareBookingCreatedSound();
    setProfileOpen(false);
    setSubmitting(true);
    setError("");
    setCommitWarning("");
    setProfileStatus("");
    const profile: BookingContactProfile = { firstName: firstName.trim(), lastName: lastName.trim(), phone: normalizeGuestPhone(phone), email:email.trim().toLowerCase(), telegram: "", whatsapp: "" };

    try {
      if (!quoteReadyForBooking(draft)) throw new Error("AUTHORITATIVE_QUOTE_REQUIRED");
      const response = await fetch("/api/bookings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...bookingPayload(draft, profile, locale), telegramConsentTicket, guestRequestID:guestRequestID(draft.quote.quoteId) }) });
      const result = await response.json() as { booking?: { id?: string; createdAt?: string; status?: string; availabilityStartedAt?: string; availabilityDeadlineAt?: string }; accessToken?: string; error?: string; telegramNotification?: string; telegramConsentExpired?: boolean };
      const bookingId = result.booking?.id ?? "";
      const accessToken = result.accessToken ?? "";
      if (!response.ok || !bookingId || !accessToken) throw new Error(result.error || "BOOKING_CREATE_FAILED");

      const safeQuote = { totalPackagePrice: draft.quote.totalPackagePrice, pricePerPerson: draft.quote.pricePerPerson, currency: draft.quote.currency, isEstimated: draft.quote.isEstimated, quoteId: draft.quote.quoteId };
      const safeDraft: StoredWebBooking["draft"] = { ...draft, quote: safeQuote };
      const pending: StoredWebBooking = { id: bookingId, accessToken, createdAt: result.booking?.createdAt || new Date().toISOString(), status: result.booking?.status, availabilityStartedAt: result.booking?.availabilityStartedAt, availabilityDeadlineAt: result.booking?.availabilityDeadlineAt, draft: safeDraft, profile, generatorTrace: buildGeneratorTrace(draft), pendingQuoteProof: draft.quote.quoteProof, pendingIdentitySync: true, guestCheckout:true };
      saveBooking(pending);
      clearPackageDraft();
      // Keep the review screen busy until the existing saved booking is reconciled.
      // This avoids showing a finished seal before the one-time native animation.
      try {
        const reconciled = await reconcileStoredBooking(pending);
        setStored(reconciled.booking);
        setCelebrate(true);
        if (!reconciled.commitOk || !reconciled.syncOk) setCommitWarning(t.syncWarning);
      } catch {
        setStored(pending);
        setCommitWarning(t.syncWarning);
      }
      setDraft(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (telegramConsentTicket && (result.telegramConsentExpired || result.telegramNotification !== "sent")) {
        setCommitWarning(({ ru: "Бронирование создано, но Telegram не подтвердил доставку. Повторно разрешите уведомления ниже.", uz: "Bron yaratildi, lekin Telegram xabar yetkazilganini tasdiqlamadi. Quyida qayta ulang.", "uz-Cyrl": "Брон яратилди, лекин Telegram хабар етказилганини тасдиқламади. Қуйида қайта уланг.", en: "Booking created, but Telegram delivery was not confirmed. Reconnect below.", tr: "Rezervasyon oluşturuldu, ancak Telegram mesajın ulaştığını doğrulamadı. Aşağıdan yeniden bağlanın.", id: "Pemesanan dibuat, tetapi pengiriman pesan Telegram belum dikonfirmasi. Hubungkan kembali di bawah.", ms: "Tempahan dibuat, tetapi penghantaran mesej Telegram belum disahkan. Sambung semula di bawah." })[locale]);
      }
    } catch (failure) {
      // Never expose provider diagnostics or raw quote secrets to customers.
      // Nuitee offers expire after ten minutes; explain how to request fresh rates.
      if (failure instanceof Error && failure.message === "AUTHORITATIVE_QUOTE_REQUIRED") {
        setError(locale === "ru" ? "Подтверждение цены истекло или недействительно. Вернитесь в конфигуратор и обновите стоимость перед бронированием."
          : locale === "uz" ? "Tasdiqlangan narx eskirgan. Bron qilishdan oldin paket narxini qayta tekshiring."
          : locale === "uz-Cyrl" ? "Тасдиқланган нарх эскирган. Брон қилишдан олдин пакет нархини қайта текширинг."
          : "Your verified price has expired or is invalid. Return to the configurator to obtain a fresh quote before booking.");
      } else setError(t.createError);
    } finally {
      bookingSubmitLock.current = false;
      setSubmitting(false);
    }
  }

  async function saveProfileChanges() {
    if (!stored || !valid || savingProfile) return;
    setSavingProfile(true);
    setError("");
    setProfileStatus("");
    const profile: BookingContactProfile = { firstName: firstName.trim(), lastName: lastName.trim(), phone: phone.trim(), email:email.trim(), telegram: telegram.trim(), whatsapp: whatsapp.trim() };

    try {
      const response = await fetch(`/api/bookings/${stored.id}`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          "x-booking-token": stored.accessToken,
        },
        body: JSON.stringify({ profile }),
      });
      const result = await response.json() as { profile?: BookingContactProfile; error?: string };
      if (!response.ok) throw new Error(result.error || "BOOKING_UPDATE_FAILED");
      const nextStored = { ...stored, profile: result.profile ?? profile } satisfies StoredWebBooking;
      saveBooking(nextStored);
      setStored(nextStored);
      const reconciled = await reconcileStoredBooking(nextStored);
      setStored(reconciled.booking);
      setProfileStatus(bookingUi.saveSuccess);
      setProfileOpen(false);
    } catch {
      setError(bookingUi.saveError);
    } finally {
      setSavingProfile(false);
    }
  }

  if (!draft && !stored) {
    return <main className={styles.page}><GuestBookingAccess onSelect={b=>{setStored(b);setFirstName(b.profile?.firstName||"");setLastName(b.profile?.lastName||"");setPhone(b.profile?.phone||"");setEmail(b.profile?.email||"");}} /></main>;
  }

  if (stored && !draft) {
    const medinahIncluded = stored.draft.stay.madinahNights > 0;
    const profile = stored.profile ?? { firstName: firstName.trim(), lastName: lastName.trim(), phone: phone.trim(), email:email.trim(), telegram: telegram.trim(), whatsapp: whatsapp.trim() };
    const profileRows = [
      { icon: "person" as const, label: `${t.firstName} / ${t.lastName}`, value: [profile.firstName, profile.lastName].filter(Boolean).join(" ") || bookingUi.notProvided },
      { icon: "phone" as const, label: t.phone, value: profile.phone?.trim() || bookingUi.notProvided },
      { icon: "envelope" as const, label: guestCopy(locale)[0], value: profile.email?.trim() || bookingUi.notProvided },
    ];

    const tabLabels = ({ru:["Бронирование","Статус","Пакет","Расписание"],en:["Booking","Status","Package","Schedule"],uz:["Bronlash","Holat","Paket","Jadval"],"uz-Cyrl":["Бронлаш","Ҳолат","Пакет","Жадвал"],tr:["Rezervasyon","Durum","Paket","Program"],id:["Pemesanan","Status","Paket","Jadwal"],ms:["Tempahan","Status","Pakej","Jadual"]})[locale];
    const tabNames = ["booking","status","package","schedule"] as const;
    return <main className={styles.page}><div className={styles.container}>
      <nav role="tablist" aria-label="Iumrah booking" className={tabStyles.nav}>{tabNames.map((tab,i)=><button key={tab} type="button" role="tab" id={`booking-tab-${tab}`} aria-controls={`booking-panel-${tab}`} aria-selected={bookingTab===tab} onClick={()=>setBookingTab(tab)}>{tabLabels[i]}</button>)}</nav>
      {bookingTab==="booking"&&<div role="tabpanel" id="booking-panel-booking" aria-labelledby="booking-tab-booking" className={tabStyles.panel}><BookingCreatedExperience key={stored.id} booking={stored} celebrate={celebrate} warning={commitWarning} onOpen={() => { setBookingTab("status"); }} /><div id="booking-details"><TripActions key={stored.id} id={stored.id} token={stored.accessToken} initialStatus={stored.status} reference={stored.bookingDisplayNumber??undefined}/></div></div>}
      {bookingTab==="status"&&<div role="tabpanel" id="booking-panel-status" aria-labelledby="booking-tab-status" className={tabStyles.panel}><BookingServerHistory booking={stored} onChange={b=>{setStored(b);setFirstName(b.profile?.firstName||"");setLastName(b.profile?.lastName||"");setPhone(b.profile?.phone||"");setEmail(b.profile?.email||"");setCelebrate(false);}} /></div>}
      {bookingTab==="schedule"&&<div role="tabpanel" id="booking-panel-schedule" aria-labelledby="booking-tab-schedule" className={tabStyles.panel}><BookingSchedulePanel id={stored.id} token={stored.accessToken}/></div>}
      {bookingTab==="package"&&<div role="tabpanel" id="booking-panel-package" aria-labelledby="booking-tab-package" className={tabStyles.panel}><section className={styles.bookingDetailsSection}>
        <div className={styles.bookingDetailsHeader}>
          <div>
            <h2>{bookingUi.detailsTitle}</h2>
            <p>{bookingUi.detailsBody}</p>
          </div>
          <button type="button" className={styles.profileEditButton} onClick={() => setProfileOpen(true)}>{bookingUi.editProfile}</button>
        </div>
        {profileStatus ? <div className={styles.successNote}>{profileStatus}</div> : null}
        <div className={styles.bookingFactsGrid}>
          <article className={styles.factCard}><span><Symbol name="calendar" size={16} /> {t.booking}</span><strong>{stored.bookingDisplayNumber ?? (stored.bookingNumber ? `#${String(stored.bookingNumber).padStart(4, "0")}` : "—")}</strong><small>{formatTripDate(stored.draft.journey.outbound.departure_at)} — {formatTripDate(stored.draft.journey.inbound.departure_at)}</small></article>
          <article className={styles.factCard}><span><Symbol name="airplane" size={16} /> {t.flights}</span><strong>{stored.draft.originCode} → {stored.draft.journey.outbound.destination} → {stored.draft.originCode}</strong><small>{stored.draft.journey.outbound.airline} · {stored.draft.journey.outbound.flight_number}</small></article>
          <article className={styles.factCard}><span><Symbol name="bed" size={16} /> {t.hotels}</span><strong>{stored.draft.makkahHotel.name}</strong><small>{medinahIncluded ? stored.draft.madinahHotel.name : t.notIncluded}</small></article>
        </div>
        <article className={styles.profileCard}>
          <div className={styles.profileCardHead}>
            <div>
              <h3>{bookingUi.profileCardTitle}</h3>
              <p>{bookingUi.profileHint}</p>
            </div>
            <span className={styles.profileBadge}><Symbol name="person" size={14} /> {bookingUi.contactChannel}</span>
          </div>
          <div className={styles.profileInfoGrid}>{profileRows.map((row) => <div key={row.label} className={styles.profileInfoRow}><span className={styles.profileInfoIcon}><Symbol name={row.icon} size={16} /></span><div><small>{row.label}</small><strong>{row.value}</strong></div></div>)}</div>
        </article>
      </section></div>}
      {stored.bookingDisplayNumber || stored.bookingNumber ? <BookingAppContinuation reference={stored.bookingDisplayNumber ?? `#${String(stored.bookingNumber).padStart(4, "0")}`} /> : null}</div>

      {profileOpen ? <ProfileCaptureSheet t={t} firstName={firstName} lastName={lastName} phone={phone} email={email} setEmail={setEmail} telegram={telegram} whatsapp={whatsapp} valid={valid} submitting={savingProfile} setFirstName={setFirstName} setLastName={setLastName} setPhone={setPhone} setTelegram={setTelegram} setWhatsapp={setWhatsapp} onTelegramTicket={setTelegramConsentTicket} bookingId={stored.id} bookingToken={stored.accessToken} locale={locale} onClose={() => setProfileOpen(false)} onSubmit={() => void saveProfileChanges()} /> : null}</main>;
  }

  if (!draft) return null;

  const includesMadinah = draft.stay.madinahNights > 0;
  const makkahRoom = roomName(draft.makkahHotel, draft.makkahRoomId);
  const madinahRoom = includesMadinah ? roomName(draft.madinahHotel, draft.madinahRoomId) : null;

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.editorialHeader}>
          <span>{t.kicker}</span>
          <h1><em>{t.titleA}</em> <strong>{t.titleB}</strong></h1>
          <p>{t.subtitle}</p>
        </header>

        <section className={styles.checkoutSummary}>
          <div className={styles.nativeSummaryCard}>
            <strong>{draft.makkahHotel.name}</strong>
            {makkahRoom ? <span><Symbol name="bed" size={15} /> {makkahRoom}</span> : null}
            {includesMadinah ? <span><Symbol name="bed" size={15} /> {draft.madinahHotel.name}{madinahRoom ? ` · ${madinahRoom}` : ""}</span> : null}
            <small>{draft.originCode} → {draft.journey.outbound.destination}</small>
            <div className={styles.nativePackagePrice}>
              <strong>{formatMoney(draft.quote.totalPackagePrice, draft.quote.currency)}</strong>
              <span>{formatMoney(draft.quote.pricePerPerson, draft.quote.currency)} · {t.perPerson}</span>
            </div>
          </div>
        </section>

        <section className={styles.paymentNotice}>
          <span className={styles.paymentIcon}><Symbol name="tools" size={18} /></span>
          <div>
            <h2>{t.paymentTitle}</h2>
            <small>{t.paymentKicker}</small>
            <p>{t.paymentBody}</p>
            <div className={styles.paymentChips}><span><Symbol name="documentText" size={13} />{t.invoice}</span><span><Symbol name="checkSeal" size={13} />{t.receipt}</span></div>
            <button type="button" onClick={() => setPaymentOpen(true)}><span>{t.paymentProtection}</span><Symbol name="chevronRight" size={14} /></button>
          </div>
        </section>

        <button type="button" className={styles.policyCard} onClick={() => setRefundOpen(true)}>
          <span className={styles.policyIcon}><Symbol name="refund" size={19} /></span>
          <span><strong>{t.refundTitle}</strong><small>{t.refundBody}</small></span>
          <Symbol name="chevronRight" size={16} />
        </button>

        <section className={styles.stepsCard}><h2>{t.nextTitle}</h2>{t.next.map((step, index) => <div key={step}><span>{String(index + 1).padStart(2, "0")}</span><p>{step}</p></div>)}</section>

        {error ? <div className={styles.error}>{error}</div> : null}
        {commitWarning ? <div className={styles.warning}>{commitWarning}</div> : null}

        <button type="button" className={styles.cta} disabled={submitting} onClick={() => setProfileOpen(true)}>{submitting ? <><span className={styles.spinner} />{t.ctaLoading}</> : <><span>{t.cta}</span><Symbol name="arrowRight" size={18} /></>}</button>
      </div>

      {refundOpen ? <RefundPolicySheet locale={locale} done={t.close} onClose={() => setRefundOpen(false)} /> : null}
      {paymentOpen ? <PaymentSecuritySheet locale={locale} t={t} onClose={() => setPaymentOpen(false)} /> : null}
      {profileOpen ? <ProfileCaptureSheet t={t} firstName={firstName} lastName={lastName} phone={phone} email={email} setEmail={setEmail} telegram={telegram} whatsapp={whatsapp} valid={validGuestContact(firstName,lastName,phone,email)} submitting={submitting} setFirstName={setFirstName} setLastName={setLastName} setPhone={setPhone} setTelegram={setTelegram} setWhatsapp={setWhatsapp} onTelegramTicket={setTelegramConsentTicket} locale={locale} onClose={() => setProfileOpen(false)} onSubmit={() => void submitBooking()} /> : null}
    </main>
  );
}

type CheckoutPolicyPoint = { icon: SymbolName; title: string; badge?: string; body: string };

const CHECKOUT_POLICY_COPY: Record<LegacySiteLocale, {
  refundTitle: string; refundSubtitle: string; refundRules: CheckoutPolicyPoint[]; termsTitle: string; termsBody: string;
  paymentTitle: string; paymentSubtitle: string; paymentRules: CheckoutPolicyPoint[];
}> = {
  ru: {
    refundTitle: "Политика возврата", refundSubtitle: "Каждый компонент поездки имеет собственные условия. iumrah показывает их до оплаты и применяет к конкретному бронированию.",
    refundRules: [
      { icon: "airplane", title: "Авиабилет", badge: "По умолчанию без возврата", body: "В базовый пакет включаются наиболее доступные тарифы. Возврат или изменение возможны только по правилам выбранного тарифа и авиакомпании." },
      { icon: "bed", title: "Отель", badge: "По умолчанию без возврата", body: "Базовая цена использует невозвратный тариф, если в выбранном варианте не указана бесплатная отмена. Точный срок и удержание показываются до оплаты." },
      { icon: "car", title: "Трансфер", badge: "Бесплатно до 5 дней", body: "При отмене не позднее чем за 120 часов до подачи автомобиля возвращается полная стоимость. Позже удерживается $100; после начала услуги возврата нет." },
      { icon: "heart", title: "Сервисы iumrah", badge: "Возврат до начала услуги", body: "Неиспользованные сервисы iumrah возвращаются полностью до начала соответствующей услуги. Начатая услуга считается использованной." },
    ],
    termsTitle: "Условия фиксируются при бронировании", termsBody: "Если конкретный тариф, отель или поставщик показывает другие условия, именно они имеют приоритет и отображаются перед оплатой. После подтверждения условия конкретного бронирования не ухудшаются задним числом.",
    paymentTitle: "Безопасность ручной оплаты", paymentSubtitle: "Реквизиты, инвойс и подтверждение платежа привязаны к конкретному бронированию.",
    paymentRules: [
      { icon: "numberCircle", title: "Реквизиты только внутри бронирования", body: "Оплачивайте только по реквизитам, которые показаны в защищённом экране Вашего конкретного бронирования. Перед переводом проверьте номер брони, сумму и получателя. iumrah не просит PIN, CVV/CVC или пароль от банковского приложения." },
      { icon: "creditCard", title: "Инвойс и чек", body: "Инвойс формируется из данных конкретного бронирования и доступен для сохранения в PDF. После ручной оплаты загрузите банковский чек: подтверждение прикрепляется к бронированию и используется для сверки платежа." },
      { icon: "calendar", title: "Если поездка отменяется", body: "Сумма возврата рассчитывается отдельно для авиабилета, отеля, трансфера и сервисов iumrah. Перед оплатой Вы увидите условия каждого компонента." },
    ],
  },
  en: {
    refundTitle: "Refund Policy", refundSubtitle: "Each travel component has its own terms. iumrah shows them before payment and applies them to your booking.",
    refundRules: [
      { icon: "airplane", title: "Flight", badge: "Non-refundable by default", body: "The base package uses the most affordable fares. Refunds or changes follow the selected fare and airline rules." },
      { icon: "bed", title: "Hotel", badge: "Non-refundable by default", body: "The base price uses a non-refundable hotel rate unless the selected option explicitly offers free cancellation. Exact deadlines and fees are shown before payment." },
      { icon: "car", title: "Transfer", badge: "Free until 5 days before", body: "Cancel at least 120 hours before pickup for a full refund. Later cancellations carry a $100 fee; after service begins there is no refund." },
      { icon: "heart", title: "iumrah services", badge: "Refundable before service starts", body: "Unused iumrah services are fully refundable before the relevant service starts. A started service is treated as used." },
    ],
    termsTitle: "Terms are fixed at booking", termsBody: "If a specific fare, hotel or supplier shows different terms, those terms take priority and are displayed before payment. Confirmed booking terms are not made worse retroactively.",
    paymentTitle: "Manual payment security", paymentSubtitle: "Payment details, invoice and proof are tied to the specific booking.",
    paymentRules: [
      { icon: "numberCircle", title: "Payment details stay inside the booking", body: "Pay only using the details shown in the protected screen for your specific booking. Before transferring, verify the booking reference, amount and recipient. iumrah never asks for your PIN, CVV/CVC or banking-app password." },
      { icon: "creditCard", title: "Invoice and receipt", body: "The invoice is generated from the specific booking and can be saved as a PDF. After manual payment, upload your bank receipt: the proof is attached to the booking and used to reconcile the payment." },
      { icon: "calendar", title: "If the trip is cancelled", body: "Your refund is calculated separately for the flight, hotel, transfer and iumrah services. You see each component’s terms before payment." },
    ],
  },
  uz: {
    refundTitle: "Qaytarish siyosati", refundSubtitle: "Safarning har bir komponenti o‘z shartlariga ega. iumrah ularni to‘lovdan oldin ko‘rsatadi va broningizga qo‘llaydi.",
    refundRules: [
      { icon: "airplane", title: "Aviachipta", badge: "Odatda qaytarilmaydi", body: "Asosiy paket eng qulay tariflardan foydalanadi. Qaytarish yoki o‘zgartirish tanlangan tarif va aviakompaniya qoidalariga bog‘liq." },
      { icon: "bed", title: "Mehmonxona", badge: "Odatda qaytarilmaydi", body: "Tanlangan variantda bepul bekor qilish ko‘rsatilmagan bo‘lsa, asosiy narx qaytarilmaydigan tarifdan foydalanadi. Aniq muddat va yig‘im to‘lovdan oldin ko‘rsatiladi." },
      { icon: "car", title: "Transfer", badge: "5 kun oldin bepul", body: "Avtomobil kelishidan kamida 120 soat oldin bekor qilinsa to‘liq qaytariladi. Keyin $100 ushlab qolinadi; xizmat boshlanganidan keyin qaytarilmaydi." },
      { icon: "heart", title: "iumrah xizmatlari", badge: "Xizmat boshlanguncha qaytariladi", body: "Boshlanmagan iumrah xizmatlari to‘liq qaytariladi. Boshlangan xizmat ishlatilgan hisoblanadi." },
    ],
    termsTitle: "Shartlar bron paytida belgilanadi", termsBody: "Agar aniq tarif, mehmonxona yoki hamkor boshqa shartlarni ko‘rsatsa, ular ustuvor bo‘ladi va to‘lovdan oldin ko‘rsatiladi. Tasdiqlangan bron shartlari keyinchalik yomonlashtirilmaydi.",
    paymentTitle: "Qo‘lda to‘lov xavfsizligi", paymentSubtitle: "Rekvizitlar, invoice va to‘lov tasdig‘i aniq bron bilan bog‘langan.",
    paymentRules: [
      { icon: "numberCircle", title: "Rekvizitlar bron ichida", body: "Faqat aniq broningizning himoyalangan sahifasida ko‘rsatilgan rekvizitlar bo‘yicha to‘lang. O‘tkazmadan oldin bron raqami, summa va qabul qiluvchini tekshiring. iumrah PIN, CVV/CVC yoki bank ilovasi parolini so‘ramaydi." },
      { icon: "creditCard", title: "Invoice va chek", body: "Invoice aniq bron ma’lumotlaridan yaratiladi va PDF sifatida saqlanishi mumkin. Qo‘lda to‘lovdan keyin bank chekini yuklang: tasdiq bronga biriktiriladi va to‘lovni tekshirish uchun ishlatiladi." },
      { icon: "calendar", title: "Safar bekor qilinsa", body: "Qaytarish summasi aviachipta, mehmonxona, transfer va iumrah xizmatlari uchun alohida hisoblanadi. To‘lovdan oldin har bir shart ko‘rsatiladi." },
    ],
  },
  "uz-Cyrl": {
    refundTitle: "Қайтариш сиёсати", refundSubtitle: "Сафарнинг ҳар бир компоненти ўз шартларига эга. iumrah уларни тўловдан олдин кўрсатади ва бронга қўллайди.",
    refundRules: [
      { icon: "airplane", title: "Авиачипта", badge: "Одатда қайтарилмайди", body: "Асосий пакет энг қулай тарифлардан фойдаланади. Қайтариш ёки ўзгартириш танланган тариф ва авиакомпания қоидаларига боғлиқ." },
      { icon: "bed", title: "Меҳмонхона", badge: "Одатда қайтарилмайди", body: "Танланган вариантда бепул бекор қилиш кўрсатилмаган бўлса, асосий нарх қайтарилмайдиган тарифдан фойдаланади. Аниқ муддат ва йиғим тўловдан олдин кўрсатилади." },
      { icon: "car", title: "Трансфер", badge: "5 кун олдин бепул", body: "Автомобиль келишидан камида 120 соат олдин бекор қилинса тўлиқ қайтарилади. Кейин $100 ушлаб қолинади; хизмат бошланганидан кейин қайтарилмайди." },
      { icon: "heart", title: "iumrah хизматлари", badge: "Хизмат бошлангунча қайтарилади", body: "Бошланмаган iumrah хизматлари тўлиқ қайтарилади. Бошланган хизмат ишлатилган ҳисобланади." },
    ],
    termsTitle: "Шартлар брон пайтида белгиланади", termsBody: "Агар аниқ тариф, меҳмонхона ёки ҳамкор бошқа шартларни кўрсатса, улар устувор бўлади ва тўловдан олдин кўрсатилади. Тасдиқланган брон шартлари кейинчалик ёмонлаштирилмайди.",
    paymentTitle: "Қўлда тўлов хавфсизлиги", paymentSubtitle: "Реквизитлар, invoice ва тўлов тасдиғи аниқ брон билан боғланган.",
    paymentRules: [
      { icon: "numberCircle", title: "Реквизитлар брон ичида", body: "Фақат аниқ броннинг ҳимояланган саҳифасида кўрсатилган реквизитлар бўйича тўланг. Ўтказмадан олдин брон рақами, сумма ва қабул қилувчини текширинг. iumrah PIN, CVV/CVC ёки банк иловаси паролини сўрамайди." },
      { icon: "creditCard", title: "Invoice ва чек", body: "Invoice аниқ брон маълумотларидан яратилади ва PDF сифатида сақланиши мумкин. Қўлда тўловдан кейин банк чекини юкланг: тасдиқ бронга бириктирилади ва тўловни текшириш учун ишлатилади." },
      { icon: "calendar", title: "Сафар бекор қилинса", body: "Қайтариш суммаси авиачипта, меҳмонхона, трансфер ва iumrah хизматлари учун алоҳида ҳисобланади. Тўловдан олдин ҳар бир шарт кўрсатилади." },
    ],
  },
};

function RefundPolicySheet({ locale, done, onClose }: { locale: SiteLocale; done: string; onClose: () => void }) {
  const copy = localizeCopy(CHECKOUT_POLICY_COPY, locale, "checkoutPolicy");
  const action = <button type="button" className={styles.sheetNavAction} onClick={onClose}>{done}</button>;
  return <BottomSheet title={copy.refundTitle} onClose={onClose} action={action}><div className={styles.policySheetBody}>
    <div className={styles.policyHero}><span className={styles.policyHeroIcon}><Symbol name="refund" size={20} /></span><div><strong>{copy.refundTitle}</strong><p>{copy.refundSubtitle}</p></div></div>
    <div className={styles.policyRules}>{copy.refundRules.map((rule) => <PolicyRule key={rule.title} rule={rule} />)}</div>
    <div className={styles.policyTerms}><strong>{copy.termsTitle}</strong><p>{copy.termsBody}</p></div>
  </div></BottomSheet>;
}

function PaymentSecuritySheet({ locale, t, onClose }: { locale: SiteLocale; t: Copy; onClose: () => void }) {
  const copy = localizeCopy(CHECKOUT_POLICY_COPY, locale, "checkoutPolicy");
  const action = <button type="button" className={styles.sheetNavAction} onClick={onClose}>{t.close}</button>;
  return <BottomSheet title={copy.paymentTitle} onClose={onClose} action={action}><div className={styles.policySheetBody}>
    <div className={styles.paymentMiniNotice}><div className={styles.paymentMiniHead}><span><Symbol name="tools" size={18} /></span><div><strong>{t.paymentTitle}</strong><small>{t.paymentKicker}</small></div></div><p>{t.paymentBody}</p><div className={styles.paymentChips}><span><Symbol name="documentText" size={13} />{t.invoice}</span><span><Symbol name="checkSeal" size={13} />{t.receipt}</span></div></div>
    <div className={styles.policyRules}>{copy.paymentRules.map((rule) => <PolicyRule key={rule.title} rule={rule} />)}</div>
  </div></BottomSheet>;
}

function PolicyRule({ rule }: { rule: CheckoutPolicyPoint }) {
  return <article className={styles.policyRule}><div className={styles.policyRuleHead}><span><Symbol name={rule.icon} size={16} /></span><div><strong>{rule.title}</strong>{rule.badge ? <small>{rule.badge}</small> : null}</div></div><p>{rule.body}</p></article>;
}

function ProfileCaptureSheet({ t, firstName, lastName, phone, email, valid, submitting, setFirstName, setLastName, setPhone, setEmail, onTelegramTicket, bookingId, bookingToken, locale, onClose, onSubmit }: {
  t: Copy; firstName: string; lastName: string; phone: string; email:string; telegram: string; whatsapp: string; valid: boolean; submitting: boolean;
  setFirstName: (value: string) => void; setLastName: (value: string) => void; setPhone: (value: string) => void; setEmail:(value:string)=>void; setTelegram: (value: string) => void; setWhatsapp: (value: string) => void; onTelegramTicket: (ticket: string) => void; bookingId?: string; bookingToken?: string; locale: SiteLocale; onClose: () => void; onSubmit: () => void;
}) {
  const g=guestCopy(locale);
  const action = <button type="button" className={styles.sheetNavAction} disabled={!valid || submitting} onClick={onSubmit}>{submitting ? <span className={styles.spinner} /> : bookingId?t.save:g[4]}</button>;
  return <BottomSheet title={t.profileTitle} onClose={onClose} action={action}><div className={styles.profileFormBody}><section className={styles.profileInfoSection}><p>{g[3]}</p></section><small className={styles.profileSectionTitle}>{t.profileSection}</small><div className={styles.form}><label><span>{g[1]}</span><input value={firstName} onChange={event=>setFirstName(event.target.value)} autoComplete="given-name" /></label><label><span>{g[2]}</span><input value={lastName} onChange={event=>setLastName(event.target.value)} autoComplete="family-name" /></label><label><span>{t.phone}</span><input value={phone} readOnly={!!bookingId} onChange={event=>setPhone(event.target.value)} autoComplete="tel" type="tel" placeholder="+998 …" /></label><label><span>{g[0]}</span><input value={email} readOnly={!!bookingId} onChange={event=>setEmail(event.target.value)} autoComplete="email" type="email" placeholder="name@example.com" /></label></div><TelegramConsentControl locale={locale} bookingId={bookingId} bookingToken={bookingToken} compact onTicket={onTelegramTicket} /></div></BottomSheet>;
}

function BottomSheet({ title, onClose, action, children }: { title: string; onClose: () => void; action?: ReactNode; children: ReactNode }) {
  const { locale } = useSiteLocale();
  const closeCopy = localizeCopy(COPY, locale, "booking").close;
  return <div className={styles.sheetBackdrop} role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}><section className={styles.sheet} role="dialog" aria-modal="true" aria-label={title}><span className={styles.sheetHandle} /><div className={styles.sheetTop}><button type="button" className={styles.sheetClose} onClick={onClose} aria-label={closeCopy}><Symbol name="close" size={15} /></button><strong>{title}</strong>{action ?? <span className={styles.sheetTopSpacer} />}</div>{children}</section></div>;
}
