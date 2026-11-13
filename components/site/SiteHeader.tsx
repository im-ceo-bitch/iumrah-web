"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { SITE_LOCALES } from "@/lib/site-i18n";
import { localizePhrase } from "@/lib/web-locale-bridge";
import { useSiteDictionary, useSiteLocale } from "./SiteLocaleProvider";
import { WorldDots } from "@/components/platform/WorldDots";
import styles from "./SiteHeader.module.css";

type ActivePanel = "menu" | "locale" | null;

type NavItem = {
  href: string;
  label: string;
  icon: SymbolName;
};

export function SiteHeader() {
  const t = useSiteDictionary();
  const { locale, setLocale } = useSiteLocale();
  const pathname = usePathname();
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const open = activePanel !== null;
  const home = pathname === "/";
  const heroRef = useRef<HTMLElement>(null);
  const [heroPassed, setHeroPassed] = useState(false);
  useEffect(() => {
    if (!home || !heroRef.current) return;
    const hero = heroRef.current;
    const observer = new IntersectionObserver(([entry]) => setHeroPassed(!entry.isIntersecting && entry.boundingClientRect.top < 0), {rootMargin: "-72px 0px 0px 0px"});
    observer.observe(hero);
    return () => observer.disconnect();
  }, [home]);

  const links = useMemo<NavItem[]>(
    () => [
      { href: "/", label: t.nav.home, icon: "map" },
      { href: "/flights", label: t.nav.flights, icon: "airplane" },
      { href: "/hotels", label: t.nav.hotels, icon: "bed" },
      { href: "/generator", label: t.nav.configurator, icon: "sparkles" },
      { href: "/support", label: t.nav.care, icon: "message" },
      { href: "/help", label: ({ ru: "Центр помощи", en: "Help Center", uz: "Yordam markazi", "uz-Cyrl": "Ёрдам маркази" } as Record<string, string>)[locale] ?? "Help Center", icon: "documentText" },
      { href: "/account", label: t.nav.account, icon: "person" },
    ],
    [t, locale],
  );

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActivePanel(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function close() {
    setActivePanel(null);
  }


  return (
    <>
      {home && <header ref={heroRef} className={styles.homeHero}>
        <WorldDots opacity={0.33} />
        <div className={styles.homeBrandRow}>
          <button className={styles.homeHeroControl} type="button" onClick={() => setActivePanel("menu")} aria-label={t.nav.menuTitle}><Symbol name="menu" size={24}/></button>
          <Link href="/" aria-label="iumrah" onClick={close}><Image src="/iumrah/brand/header-wordmark-light.png" alt="iumrah" width={187} height={58} priority className={styles.homeWordmark}/></Link>
          <button className={styles.homeHeroControl} type="button" onClick={() => setActivePanel("locale")} aria-label={t.nav.localeTitle}><Symbol name="globe" size={24}/></button>
        </div>
      </header>}
      <header className={`${styles.chrome} ${home ? styles.homeCapsule : ""}`} data-at-top={home && !heroPassed ? "true" : "false"} data-hidden={home && !heroPassed && !open ? "true" : "false"} inert={home && !heroPassed && !open ? true : undefined}>
        <Link href="/" className={styles.brand} aria-label="iumrah" onClick={close}>
          <Image
            src="/iumrah-logo-clean.png"
            alt="iumrah"
            width={856}
            height={334}
            className={styles.logo}
            priority
          />
        </Link>

        <div className={styles.actions}>
          <button
            className={styles.control}
            type="button"
            onClick={() => setActivePanel((current) => (current === "locale" ? null : "locale"))}
            aria-expanded={activePanel === "locale"}
            aria-label={t.nav.localeTitle}
          >
            <Symbol name="globe" size={23} />
          </button>
          <button
            className={styles.control}
            type="button"
            onClick={() => setActivePanel((current) => (current === "menu" ? null : "menu"))}
            aria-expanded={activePanel === "menu"}
            aria-label={activePanel === "menu" ? localizePhrase("Close", locale) : t.nav.menuTitle}
          >
            <Symbol name={activePanel === "menu" ? "close" : "menu"} size={23} />
          </button>
        </div>

        <section className={styles.drawer} data-open={open ? "true" : "false"} aria-hidden={!open}>
          {activePanel === "menu" ? (
            <nav className={styles.nav} aria-label={t.nav.menuTitle}>
              {links.map((item) => (
                <Link href={item.href} key={item.href} onClick={close} data-active={pathname === item.href ? "true" : "false"}>
                  <Symbol name={item.icon} size={19} />
                  <span>{item.label}</span>
                  <Symbol name="chevronRight" size={17} />
                </Link>
              ))}
            </nav>
          ) : null}

          {activePanel === "locale" ? (
            <div className={styles.settings} data-compact="true">
              <div className={styles.settingGroup}>
                <span>{t.nav.localeTitle}</span>
                <div className={styles.segments}>
                  {SITE_LOCALES.map((item) => (
                    <button
                      type="button"
                      key={item.code}
                      data-active={locale === item.code ? "true" : "false"}
                      onClick={() => {
                        setLocale(item.code);
                        close();
                      }}
                    >
                      <b>{item.short}</b>
                      <small>{item.label}</small>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {activePanel === "menu" ? (
            <Link href="/generator" className={styles.primaryAction} onClick={close}>
              <span>{t.home.primaryCta}</span>
              <Symbol name="arrowRight" size={18} />
            </Link>
          ) : null}
        </section>
      </header>

      {!home && <div className={styles.chromeClearance} aria-hidden="true" />}

      <button
        className={styles.backdrop}
        data-open={open ? "true" : "false"}
        type="button"
        onClick={close}
        aria-label={localizePhrase("Close", locale)}
      />
    </>
  );
}
