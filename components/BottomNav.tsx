"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Language } from "@/lib/domain";
import { BookingIcon, HeadsetIcon, HomeIcon, PackageIcon } from "@/components/Icons";

const labels: Record<Language, { home: string; build: string; booking: string; support: string }> = {
  ru: { home: "Главная", build: "Собрать", booking: "Booking", support: "Support" },
  uz: { home: "Asosiy", build: "Yig‘ish", booking: "Booking", support: "Support" },
  "uz-cyrl": { home: "Асосий", build: "Йиғиш", booking: "Booking", support: "Support" },
  en: { home: "Home", build: "Build", booking: "Booking", support: "Support" },
};

export function BottomNav({ lang }: { lang: Language }) {
  const pathname = usePathname();
  const items = [
    { key: "home", href: `/${lang}`, icon: HomeIcon },
    { key: "build", href: `/${lang}/build`, icon: PackageIcon },
    { key: "booking", href: `/${lang}/booking`, icon: BookingIcon },
    { key: "support", href: `/${lang}/support`, icon: HeadsetIcon },
  ] as const;

  return <nav className="bottom-nav" aria-label="Primary">
    {items.map((item) => {
      const active = item.key === "home" ? pathname === `/${lang}` : pathname.startsWith(item.href);
      const Icon = item.icon;
      return <Link key={item.key} href={item.href} className={active ? "active" : ""}>
        <span className="bottom-nav-icon"><Icon /></span>
        <span>{labels[lang][item.key]}</span>
      </Link>;
    })}
  </nav>;
}
