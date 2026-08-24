import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { languages, type Language } from "@/lib/domain";

const mainBase = "https://iumrah.app";
const projectBase = "https://iumrahproject.com";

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

function mainAlternates(suffix: string) {
  return {
    languages: {
      ...Object.fromEntries(
        languages.map((lang) => [hrefLang[lang], `${mainBase}/${lang}${suffix}`]),
      ),
      "x-default": `${mainBase}/en${suffix}`,
    },
  };
}

function projectPath(lang: Language) {
  return lang === "en" ? "/" : `/${lang}`;
}

function projectAlternates() {
  return {
    languages: {
      ...Object.fromEntries(
        languages.map((lang) => [hrefLang[lang], `${projectBase}${projectPath(lang)}`]),
      ),
      "x-default": `${projectBase}/`,
    },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const host = ((await headers()).get("host") ?? "")
    .split(":")[0]
    .toLowerCase();

  if (host === "iumrahproject.com" || host === "www.iumrahproject.com") {
    return languages.map((lang) => ({
      url: `${projectBase}${projectPath(lang)}`,
      changeFrequency: "monthly" as const,
      priority: lang === "en" ? 1 : 0.85,
      alternates: projectAlternates(),
    }));
  }

  return publicPages.flatMap((page) =>
    languages.map((lang) => ({
      url: `${mainBase}/${lang}${page.suffix}`,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      alternates: mainAlternates(page.suffix),
    })),
  );
}
