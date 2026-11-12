"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { useSiteDictionary, useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { localizePhrase } from "@/lib/web-locale-bridge";
import { WorldDots } from "./WorldDots";
import styles from "./PrimaryTabHeader.module.css";

export function PrimaryTabHeader() {
  const path = usePathname();
  const t = useSiteDictionary();
  const { locale } = useSiteLocale();
  const home = { ru: "Главная", en: "Home", uz: "Asosiy", "uz-Cyrl": "Асосий", tr: "Ana Sayfa", id: "Beranda", ms: "Laman Utama" }[locale];
  const care = { ru: "Поддержка", en: "Care", uz: "Yordam", "uz-Cyrl": "Ёрдам", tr: "Destek", id: "Bantuan", ms: "Bantuan" }[locale];
  const account = { ru: "Аккаунт", en: "Account", uz: "Akkaunt", "uz-Cyrl": "Аккаунт", tr: "Hesap", id: "Akun", ms: "Akaun" }[locale];
  const booking = { ru: "Бронирования", en: "Bookings", uz: "Bronlar", "uz-Cyrl": "Бронлар", tr: "Rezervasyonlar", id: "Pemesanan", ms: "Tempahan" }[locale];
  const items: { href: string; label: string; icon: SymbolName; active: boolean }[] = [
    { href: "/", label: home, icon: "map", active: path === "/" },
    { href: "/hotels", label: t.nav.hotels, icon: "bed", active: path === "/hotels" || path === "/flights" },
    { href: "/booking", label: booking, icon: "archive", active: path === "/booking" },
    { href: "/support", label: care, icon: "message", active: path === "/support" || path === "/care" },
    { href: "/account", label: account, icon: "person", active: path === "/account" },
  ];
  if (!items.some(item => item.active)) return null;
  return <section className={styles.header} data-home={path === "/"} aria-label="iumrah">
    <WorldDots />
    <div className={styles.inner}>
      <Image src="/iumrah/brand/header-wordmark-light.png" width={188} height={58} className={styles.wordmark} alt="iumrah" priority />
      <nav className={styles.tabs} aria-label={localizePhrase("Main navigation", locale)}>
        {items.map(item => <Link href={item.href} key={item.href} className={styles.tab} data-active={item.active} aria-current={item.active ? "page" : undefined}><Symbol name={item.icon} size={19} /><span>{item.label}</span></Link>)}
      </nav>
      {path !== "/" && <div className={styles.title}>{path === "/flights" ? t.nav.flights : items.find(item => item.active)?.label}</div>}
      {(path === "/hotels" || path === "/flights") && <nav className={styles.catalogTabs} aria-label="iumrah catalog"><Link href="/hotels" aria-current={path === "/hotels" ? "page" : undefined}>{t.nav.hotels}</Link><Link href="/flights" aria-current={path === "/flights" ? "page" : undefined}>{t.nav.flights}</Link></nav>}
    </div>
  </section>;
}
