"use client";

import { localizeCopy } from "@/lib/web-locale-bridge";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Symbol } from "@/components/design/Symbol";
import { PublicButton, PublicButtonLink, PublicTextField } from "@/components/public-ui/PublicUI";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { IumrahAccountProfile, PublicIdentityTrip } from "@/lib/iumrah-account";
import styles from "./AccountExperience.module.css";
import { AccountCodeAuth } from "./AccountCodeAuth";
import { GuestBookingAccess } from "@/components/booking/GuestBookingAccess";
import { guestCopy } from "@/lib/guest-booking-copy";
import Link from "next/link";

type DashboardTrip = PublicIdentityTrip & { pilgrimID?: string };
type Dashboard = {
  ok: boolean;
  account: IumrahAccountProfile;
  trips: DashboardTrip[];
  publicCard?: { ok?: boolean; iumrahID?: string; url?: string } | null;
};

type DeviceIdentity = {
  installationID: string;
  secret: string;
  name: string;
  model: string;
  platform: string;
  osVersion: string;
  appVersion: string;
  locale: string;
};

type Copy = {
  eyebrow: string;
  title: string;
  body: string;
  idOrEmail: string;
  idHint: string;
  password: string;
  signIn: string;
  signingIn: string;
  or: string;
  socialTitle: string;
  socialBody: string;
  google: string;
  apple: string;
  createTitle: string;
  createBody: string;
  createCta: string;
  permanent: string;
  verified: string;
  copyID: string;
  copied: string;
  shareCard: string;
  activeTrip: string;
  previousTrips: string;
  noTrips: string;
  noTripsBody: string;
  hotelMakkah: string;
  hotelMadinah: string;
  flight: string;
  route: string;
  dates: string;
  status: string;
  signOut: string;
  loading: string;
  secure: string;
  configMissing: string;
};

type AuthModeCopy = {
  signInTab: string;
  registerTab: string;
  firstName: string;
  lastName: string;
  email: string;
  confirmPassword: string;
  verificationCode: string;
  sendCode: string;
  createAccount: string;
  forgotPassword: string;
  recoveryTitle: string;
  recoveryBody: string;
  newPassword: string;
  resetPassword: string;
  backToSignIn: string;
  codeSent: string;
  passwordMismatch: string;
  nameRequired: string;
  registrationBody: string;
  passwordChanged: string;
};

const GOOGLE_WEB_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "863185716777-8tec2kuch1qkra1f1coikpi20j6is65f.apps.googleusercontent.com";

const COPY: Record<string, Copy> = {
  ru: {
    eyebrow: "IUMRAH ACCOUNT · ЕДИНАЯ ЭКОСИСТЕМА",
    title: "Ваш Iumrah ID. Вся поездка в одном месте.",
    body: "Один аккаунт для iPhone, Android и iumrah.app. Войдите по восьмизначному Iumrah ID или подтверждённой почте.",
    idOrEmail: "Iumrah ID или email", idHint: "Например, 00000016", password: "Пароль", signIn: "Войти", signingIn: "Входим…", or: "или",
    socialTitle: "Быстрый вход", socialBody: "Apple и Google открывают тот же Iumrah ID, а не создают отдельный профиль.", google: "Продолжить с Google", apple: "Продолжить с Apple",
    createTitle: "Ещё нет Iumrah ID?", createBody: "Создайте один постоянный Iumrah ID по email, Apple или Google. Если поездка уже оформлена на ту же почту, система безопасно свяжет её с этим же ID.", createCta: "Собрать первую Умру",
    permanent: "Постоянный цифровой ID", verified: "Проверенный Iumrah ID", copyID: "Скопировать ID", copied: "ID скопирован", shareCard: "Открыть публичную ID-карту",
    activeTrip: "Активная поездка", previousTrips: "Предыдущие поездки", noTrips: "Поездок пока нет", noTripsBody: "Когда Вы оформите поездку, маршрут, отели, рейс и статус появятся здесь автоматически.",
    hotelMakkah: "Отель в Мекке", hotelMadinah: "Отель в Медине", flight: "Авиабилет", route: "Маршрут", dates: "Даты", status: "Статус", signOut: "Выйти", loading: "Загружаем Ваш Iumrah ID…", secure: "Токен аккаунта защищён HttpOnly cookie и не хранится в браузере.", configMissing: "Web OAuth ещё не настроен для этого провайдера.",
  },
  en: {
    eyebrow: "IUMRAH ACCOUNT · ONE ECOSYSTEM",
    title: "Your Iumrah ID. Your whole trip in one place.",
    body: "One account for iPhone, Android and iumrah.app. Sign in with your eight-digit Iumrah ID or verified email.",
    idOrEmail: "Iumrah ID or email", idHint: "For example, 00000016", password: "Password", signIn: "Sign in", signingIn: "Signing in…", or: "or",
    socialTitle: "Fast sign in", socialBody: "Apple and Google open the same Iumrah ID instead of creating a separate profile.", google: "Continue with Google", apple: "Continue with Apple",
    createTitle: "No Iumrah ID yet?", createBody: "Create one permanent Iumrah ID with email, Apple or Google. If a trip already exists under the same email, Iumrah safely reconnects it to that same ID.", createCta: "Build your first Umrah",
    permanent: "Permanent digital ID", verified: "Verified Iumrah ID", copyID: "Copy ID", copied: "ID copied", shareCard: "Open public ID card",
    activeTrip: "Active trip", previousTrips: "Previous trips", noTrips: "No trips yet", noTripsBody: "Once you book, your itinerary, hotels, flight and live status will appear here automatically.",
    hotelMakkah: "Makkah hotel", hotelMadinah: "Madinah hotel", flight: "Flight", route: "Route", dates: "Dates", status: "Status", signOut: "Sign out", loading: "Loading your Iumrah ID…", secure: "Your account token stays in an HttpOnly cookie and is never stored in browser storage.", configMissing: "Web OAuth is not configured for this provider yet.",
  },
  uz: {
    eyebrow: "IUMRAH ACCOUNT · YAGONA EKOTIZIM",
    title: "Iumrah ID’ingiz. Butun safar bir joyda.",
    body: "iPhone, Android va iumrah.app uchun bitta akkaunt. Sakkiz xonali Iumrah ID yoki tasdiqlangan email bilan kiring.",
    idOrEmail: "Iumrah ID yoki email", idHint: "Masalan, 00000016", password: "Parol", signIn: "Kirish", signingIn: "Kirilmoqda…", or: "yoki",
    socialTitle: "Tezkor kirish", socialBody: "Apple va Google alohida profil yaratmaydi — aynan shu Iumrah ID’ni ochadi.", google: "Google bilan davom etish", apple: "Apple bilan davom etish",
    createTitle: "Iumrah ID hali yo‘qmi?", createBody: "Email, Apple yoki Google orqali bitta doimiy Iumrah ID yarating. Shu email bilan safar allaqachon mavjud bo‘lsa, tizim uni aynan shu ID bilan xavfsiz bog‘laydi.", createCta: "Birinchi Umrani yig‘ish",
    permanent: "Doimiy raqamli ID", verified: "Tasdiqlangan Iumrah ID", copyID: "ID nusxalash", copied: "ID nusxalandi", shareCard: "Ommaviy ID-kartani ochish",
    activeTrip: "Faol safar", previousTrips: "Oldingi safarlar", noTrips: "Hozircha safar yo‘q", noTripsBody: "Bron qilganingizdan so‘ng yo‘nalish, mehmonxonalar, reys va holat shu yerda avtomatik ko‘rinadi.",
    hotelMakkah: "Makka mehmonxonasi", hotelMadinah: "Madina mehmonxonasi", flight: "Aviabilet", route: "Yo‘nalish", dates: "Sanalar", status: "Holat", signOut: "Chiqish", loading: "Iumrah ID yuklanmoqda…", secure: "Akkaunt tokeni HttpOnly cookie’da himoyalangan va brauzer xotirasida saqlanmaydi.", configMissing: "Bu provayder uchun Web OAuth hali sozlanmagan.",
  },
  "uz-Cyrl": {
    eyebrow: "IUMRAH ACCOUNT · ЯГОНА ЭКОТИЗИМ",
    title: "Iumrah ID’ингиз. Бутун сафар бир жойда.",
    body: "iPhone, Android ва iumrah.app учун битта аккаунт. Саккиз хонали Iumrah ID ёки тасдиқланган email билан киринг.",
    idOrEmail: "Iumrah ID ёки email", idHint: "Масалан, 00000016", password: "Парол", signIn: "Кириш", signingIn: "Кирилмоқда…", or: "ёки",
    socialTitle: "Тезкор кириш", socialBody: "Apple ва Google алоҳида профиль яратмайди — айнан шу Iumrah ID’ни очади.", google: "Google билан давом этиш", apple: "Apple билан давом этиш",
    createTitle: "Iumrah ID ҳали йўқми?", createBody: "Email, Apple ёки Google орқали битта доимий Iumrah ID яратинг. Шу email билан сафар аллақачон мавжуд бўлса, тизим уни айнан шу ID билан хавфсиз боғлайди.", createCta: "Биринчи Умрани йиғиш",
    permanent: "Доимий рақамли ID", verified: "Тасдиқланган Iumrah ID", copyID: "ID нусхалаш", copied: "ID нусхаланди", shareCard: "Оммавий ID-картани очиш",
    activeTrip: "Фаол сафар", previousTrips: "Олдинги сафарлар", noTrips: "Ҳозирча сафар йўқ", noTripsBody: "Брон қилганингиздан сўнг йўналиш, меҳмонхоналар, рейс ва ҳолат шу ерда автоматик кўринади.",
    hotelMakkah: "Макка меҳмонхонаси", hotelMadinah: "Мадина меҳмонхонаси", flight: "Авиачипта", route: "Йўналиш", dates: "Саналар", status: "Ҳолат", signOut: "Чиқиш", loading: "Iumrah ID юкланмоқда…", secure: "Аккаунт токени HttpOnly cookie’да ҳимояланган ва браузер хотирасида сақланмайди.", configMissing: "Бу провайдер учун Web OAuth ҳали созланмаган.",
  },
};

