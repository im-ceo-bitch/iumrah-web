import { SEO_ORIGIN } from "@/lib/seo/catalog";
import { sitemapEntries, SITEMAP_SIZE, sitemapUnavailable, xmlResponse } from "@/lib/seo/sitemap";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const entries = await sitemapEntries();
    const count = Math.ceil(entries.length / SITEMAP_SIZE);
    return xmlResponse(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Array.from({ length: count }, (_, index) => `<sitemap><loc>${SEO_ORIGIN}/sitemaps/${index}.xml</loc></sitemap>`).join("")}</sitemapindex>`);
  } catch (error) { return sitemapUnavailable(error); }
}
