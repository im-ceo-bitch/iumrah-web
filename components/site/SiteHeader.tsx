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

function menuDescription(href: string, t: ReturnType<typeof useSiteDictionary>) {
  if (href === "/flights") return t.flights.publishedPackages;
  if (href === "/generator") return t.home.primaryCta;
  if (href === "/support") return t.nav.care;
  return t.nav.home;
}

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
      <div className={styles.inner}>
        <Link href="/" className={styles.brand} aria-label="Iumrah Project — home">
          <Image
            src="/iumrah-logo-brand-black.png"
            alt="Iumrah Project"
            width={520}
            height={144}
            className={styles.logo}
            priority
          />
        </Link>

        <nav className={styles.desktopNav} aria-label={t.nav.menuTitle}>
          {links.map((link) => (
            <Link key={link.href} href={link.href} data-active={pathname === link.href ? "true" : "false"}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.iconButton}
            data-active={activePanel === "locale" ? "true" : "false"}
            aria-expanded={activePanel === "locale"}
            aria-label={t.nav.localeTitle}
            onClick={() => setActivePanel((current) => (current === "locale" ? null : "locale"))}
          >
            <Symbol name="globe" size={22} />
          </button>
          <button
            type="button"
            className={styles.iconButton}
            data-active={activePanel === "menu" ? "true" : "false"}
            aria-expanded={activePanel === "menu"}
            aria-label={t.nav.menuTitle}
            onClick={() => setActivePanel((current) => (current === "menu" ? null : "menu"))}
          >
            <Symbol name="menu" size={22} />
          </button>
        </div>
      </div>

      {open ? (
        <div className={styles.overlay}>
          <div className={styles.panelWrap}>
            <div className={styles.panel} data-mode={activePanel === "locale" ? "locale" : "menu"}>
              <div className={styles.panelTop}>
                <span className={styles.panelIcon}>
                  <Symbol name={activePanel === "locale" ? "globe" : "menu"} size={22} />
                </span>
                <div>
                  <h3>{activePanel === "locale" ? t.nav.localeTitle : t.nav.menuTitle}</h3>
                  <p>{activePanel === "locale" ? t.nav.menuBody : t.nav.menuBody}</p>
                </div>
              </div>

              {activePanel === "menu" ? (
                <div className={styles.menuLinks}>
                  {links.map((link) => (
                    <Link href={link.href} className={styles.menuLink} key={link.href} onClick={() => setActivePanel(null)}>
                      <span className={styles.menuLinkText}>
                        <strong>{link.label}</strong>
                        <span>{menuDescription(link.href, t)}</span>
                      </span>
                      <span className={styles.chevron}>
                        <Symbol name="chevronRight" size={18} />
                      </span>
                    </Link>
                  ))}
                </div>
              ) : null}

              <div className={styles.localeSection} data-standalone={activePanel === "locale" ? "true" : "false"}>
                <div className={styles.localeHeading}>
                  <Symbol name="globe" size={16} />
                  <span>{t.nav.localeTitle}</span>
                </div>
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
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