const AUTH_COPY: Record<string, AuthModeCopy> = {
  ru: {
    signInTab: "Вход", registerTab: "Регистрация", firstName: "Имя", lastName: "Фамилия", email: "Email",
    confirmPassword: "Повторите пароль", verificationCode: "Код из письма", sendCode: "Получить код", createAccount: "Создать Iumrah ID",
    forgotPassword: "Забыли пароль?", recoveryTitle: "Восстановление доступа", recoveryBody: "Мы отправим шестизначный код на подтверждённую почту аккаунта.",
    newPassword: "Новый пароль", resetPassword: "Сохранить новый пароль", backToSignIn: "Вернуться ко входу", codeSent: "Код отправлен на почту.",
    passwordMismatch: "Пароли не совпадают.", nameRequired: "Введите имя и фамилию.", registrationBody: "Подтвердите email — Iumrah создаст один постоянный восьмизначный ID для сайта и приложений.",
    passwordChanged: "Пароль обновлён. Теперь войдите с новым паролем.",
  },
  en: {
    signInTab: "Sign in", registerTab: "Create account", firstName: "First name", lastName: "Last name", email: "Email",
    confirmPassword: "Confirm password", verificationCode: "Email code", sendCode: "Send code", createAccount: "Create Iumrah ID",
    forgotPassword: "Forgot password?", recoveryTitle: "Recover access", recoveryBody: "We’ll send a six-digit code to your verified account email.",
    newPassword: "New password", resetPassword: "Save new password", backToSignIn: "Back to sign in", codeSent: "Code sent to your email.",
    passwordMismatch: "Passwords do not match.", nameRequired: "Enter your first and last name.", registrationBody: "Verify your email and Iumrah will create one permanent eight-digit ID for web and apps.",
    passwordChanged: "Password updated. Sign in with your new password.",
  },
  uz: {
    signInTab: "Kirish", registerTab: "Ro‘yxatdan o‘tish", firstName: "Ism", lastName: "Familiya", email: "Email",
    confirmPassword: "Parolni takrorlang", verificationCode: "Email kodi", sendCode: "Kod olish", createAccount: "Iumrah ID yaratish",
    forgotPassword: "Parolni unutdingizmi?", recoveryTitle: "Kirishni tiklash", recoveryBody: "Tasdiqlangan emailingizga olti xonali kod yuboramiz.",
    newPassword: "Yangi parol", resetPassword: "Yangi parolni saqlash", backToSignIn: "Kirishga qaytish", codeSent: "Kod emailingizga yuborildi.",
    passwordMismatch: "Parollar mos kelmadi.", nameRequired: "Ism va familiyangizni kiriting.", registrationBody: "Emailni tasdiqlang — Iumrah sayt va ilovalar uchun bitta doimiy sakkiz xonali ID yaratadi.",
    passwordChanged: "Parol yangilandi. Endi yangi parol bilan kiring.",
  },
  "uz-Cyrl": {
    signInTab: "Кириш", registerTab: "Рўйхатдан ўтиш", firstName: "Исм", lastName: "Фамилияси", email: "Email",
    confirmPassword: "Паролни такрорланг", verificationCode: "Email коди", sendCode: "Код олиш", createAccount: "Iumrah ID яратиш",
    forgotPassword: "Паролни унутдингизми?", recoveryTitle: "Киришни тиклаш", recoveryBody: "Тасдиқланган emailingизга олти хонали код юборамиз.",
    newPassword: "Янги парол", resetPassword: "Янги паролни сақлаш", backToSignIn: "Киришга қайтиш", codeSent: "Код emailingизга юборилди.",
    passwordMismatch: "Пароллар мос келмади.", nameRequired: "Исм ва фамилиянгизни киритинг.", registrationBody: "Emailни тасдиқланг — Iumrah сайт ва иловалар учун битта доимий саккиз хонали ID яратади.",
    passwordChanged: "Парол янгиланди. Энди янги парол билан киринг.",
  },
};

