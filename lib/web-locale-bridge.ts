/**
 * Web/iOS localisation bridge. Only the three additional iOS app interface
 * languages are routed here. The Uzbek locales additionally accept
 * exact Russian display-copy keys from the generator/support catalogue.
 * Other original four-language content is returned unmodified. Keys, route identifiers, images and business data are not
 * translated. Unreviewed strings remain in the English source language;
 * never fabricate a translation for checkout/legal content.
 */
import type { LegacySiteLocale, SiteLocale } from "./site-i18n";
import iosTurkish from "@/data/ios-tr-phrase-seed.json";
import iosIndonesian from "@/data/ios-id-phrase-seed.json";
import iosMalay from "@/data/ios-ms-phrase-seed.json";
import webTurkish from "@/data/web-tr-overrides.json";
import webIndonesian from "@/data/web-id-overrides.json";
import webMalay from "@/data/web-ms-overrides.json";
import enGeneratorCopy from "@/data/generator-en.json";
import uzWebCopy from "@/data/generator-uz.json";
import uzCyrlWebCopy from "@/data/generator-uz-cyrl.json";

export type NewSiteLocale = "tr" | "id" | "ms";
export const NEW_SITE_LOCALES: NewSiteLocale[] = ["tr", "id", "ms"];

const iosSeed: Record<NewSiteLocale, Record<string, string>> = {
  tr: iosTurkish, id: iosIndonesian, ms: iosMalay,
};
const webOverrides: Record<NewSiteLocale, Record<string, unknown>> = {
  tr: webTurkish, id: webIndonesian, ms: webMalay,
};

export function isNewSiteLocale(locale: string): locale is NewSiteLocale {
  return locale === "tr" || locale === "id" || locale === "ms";
}

export function localizePhrase(english: string, locale: SiteLocale): string {
  // Some legacy screens use Russian as their message keys. Translate those
  // to English as well instead of displaying Russian on an EN interface.
  if (locale === "en") return (enGeneratorCopy as Record<string, string>)[english] ?? english;
  if (locale === "uz") return (uzWebCopy as Record<string, string>)[english] ?? english;
  if (locale === "uz-Cyrl") return (uzCyrlWebCopy as Record<string, string>)[english] ?? english;
  if (!isNewSiteLocale(locale)) return english;
  const custom = webOverrides[locale].phrases as Record<string, string> | undefined;
  return custom?.[english] ?? iosSeed[locale][english] ?? english;
}

const NON_COPY_KEYS = new Set(["id", "icon", "tone", "image", "images", "href", "url", "slug", "locale", "code", "kind", "path"]);

function translateTree(original: unknown, locale: NewSiteLocale, overlay: unknown, field = ""): unknown {
  if (NON_COPY_KEYS.has(field)) return original;
  if (typeof overlay === "string") return overlay;
  if (typeof original === "string") return localizePhrase(original, locale);
  if (Array.isArray(original)) {
    const additions = Array.isArray(overlay) ? overlay : [];
    return original.map((value, index) => translateTree(value, locale, additions[index]));
  }
  if (original && typeof original === "object") {
    const additions = overlay && typeof overlay === "object" && !Array.isArray(overlay) ? overlay as Record<string, unknown> : {};
    return Object.fromEntries(Object.entries(original).map(([key, value]) => [key, translateTree(value, locale, additions[key], key)]));
  }
  return original;
}

/** Translate the EN catalogue while retaining the exact object shape. */
export function localizeCopy<T>(catalogue: Record<LegacySiteLocale, T> | Record<string, T>, locale: SiteLocale, namespace?: string): T {
  const dictionary = catalogue as Record<string, T>;
  const copy = dictionary[locale] ?? dictionary.en ?? dictionary.ru;
  if (!isNewSiteLocale(locale)) return copy;
  const overlay = namespace ? webOverrides[locale][namespace] : undefined;
  return translateTree(copy, locale, overlay) as T;
}
