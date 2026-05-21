import type { Metadata } from "next";
import { supportedLanguages, type SupportedLanguage } from "@/lib/languages";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://iumrah.com";

export function buildLocalizedUrl(lang: SupportedLanguage, path: string) {
  return `${SITE_URL}/${lang}${path}`;
}

export function buildLanguageAlternates(path: string) {
  return Object.fromEntries(
    supportedLanguages.map((lang) => [lang, buildLocalizedUrl(lang, path)])
  );
}

type BuildPageMetadataArgs = {
  lang: SupportedLanguage;
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  image?: string;
};

export function buildPageMetadata({
  lang,
  path,
  title,
  description,
  keywords = [],
  image,
}: BuildPageMetadataArgs): Metadata {
  const url = buildLocalizedUrl(lang, path);

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: url,
      languages: buildLanguageAlternates(path),
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "iumrah",
      type: "website",
      locale: lang,
      images: image
        ? [
            {
              url: image,
              width: 1200,
              height: 630,
              alt: title,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}