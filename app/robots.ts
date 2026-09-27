import type { MetadataRoute } from "next";
import { SEO_ORIGIN } from "@/lib/seo/catalog";
export default function robots(): MetadataRoute.Robots {
  // Private UI is crawlable so its noindex can be read. APIs contain no SEO documents.
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }], sitemap: `${SEO_ORIGIN}/sitemap.xml`, host: SEO_ORIGIN };
}
