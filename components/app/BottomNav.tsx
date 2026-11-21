"use client";

import Link from "next/link";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { SiteLocale } from "@/lib/site-i18n";
import { usePathname } from "next/navigation";
import { Symbol, type SymbolName } from "@/components/design/Symbol";

type NavItem = {
  href: string;
  label: string;
  icon: SymbolName;
  matches: (path: string) => boolean;
};


const NAV_COPY: Record<SiteLocale, { home: string; build: string; booking: string; support: string; hotels: string; bookings: string; care: string; account: string; navigation: string; }> = {
  "ru": {"home": "Главная", "build": "Собрать", "booking": "Бронь", "support": "Поддержка", "hotels": "Отели", "bookings": "Бронирование", "care": "Care", "account": "Аккаунт", "navigation": "Основная навигация"},
  "en": {"home": "Home", "build": "Build", "booking": "Booking", "support": "Support", "hotels": "Hotels", "bookings": "Bookings", "care": "Care", "account": "Account", "navigation": "Main navigation"},
  "uz": {"home": "Bosh sahifa", "build": "Umra tuzish", "booking": "Bron", "support": "Yordam", "hotels": "Mehmonxonalar", "bookings": "Bronlash", "care": "Care", "account": "Akkaunt", "navigation": "Asosiy navigatsiya"},
  "uz-Cyrl": {"home": "Бош саҳифа", "build": "Умра тузиш", "booking": "Брон", "support": "Ёрдам", "hotels": "Меҳмонхоналар", "bookings": "Бронлаш", "care": "Care", "account": "Аккаунт", "navigation": "Асосий навигация"},
  "tr": {"home": "Ana sayfa", "build": "Umre oluştur", "booking": "Rezervasyon", "support": "Destek", "hotels": "Oteller", "bookings": "Rezervasyonlar", "care": "Care", "account": "Hesap", "navigation": "Ana menü"},
  "id": {"home": "Beranda", "build": "Buat Umrah", "booking": "Pemesanan", "support": "Dukungan", "hotels": "Hotel", "bookings": "Pemesanan", "care": "Care", "account": "Akun", "navigation": "Navigasi utama"},
  "ms": {"home": "Laman utama", "build": "Bina Umrah", "booking": "Tempahan", "support": "Sokongan", "hotels": "Hotel", "bookings": "Tempahan", "care": "Care", "account": "Akaun", "navigation": "Navigasi utama"},
};

const items: NavItem[] = [
  { href: "/", label: "Главная", icon: "sparkles", matches: (path) => path === "/" },
  { href: "/hotels", label: "Отели", icon: "bed", matches: (path) => path.startsWith("/hotels") || path.startsWith("/flights") },
  { href: "/booking", label: "Бронирование", icon: "calendar", matches: (path) => path.startsWith("/booking") },
  { href: "/support", label: "Поддержка", icon: "message", matches: (path) => path.startsWith("/support") },
  { href: "/account", label: "Аккаунт", icon: "person", matches: (path) => path.startsWith("/account") },
];

const generatorItems = [
  { href: "/", label: "Главная", glyph: "house" },
  { href: "/hotels", label: "Отели", glyph: "building_2" },
  { href: "/booking", label: "Бронирование", glyph: "briefcase_fill" },
  { href: "/support", label: "Care", glyph: "heart_fill" },
  { href: "/account", label: "Account", glyph: "person_crop_circle" },
] as const;

function CupertinoNavGlyph({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      data-icon-system="flutter-cupertino-icons"
      style={{
        fontFamily: "IumrahCupertinoIcons",
        fontFeatureSettings: '"liga"',
        WebkitFontFeatureSettings: '"liga"',
        WebkitFontSmoothing: "antialiased",
        fontSize: 24,
        fontStyle: "normal",
        fontWeight: 400,
        lineHeight: 1,
      }}
    >
      {name}
    </span>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const { locale } = useSiteLocale();
  const labels = NAV_COPY[locale];
  const generator = pathname.startsWith("/generator");

  if (generator) {
    return (
      <nav className="bottom-nav" data-generator="true" aria-label={labels.navigation}>
        <ul className="bottom-nav-inner">
          {generatorItems.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <li key={item.href} className="bottom-nav-slot">
                <Link
                  href={item.href}
                  className="bottom-nav-item"
                  aria-current={active ? "page" : undefined}
                  data-active={active ? "true" : undefined}
                >
                  <span className="bottom-nav-icon" aria-hidden="true"><CupertinoNavGlyph name={item.glyph} /></span>
                  <span className="bottom-nav-label">{({ "/": labels.home, "/hotels": labels.hotels, "/booking": labels.bookings, "/support": labels.care, "/account": labels.account } as Record<string, string>)[item.href] ?? item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav className="bottom-nav" aria-label={labels.navigation}>
      <ul className="bottom-nav-inner">
        {items.map((item) => {
          const active = item.matches(pathname);
          return (
            <li key={item.href} className="bottom-nav-slot">
              <Link
                href={item.href}
                className="bottom-nav-item"
                aria-current={active ? "page" : undefined}
                data-active={active ? "true" : undefined}
              >
                <span className="bottom-nav-icon" aria-hidden="true">
                  <Symbol name={item.icon} size={20} />
                </span>
                <span className="bottom-nav-label">{({ "/": labels.home, "/hotels": labels.hotels, "/booking": labels.bookings, "/support": labels.support, "/account": labels.account } as Record<string, string>)[item.href] ?? item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
