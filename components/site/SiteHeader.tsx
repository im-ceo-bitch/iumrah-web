"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { navigationCopy } from "@/lib/navigation-copy";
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

const TAB_LABELS: Record<string, string[]> = {
  ru: ["Главная", "Отели", "Бронирования", "Поддержка", "Мои поездки"],
  en: ["Home", "Hotels", "Bookings", "Support", "My trips"],
  uz: ["Bosh sahifa", "Mehmonxona", "Bronlar", "Yordam", "Safarlarim"],
  "uz-Cyrl": ["Бош саҳифа", "Меҳмонхона", "Бронлар", "Ёрдам", "Сафарларим"],
  tr: ["Ana sayfa", "Oteller", "Rezervasyon", "Destek", "Hesap"],
  id: ["Beranda", "Hotel", "Pesanan", "Bantuan", "Akun"],
  ms: ["Utama", "Hotel", "Tempahan", "Bantuan", "Akaun"],
};

// Only the five primary tab landing pages use the full scrolling hero.
// Other flows keep their existing floating header and reserved clearance.
const HERO_ROUTES = new Set(["/", "/hotels", "/booking", "/support", "/account"]);
const DISCOVERY_DETAILS = new Set(["/hotels/detail", "/hotels/flight"]);
// FLIP across Next route changes: measure the clicked text, animate the actual
// destination title from that rect after commit. No delayed routing or overlay.
let pendingTitle: {href:string;rect:DOMRect;time:number}|null=null;

export function SiteHeader() {
  const pathname = usePathname();
  // Reset the observer and its state on route changes (including browser Back).
  return DISCOVERY_DETAILS.has(pathname) ? null : <SiteHeaderForRoute key={pathname} pathname={pathname} />;
}

