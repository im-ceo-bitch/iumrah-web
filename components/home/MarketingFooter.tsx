"use client";

import { localizeCopy } from "@/lib/web-locale-bridge";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PublicSegmentedNav } from "@/components/platform/PublicSegmentedNav";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { LegacySiteLocale, SiteLocale } from "@/lib/site-i18n";
import { WorldDots } from "@/components/platform/WorldDots";
import styles from "./HomePage.module.css";
import storeStyles from "./MarketingFooterStores.module.css";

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
  help: string;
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
  destinations: string;
  copyright: string;
  mobileAppAria: string;
  sitemapAria: string;
};

const COPY: Record<LegacySiteLocale, FooterCopy> = {
  ru: {
    description: "Персональная Умра — перелёт, отели, трансфер и поддержка в одной платформе.",
    download: "Загрузить в", appStore: "App Store", googlePlay: "Google Play",
    platform: "Платформа", services: "Сервисы", company: "Информация", integrations: "Интеграции", policies: "Политики",
    home: "Главная", flights: "Авиабилеты", hotels: "Отели", configurator: "Собрать Умру", id: "Iumrah ID", bookings: "Бронирования", journey: "Моя поездка",
    care: "Iumrah Care", advisor: "Advisor", packageEngineSystem: "Система пакетов", about: "О проекте", support: "Поддержка", help: "Центр помощи",
    telegram: "Telegram", chatgpt: "ChatGPT",
    privacy: "Политика конфиденциальности", refund: "Политика возврата", terms: "Условия использования",
    quickHome: "Главное", quickHotels: "Отели", quickSupport: "Поддержка", quickAccount: "Аккаунт", quickAria: "Быстрая навигация",
    destinations: "Направления умры",
    copyright: "Все права защищены.",
    mobileAppAria: "Мобильное приложение iumrah",
    sitemapAria: "Карта сайта",

  },
  en: {
    description: "Private Umrah — flights, hotels, transfer and care in one platform.",
    download: "Download on the", appStore: "App Store", googlePlay: "Google Play",
    platform: "Platform", services: "Services", company: "Company", integrations: "Integrations", policies: "Policies",
    home: "Home", flights: "Flights", hotels: "Hotels", configurator: "Build Umrah", id: "Iumrah ID", bookings: "Bookings", journey: "My trip",
    care: "Iumrah Care", advisor: "Advisor", packageEngineSystem: "Package Engine System", about: "About", support: "Support", help: "Help Center",
    telegram: "Telegram", chatgpt: "ChatGPT",
    privacy: "Privacy Policy", refund: "Refund Policy", terms: "Terms of Use",
    quickHome: "Home", quickHotels: "Hotels", quickSupport: "Support", quickAccount: "Account", quickAria: "Quick navigation",
    destinations: "Umrah destinations",
    copyright: "All rights reserved.",
    mobileAppAria: "iumrah mobile app",
    sitemapAria: "Sitemap",

  },
  uz: {
    description: "Shaxsiy Umra — parvoz, mehmonxona, transfer va yordam bitta platformada.",
    download: "Yuklab oling", appStore: "App Store", googlePlay: "Google Play",
    platform: "Platforma", services: "Xizmatlar", company: "Ma’lumot", integrations: "Integratsiyalar", policies: "Siyosatlar",
    home: "Bosh sahifa", flights: "Aviabiletlar", hotels: "Mehmonxonalar", configurator: "Umra yaratish", id: "Iumrah ID", bookings: "Bronlar", journey: "Safarim",
    care: "Iumrah Care", advisor: "Advisor", packageEngineSystem: "Paketlar tizimi", about: "Loyiha haqida", support: "Yordam", help: "Yordam markazi",
    telegram: "Telegram", chatgpt: "ChatGPT",
    privacy: "Maxfiylik siyosati", refund: "Qaytarish siyosati", terms: "Foydalanish shartlari",
    quickHome: "Bosh sahifa", quickHotels: "Mehmonxona", quickSupport: "Yordam", quickAccount: "Akkaunt", quickAria: "Tezkor navigatsiya",
    destinations: "Umra yo‘nalishlari",
    copyright: "Barcha huquqlar himoyalangan.",
    mobileAppAria: "iumrah mobil ilovasi",
    sitemapAria: "Sayt xaritasi",

  },
  "uz-Cyrl": {
    description: "Шахсий Умра — парвоз, меҳмонхона, трансфер ва ёрдам битта платформада.",
    download: "Юклаб олинг", appStore: "App Store", googlePlay: "Google Play",
    platform: "Платформа", services: "Хизматлар", company: "Маълумот", integrations: "Интеграциялар", policies: "Сиёсатлар",
    home: "Бош саҳифа", flights: "Авиачипталар", hotels: "Меҳмонхоналар", configurator: "Умра яратиш", id: "Iumrah ID", bookings: "Бронлар", journey: "Сафарим",
    care: "Iumrah Care", advisor: "Advisor", packageEngineSystem: "Пакетлар тизими", about: "Лойиҳа ҳақида", support: "Ёрдам", help: "Ёрдам маркази",
    telegram: "Telegram", chatgpt: "ChatGPT",
    privacy: "Махфийлик сиёсати", refund: "Қайтариш сиёсати", terms: "Фойдаланиш шартлари",
    quickHome: "Бош саҳифа", quickHotels: "Меҳмонхона", quickSupport: "Ёрдам", quickAccount: "Аккаунт", quickAria: "Тезкор навигация",
    destinations: "Умра йўналишлари",
    copyright: "Барча ҳуқуқлар ҳимояланган.",
    mobileAppAria: "iumrah мобил иловаси",
    sitemapAria: "Сайт харитаси",

  },
};

export function MarketingFooter() {
  const { locale } = useSiteLocale();
  const pathname = usePathname();
  const copy = localizeCopy(COPY, locale, "footer");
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
      <WorldDots opacity={0.4125} />
      <div className={styles.footerTopGrid}>
        <div className={styles.footerBrandColumn}>
          <Image src="/iumrah-logo-clean.png" alt="iumrah" width={1792} height={704} className={styles.footerBrand} />
          <p>{copy.description}</p>
          <div className={storeStyles.storeButtons} aria-label={copy.mobileAppAria}>
            <a className={storeStyles.storeButton} href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" aria-label={`${copy.download} ${copy.appStore}`}>
              <Image className={storeStyles.storeLogo} src="/store-logos/apple.png" alt="" aria-hidden="true" width={256} height={256} />
              <span className={storeStyles.storeLabel}>
                <small>{copy.download}</small>
                <strong>{copy.appStore}</strong>
              </span>
            </a>
            <a className={storeStyles.storeButton} href={GOOGLE_PLAY_URL} target="_blank" rel="noopener noreferrer" aria-label={`${copy.download} ${copy.googlePlay}`}>
              <Image className={storeStyles.storeLogo} src="/store-logos/google-play.png" alt="" aria-hidden="true" width={256} height={256} />
              <span className={storeStyles.storeLabel}>
                <small>{copy.download}</small>
                <strong>{copy.googlePlay}</strong>
              </span>
            </a>
          </div>
        </div>

        <nav className={styles.footerNav} aria-label={copy.sitemapAria}>
          <div>
            <strong>{copy.platform}</strong>
            <Link href="/">{copy.home}</Link>
            <Link href="/flights">{copy.flights}</Link>
            <Link href={`/${locale}/umrah`}>{copy.destinations}</Link>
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
            <Link href="/help">{copy.help}</Link>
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
        <span>© 2026 iumrah. {copy.copyright}</span>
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
