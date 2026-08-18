import type { MetadataRoute } from "next";
import { languages } from "@/lib/domain";
export default function sitemap(): MetadataRoute.Sitemap { return languages.map((lang) => ({ url: `https://iumrah.app/${lang}`, changeFrequency: "weekly", priority: lang === "ru" ? 1 : 0.9 })); }
