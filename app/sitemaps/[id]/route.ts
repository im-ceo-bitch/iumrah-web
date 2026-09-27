import { sitemapEntries, SITEMAP_SIZE, sitemapUnavailable, xmlResponse, xml } from "@/lib/seo/sitemap";
export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^(0|[1-9]\d*)\.xml$/.test(id)) return new Response("Not found", { status: 404 });
  try {
    const index = Number(id.slice(0, -4));
    const entries = await sitemapEntries();
    if (!Number.isSafeInteger(index) || index >= Math.ceil(entries.length / SITEMAP_SIZE)) return new Response("Not found", { status: 404 });
    const body = entries.slice(index * SITEMAP_SIZE, (index + 1) * SITEMAP_SIZE).map((entry) => `<url><loc>${xml(entry.url)}</loc>${entry.modified ? `<lastmod>${xml(entry.modified)}</lastmod>` : ""}${entry.alternates?.map((alt) => `<xhtml:link rel="alternate" hreflang="${xml(alt.lang)}" href="${xml(alt.url)}"/>`).join("") ?? ""}</url>`).join("");
    return xmlResponse(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${body}</urlset>`);
  } catch (error) { return sitemapUnavailable(error); }
}
