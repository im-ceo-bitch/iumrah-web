import { loadSeoCatalog } from "./store";
import { helpArticles } from "@/lib/help-content";
import { SEO_LOCALES, SEO_ORIGIN, seoPath } from "./catalog";

export const STATIC_PATHS = ["/", "/flights", "/hotels", "/care", "/about", "/products/advisor", "/products/configurator", "/integrations/telegram", "/integrations/chatgpt", "/privacy", "/refund", "/terms", "/help", "/support"];
export const SITEMAP_SIZE = 5000;
export const xml = (value: string) => value.replace(/[<>&'\"]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[char]!);
export async function sitemapEntries() {
  const { groups } = await loadSeoCatalog();
  const entries: { url: string; modified?: string; alternates?: { lang: string; url: string }[] }[] = STATIC_PATHS.map((path) => ({ url: SEO_ORIGIN + path }));
  for (const article of helpArticles) entries.push({ url: SEO_ORIGIN + `/help/${article.slug}` });
  for (const [key, group] of [...groups.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    if (!group.items.length) continue;
    const alternates = [...SEO_LOCALES.map((lang) => ({ lang, url: SEO_ORIGIN + seoPath(lang, key) })), { lang: "x-default", url: SEO_ORIGIN + seoPath("ru", key) }];
    for (const locale of SEO_LOCALES) entries.push({ url: SEO_ORIGIN + seoPath(locale, key), modified: group.updatedAt, alternates });
  }
  return entries;
}
export function xmlResponse(body: string) {
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>${body}`, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" } });
}
export function sitemapUnavailable(error: unknown) {
  console.error("[seo] sitemap unavailable", error);
  return new Response("Catalog temporarily unavailable", { status: 503, headers: { "Retry-After": "300", "Cache-Control": "no-store" } });
}
