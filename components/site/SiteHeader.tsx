"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Symbol } from "@/components/design/Symbol";
import { SITE_LOCALES } from "@/lib/site-i18n";
import { useSiteDictionary, useSiteLocale } from "./SiteLocaleProvider";
import styles from "./SiteHeader.module.css";

type ActivePanel = "menu" | "locale" | null;

export function SiteHeader() {
  const t = useSiteDictionary();
  const { locale, setLocale } = useSiteLocale();
  const pathname = usePathname();
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      if (!activePanel) return;
      if (ref.current && event.target instanceof Node && !ref.current.contains(event.target)) {
        setActivePanel(null);
      }
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [activePanel]);

  const links = useMemo(
    () => [
      { href: "/", label: t.nav.home },
      { href: "/flights", label: t.nav.flights },
      { href: "/generator", label: t.nav.configurator },
      { href: "/support", label: t.nav.care },
    ],
    [t],
  );

  const open = activePanel !== null;

  return (
    <header className={styles.header} ref={ref}>
      <div className={styles.shell} data-open={open ? "true" : "false"}>
        <div className={styles.bar}>
          <Link href="/" className={styles.brand} aria-label="Iumrah Project — home" onClick={() => setActivePanel(null)}>
            <Image
              src="/iumrah-logo-brand-black.png"
              alt="Iumrah Project"
              width={856}
              height={334}
              className={styles.logo}
              priority
            />
          </Link>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.iconButton}
              data-active={activePanel === "locale" ? "true" : "false"}
              aria-expanded={activePanel === "locale"}
              aria-label={t.nav.localeTitle}
              onClick={() => setActivePanel((current) => (current === "locale" ? null : "locale"))}
            >
              <Symbol name="globe" size={23} />
            </button>
            <button
              type="button"
              className={styles.iconButton}
              data-active={activePanel === "menu" ? "true" : "false"}
              aria-expanded={activePanel === "menu"}
              aria-label={t.nav.menuTitle}
              onClick={() => setActivePanel((current) => (current === "menu" ? null : "menu"))}
            >
              <Symbol name={activePanel === "menu" ? "close" : "menu"} size={23} />
            </button>
          </div>
        </div>

        <div className={styles.expanded} aria-hidden={!open}>
          {activePanel === "menu" ? (
            <div className={styles.menuPanel}>
              <nav className={styles.menuLinks} aria-label={t.nav.menuTitle}>
                {links.map((link) => (
                  <Link
                    href={link.href}
                    key={link.href}
                    data-active={pathname === link.href ? "true" : "false"}
                    onClick={() => setActivePanel(null)}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              <Link href="/generator" className={styles.menuCta} onClick={() => setActivePanel(null)}>
                <Symbol name="arrowRight" size={19} />
                <span>{t.home.primaryCta}</span>
              </Link>
            </div>
          ) : null}

          {activePanel === "locale" ? (
            <div className={styles.localePanel}>
              <span className={styles.panelEyebrow}>{t.nav.localeTitle}</span>
              <div className={styles.localeGrid}>
                {SITE_LOCALES.map((item) => (
                  <button
                    type="button"
                    key={item.code}
                    className={styles.localeButton}
                    data-active={locale === item.code ? "true" : "false"}
                    onClick={() => {
                      setLocale(item.code);
                      setActivePanel(null);
                    }}
                  >
                    <span>{item.label}</span>
                    <small>{item.short}</small>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
