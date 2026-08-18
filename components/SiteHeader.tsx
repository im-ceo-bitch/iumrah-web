/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Language } from "@/lib/domain";
import type { Copy } from "@/lib/i18n";
import { MenuIcon, XIcon } from "@/components/Icons";

const languageLabels: Record<Language, string> = { ru: "RU", uz: "UZ", "uz-cyrl": "ЎЗ", en: "EN" };

export function SiteHeader({ lang, text }: { lang: Language; text: Copy }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  return <>
    <header className="glass-header">
      <Link href={`/${lang}`} className="brand-link" aria-label="iumrah home">
        <img src="/iumrah-logo-wide.png" alt="iumrah Project" className="brand-logo" />
      </Link>
      <button className="round-control" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {open ? <XIcon /> : <MenuIcon />}
      </button>
    </header>
    <div className="menu-backdrop" data-open={open} onClick={() => setOpen(false)} aria-hidden="true" />
    <nav className="glass-menu" data-open={open} aria-hidden={!open}>
      <div className="menu-links">
        <a href="#build" onClick={() => setOpen(false)}>{text.navBuild}</a>
        <a href="#how" onClick={() => setOpen(false)}>{text.navHow}</a>
      </div>
      <div className="language-switch" aria-label={text.navLanguage}>
        {(Object.keys(languageLabels) as Language[]).map((code) => <Link key={code} href={`/${code}`} className={code === lang ? "active" : ""}>{languageLabels[code]}</Link>)}
      </div>
    </nav>
  </>;
}
