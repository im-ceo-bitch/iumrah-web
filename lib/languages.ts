export const supportedLanguages = [
  "ru",
  "uz",
  "kk",
  "id",
  "ur",
  "tr",
  "ms",
  "bn",
  "en",
  "fr",
  "ar",
] as const;

export type SupportedLanguage = (typeof supportedLanguages)[number];

export const defaultLanguage: SupportedLanguage = "en";

export function isSupportedLanguage(lang: string): lang is SupportedLanguage {
  return supportedLanguages.some((item) => item === lang);
}

export function getTextDirection(lang: SupportedLanguage): "ltr" | "rtl" {
  return lang === "ar" || lang === "ur" ? "rtl" : "ltr";
}