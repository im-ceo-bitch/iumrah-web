"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PublicSegmentedNav } from "@/components/platform/PublicSegmentedNav";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { SiteLocale } from "@/lib/site-i18n";
import styles from "./HomePage.module.css";

const APP_STORE_URL = "https://apps.apple.com/uz/app/iumrah-%D0%BF%D1%80%D0%B8%D0%B2%D0%B0%D1%82%D0%BD%D0%B0%D1%8F-%D1%83%D0%BC%D1%80%D0%B0/id6759577859?l=ru";
const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=com.iumrah.app&pcampaignid=web_share";

type FooterCopy = {
  description: string;
  download: string;
  appStore: string;
  googlePlay: string;
  platform: string;
  services: string;
  company: string;
  integrations: string;
  policies: string;
  home: string;
  flights: string;
  hotels: string;
  configurator: string;
  id: string;
  bookings: string;
  journey: string;
  care: string;
  advisor: string;
  packageEngineSystem: string;
  about: string;
  support: string;
  telegram: string;
  chatgpt: string;
  privacy: string;
  refund: string;
  terms: string;
  quickHome: string;
  quickHotels: string;
  quickSupport: string;
  quickAccount: string;
  quickAria: string;
};

const COPY: Record<SiteLocale, FooterCopy> = {
  ru: {
    description: "Персональная Умра — перелёт, отели, трансфер и поддержка в одной платформе.",
    download: "Загрузить в", appStore: "App Store", googlePlay: "Google Play",
    platform: "Платформа", services: "Сервисы", company: "Информация", integrations: "Интеграции", policies: "Политики",
    home: "Главная", flights: "Авиабилеты", hotels: "Отели", configurator: "Собрать Умру", id: "Iumrah ID", bookings: "Бронирования", journey: "Моя поездка",
    care: "Iumrah Care", advisor: "Advisor", packageEngineSystem: "Система пакетов", about: "О проекте", support: "Поддержка",
    telegram: "Telegram", chatgpt: "ChatGPT",
    privacy: "Политика конфиденциальности", refund: "Политика возврата", terms: "Условия использования",
    quickHome: "Главное", quickHotels: "Отели", quickSupport: "Поддержка", quickAccount: "Аккаунт", quickAria: "Быстрая навигация",
  },
  en: {
    description: "Private Umrah — flights, hotels, transfer and care in one platform.",
    download: "Download on the", appStore: "App Store", googlePlay: "Google Play",
    platform: "Platform", services: "Services", company: "Company", integrations: "Integrations", policies: "Policies",
    home: "Home", flights: "Flights", hotels: "Hotels", configurator: "Build Umrah", id: "Iumrah ID", bookings: "Bookings", journey: "My trip",
    care: "Iumrah Care", advisor: "Advisor", packageEngineSystem: "Package Engine System", about: "About", support: "Support",
    telegram: "Telegram", chatgpt: "ChatGPT",
    privacy: "Privacy Policy", refund: "Refund Policy", terms: "Terms of Use",
    quickHome: "Home", quickHotels: "Hotels", quickSupport: "Support", quickAccount: "Account", quickAria: "Quick navigation",
  },
  uz: {
    description: "Shaxsiy Umra — parvoz, mehmonxona, transfer va yordam bitta platformada.",
    download: "Yuklab oling", appStore: "App Store", googlePlay: "Google Play",
    platform: "Platforma", services: "Xizmatlar", company: "Ma’lumot", integrations: "Integratsiyalar", policies: "Siyosatlar",
    home: "Bosh sahifa", flights: "Aviabiletlar", hotels: "Mehmonxonalar", configurator: "Umra yaratish", id: "Iumrah ID", bookings: "Bronlar", journey: "Safarim",
    care: "Iumrah Care", advisor: "Advisor", packageEngineSystem: "Paketlar tizimi", about: "Loyiha haqida", support: "Yordam",
    telegram: "Telegram", chatgpt: "ChatGPT",
    privacy: "Maxfiylik siyosati", refund: "Qaytarish siyosati", terms: "Foydalanish shartlari",
    quickHome: "Bosh sahifa", quickHotels: "Mehmonxona", quickSupport: "Yordam", quickAccount: "Akkaunt", quickAria: "Tezkor navigatsiya",
  },
  "uz-Cyrl": {
    description: "Шахсий Умра — парвоз, меҳмонхона, трансфер ва ёрдам битта платформада.",
    download: "Юклаб олинг", appStore: "App Store", googlePlay: "Google Play",
    platform: "Платформа", services: "Хизматлар", company: "Маълумот", integrations: "Интеграциялар", policies: "Сиёсатлар",
    home: "Бош саҳифа", flights: "Авиачипталар", hotels: "Меҳмонхоналар", configurator: "Умра яратиш", id: "Iumrah ID", bookings: "Бронлар", journey: "Сафарим",
    care: "Iumrah Care", advisor: "Advisor", packageEngineSystem: "Пакетлар тизими", about: "Лойиҳа ҳақида", support: "Ёрдам",
    telegram: "Telegram", chatgpt: "ChatGPT",
    privacy: "Махфийлик сиёсати", refund: "Қайтариш сиёсати", terms: "Фойдаланиш шартлари",
    quickHome: "Бош саҳифа", quickHotels: "Меҳмонхона", quickSupport: "Ёрдам", quickAccount: "Аккаунт", quickAria: "Тезкор навигация",
  },
};

