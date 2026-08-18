/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Language } from "@/lib/domain";
import type { Copy } from "@/lib/i18n";
import { GlobeIcon, MenuIcon, XIcon } from "@/components/Icons";

const languageLabels: Record<Language, string> = { ru: "RU", uz: "UZ", "uz-cyrl": "ЎЗ", en: "EN" };

export function SiteHeader({ lang, text }: { lang: Language; text: Copy }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  return <>
    <header className="tripc-header">
      <div className="tripc-header-inner">
        <Link href={`/${lang}`} className="brand-link" aria-label="iumrah home">
          <img src="/iumrah-logo-wide.png" alt="iumrah Project" className="brand-logo" />
          <span className="brand-caption">Plan • Umrah • Care</span>
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          <a href="#build">{text.navBuild}</a>
          <a href="#how">{text.navHow}</a>
        </nav>

        <div className="header-actions">
          <div className="desktop-language" aria-label={text.navLanguage}>
            <GlobeIcon />
            {(Object.keys(languageLabels) as Language[]).map((code) => (
              <Link key={code} href={`/${code}`} className={code === lang ? "active" : ""}>{languageLabels[code]}</Link>
            ))}
          </div>
          <button className="round-control mobile-menu-button" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
            {open ? <XIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
    </header>

    <div className="menu-backdrop" data-open={open} onClick={() => setOpen(false)} aria-hidden="true" />
    <nav className="mobile-menu" data-open={open} aria-hidden={!open}>
      <div className="mobile-menu-title">iumrah</div>
      <a href="#build" onClick={() => setOpen(false)}>{text.navBuild}</a>
      <a href="#how" onClick={() => setOpen(false)}>{text.navHow}</a>
      <div className="mobile-language" aria-label={text.navLanguage}>
        {(Object.keys(languageLabels) as Language[]).map((code) => (
          <Link key={code} href={`/${code}`} className={code === lang ? "active" : ""}>{languageLabels[code]}</Link>
        ))}
      </div>
    </nav>
  </>;
}