function SiteHeaderForRoute({ pathname }: { pathname: string }) {
  const t = useSiteDictionary();
  const { locale, setLocale } = useSiteLocale();
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const open = activePanel !== null;
  const labels = navigationCopy(locale);
  const home = pathname === "/";
  const hasHero = HERO_ROUTES.has(pathname);
  const hotelTab = pathname === "/hotels";
  const [flightBoard, setFlightBoard] = useState(false);
  const captions: Record<string, [string, string, string, string]> = {
    "/hotels": flightBoard ? ["Рейсы в Саудовскую Аравию", "Flights to Saudi Arabia", "Saudiya Arabistoniga reyslar", "Саудия Арабистонига рейслар"] : ["Мекка и Медина", "Makkah and Madinah", "Makka va Madina", "Макка ва Мадина"],
    "/booking": ["Ваши поездки и документы", "Your trips and documents", "Safarlaringiz va hujjatlaringiz", "Сафарларингиз ва ҳужжатларингиз"],
    "/support": ["Помощь до, во время и после Умры", "Help before, during and after Umrah", "Umradan oldin, davomida va keyin yordam", "Умрадан олдин, давомида ва кейин ёрдам"],
    "/account": ["Управление поездками", "Manage trips", "Safarlarni boshqarish", "Сафарларни бошқариш"],
  };
  const languageIndex = locale === "ru" ? 0 : locale === "uz" ? 2 : locale === "uz-Cyrl" ? 3 : 1;
  useEffect(() => {
    if (!hotelTab) return;
    const change = (e: Event) => setFlightBoard((e as CustomEvent<string>).detail === "flights");
    window.addEventListener("iumrah-discovery-mode", change);
    return () => window.removeEventListener("iumrah-discovery-mode", change);
  }, [hotelTab]);
  const tabs = ["/", "/hotels", "/booking", "/support", "/account"].map((href, index) => ({
    href, label: index === 0 ? labels.build : (TAB_LABELS[locale] ?? TAB_LABELS.en)[index],
    active: href === "/" ? home : pathname === href || pathname.startsWith(href + "/") || (href === "/hotels" && (pathname === "/flights" || pathname.startsWith("/flights/"))),
  }));
  const heroRef = useRef<HTMLElement>(null);
  const titleRef=useRef<HTMLElement>(null);
  useLayoutEffect(()=>{
    const p=pendingTitle;pendingTitle=null;
    const el=titleRef.current;
    if(!p||p.href!==pathname||!el||performance.now()-p.time>3000||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const to=el.getBoundingClientRect();if(!to.width||!to.height)return;
    const scale=Math.max(.25,Math.min(1,p.rect.height/to.height));
    const animation=el.animate([{transform:`translate(${p.rect.left-to.left}px,${p.rect.top-to.top}px) scale(${scale})`,opacity:.82},{transform:"translate(0,0) scale(1)",opacity:1}],{duration:390,easing:"cubic-bezier(.2,.78,.22,1)"});
    return ()=>animation.cancel();
  },[pathname]);
  const [heroPassed, setHeroPassed] = useState(false);
  useEffect(() => {
    if (!hasHero || !heroRef.current) return;
    const hero = heroRef.current;
    const observer = new IntersectionObserver(([entry]) => setHeroPassed(!entry.isIntersecting && entry.boundingClientRect.top < 0), {rootMargin: "-112px 0px 0px 0px"});
    observer.observe(hero);
    return () => observer.disconnect();
  }, [hasHero]);

  // Use browser chrome tint, not a painted fixed strip. Reset when leaving the primary routes.
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const previous = meta?.content;
    const root = document.documentElement;
    const previousBackground = root.style.backgroundColor;
    const atTop = hasHero && !heroPassed;
    if (meta) meta.content = atTop ? "#09090a" : "#f6f7f9";
    root.style.backgroundColor = atTop ? "#09090a" : previousBackground;
    return () => { if (meta && previous !== undefined) meta.content = previous; root.style.backgroundColor = previousBackground; };
  }, [hasHero, heroPassed]);

  const links: NavItem[] = [
    { href: "/", label: labels.build, icon: "map" },
    { href: "/hotels?mode=flights", label: t.nav.flights, icon: "airplane" },
    { href: "/hotels", label: t.nav.hotels, icon: "bed" },
    { href: "/generator", label: labels.configurator, icon: "sparkles" },
    { href: "/booking", label: (TAB_LABELS[locale] ?? TAB_LABELS.en)[2], icon: "documentText" },
    { href: "/support", label: labels.support, icon: "message" },
    { href: "/help", label: labels.help, icon: "documentText" },
    { href: "/account", label: (TAB_LABELS[locale] ?? TAB_LABELS.en)[4], icon: "person" },
  ];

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


  function renderTabs(hero=false) {
    return <nav className={styles.textTabs} data-four={hero?"true":undefined} aria-label={localizePhrase("Quick navigation", locale)}>
      {tabs.filter(tab=>!hero||!tab.active).map(tab => <Link key={tab.href} href={tab.href} onClick={event=>{if(HERO_ROUTES.has(tab.href)&&!event.metaKey&&!event.ctrlKey&&!event.altKey&&!event.shiftKey){pendingTitle={href:tab.href,rect:event.currentTarget.getBoundingClientRect(),time:performance.now()}}close()}} aria-current={tab.active ? "page" : undefined}>{tab.label}</Link>)}
    </nav>;
  }

  return (
    <>
      {hasHero && <header ref={heroRef} className={styles.homeHero} data-hero-page={home ? "home" : hotelTab ? "hotels" : "tab"}>
        <WorldDots opacity={0.495} variant="hero" />
        <div className={styles.homeBrandRow}>
          <button className={styles.homeHeroControl} type="button" onClick={() => setActivePanel("menu")} aria-expanded={activePanel === "menu"} aria-label={t.nav.menuTitle}><Symbol name="menu" size={24}/></button>
          <Link href="/" aria-label="iumrah" onClick={close}><Image src="/iumrah/brand/header-wordmark-light.png" alt="iumrah" width={187} height={58} priority className={styles.homeWordmark}/></Link>
          <button className={styles.homeHeroControl} type="button" onClick={() => setActivePanel("locale")} aria-expanded={activePanel === "locale"} aria-label={labels.language}><Symbol name="globe" size={24}/></button>
        </div>
        {renderTabs(true)}
        <div className={styles.heroTitle}>
          {hotelTab ? <div className={styles.discoveryHeadings} role="group" aria-label={localizePhrase(["Каталог поездки", "Discover", "Sayohat katalogi", "Сафар каталоги"][languageIndex], locale)}>
            <button type="button" aria-pressed={!flightBoard} data-active={!flightBoard} onClick={() => window.dispatchEvent(new CustomEvent("iumrah-discovery-set-mode", { detail: "hotels" }))}>{localizePhrase(["Отели", "Hotels", "Mehmonxonalar", "Меҳмонхоналар"][languageIndex], locale)}</button>
            <button type="button" aria-pressed={flightBoard} data-active={flightBoard} onClick={() => window.dispatchEvent(new CustomEvent("iumrah-discovery-set-mode", { detail: "flights" }))}>{localizePhrase(["Авиабилеты", "Flights", "Aviachiptalar", "Авиачипталар"][languageIndex], locale)}</button>
          </div> : <strong ref={titleRef} aria-current="page">{tabs.find(tab => tab.active)?.label}</strong>}
          {captions[pathname] && <span>{localizePhrase(captions[pathname][languageIndex], locale)}</span>}
        </div>
      </header>}
      <header className={`${styles.chrome} ${styles.homeCapsule}`} data-at-top={hasHero && !heroPassed ? "true" : "false"} data-hidden={hasHero && !heroPassed && !open ? "true" : "false"} inert={hasHero && !heroPassed && !open ? true : undefined}>
        {(!hasHero || heroPassed) && <WorldDots opacity={0.297} variant="capsule" />}
        <div className={styles.capsuleBrandRow}>
          <button className={styles.control} type="button" onClick={() => setActivePanel(current => current === "menu" ? null : "menu")} aria-expanded={activePanel === "menu"} aria-label={activePanel === "menu" ? localizePhrase("Close", locale) : t.nav.menuTitle}><Symbol name={activePanel === "menu" ? "close" : "menu"} size={23}/></button>
          <Link href="/" aria-label="iumrah" onClick={close}><Image src="/iumrah/brand/header-wordmark-light.png" alt="iumrah" width={187} height={58} priority className={styles.homeWordmark}/></Link>
          <button className={styles.control} type="button" onClick={() => setActivePanel(current => current === "locale" ? null : "locale")} aria-expanded={activePanel === "locale"} aria-label={labels.language}><Symbol name="globe" size={23}/></button>
        </div>
        {renderTabs()}

        <section className={styles.drawer} data-open={open ? "true" : "false"} aria-hidden={!open}>
          {activePanel === "menu" ? (
            <nav className={styles.nav} aria-label={t.nav.menuTitle}>
              {links.map((item) => (
                <Link href={item.href} key={item.href} onClick={()=>{if(item.href.startsWith("/hotels"))window.dispatchEvent(new CustomEvent("iumrah-discovery-set-mode",{detail:item.href.includes("mode=flights")?"flights":"hotels"}));close()}} data-active={item.href.startsWith("/hotels") ? pathname==="/hotels" && (item.href.includes("mode=flights")===flightBoard) ? "true" : "false" : pathname===item.href ? "true" : "false"}>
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
                <span>{labels.language}</span>
                <div className={styles.segments} data-language-picker="true">
                  {SITE_LOCALES.map((item) => (
                    <button
                      type="button"
                      key={item.code}
                      data-active={locale === item.code ? "true" : "false"}
                      aria-pressed={locale === item.code}
                      lang={item.code}
                      onClick={() => {
                        setLocale(item.code);
                        close();
                      }}
                    >
                      <b>{item.label}</b>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {activePanel === "menu" ? (
            <Link href="/about" className={styles.primaryAction} onClick={close}>
              <span>iumrah Project</span>
              <Symbol name="arrowRight" size={18} />
            </Link>
          ) : null}
        </section>
      </header>

      {!hasHero && <div className={styles.chromeClearance} aria-hidden="true" />}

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
