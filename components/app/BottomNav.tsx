"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Symbol, type SymbolName } from "@/components/design/Symbol";

type NavItem = {
  href: string;
  label: string;
  icon: SymbolName;
  matches: (path: string) => boolean;
};

const items: NavItem[] = [
  { href: "/", label: "Главная", icon: "sparkles", matches: (path) => path === "/" },
  { href: "/generator", label: "Собрать", icon: "airplane", matches: (path) => path.startsWith("/generator") },
  { href: "/booking", label: "Бронь", icon: "calendar", matches: (path) => path.startsWith("/booking") },
  { href: "/support", label: "Поддержка", icon: "message", matches: (path) => path.startsWith("/support") },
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
  const generator = pathname.startsWith("/generator");

  if (generator) {
    return (
      <nav className="bottom-nav" data-generator="true" aria-label="Основная навигация">
        <ul className="bottom-nav-inner">
          {generatorItems.map((item) => {
            const active = item.label === "Бронирование";
            return (
              <li key={item.href} className="bottom-nav-slot">
                <Link
                  href={item.href}
                  className="bottom-nav-item"
                  aria-current={active ? "page" : undefined}
                  data-active={active ? "true" : undefined}
                >
                  <span className="bottom-nav-icon" aria-hidden="true"><CupertinoNavGlyph name={item.glyph} /></span>
                  <span className="bottom-nav-label">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav className="bottom-nav" aria-label="Основная навигация">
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
                <span className="bottom-nav-label">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
