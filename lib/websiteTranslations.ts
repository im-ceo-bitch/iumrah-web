import { supabase } from "./supabase";

export type WebsiteTranslations = Record<string, string>;

export async function getWebsiteTranslations(
  lang: string
): Promise<WebsiteTranslations> {
  const { data, error } = await supabase
    .from("website_translations")
    .select("key, value")
    .eq("lang", lang);

  if (error) {
    console.error("Failed to load website translations:", error.message);
    return {};
  }

  const translations: WebsiteTranslations = {};

  for (const row of data ?? []) {
    translations[row.key] = row.value;
  }

  return translations;
}

export function t(
  translations: WebsiteTranslations,
  key: string,
  fallback: string
): string {
  return translations[key] ?? fallback;
}