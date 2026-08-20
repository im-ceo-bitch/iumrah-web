/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Language } from "@/lib/domain";
import type { Copy } from "@/lib/i18n";
import { ArrowRightIcon, GlobeIcon, MenuIcon, XIcon } from "@/components/Icons";

const languageLabels: Record<Language, string> = { ru: "RU", uz: "UZ", "uz-cyrl": "ЎЗ", en: "EN" };

type HeaderPanel = "menu" | "language" | null;

export function SiteHeader({ lang, text }: { lang: Language; text: Copy }) {
  const [panel, setPanel] = useState<HeaderPanel>(null);
  const open = panel !== null;

  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === "Escape" && setPanel(null);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  return <>
    <header className="glass-header" data-menu-open={panel === "menu"}>
      <Link href={`/${lang}`} className="brand-link" aria-label="iumrah home">
        <img src="/iumrah-logo-wide.png" alt="iumrah Project" className="brand-logo" />
      </Link>
      <div className="header-actions">
        <button className="round-control" type="button" aria-label={text.navLanguage} aria-expanded={panel === "language"} onClick={() => setPanel((value) => value === "language" ? null : "language")}>
          <GlobeIcon />
        </button>
        <button className="round-control" type="button" aria-label={panel === "menu" ? "Close menu" : "Open menu"} aria-expanded={panel === "menu"} onClick={() => setPanel((value) => value === "menu" ? null : "menu")}>
          {panel === "menu" ? <XIcon /> : <MenuIcon />}
        </button>
      </div>
    </header>

    <div className="menu-backdrop" data-open={open} onClick={() => setPanel(null)} aria-hidden="true" />

    <nav className="glass-menu main-menu-panel tripsy-menu-sheet" data-open={panel === "menu"} aria-hidden={panel !== "menu"}>
      <div className="tripsy-menu-top">
        <Link href={`/${lang}`} className="tripsy-menu-brand" aria-label="iumrah home" onClick={() => setPanel(null)}>
          <img src="/iumrah-logo-wide.png" alt="iumrah Project" />
        </Link>
        <button className="tripsy-menu-close" type="button" aria-label="Close menu" onClick={() => setPanel(null)}><XIcon /></button>
      </div>
      <div className="menu-links tripsy-menu-links">
        <Link href={`/${lang}/build`} onClick={() => setPanel(null)}>{text.navBuild}</Link>
        <Link href={`/${lang}#how`} onClick={() => setPanel(null)}>{text.navHow}</Link>
        <Link href={`/${lang}/booking`} onClick={() => setPanel(null)}>Booking</Link>
        <Link href={`/${lang}/support`} onClick={() => setPanel(null)}>Support</Link>
      </div>
      <Link className="menu-primary tripsy-menu-primary" href={`/${lang}/build`} onClick={() => setPanel(null)}>{text.navBuild}<ArrowRightIcon /></Link>
    </nav>

    <nav className="glass-menu language-menu-panel" data-open={panel === "language"} aria-hidden={panel !== "language"} aria-label={text.navLanguage}>
      <p>{text.navLanguage}</p>
      <div className="language-switch">
        {(Object.keys(languageLabels) as Language[]).map((code) => <Link key={code} href={`/${code}`} className={code === lang ? "active" : ""} onClick={() => setPanel(null)}>{languageLabels[code]}</Link>)}
      </div>
    </nav>
  </>;
}
