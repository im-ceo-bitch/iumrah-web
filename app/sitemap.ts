import type { MetadataRoute } from "next";
import { supportedLanguages } from "@/lib/i18n";

export default function sitemap(): MetadataRoute.Sitemap {
  return supportedLanguages.map((lang) => ({
    url: `https://iumrah.app/${lang}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: lang === "en" ? 1 : 0.9,
  }));
}
