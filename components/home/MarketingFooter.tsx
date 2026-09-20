"use client";

import Image from "next/image";
import Link from "next/link";
import { Symbol } from "@/components/design/Symbol";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { SiteLocale } from "@/lib/site-i18n";
import styles from "./HomePage.module.css";

const APP_STORE_URL = "https://apps.apple.com/uz/app/iumrah-%D0%BF%D1%80%D0%B8%D0%B2%D0%B0%D1%82%D0%BD%D0%B0%D1%8F-%D1%83%D0%BC%D1%80%D0%B0/id6759577859?l=ru";

const COPY: Record<SiteLocale, { description: string; download: string; appStore: string; legal: string; privacy: string; refund: string; terms: string }> = {
  ru: {
    description: "Персональная Umrah — перелёт, отели, трансфер и поддержка в одной платформе.",
    download: "Загрузить в",
    appStore: "App Store",
    legal: "Iumrah Project · Born in Makkah · Since 2026",
    privacy: "Конфиденциальность",
    refund: "Возвраты",
    terms: "Условия",
  },
  en: {
    description: "Private Umrah — flights, hotels, transfer and care in one platform.",
    download: "Download on the",
    appStore: "App Store",
    legal: "Iumrah Project · Born in Makkah · Since 2026",
    privacy: "Privacy",
    refund: "Refunds",
    terms: "Terms",
  },
  uz: {
    description: "Shaxsiy Umra — parvoz, mehmonxona, transfer va yordam bitta platformada.",
    download: "Yuklab oling",
    appStore: "App Store",
    legal: "Iumrah Project · Born in Makkah · Since 2026",
    privacy: "Maxfiylik",
    refund: "Qaytarish",
    terms: "Shartlar",
  },
  "uz-Cyrl": {
    description: "Шахсий Умра — парвоз, меҳмонхона, трансфер ва ёрдам битта платформада.",
    download: "Юклаб олинг",
    appStore: "App Store",
    legal: "Iumrah Project · Born in Makkah · Since 2026",
    privacy: "Махфийлик",
    refund: "Қайтариш",
    terms: "Шартлар",
  },
};

export function MarketingFooter() {
  const { locale } = useSiteLocale();
  const copy = COPY[locale];

  return (
    <footer className={styles.marketingFooter}>
      <div className={styles.footerInner}>
        <div className={styles.footerBrandColumn}>
          <Image src="/iumrah-logo-brand-white.png" alt="Iumrah Project" width={856} height={334} className={styles.footerBrand} />
          <p>{copy.description}</p>
        </div>

        <a className={styles.appStoreButton} href={APP_STORE_URL} target="_blank" rel="noreferrer" aria-label={`${copy.download} ${copy.appStore}`}>
          <span className={styles.appleMark} aria-hidden="true"><Symbol name="apple" size={25} /></span>
          <span><small>{copy.download}</small><strong>{copy.appStore}</strong></span>
        </a>
      </div>

      <div className={styles.footerBottom}>
        <span>{copy.legal}</span>
        <nav aria-label="Legal">
          <Link href="/privacy">{copy.privacy}</Link>
          <Link href="/refund">{copy.refund}</Link>
          <Link href="/terms">{copy.terms}</Link>
        </nav>
      </div>
    </footer>
  );
}
