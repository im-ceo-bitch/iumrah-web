import type { MetadataRoute } from "next";
import { languages, type Language } from "@/lib/domain";

const base = "https://iumrah.app";
const hrefLang: Record<Language, string> = {
  en: "en",
  ru: "ru",
  uz: "uz-Latn",
  "uz-cyrl": "uz-Cyrl",
};

const publicPages = [
  { suffix: "", changeFrequency: "weekly" as const, priority: 1 },
  { suffix: "/project", changeFrequency: "monthly" as const, priority: 0.8 },
  { suffix: "/build", changeFrequency: "weekly" as const, priority: 0.9 },
  { suffix: "/support", changeFrequency: "monthly" as const, priority: 0.65 },
];

function alternates(suffix: string) {
  return {
    languages: {
      ...Object.fromEntries(
        languages.map((lang) => [hrefLang[lang], `${base}/${lang}${suffix}`]),
      ),
      "x-default": `${base}/en${suffix}`,
    },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.flatMap((page) =>
    languages.map((lang) => ({
      url: `${base}/${lang}${page.suffix}`,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      alternates: alternates(page.suffix),
    })),
  );
}
