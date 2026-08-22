import type { MetadataRoute } from "next";
import { languages } from "@/lib/domain";

export default function sitemap(): MetadataRoute.Sitemap {
  return languages.flatMap((lang) => [
    { url: `https://iumrah.app/${lang}`, changeFrequency: "weekly", priority: lang === "ru" ? 1 : 0.9 },
    { url: `https://iumrah.app/${lang}/project`, changeFrequency: "monthly", priority: lang === "ru" ? 0.85 : 0.75 },
  ]);
}
