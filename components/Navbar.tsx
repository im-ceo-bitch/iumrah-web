"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  languageNames,
  supportedLanguages,
  type Dictionary,
  type Language,
} from "@/lib/i18n";

type ThemeChoice = "light" | "dark" | "system";

type NavbarProps = {
  lang: Language;
  dictionary: Dictionary;
};

function resolveTheme(choice: ThemeChoice) {
  if (choice !== "system") return choice;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function IconMenu({ close = false }: { close?: boolean }) {
  return close ? (
    <span className="menu-close-icon" aria-hidden="true">×</span>
  ) : (
    <span className="menu-lines" aria-hidden="true"><i /><i /><i /></span>
  );
}

export function Navbar({ lang, dictionary }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeChoice>("system");
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const saved = (localStorage.getItem("iumrah-theme") as ThemeChoice | null) ?? "system";
    setTheme(saved);
    document.documentElement.dataset.theme = resolveTheme(saved);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const current = (localStorage.getItem("iumrah-theme") as ThemeChoice | null) ?? "system";
      if (current === "system") document.documentElement.dataset.theme = resolveTheme("system");
    };
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const langHref = useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    return (next: Language) => {
      if (parts.length === 0) return `/${next}`;
      parts[0] = next;
      return `/${parts.join("/")}`;
    };
  }, [pathname]);

  const chooseTheme = (choice: ThemeChoice) => {
    setTheme(choice);
    localStorage.setItem("iumrah-theme", choice);
    document.documentElement.dataset.theme = resolveTheme(choice);
  };

  return (
    <>
      <header className="floating-header">
        <div className="floating-header__inner">
          <button
            className="brand-button"
            type="button"
            onClick={() => router.push(`/${lang}`)}
            aria-label="iumrah home"
          >
            <Image
              src="/iumrah-logo-wide.png"
              alt="iumrah Project"
              width={846}
              height={326}
              priority
              className="brand-logo"
            />
          </button>
          <button
            type="button"
            className="round-menu-button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <IconMenu />
          </button>
        </div>
      </header>

      <div className={`menu-overlay ${open ? "is-open" : ""}`} aria-hidden={!open}>
        <button className="menu-backdrop" onClick={() => setOpen(false)} aria-label="Close menu" />
        <aside className="menu-sheet" aria-label="Navigation">
          <div className="menu-sheet__header">
            <Image src="/iumrah-logo-wide.png" alt="iumrah Project" width={846} height={326} className="menu-logo" />
            <button type="button" className="round-menu-button" onClick={() => setOpen(false)} aria-label="Close menu">
              <IconMenu close />
            </button>
          </div>

          <nav className="menu-links">
            <a href="#build" onClick={() => setOpen(false)}><span>01</span>{dictionary.nav.build}<b>›</b></a>
            <a href="#how" onClick={() => setOpen(false)}><span>02</span>{dictionary.nav.how}<b>›</b></a>
            <a href="#packages" onClick={() => setOpen(false)}><span>03</span>{dictionary.nav.packages}<b>›</b></a>
            <a href="#care" onClick={() => setOpen(false)}><span>04</span>{dictionary.nav.care}<b>›</b></a>
          </nav>

          <div className="menu-control-card">
            <p>{dictionary.nav.language}</p>
            <div className="segmented four">
              {supportedLanguages.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={item === lang ? "active" : ""}
                  onClick={() => {
                    router.push(langHref(item));
                    setOpen(false);
                  }}
                >
                  {languageNames[item]}
                </button>
              ))}
            </div>

            <p>{dictionary.nav.appearance}</p>
            <div className="segmented three theme-segment">
              <button type="button" className={theme === "light" ? "active" : ""} onClick={() => chooseTheme("light")}>
                <span aria-hidden="true">☀</span><small>{dictionary.nav.light}</small>
              </button>
              <button type="button" className={theme === "system" ? "active" : ""} onClick={() => chooseTheme("system")}>
                <span aria-hidden="true">▣</span><small>{dictionary.nav.system}</small>
              </button>
              <button type="button" className={theme === "dark" ? "active" : ""} onClick={() => chooseTheme("dark")}>
                <span aria-hidden="true">☾</span><small>{dictionary.nav.dark}</small>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
