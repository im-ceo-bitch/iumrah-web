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

export function BottomNav() {
  const pathname = usePathname();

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
