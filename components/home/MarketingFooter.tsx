"use client";

import Image from "next/image";
import Link from "next/link";
import { Symbol } from "@/components/design/Symbol";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { SiteLocale } from "@/lib/site-i18n";
import styles from "./HomePage.module.css";

const APP_STORE_URL = "https://apps.apple.com/uz/app/iumrah-%D0%BF%D1%80%D0%B8%D0%B2%D0%B0%D1%82%D0%BD%D0%B0%D1%8F-%D1%83%D0%BC%D1%80%D0%B0/id6759577859?l=ru";

type FooterCopy = {
  description: string;
  download: string;
  appStore: string;
  legal: string;
  platform: string;
  services: string;
  company: string;
  home: string;
  flights: string;
  hotels: string;
  configurator: string;
  id: string;
  bookings: string;
  journey: string;
  care: string;
  advisor: string;
  bookingStatusBot: string;
  packageEngineSystem: string;
  about: string;
  support: string;
  privacy: string;
  refund: string;
  terms: string;
};

const COPY: Record<SiteLocale, FooterCopy> = {
  ru: {
    description: "Персональная Umrah — перелёт, отели, трансфер и поддержка в одной платформе.",
    download: "Загрузить в", appStore: "App Store", legal: "iumrah · Born in Makkah · Since 2026",
    platform: "Платформа", services: "Сервисы", company: "Информация",
    home: "Главная", flights: "Авиабилеты", hotels: "Отели", configurator: "Собрать Умру", id: "Iumrah ID", bookings: "Бронирования", journey: "Моя поездка",
    care: "Iumrah Care", advisor: "Advisor", bookingStatusBot: "iUmrah Booking Status · Telegram-бот", packageEngineSystem: "Package Engine System", about: "О проекте", support: "Поддержка",
    privacy: "Конфиденциальность", refund: "Возвраты", terms: "Условия",
  },
  en: {
    description: "Private Umrah — flights, hotels, transfer and care in one platform.",
    download: "Download on the", appStore: "App Store", legal: "iumrah · Born in Makkah · Since 2026",
    platform: "Platform", services: "Services", company: "Company",
    home: "Home", flights: "Flights", hotels: "Hotels", configurator: "Build Umrah", id: "Iumrah ID", bookings: "Bookings", journey: "My trip",
    care: "Iumrah Care", advisor: "Advisor", bookingStatusBot: "iUmrah Booking Status · Telegram bot", packageEngineSystem: "Package Engine System", about: "About", support: "Support",
    privacy: "Privacy", refund: "Refunds", terms: "Terms",
  },
  uz: {
    description: "Shaxsiy Umra — parvoz, mehmonxona, transfer va yordam bitta platformada.",
    download: "Yuklab oling", appStore: "App Store", legal: "iumrah · Born in Makkah · Since 2026",
    platform: "Platforma", services: "Xizmatlar", company: "Ma’lumot",
    home: "Bosh sahifa", flights: "Aviabiletlar", hotels: "Mehmonxonalar", configurator: "Umra yaratish", id: "Iumrah ID", bookings: "Bronlar", journey: "Safarim",
    care: "Iumrah Care", advisor: "Advisor", bookingStatusBot: "iUmrah Booking Status · Telegram bot", packageEngineSystem: "Package Engine System", about: "Loyiha haqida", support: "Yordam",
    privacy: "Maxfiylik", refund: "Qaytarish", terms: "Shartlar",
  },
  "uz-Cyrl": {
    description: "Шахсий Умра — парвоз, меҳмонхона, трансфер ва ёрдам битта платформада.",
    download: "Юклаб олинг", appStore: "App Store", legal: "iumrah · Born in Makkah · Since 2026",
    platform: "Платформа", services: "Хизматлар", company: "Маълумот",
    home: "Бош саҳифа", flights: "Авиачипталар", hotels: "Меҳмонхоналар", configurator: "Умра яратиш", id: "Iumrah ID", bookings: "Бронлар", journey: "Сафарим",
    care: "Iumrah Care", advisor: "Advisor", bookingStatusBot: "iUmrah Booking Status · Telegram бот", packageEngineSystem: "Package Engine System", about: "Лойиҳа ҳақида", support: "Ёрдам",
    privacy: "Махфийлик", refund: "Қайтариш", terms: "Шартлар",
  },
};

export function MarketingFooter() {
  const { locale } = useSiteLocale();
  const copy = COPY[locale];

  return (
    <footer className={styles.marketingFooter}>
      <div className={styles.footerTopGrid}>
        <div className={styles.footerBrandColumn}>
          <Image src="/iumrah-logo-clean.png" alt="iumrah" width={1792} height={704} className={styles.footerBrand} />
          <p>{copy.description}</p>
          <a className={styles.appStoreButton} href={APP_STORE_URL} target="_blank" rel="noreferrer" aria-label={`${copy.download} ${copy.appStore}`}>
            <span className={styles.appleMark} aria-hidden="true"><Symbol name="apple" size={30} /></span>
            <span><small>{copy.download}</small><strong>{copy.appStore}</strong></span>
          </a>
        </div>

        <nav className={styles.footerNav} aria-label="Sitemap">
          <div>
            <strong>{copy.platform}</strong>
            <Link href="/">{copy.home}</Link>
            <Link href="/flights">{copy.flights}</Link>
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
            <Link href="/telegram">{copy.bookingStatusBot}</Link>
            <Link href="/journey">{copy.journey}</Link>
            <Link href="/support">{copy.support}</Link>
          </div>
          <div>
            <strong>{copy.company}</strong>
            <Link href="/about">{copy.about}</Link>
            <Link href="/privacy">{copy.privacy}</Link>
            <Link href="/refund">{copy.refund}</Link>
            <Link href="/terms">{copy.terms}</Link>
          </div>
        </nav>
      </div>

      <div className={styles.footerContact}>
        <a href="tel:+998508898845">+998 50 889 88 45</a>
        <a href="tg://resolve?phone=998508898845">Telegram · +998 50 889 88 45</a>
        <Link href="/telegram">{copy.bookingStatusBot}</Link>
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
  );
}
