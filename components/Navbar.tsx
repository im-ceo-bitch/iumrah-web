"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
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

const THEME_STORAGE_KEY = "iumrah-theme";
const THEME_EVENT = "iumrah-theme-change";

function isThemeChoice(value: string | null): value is ThemeChoice {
  return value === "light" || value === "dark" || value === "system";
}

function getStoredTheme(): ThemeChoice {
  if (typeof window === "undefined") return "system";
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  return isThemeChoice(saved) ? saved : "system";
}

function subscribeToTheme(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => undefined;

  const handleStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) onStoreChange();
  };
  const handleThemeChange = () => onStoreChange();

  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_EVENT, handleThemeChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_EVENT, handleThemeChange);
  };
}

function getServerTheme(): ThemeChoice {
  return "system";
}

function resolveTheme(choice: ThemeChoice): "light" | "dark" {
  if (choice !== "system") return choice;
  if (typeof window === "undefined") return "light";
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
  const theme = useSyncExternalStore(subscribeToTheme, getStoredTheme, getServerTheme);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const applyTheme = () => {
      document.documentElement.dataset.theme = resolveTheme(theme);
    };

    applyTheme();

    if (theme !== "system") return;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", applyTheme);
    return () => media.removeEventListener("change", applyTheme);
  }, [theme]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const getLanguageHref = (next: Language) => {
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length === 0) return `/${next}`;
    return `/${[next, ...parts.slice(1)].join("/")}`;
  };

  const chooseTheme = (choice: ThemeChoice) => {
    window.localStorage.setItem(THEME_STORAGE_KEY, choice);
    document.documentElement.dataset.theme = resolveTheme(choice);
    window.dispatchEvent(new Event(THEME_EVENT));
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
                    router.push(getLanguageHref(item));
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