export function MarketingFooter() {
  const { locale } = useSiteLocale();
  const pathname = usePathname();
  const copy = COPY[locale];
  const activeQuickHref = pathname === "/"
    ? "/"
    : pathname.startsWith("/hotels")
      ? "/hotels"
      : pathname.startsWith("/support")
        ? "/support"
        : pathname.startsWith("/account")
          ? "/account"
          : null;

  const quickItems = [
    { href: "/", label: copy.quickHome, icon: "sparkles" as const },
    { href: "/hotels", label: copy.quickHotels, icon: "bed" as const },
    { href: "/support", label: copy.quickSupport, icon: "message" as const },
    { href: "/account", label: copy.quickAccount, icon: "person" as const },
  ];

  return (
    <>
      <div className={styles.footerQuickNav}>
        <PublicSegmentedNav ariaLabel={copy.quickAria} items={quickItems} activeHref={activeQuickHref} />
      </div>
      <footer className={styles.marketingFooter}>
      <div className={styles.footerTopGrid}>
        <div className={styles.footerBrandColumn}>
          <Image src="/iumrah-logo-clean.png" alt="iumrah" width={1792} height={704} className={styles.footerBrand} />
          <p>{copy.description}</p>
          <div className={styles.storeButtons}>
            <a className={styles.storeButton} href={APP_STORE_URL} target="_blank" rel="noreferrer" aria-label={`${copy.download} ${copy.appStore}`}>
              <span className={styles.storeIconWrap} aria-hidden="true">
                <svg className={styles.storeIcon} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16.365 12.712c-.027-2.91 2.384-4.31 2.495-4.38-1.36-1.987-3.475-2.258-4.217-2.29-1.794-.181-3.5 1.058-4.409 1.058-.907 0-2.314-1.031-3.802-1.004-1.956.029-3.76 1.138-4.765 2.884-2.035 3.523-.517 8.741 1.463 11.601.968 1.4 2.121 2.971 3.635 2.916 1.459-.058 2.008-.944 3.772-.944 1.765 0 2.26.944 3.8.911 1.57-.027 2.565-1.425 3.527-2.829 1.116-1.63 1.575-3.206 1.602-3.287-.034-.011-3.073-1.18-3.101-4.636Zm-2.76-7.313c.806-.978 1.35-2.338 1.202-3.694-1.164.047-2.572.774-3.406 1.751-.748.865-1.404 2.246-1.228 3.567 1.299.101 2.625-.662 3.433-1.624Z"/>
                </svg>
              </span>
              <span><small>{copy.download}</small><strong>{copy.appStore}</strong></span>
            </a>
            <a className={styles.storeButton} href={GOOGLE_PLAY_URL} target="_blank" rel="noreferrer" aria-label={`${copy.download} ${copy.googlePlay}`}>
              <span className={styles.storeIconWrap} aria-hidden="true">
                <svg className={styles.storeIcon} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3.5 3.75 13.885 14.1 4.35 19.6A2 2 0 0 1 3.5 17.9V3.75Z" fill="#34A853"/>
                  <path d="M15.45 15.65 18.12 18.3c.82.81.72 2.2-.2 2.87L6.15 20.4l9.3-4.75Z" fill="#FBBC04"/>
                  <path d="M18.7 10.92c1.07.58 1.07 2.11 0 2.69l-2.36 1.28-2.95-2.95 2.95-2.95 2.36 1.93Z" fill="#EA4335"/>
                  <path d="M6.15 3.6 17.9 10.35c.92.67 1.02 2.06.2 2.87l-2.65 2.65L3.5 3.75c0-.69.37-1.33.98-1.67.5-.28 1.11-.27 1.67-.08Z" fill="#4285F4"/>
                </svg>
              </span>
              <span><small>{copy.download}</small><strong>{copy.googlePlay}</strong></span>
            </a>
          </div>
        </div>

        <nav className={styles.footerNav} aria-label="Sitemap">
          <div>
            <strong>{copy.platform}</strong>
            <Link href="/">{copy.home}</Link>
            <Link href="/flights">{copy.flights}</Link>
            <Link href={`/${locale}/umrah`}>{locale === "ru" ? "Направления умры" : locale === "en" ? "Umrah destinations" : locale === "uz" ? "Umra yo‘nalishlari" : "Умра йўналишлари"}</Link>
            <Link href="/hotels">{copy.hotels}</Link>
            <Link href="/generator">{copy.configurator}</Link>
            <Link href="/booking">{copy.bookings}</Link>
            <Link href="/account">{copy.id}</Link>
          </div>
          <div>
            <strong>{copy.services}</strong>
            <Link href="/care">{copy.care}</Link>
            <Link href="/products/advisor">{copy.advisor}</Link>
            <Link href="/package-engine-system">{copy.packageEngineSystem}</Link>
            <Link href="/journey">{copy.journey}</Link>
          </div>
          <div>
            <strong>{copy.company}</strong>
            <Link href="/about">{copy.about}</Link>
            <Link href="/support">{copy.support}</Link>
          </div>
          <div>
            <strong>{copy.integrations}</strong>
            <Link href="/integrations/telegram">{copy.telegram}</Link>
            <Link href="/integrations/chatgpt">{copy.chatgpt}</Link>
          </div>
          <div>
            <strong>{copy.policies}</strong>
            <Link href="/refund">{copy.refund}</Link>
            <Link href="/privacy">{copy.privacy}</Link>
            <Link href="/terms">{copy.terms}</Link>
          </div>
        </nav>
      </div>

      <div className={styles.footerContact}>
        <a href="tel:+998508898845">+998 50 889 88 45</a>
        <a href="tg://resolve?phone=998508898845">Telegram · +998 50 889 88 45</a>
      </div>

      <div className={styles.footerBottom}>
        <span>© 2026 iumrah. {locale === "ru" ? "Все права защищены." : locale === "en" ? "All rights reserved." : locale === "uz" ? "Barcha huquqlar himoyalangan." : "Барча ҳуқуқлар ҳимояланган."}</span>
        <span className={styles.footerDomains}>
          <a href="https://iumrah.uz">iumrah.uz</a>
          <a href="https://iumrahproject.com">iumrahproject.com</a>
          <a href="https://iumrah.app">iumrah.app</a>
        </span>
      </div>
      </footer>
    </>
  );
}
