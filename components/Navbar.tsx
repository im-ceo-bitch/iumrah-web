"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { CupertinoIcon } from "@/components/CupertinoIcon";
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

export function Navbar({ lang, dictionary }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const theme = useSyncExternalStore(subscribeToTheme, getStoredTheme, getServerTheme);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const applyTheme = () => {
      document.documentElement.setAttribute("data-theme", resolveTheme(theme));
    };

    applyTheme();
    if (theme !== "system") return;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", applyTheme);
    return () => media.removeEventListener("change", applyTheme);
  }, [theme]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    if (open) window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const getLanguageHref = (next: Language) => {
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length === 0) return `/${next}`;
    return `/${[next, ...parts.slice(1)].join("/")}`;
  };

  const chooseTheme = (choice: ThemeChoice) => {
    window.localStorage.setItem(THEME_STORAGE_KEY, choice);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const themeOptions: Array<{ id: ThemeChoice; icon: "sun" | "display" | "moon"; label: string }> = [
    { id: "light", icon: "sun", label: dictionary.nav.light },
    { id: "system", icon: "display", label: dictionary.nav.system },
    { id: "dark", icon: "moon", label: dictionary.nav.dark },
  ];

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
            aria-expanded={open}
            aria-controls="iumrah-navigation"
          >
            <CupertinoIcon name="menu" size={23} />
          </button>
        </div>
      </header>

      <div className={`menu-overlay ${open ? "is-open" : ""}`} aria-hidden={!open}>
        <button className="menu-backdrop" onClick={() => setOpen(false)} aria-label="Close menu" />
        <aside id="iumrah-navigation" className="menu-sheet" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="menu-sheet__header">
            <Image src="/iumrah-logo-wide.png" alt="iumrah Project" width={846} height={326} className="menu-logo" />
            <button type="button" className="round-menu-button" onClick={() => setOpen(false)} aria-label="Close menu">
              <CupertinoIcon name="close" size={23} />
            </button>
          </div>

          <nav className="menu-links">
            <a href="#build" onClick={() => setOpen(false)}><span className="menu-link-icon"><CupertinoIcon name="route" size={18} /></span>{dictionary.nav.build}<CupertinoIcon name="chevronRight" size={17} /></a>
            <a href="#how" onClick={() => setOpen(false)}><span className="menu-link-icon"><CupertinoIcon name="checkCircle" size={18} /></span>{dictionary.nav.how}<CupertinoIcon name="chevronRight" size={17} /></a>
            <a href="#packages" onClick={() => setOpen(false)}><span className="menu-link-icon"><CupertinoIcon name="document" size={18} /></span>{dictionary.nav.packages}<CupertinoIcon name="chevronRight" size={17} /></a>
            <a href="#care" onClick={() => setOpen(false)}><span className="menu-link-icon"><CupertinoIcon name="message" size={18} /></span>{dictionary.nav.care}<CupertinoIcon name="chevronRight" size={17} /></a>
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
              {themeOptions.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  className={theme === option.id ? "active" : ""}
                  onClick={() => chooseTheme(option.id)}
                  aria-label={option.label}
                >
                  <CupertinoIcon name={option.icon} size={18} />
                  <small>{option.label}</small>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
