"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import type { SupportedLanguage } from "@/lib/languages";
import type { WebsiteTranslations } from "@/lib/websiteTranslations";
import { t } from "@/lib/websiteTranslations";

type NavbarProps = {
  lang: SupportedLanguage;
  translations: WebsiteTranslations;
};

const languages: Array<{
  code: SupportedLanguage;
  label: string;
  nativeLabel: string;
}> = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "ru", label: "Russian", nativeLabel: "Русский" },
  { code: "uz", label: "Uzbek", nativeLabel: "O‘zbek" },
  { code: "kk", label: "Kazakh", nativeLabel: "Қазақша" },
  { code: "id", label: "Indonesian", nativeLabel: "Bahasa Indonesia" },
  { code: "ur", label: "Urdu", nativeLabel: "اردو" },
  { code: "tr", label: "Turkish", nativeLabel: "Türkçe" },
  { code: "ms", label: "Malay", nativeLabel: "Bahasa Melayu" },
  { code: "bn", label: "Bengali", nativeLabel: "বাংলা" },
  { code: "fr", label: "French", nativeLabel: "Français" },
  { code: "ar", label: "Arabic", nativeLabel: "العربية" },
];

export function Navbar({ lang, translations }: NavbarProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);

  const navItems = [
    {
      label: t(translations, "nav.pilgrims", "For Pilgrims"),
      href: `/${lang}`,
    },
    {
      label: t(translations, "nav.agencies", "For Agencies"),
      href: `/${lang}/agencies`,
    },
    {
      label: t(translations, "nav.branded_pages", "Branded Pages"),
      href: `/${lang}/branded-pages`,
    },
    {
      label: t(translations, "nav.contact", "Contact"),
      href: `/${lang}/contact`,
    },
  ];

  const currentLanguage = languages.find((item) => item.code === lang);

  const pathAfterLanguage = useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    const withoutLang = parts.slice(1);
    return withoutLang.length > 0 ? `/${withoutLang.join("/")}` : "";
  }, [pathname]);

  function getLanguageHref(nextLang: SupportedLanguage) {
    return `/${nextLang}${pathAfterLanguage}`;
  }

  function closeMenus() {
    setMenuOpen(false);
    setLanguageOpen(false);
  }

  return (
    <>
      <header className="fixed left-0 right-0 top-0 z-50 px-4 pt-4 md:px-6 md:pt-5">
        <div className="mx-auto max-w-7xl">
          <div className="relative rounded-[34px] bg-white/86 px-4 py-3 shadow-[0_18px_70px_rgba(0,0,0,0.10)] ring-1 ring-black/5 backdrop-blur-2xl md:rounded-full md:px-5">
            <div className="flex h-12 items-center justify-between gap-4">
              <Link
                href={`/${lang}`}
                onClick={closeMenus}
                className="group flex min-w-fit items-center gap-2"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#111111] text-[18px] text-white shadow-[0_10px_28px_rgba(0,0,0,0.16)]">
                  ◼
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-semibold tracking-[-0.04em] text-[#111111] transition group-hover:opacity-70">
                    iumrah
                  </span>
                  <span className="hidden text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35 sm:inline">
                    project
                  </span>
                </div>
              </Link>

              <nav className="hidden items-center gap-8 text-sm font-semibold text-black/50 lg:flex">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="transition duration-300 hover:text-black"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setLanguageOpen((value) => !value);
                      setMenuOpen(false);
                    }}
                    className="flex h-11 items-center gap-2 rounded-full bg-[#F4F4F4] px-4 text-sm font-semibold text-black/70 ring-1 ring-black/5 transition duration-300 hover:scale-[1.025] hover:bg-white active:scale-[0.98]"
                    aria-label="Choose language"
                  >
                    <span className="text-base">🌐</span>
                    <span className="hidden uppercase md:inline">
                      {currentLanguage?.code ?? lang}
                    </span>
                  </button>

                  <div
                    className={[
                      "absolute right-0 top-14 w-[280px] overflow-hidden rounded-[30px] bg-white shadow-[0_26px_90px_rgba(0,0,0,0.14)] ring-1 ring-black/5 backdrop-blur-2xl transition-all duration-300",
                      languageOpen
                        ? "translate-y-0 opacity-100"
                        : "pointer-events-none -translate-y-2 opacity-0",
                    ].join(" ")}
                  >
                    <div className="p-3">
                      <p className="px-4 pb-2 pt-3 text-xs font-semibold uppercase tracking-[0.22em] text-black/35">
                        {t(translations, "nav.language", "Language")}
                      </p>

                      <div className="grid gap-1">
                        {languages.map((item) => {
                          const isActive = item.code === lang;

                          return (
                            <Link
                              key={item.code}
                              href={getLanguageHref(item.code)}
                              onClick={closeMenus}
                              className={[
                                "flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold transition duration-300",
                                isActive
                                  ? "bg-[#111111] text-white"
                                  : "text-black/65 hover:bg-[#F5F5F5] hover:text-black",
                              ].join(" ")}
                            >
                              <span>{item.nativeLabel}</span>
                              <span
                                className={
                                  isActive ? "text-white/55" : "text-black/35"
                                }
                              >
                                {item.code.toUpperCase()}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/${lang}/contact`}
                  className="hidden rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_40px_rgba(0,0,0,0.12)] transition duration-300 hover:scale-[1.025] hover:bg-black active:scale-[0.98] md:inline-flex"
                >
                  {t(translations, "nav.partner", "Partner with us")}
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen((value) => !value);
                    setLanguageOpen(false);
                  }}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F4F4F4] ring-1 ring-black/5 transition duration-300 hover:scale-[1.025] hover:bg-white active:scale-[0.98] lg:hidden"
                  aria-label="Open menu"
                >
                  <span className="relative block h-4 w-5">
                    <span
                      className={[
                        "absolute left-0 top-1 block h-[2px] w-5 rounded-full bg-black/55 transition duration-300",
                        menuOpen ? "translate-y-[5px] rotate-45" : "",
                      ].join(" ")}
                    />
                    <span
                      className={[
                        "absolute left-0 top-[11px] block h-[2px] w-5 rounded-full bg-black/55 transition duration-300",
                        menuOpen ? "-translate-y-[5px] -rotate-45" : "",
                      ].join(" ")}
                    />
                  </span>
                </button>
              </div>
            </div>

            <div
              className={[
                "grid transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden",
                menuOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0",
              ].join(" ")}
            >
              <div className="overflow-hidden">
                <div className="px-2 pb-5 pt-7">
                  <div className="grid gap-2 text-center">
                    {navItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={closeMenus}
                        className="rounded-3xl px-5 py-4 text-2xl font-semibold tracking-[-0.04em] text-black/62 transition duration-300 hover:bg-[#F4F4F4] hover:text-black"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>

                  <Link
                    href={`/${lang}/contact`}
                    onClick={closeMenus}
                    className="mx-auto mt-6 flex w-fit items-center gap-3 rounded-full bg-[#FF7A1A] px-7 py-4 text-lg font-bold text-white shadow-[0_18px_50px_rgba(255,122,26,0.30)] transition duration-300 hover:scale-[1.025] active:scale-[0.98]"
                  >
                    <span>↓</span>
                    <span>{t(translations, "nav.partner", "Partner with us")}</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {(menuOpen || languageOpen) && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={closeMenus}
          className="fixed inset-0 z-40 cursor-default bg-black/0"
        />
      )}
    </>
  );
}