import { loadSeoCatalog } from "@/lib/seo/store";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const { groups } = await loadSeoCatalog();
    const origins = new Set<string>();
    for (const group of groups.values()) if (group.descriptor.origin) origins.add(group.descriptor.origin);
    return Response.json({ ok: true, activePages: groups.size, packages: groups.get("")?.items.length ?? 0, origins: [...origins].sort() }, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  } catch (error) {
    console.error("[seo] status failed", error);
    return Response.json({ ok: false, error: "SEO_CATALOG_UNAVAILABLE" }, { status: 503 });
  }
}
