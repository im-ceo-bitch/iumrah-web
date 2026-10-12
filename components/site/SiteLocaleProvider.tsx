"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getDictionary, SITE_LOCALES, type SiteLocale } from "@/lib/site-i18n";

type SiteLocaleContextValue = {
  locale: SiteLocale;
  setLocale: (value: SiteLocale) => void;
};

const STORAGE_KEY = "iumrah.web.locale.v1";
const LOCALE_EVENT = "iumrah:locale-change";
const SiteLocaleContext = createContext<SiteLocaleContextValue | null>(null);

function normalizeLocale(value: string | null): SiteLocale {
  if (value && SITE_LOCALES.some((item) => item.code === value)) return value as SiteLocale;
  if (value?.toLowerCase() === "uz-cyrl") return "uz-Cyrl";
  return "ru";
}

function getLocaleSnapshot(): SiteLocale {
  if (typeof window === "undefined") return "ru";
  return normalizeLocale(window.localStorage.getItem(STORAGE_KEY));
}

function subscribeLocale(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => undefined;

  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) onStoreChange();
  };
  const onLocalChange = () => onStoreChange();

  window.addEventListener("storage", onStorage);
  window.addEventListener(LOCALE_EVENT, onLocalChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(LOCALE_EVENT, onLocalChange);
  };
}

export function SiteLocaleProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const pathLocale = /^\/(ru|uz|en|uz-Cyrl|tr|id|ms)\/umrah(?:\/|$)/.exec(pathname)?.[1] as SiteLocale | undefined;
  const storedLocale = useSyncExternalStore(subscribeLocale, getLocaleSnapshot, () => "ru" as SiteLocale);

  const locale = pathLocale ?? storedLocale;

  const setLocale = useCallback((value: SiteLocale) => {
    if (pathLocale) router.push(pathname.replace(`/${pathLocale}/`, `/${value}/`));
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, value);
      window.dispatchEvent(new Event(LOCALE_EVENT));
    }
  }, [pathLocale, pathname, router]);

  useEffect(() => {
    document.documentElement.lang = locale === "uz-Cyrl" ? "uz-Cyrl" : locale;
  }, [locale]);

  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale]);
  return <SiteLocaleContext.Provider value={value}>{children}</SiteLocaleContext.Provider>;
}

export function useSiteLocale() {
  const value = useContext(SiteLocaleContext);
  if (!value) throw new Error("useSiteLocale must be used inside SiteLocaleProvider");
  return value;
}

export function useSiteDictionary() {
  const { locale } = useSiteLocale();
  return getDictionary(locale);
}