function deviceIdentity(locale: string): DeviceIdentity {
  const installationKey = "iumrah.web.installation.v1";
  const secretKey = "iumrah.web.device-secret.v1";
  let installationID = localStorage.getItem(installationKey) ?? "";
  let secret = localStorage.getItem(secretKey) ?? "";
  if (!/^[A-Za-z0-9-]{20,80}$/.test(installationID)) {
    installationID = `web-${crypto.randomUUID()}`;
    localStorage.setItem(installationKey, installationID);
  }
  if (!/^[A-Za-z0-9_-]{32,180}$/.test(secret)) {
    const bytes = crypto.getRandomValues(new Uint8Array(36));
    secret = btoa(String.fromCharCode(...bytes)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
    localStorage.setItem(secretKey, secret);
  }
  return {
    installationID,
    secret,
    name: "Iumrah Web",
    model: navigator.platform || "Web browser",
    platform: "Web",
    osVersion: navigator.userAgent.slice(0, 120),
    appVersion: "iumrah-web-1",
    locale,
  };
}

function normalizeIdentifier(value: string) {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 6) return digits.padStart(8, "0");
  return trimmed;
}

function displayDate(value: string | null | undefined, locale: string) {
  if (!value) return "—";
  const date = new Date(value.length <= 10 ? `${value}T12:00:00` : value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(({ ru: "ru-RU", en: "en-US", uz: "uz-Latn-UZ", "uz-Cyrl": "uz-Cyrl-UZ", tr: "tr-TR", id: "id-ID", ms: "ms-MY" } as Record<string, string>)[locale] ?? "en-US", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function statusLabel(value: string, locale: string) {
  const key = value.toLowerCase();
  const ru: Record<string, string> = { availability_check: "Проверяем доступность", payment_pending: "Ожидает оплаты", booking_confirmed: "Подтверждено", ready_to_travel: "Готово к поездке", in_trip: "Вы в поездке", completed: "Завершено", cancelled: "Отменено" };
  const en: Record<string, string> = { availability_check: "Availability check", payment_pending: "Payment pending", booking_confirmed: "Confirmed", ready_to_travel: "Ready to travel", in_trip: "In trip", completed: "Completed", cancelled: "Cancelled" };
  const uz: Record<string, string> = {
    availability_check: "Mavjudlik tekshirilmoqda", payment_pending: "To‘lov kutilmoqda", booking_confirmed: "Tasdiqlangan",
    ready_to_travel: "Safarga tayyor", in_trip: "Safardasiz", completed: "Yakunlangan", cancelled: "Bekor qilingan",
  };
  const uzCyrl: Record<string, string> = {
    availability_check: "Мавжудлик текширилмоқда", payment_pending: "Тўлов кутилмоқда", booking_confirmed: "Тасдиқланган",
    ready_to_travel: "Сафарга тайёр", in_trip: "Сафардасиз", completed: "Якунланган", cancelled: "Бекор қилинган",
  };
  const extra: Record<string, string[]> = {
    tr: ["Uygunluk kontrol ediliyor", "Ödeme bekleniyor", "Onaylandı", "Yolculuğa hazır", "Yolculukta", "Tamamlandı", "İptal edildi"],
    id: ["Pemeriksaan ketersediaan", "Menunggu pembayaran", "Dikonfirmasi", "Siap berangkat", "Sedang dalam perjalanan", "Selesai", "Dibatalkan"],
    ms: ["Semakan ketersediaan", "Menunggu bayaran", "Disahkan", "Sedia untuk perjalanan", "Sedang dalam perjalanan", "Selesai", "Dibatalkan"],
  };
  const statusOrder = ["availability_check", "payment_pending", "booking_confirmed", "ready_to_travel", "in_trip", "completed", "cancelled"];
  const index = statusOrder.indexOf(key);
  if (locale === "uz") return uz[key] ?? "Holat aniqlanmoqda";
  if (locale === "uz-Cyrl") return uzCyrl[key] ?? "Ҳолат аниқланмоқда";
  return index >= 0 && extra[locale] ? extra[locale][index] : (locale === "ru" ? ru[key] : en[key]) ?? value.replaceAll("_", " ");
}

function isPastTrip(trip: DashboardTrip) {
  const status = trip.status.toLowerCase();
  return status === "completed" || status === "cancelled" || (!!trip.endDate && Date.parse(trip.endDate) < Date.now() - 86_400_000);
}

function errorMessage(code: string, locale: string) {
  const ru: Record<string, string> = {
    ACCOUNT_NOT_FOUND: "Аккаунт не найден. Проверьте Iumrah ID или email.",
    INVALID_CREDENTIALS: "Неверный Iumrah ID/email или пароль.",
    ACCOUNT_PASSWORD_INVALID: "Неверный пароль.",
    DEVICE_INVALID: "Не удалось зарегистрировать этот браузер. Обновите страницу и попробуйте снова.",
    GOOGLE_AUTH_NOT_CONFIGURED: "Вход через Google ещё не настроен для web.",
    APPLE_TOKEN_INVALID: "Не удалось подтвердить вход через Apple.",
    EMAIL_INVALID: "Введите корректный email.",
    EMAIL_ALREADY_CONNECTED: "Этот email уже привязан к Iumrah ID. Войдите или восстановите пароль.",
    EMAIL_RATE_LIMITED: "Слишком много запросов кода. Попробуйте позже.",
    EMAIL_DELIVERY_NOT_CONFIGURED: "Отправка кодов подтверждения пока не настроена.",
    EMAIL_DELIVERY_UNAVAILABLE: "Не удалось отправить письмо. Попробуйте ещё раз.",
    VERIFICATION_CODE_INVALID: "Код неверный или уже истёк.",
    PASSWORD_TOO_WEAK: "Пароль должен содержать не менее 8 символов.",
    ACCOUNT_ALREADY_ACTIVE: "Для этого Iumrah ID аккаунт уже активирован.",
    NAME_REQUIRED: "Введите имя и фамилию.",
  };
  const en: Record<string, string> = {
    ACCOUNT_NOT_FOUND: "Account not found. Check your Iumrah ID or email.", INVALID_CREDENTIALS: "Incorrect Iumrah ID/email or password.",
    EMAIL_INVALID: "Enter a valid email.", EMAIL_ALREADY_CONNECTED: "This email is already connected to an Iumrah ID. Sign in or recover your password.",
    EMAIL_RATE_LIMITED: "Too many verification requests. Try again later.", EMAIL_DELIVERY_NOT_CONFIGURED: "Verification email delivery is not configured yet.",
    EMAIL_DELIVERY_UNAVAILABLE: "We couldn't send the email. Try again.", VERIFICATION_CODE_INVALID: "The verification code is invalid or expired.",
    PASSWORD_TOO_WEAK: "Password must be at least 8 characters.", DEVICE_INVALID: "This browser could not be registered. Refresh and try again.",
    APPLE_TOKEN_INVALID: "Apple sign in could not be verified.", GOOGLE_AUTH_NOT_CONFIGURED: "Google sign in is not configured for web yet.",
    NAME_REQUIRED: "Enter your first and last name.", ACCOUNT_ALREADY_ACTIVE: "This Iumrah ID already has an active account.",
  };
  const uz: Record<string, string> = {
    ACCOUNT_NOT_FOUND: "Akkaunt topilmadi. Iumrah ID yoki emailni tekshiring.",
    INVALID_CREDENTIALS: "Iumrah ID/email yoki parol noto‘g‘ri.",
    ACCOUNT_PASSWORD_INVALID: "Parol noto‘g‘ri.",
    DEVICE_INVALID: "Brauzerni ro‘yxatdan o‘tkazib bo‘lmadi. Sahifani yangilab, qayta urinib ko‘ring.",
    GOOGLE_AUTH_NOT_CONFIGURED: "Google orqali kirish hali sozlanmagan.",
    APPLE_TOKEN_INVALID: "Apple orqali kirish tasdiqlanmadi.",
    EMAIL_INVALID: "To‘g‘ri email manzilini kiriting.",
    EMAIL_ALREADY_CONNECTED: "Bu email Iumrah ID bilan bog‘langan. Tizimga kiring yoki parolni tiklang.",
    EMAIL_RATE_LIMITED: "Kod so‘rovlari juda ko‘p. Keyinroq qayta urinib ko‘ring.",
    EMAIL_DELIVERY_NOT_CONFIGURED: "Tasdiqlash emailini yuborish hali sozlanmagan.",
    EMAIL_DELIVERY_UNAVAILABLE: "Emailni yuborib bo‘lmadi. Qayta urinib ko‘ring.",
    VERIFICATION_CODE_INVALID: "Kod noto‘g‘ri yoki muddati tugagan.",
    PASSWORD_TOO_WEAK: "Parol kamida 8 ta belgidan iborat bo‘lishi kerak.",
    ACCOUNT_ALREADY_ACTIVE: "Bu Iumrah ID uchun akkaunt allaqachon faollashtirilgan.",
    NAME_REQUIRED: "Ism va familiyangizni kiriting.",
  };
  const uzCyrl: Record<string, string> = {
    ACCOUNT_NOT_FOUND: "Аккаунт топилмади. Iumrah ID ёки emailни текширинг.",
    INVALID_CREDENTIALS: "Iumrah ID/email ёки парол нотўғри.",
    ACCOUNT_PASSWORD_INVALID: "Парол нотўғри.",
    DEVICE_INVALID: "Браузерни рўйхатдан ўтказиб бўлмади. Саҳифани янгилаб, қайта уриниб кўринг.",
    GOOGLE_AUTH_NOT_CONFIGURED: "Google орқали кириш ҳали созланмаган.",
    APPLE_TOKEN_INVALID: "Apple орқали кириш тасдиқланмади.",
    EMAIL_INVALID: "Тўғри email манзилини киритинг.",
    EMAIL_ALREADY_CONNECTED: "Бу email Iumrah ID билан боғланган. Тизимга киринг ёки паролни тикланг.",
    EMAIL_RATE_LIMITED: "Код сўровлари жуда кўп. Кейинроқ қайта уриниб кўринг.",
    EMAIL_DELIVERY_NOT_CONFIGURED: "Тасдиқлаш emailини юбориш ҳали созланмаган.",
    EMAIL_DELIVERY_UNAVAILABLE: "Emailни юбориб бўлмади. Қайта уриниб кўринг.",
    VERIFICATION_CODE_INVALID: "Код нотўғри ёки муддати тугаган.",
    PASSWORD_TOO_WEAK: "Парол камида 8 та белгидан иборат бўлиши керак.",
    ACCOUNT_ALREADY_ACTIVE: "Бу Iumrah ID учун аккаунт аллақачон фаоллаштирилган.",
    NAME_REQUIRED: "Исм ва фамилиянгизни киритинг.",
  };
  if (locale === "uz") return uz[code] ?? "Amalni bajarib bo‘lmadi. Qayta urinib ko‘ring.";
  if (locale === "uz-Cyrl") return uzCyrl[code] ?? "Амални бажариб бўлмади. Қайта уриниб кўринг.";
  return locale === "ru" ? (ru[code] ?? "Не удалось выполнить действие. Попробуйте ещё раз.") : (en[code] ?? "We couldn't complete that action. Please try again.");
}

function TripCard({ trip, copy, locale, canManage = false }: { trip: DashboardTrip; copy: Copy; locale: string; canManage?: boolean }) {
  const route = [trip.route?.origin, trip.route?.destination].filter(Boolean).join(" → ") || "—";
  const dates = trip.startDate || trip.endDate ? `${displayDate(trip.startDate, locale)} — ${displayDate(trip.endDate, locale)}` : "—";
  const airline = trip.flight?.airline || trip.flight?.summary || "—";
  return (
    <article className={styles.tripCard}>
      <div className={styles.tripTop}>
        <div>
          <span>{trip.bookingDisplayNumber || (({ ru: "Поездка Iumrah", en: "Iumrah trip", uz: "Iumrah safari", "uz-Cyrl": "Iumrah сафари", tr: "Iumrah seyahati", id: "Perjalanan Iumrah", ms: "Perjalanan Iumrah" } as Record<string, string>)[locale] ?? "Iumrah trip")}</span>
          <strong>{route}</strong>
        </div>
        <span className={styles.statusPill} data-status={trip.status.toLowerCase()}>{statusLabel(trip.status, locale)}</span>
      </div>
      <div className={styles.tripGrid}>
        <Fact icon="calendar" label={copy.dates} value={dates} />
        <Fact icon="airplane" label={copy.flight} value={airline} />
        <Fact icon="bed" label={copy.hotelMakkah} value={trip.hotels?.makkah || "—"} />
        <Fact icon="bed" label={copy.hotelMadinah} value={trip.hotels?.madinah || "—"} />
      </div>
      {canManage && trip.bookingID ? <Link className={styles.manageTrip} href={`/account/trip/${encodeURIComponent(trip.bookingID)}`}>{({ru:"Управлять поездкой",en:"Manage trip",uz:"Safarni boshqarish","uz-Cyrl":"Сафарни бошқариш",tr:"Seyahati yönet",id:"Kelola perjalanan",ms:"Urus perjalanan"} as Record<string,string>)[locale] ?? "Manage trip"}<Symbol name="chevronRight" size={16}/></Link> : null}
    </article>
  );
}

function Fact({ icon, label, value }: { icon: "calendar" | "airplane" | "bed" | "map"; label: string; value: string }) {
  return <div className={styles.fact}><span className={styles.factIcon}><Symbol name={icon} size={18} /></span><span><small>{label}</small><strong>{value}</strong></span></div>;
}

export function AccountExperience() {
  const { locale } = useSiteLocale();
  const copy = localizeCopy(COPY, locale, "account");
  const authCopy = localizeCopy(AUTH_COPY, locale, "auth");
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [dashboardUnavailable, setDashboardUnavailable] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register" | "recovery">("login");
  const [authStep, setAuthStep] = useState<"form" | "code">("form");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [challengeID, setChallengeID] = useState("");
  const [notice, setNotice] = useState("");
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [legacyPassword, setLegacyPassword] = useState(false);
  const googleMount = useRef<HTMLDivElement | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setDashboardUnavailable(false);
    try {
      const response = await fetch("/api/account/dashboard", { cache: "no-store" });
      if (!response.ok) { setDashboard(null); setDashboardUnavailable(response.status !== 401); return; }
      const next = await response.json() as Dashboard;
      if (!next.account || !Array.isArray(next.trips)) throw new Error("INVALID_DASHBOARD");
      setDashboard(next);
    } catch { setDashboard(null); setDashboardUnavailable(true); } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const task = window.setTimeout(() => { void loadDashboard(); }, 0);
    return () => window.clearTimeout(task);
  }, [loadDashboard]);

  useEffect(() => {
    const fromQuery = new URLSearchParams(window.location.search).get("id") ?? "";
    const digits = fromQuery.replace(/\D/g, "");
    if (digits.length !== 6 && digits.length !== 8) return;
    const task = window.setTimeout(() => setIdentifier(digits.padStart(8, "0")), 0);
    return () => window.clearTimeout(task);
  }, []);

  const activeTrips = useMemo(() => dashboard?.trips.filter((trip) => !isPastTrip(trip)) ?? [], [dashboard]);
  const activeTrip = activeTrips[0] ?? null;
  const pastTrips = useMemo(() => dashboard?.trips.filter(isPastTrip) ?? [], [dashboard]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setWorking(true); setError("");
    try {
      const response = await fetch("/api/account/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ identifier: normalizeIdentifier(identifier), password, device: deviceIdentity(locale) }),
      });
      const payload = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) { setError(errorMessage(payload.error ?? "LOGIN_FAILED", locale)); return; }
      setPassword("");
      await loadDashboard();
    } finally { setWorking(false); }
  }

  function switchAuthMode(mode: "login" | "register" | "recovery") {
    setAuthMode(mode);
    setLegacyPassword(false);
    setAuthStep("form");
    setChallengeID("");
    setVerificationCode("");
    setError("");
    setNotice("");
    setPassword("");
    setConfirmPassword("");
  }

  async function startRegistration(event: FormEvent) {
    event.preventDefault();
    if (!firstName.trim() || !lastName.trim()) { setError(authCopy.nameRequired); return; }
    if (password !== confirmPassword) { setError(authCopy.passwordMismatch); return; }
    setWorking(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/account/register/start", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim(), locale }),
      });
      const payload = await response.json().catch(() => ({})) as { error?: string; challengeID?: string };
      if (!response.ok || !payload.challengeID) { setError(errorMessage(payload.error ?? "REGISTRATION_FAILED", locale)); return; }
      setChallengeID(payload.challengeID);
      setAuthStep("code");
      setNotice(authCopy.codeSent);
    } finally { setWorking(false); }
  }

  async function confirmRegistration(event: FormEvent) {
    event.preventDefault();
    setWorking(true); setError("");
    try {
      const response = await fetch("/api/account/register/confirm", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ challengeID, code: verificationCode, password, firstName: firstName.trim(), lastName: lastName.trim(), device: deviceIdentity(locale) }),
      });
      const payload = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) { setError(errorMessage(payload.error ?? "REGISTRATION_FAILED", locale)); return; }
      setPassword(""); setConfirmPassword(""); setVerificationCode(""); setChallengeID(""); setNotice("");
      await loadDashboard();
    } finally { setWorking(false); }
  }

  async function startRecovery(event: FormEvent) {
    event.preventDefault();
    setWorking(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/account/recovery/start", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim(), locale }),
      });
      const payload = await response.json().catch(() => ({})) as { error?: string; challengeID?: string };
      if (!response.ok || !payload.challengeID) { setError(errorMessage(payload.error ?? "RECOVERY_FAILED", locale)); return; }
      setChallengeID(payload.challengeID);
      setAuthStep("code");
      setNotice(authCopy.codeSent);
    } finally { setWorking(false); }
  }

  async function confirmRecovery(event: FormEvent) {
    event.preventDefault();
    if (password !== confirmPassword) { setError(authCopy.passwordMismatch); return; }
    setWorking(true); setError("");
    try {
      const response = await fetch("/api/account/recovery/confirm", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ challengeID, code: verificationCode, newPassword: password }),
      });
      const payload = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) { setError(errorMessage(payload.error ?? "RECOVERY_FAILED", locale)); return; }
      setIdentifier(email.trim());
      setPassword(""); setConfirmPassword(""); setVerificationCode(""); setChallengeID("");
      setAuthMode("login"); setAuthStep("form");
      setNotice(authCopy.passwordChanged);
    } finally { setWorking(false); }
  }

  async function signOut() {
    await fetch("/api/account/logout", { method: "POST" }).catch(() => undefined);
    setDashboard(null); setIdentifier(""); setPassword("");
  }

  async function copyID() {
    if (!dashboard?.account.iumrahID) return;
    await navigator.clipboard.writeText(dashboard.account.iumrahID);
    setCopied(true); window.setTimeout(() => setCopied(false), 1400);
  }

  useEffect(() => {
    if (dashboard || authMode === "recovery" || !googleMount.current) return;
    const clientID = GOOGLE_WEB_CLIENT_ID;
    if (!clientID) return;
    const scriptID = "iumrah-google-gsi";
    const render = () => {
      const google = (window as unknown as { google?: { accounts?: { id?: { initialize: (value: Record<string, unknown>) => void; renderButton: (node: HTMLElement, value: Record<string, unknown>) => void } } } }).google;
      if (!google?.accounts?.id || !googleMount.current) return;
      const nonce = crypto.randomUUID().replaceAll("-", "") + crypto.randomUUID().replaceAll("-", "");
      google.accounts.id.initialize({
        client_id: clientID,
        nonce,
        callback: async (credential: { credential?: string }) => {
          if (!credential.credential) return;
          setWorking(true); setError("");
          const response = await fetch("/api/account/google/sign-in", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ identityToken: credential.credential, nonce, device: deviceIdentity(locale) }) });
          const payload = await response.json().catch(() => ({})) as { error?: string };
          if (!response.ok) setError(errorMessage(payload.error ?? "GOOGLE_SIGN_IN_FAILED", locale)); else await loadDashboard();
          setWorking(false);
        },
      });
      googleMount.current.replaceChildren();
      google.accounts.id.renderButton(googleMount.current, { theme: "outline", size: "large", shape: "pill", width: Math.min(380, googleMount.current.clientWidth || 320), text: "continue_with" });
    };
    let script = document.getElementById(scriptID) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script"); script.id = scriptID; script.src = "https://accounts.google.com/gsi/client"; script.async = true; script.defer = true; script.onload = render; document.head.appendChild(script);
    } else { render(); }
  }, [authMode, dashboard, loadDashboard, locale]);

  async function appleSignIn() {
    const clientID = process.env.NEXT_PUBLIC_APPLE_CLIENT_ID;
    const redirectURI = process.env.NEXT_PUBLIC_APPLE_REDIRECT_URI;
    if (!clientID || !redirectURI) { setError(copy.configMissing); return; }
    setError("");
    const nonce = crypto.randomUUID().replaceAll("-", "") + crypto.randomUUID().replaceAll("-", "");
    const state = crypto.randomUUID();
    const ensureScript = () => new Promise<void>((resolve, reject) => {
      const existing = document.getElementById("iumrah-apple-auth") as HTMLScriptElement | null;
      if (existing) { if ((window as unknown as { AppleID?: unknown }).AppleID) resolve(); else existing.addEventListener("load", () => resolve(), { once: true }); return; }
      const script = document.createElement("script"); script.id = "iumrah-apple-auth"; script.src = "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js"; script.async = true; script.onload = () => resolve(); script.onerror = () => reject(new Error("APPLE_SCRIPT_FAILED")); document.head.appendChild(script);
    });
    try {
      setWorking(true); await ensureScript();
      const apple = (window as unknown as { AppleID?: { auth: { init: (value: Record<string, unknown>) => void; signIn: () => Promise<{ authorization?: { id_token?: string } }> } } }).AppleID;
      if (!apple) throw new Error("APPLE_AUTH_UNAVAILABLE");
      apple.auth.init({ clientId: clientID, scope: "name email", redirectURI, state, nonce, usePopup: true });
      const result = await apple.auth.signIn();
      const token = result.authorization?.id_token;
      if (!token) throw new Error("APPLE_TOKEN_MISSING");
      const response = await fetch("/api/account/apple/sign-in", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ identityToken: token, nonce, device: deviceIdentity(locale) }) });
      const payload = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) setError(errorMessage(payload.error ?? "APPLE_SIGN_IN_FAILED", locale)); else await loadDashboard();
    } catch { setError(errorMessage("APPLE_TOKEN_INVALID", locale)); }
    finally { setWorking(false); }
  }

  if (loading) return <main className={styles.page}><GuestBookingAccess /><p role="status" className={styles.accountMessage}>{copy.loading}</p></main>;

  if (!dashboard) {
    return (
      <main className={styles.page}>
        <GuestBookingAccess />
        {dashboardUnavailable ? <div className={styles.accountMessage} role="alert"><p>{({ru:"Не удалось загрузить аккаунт. Поиск бронирования доступен без входа.",en:"Could not load your account. You can still find a booking without signing in.",uz:"Akkaunt yuklanmadi. Bronni kirmasdan topish mumkin.","uz-Cyrl":"Аккаунт юкланмади. Бронни кирмасдан топиш мумкин."} as Record<string,string>)[locale] ?? "Account unavailable. Guest access is still available."}</p><PublicButton size="compact" onClick={()=>void loadDashboard()}>{guestCopy(locale)[16]}</PublicButton></div> : null}
        <section className={styles.authHero}>
          <div className={styles.authIntro}>
            <span className={styles.eyebrow}>{copy.eyebrow}</span>
            <h1>{copy.title}</h1>
            <p>{copy.body}</p>
            <div className={styles.authTrust}><Symbol name="shield" size={18} /><span>{copy.secure}</span></div>
          </div>
          <div className={styles.authPanel}>
            {authMode !== "recovery" ? <div className={styles.authTabs} role="tablist" aria-label="Iumrah account">
              <button type="button" role="tab" aria-selected={authMode === "login"} data-active={authMode === "login" ? "true" : "false"} onClick={() => switchAuthMode("login")}>{authCopy.signInTab}</button>
              <button type="button" role="tab" aria-selected={authMode === "register"} data-active={authMode === "register" ? "true" : "false"} onClick={() => switchAuthMode("register")}>{authCopy.registerTab}</button>
            </div> : null}

            {authMode !== "recovery" && !legacyPassword ? <AccountCodeAuth key={authMode} mode={authMode} locale={locale} device={() => deviceIdentity(locale)} onSuccess={loadDashboard} message={code => errorMessage(code, locale)} /> : null}
            {authMode !== "recovery" ? <button type="button" className={styles.textAction} onClick={() => setLegacyPassword(value => !value)}>{legacyPassword ? ({ru:"Войти по коду",en:"Use a code",uz:"Kod orqali", "uz-Cyrl":"Код орқали",tr:"Kod ile",id:"Gunakan kode",ms:"Guna kod"})[locale] : ({ru:"Использовать пароль",en:"Use a password",uz:"Parol orqali", "uz-Cyrl":"Парол орқали",tr:"Şifre kullan",id:"Gunakan kata sandi",ms:"Guna kata laluan"})[locale]}</button> : null}
            {authMode === "login" && legacyPassword ? <form onSubmit={submit} className={styles.form}>
              <PublicTextField label={copy.idOrEmail} hint={copy.idHint} leadingIcon="person" value={identifier} onChange={(event) => setIdentifier(event.target.value.slice(0, 254))} autoComplete="username" inputMode={identifier.includes("@") ? "email" : "text"} placeholder="00000016 / name@example.com" required />
              <PublicTextField label={copy.password} leadingIcon="lock" type="password" value={password} onChange={(event) => setPassword(event.target.value.slice(0, 128))} autoComplete="current-password" required />
              <button type="button" className={styles.textAction} onClick={() => { setEmail(identifier.includes("@") ? identifier : ""); switchAuthMode("recovery"); }}>{authCopy.forgotPassword}</button>
              {notice ? <p className={styles.notice}>{notice}</p> : null}
              {error ? <p className={styles.error}>{error}</p> : null}
              <PublicButton type="submit" disabled={working || password.length < 8 || !identifier.trim()} trailingIcon="arrowRight">{working ? copy.signingIn : copy.signIn}</PublicButton>
            </form> : null}

            {authMode === "register" && legacyPassword ? <>
              <div className={styles.modeIntro}><strong>{authCopy.registerTab}</strong><p>{authCopy.registrationBody}</p></div>
              {authStep === "form" ? <form onSubmit={startRegistration} className={styles.form}>
                <div className={styles.nameGrid}>
                  <PublicTextField label={authCopy.firstName} leadingIcon="person" value={firstName} onChange={(event) => setFirstName(event.target.value.slice(0, 120))} autoComplete="given-name" required />
                  <PublicTextField label={authCopy.lastName} leadingIcon="person" value={lastName} onChange={(event) => setLastName(event.target.value.slice(0, 120))} autoComplete="family-name" required />
                </div>
                <PublicTextField label={authCopy.email} leadingIcon="envelope" type="email" value={email} onChange={(event) => setEmail(event.target.value.slice(0, 254))} autoComplete="email" required />
                <PublicTextField label={copy.password} leadingIcon="lock" type="password" value={password} onChange={(event) => setPassword(event.target.value.slice(0, 128))} autoComplete="new-password" minLength={8} required />
                <PublicTextField label={authCopy.confirmPassword} leadingIcon="lock" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value.slice(0, 128))} autoComplete="new-password" minLength={8} required />
                {error ? <p className={styles.error}>{error}</p> : null}
                <PublicButton type="submit" disabled={working || !firstName.trim() || !lastName.trim() || !email.trim() || password.length < 8 || confirmPassword.length < 8} trailingIcon="arrowRight">{authCopy.sendCode}</PublicButton>
              </form> : <form onSubmit={confirmRegistration} className={styles.form}>
                <PublicTextField label={authCopy.verificationCode} hint="6 digits" leadingIcon="numberCircle" inputMode="numeric" autoComplete="one-time-code" value={verificationCode} onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, "").slice(0, 6))} required />
                {notice ? <p className={styles.notice}>{notice}</p> : null}
                {error ? <p className={styles.error}>{error}</p> : null}
                <PublicButton type="submit" disabled={working || verificationCode.length !== 6} trailingIcon="arrowRight">{authCopy.createAccount}</PublicButton>
                <button type="button" className={styles.textAction} onClick={() => switchAuthMode("login")}>{authCopy.backToSignIn}</button>
              </form>}
            </> : null}

            {authMode === "recovery" ? <>
              <div className={styles.modeIntro}><strong>{authCopy.recoveryTitle}</strong><p>{authCopy.recoveryBody}</p></div>
              {authStep === "form" ? <form onSubmit={startRecovery} className={styles.form}>
                <PublicTextField label={authCopy.email} leadingIcon="envelope" type="email" value={email} onChange={(event) => setEmail(event.target.value.slice(0, 254))} autoComplete="email" required />
                {error ? <p className={styles.error}>{error}</p> : null}
                <PublicButton type="submit" disabled={working || !email.trim()} trailingIcon="arrowRight">{authCopy.sendCode}</PublicButton>
                <button type="button" className={styles.textAction} onClick={() => switchAuthMode("login")}>{authCopy.backToSignIn}</button>
              </form> : <form onSubmit={confirmRecovery} className={styles.form}>
                <PublicTextField label={authCopy.verificationCode} hint="6 digits" leadingIcon="numberCircle" inputMode="numeric" autoComplete="one-time-code" value={verificationCode} onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, "").slice(0, 6))} required />
                <PublicTextField label={authCopy.newPassword} leadingIcon="lock" type="password" value={password} onChange={(event) => setPassword(event.target.value.slice(0, 128))} autoComplete="new-password" minLength={8} required />
                <PublicTextField label={authCopy.confirmPassword} leadingIcon="lock" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value.slice(0, 128))} autoComplete="new-password" minLength={8} required />
                {notice ? <p className={styles.notice}>{notice}</p> : null}
                {error ? <p className={styles.error}>{error}</p> : null}
                <PublicButton type="submit" disabled={working || verificationCode.length !== 6 || password.length < 8 || confirmPassword.length < 8} trailingIcon="arrowRight">{authCopy.resetPassword}</PublicButton>
                <button type="button" className={styles.textAction} onClick={() => switchAuthMode("login")}>{authCopy.backToSignIn}</button>
              </form>}
            </> : null}

            {authMode !== "recovery" ? <>
              <div className={styles.divider}><span />{copy.or}<span /></div>
              <div className={styles.socialBlock}>
                <div><strong>{copy.socialTitle}</strong><p>{copy.socialBody}</p></div>
                <button type="button" className={styles.appleButton} onClick={() => void appleSignIn()} disabled={working}><span className={styles.appleGlyph}><Symbol name="apple" size={20} /></span>{copy.apple}</button>
                {GOOGLE_WEB_CLIENT_ID ? <div ref={googleMount} className={styles.googleMount} aria-label={copy.google} /> : <button type="button" className={styles.providerPlaceholder} onClick={() => setError(copy.configMissing)}>{copy.google}</button>}
              </div>
              <div className={styles.createBlock}><span className={styles.createIcon}><Symbol name="sparkles" size={20} /></span><div><strong>{copy.createTitle}</strong><p>{copy.createBody}</p><PublicButtonLink href="/generator" tone="quiet" size="compact" trailingIcon="arrowRight">{copy.createCta}</PublicButtonLink></div></div>
            </> : null}
          </div>
        </section>
      </main>
    );
  }

  const name = dashboard.account.displayName || [dashboard.account.firstName, dashboard.account.lastName].filter(Boolean).join(" ") || "Iumrah pilgrim";
  const publicURL = typeof dashboard.publicCard?.url === "string" ? dashboard.publicCard.url : "";
  return (
    <main className={styles.page}>
      <section className={styles.dashboardHero}>
        <div className={styles.identityCard}>
          <div className={styles.identityGlow} />
          <div className={styles.identityTop}><div><span>iumrah ID</span><small>{copy.permanent}</small></div><span className={styles.verifiedSeal}><Symbol name="check" size={15} /></span></div>
          <div className={styles.identityMain}><h1>{name}</h1><strong>{dashboard.account.iumrahID}</strong></div>
          <div className={styles.identityBottom}><span><Symbol name="shield" size={16} />{copy.verified}</span><small>iumrah.app</small></div>
        </div>
        <div className={styles.dashboardIntro}>
          <span className={styles.eyebrow}>{copy.eyebrow}</span>
          <h2>{name}</h2>
          <p>{copy.body}</p>
          <div className={styles.dashboardActions}>
            <PublicButton tone="light" size="compact" onClick={() => void copyID()}>{copied ? copy.copied : copy.copyID}</PublicButton>
            {publicURL ? <a className={styles.shareLink} href={publicURL} target="_blank" rel="noreferrer">{copy.shareCard}<Symbol name="arrowRight" size={16} /></a> : null}
            <button type="button" className={styles.signOut} onClick={() => void signOut()}>{copy.signOut}</button>
          </div>
        </div>
      </section>

      <section className={styles.tripSection}>
        <div className={styles.sectionHeading}><span>{copy.activeTrip}</span><h2>{activeTrip ? statusLabel(activeTrip.status, locale) : copy.noTrips}</h2></div>
        {activeTrip ? <div className={styles.pastGrid}>{activeTrips.map(trip => <TripCard key={trip.bookingID} trip={trip} copy={copy} locale={locale} canManage />)}</div> : <div className={styles.emptyState}><span><Symbol name="map" size={23} /></span><div><strong>{copy.noTrips}</strong><p>{copy.noTripsBody}</p></div><PublicButtonLink href="/generator" size="compact" trailingIcon="arrowRight">{copy.createCta}</PublicButtonLink></div>}
      </section>

      {pastTrips.length ? <section className={styles.tripSection}><div className={styles.sectionHeading}><span>{copy.previousTrips}</span><h2>{pastTrips.length}</h2></div><div className={styles.pastGrid}>{pastTrips.map((trip) => <TripCard key={trip.bookingID} trip={trip} copy={copy} locale={locale} canManage />)}</div></section> : null}
      <GuestBookingAccess />
    </main>
  );
}

export function PublicIdentityExperience({ id, shareToken }: { id: string; shareToken: string }) {
  const { locale } = useSiteLocale();
  const copy = localizeCopy(COPY, locale, "account");
  const [data, setData] = useState<{ identity: { iumrahID: string; displayName: string; verified: boolean }; trips: DashboardTrip[] } | null>(null);
  const [loading, setLoading] = useState(Boolean(shareToken));
  const [publicCopied, setPublicCopied] = useState(false);

  useEffect(() => {
    if (!shareToken) return;
    const controller = new AbortController();
    fetch(`/api/account/public/${encodeURIComponent(id)}?v=${encodeURIComponent(shareToken)}`, { cache: "no-store", signal: controller.signal })
      .then(async (response) => response.ok ? response.json() : null)
      .then((value) => setData(value))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [id, shareToken]);

  const normalized = id.replace(/\D/g, "").padStart(8, "0");
  const identity = data?.identity;
  const active = data?.trips.find((trip) => !isPastTrip(trip)) ?? null;
  const previous = data?.trips.filter(isPastTrip) ?? [];
  const publicLabels = {
    ru: { name: "Паломник Iumrah", card: "Защищённая Iumrah ID-карта", linked: "Эта ссылка подтверждена Iumrah и показывает только безопасную часть маршрута — без контактов, паспорта, платежей и приватных документов.", closed: "Данные поездки открываются только по подписанной QR-ссылке владельца. По одному номеру ID приватная информация не раскрывается." },
    en: { name: "Iumrah pilgrim", card: "Protected Iumrah ID card", linked: "This Iumrah link shows only a safe trip summary — never contact, passport, payment or private-document data.", closed: "Trip data opens only through the owner’s signed QR link. A numeric ID alone never exposes private travel data." },
    uz: { name: "Iumrah ziyoratchisi", card: "Himoyalangan Iumrah ID kartasi", linked: "Bu havola Iumrah tomonidan tasdiqlangan va faqat safarning xavfsiz qismini ko‘rsatadi — aloqa, pasport, to‘lov va shaxsiy hujjatlarsiz.", closed: "Safar ma’lumotlari faqat egasining tasdiqlangan QR havolasi orqali ochiladi. ID raqamining o‘zi maxfiy ma’lumotlarni ko‘rsatmaydi." },
    "uz-Cyrl": { name: "Iumrah зиёратчиси", card: "Ҳимояланган Iumrah ID картаси", linked: "Бу ҳавола Iumrah томонидан тасдиқланган ва фақат сафарнинг хавфсиз қисмини кўрсатади — алоқа, паспорт, тўлов ва шахсий ҳужжатларсиз.", closed: "Сафар маълумотлари фақат эгасининг тасдиқланган QR ҳаволаси орқали очилади. ID рақамининг ўзи махфий маълумотларни кўрсатмайди." },
  }[locale === "tr" || locale === "id" || locale === "ms" ? "en" : locale];
  const name = identity?.displayName || publicLabels.name;

  return (
    <main className={styles.page}>
      <section className={styles.publicHero}>
        <div className={styles.identityCard}>
          <div className={styles.identityGlow} />
          <div className={styles.identityTop}><div><span>iumrah ID</span><small>{copy.permanent}</small></div>{identity?.verified ? <span className={styles.verifiedSeal}><Symbol name="check" size={15} /></span> : null}</div>
          <div className={styles.identityMain}><h1>{name}</h1><strong>{identity?.iumrahID || normalized}</strong></div>
          <div className={styles.identityBottom}><span><Symbol name="shield" size={16} />{identity?.verified ? copy.verified : "Iumrah ID"}</span><small>iumrah.app</small></div>
        </div>
        <div className={styles.publicCopy}>
          <span className={styles.eyebrow}>{({ ru: "ЦИФРОВОЙ ID ПАЛОМНИКА", en: "DIGITAL PILGRIM ID", uz: "ZIYORATCHINING RAQAMLI ID KARTASI", "uz-Cyrl": "ЗИЁРАТЧИНИНГ РАҚАМЛИ ID КАРТАСИ", tr: "DİJİTAL HACI KİMLİĞİ", id: "IDENTITAS DIGITAL JAMAAH", ms: "IDENTITI DIGITAL JEMAAH" } as Record<string, string>)[locale]}</span>
          <h2>{loading ? copy.loading : identity ? name : publicLabels.card}</h2>
          <p>{identity ? publicLabels.linked : publicLabels.closed}</p>
          {identity ? <PublicButton tone="quiet" size="compact" onClick={() => { void navigator.clipboard.writeText(identity.iumrahID); setPublicCopied(true); window.setTimeout(() => setPublicCopied(false), 1400); }}>{publicCopied ? copy.copied : copy.copyID}</PublicButton> : <PublicButtonLink href={`/account?id=${encodeURIComponent(normalized)}`} trailingIcon="arrowRight">{copy.signIn}</PublicButtonLink>}
        </div>
      </section>

      {identity && active ? <section className={styles.tripSection}><div className={styles.sectionHeading}><span>{copy.activeTrip}</span><h2>{statusLabel(active.status, locale)}</h2></div><TripCard trip={active} copy={copy} locale={locale} /></section> : null}
      {identity && previous.length ? <section className={styles.tripSection}><div className={styles.sectionHeading}><span>{copy.previousTrips}</span><h2>{previous.length}</h2></div><div className={styles.pastGrid}>{previous.map((trip) => <TripCard key={trip.bookingID} trip={trip} copy={copy} locale={locale} />)}</div></section> : null}
    </main>
  );
}
