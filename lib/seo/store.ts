import { backendFetch } from "@/lib/backend-server";
import { cache } from "react";
import { getStorefrontDb } from "@/lib/storefront-cache";
import { type StorefrontPackage } from "@/lib/storefront-packages";
import { descriptors, type SeoDescriptor, type SeoGroup } from "./catalog";

type Db = NonNullable<ReturnType<typeof getStorefrontDb>>;
let schema: Promise<void> | undefined;
export async function ensureSeoSchema(db: Db) {
  if (!schema) schema = db.prepare(`CREATE TABLE IF NOT EXISTS seo_page_registry (
    page_key TEXT PRIMARY KEY, descriptor_json TEXT NOT NULL, updated_at TEXT NOT NULL
  )`).run().then(() => undefined).catch((error) => { schema = undefined; throw error; });
  await schema;
}

/** Called after the authoritative snapshot commits. No supplier requests or repricing. */
export async function registerSeoPackages(db: Db, items: StorefrontPackage[], updatedAt: string) {
  await ensureSeoSchema(db);
  const pages = new Map<string, SeoDescriptor>();
  for (const item of items) for (const page of descriptors(item)) pages.set(page.key, page);
  const statements = [...pages.values()].map((page) => db.prepare(`INSERT INTO seo_page_registry
    (page_key, descriptor_json, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(page_key) DO UPDATE SET descriptor_json = excluded.descriptor_json, updated_at = excluded.updated_at`)
    .bind(page.key, JSON.stringify(page), updatedAt));
  for (let offset = 0; offset < statements.length; offset += 80) await db.batch(statements.slice(offset, offset + 80));
}

export const loadSeoCatalog = cache(async (): Promise<{ groups: Map<string, SeoGroup>; known: Map<string, SeoDescriptor> }> => {
  const response = await backendFetch("https://iumrah-backend.helloiumrah.workers.dev/api/seo/catalog", { cache: "no-store" });
  if (!response.ok) throw new Error("SEO_DATABASE_UNAVAILABLE");
  const data = await response.json() as {groups: [string, SeoGroup][]; known: [string, SeoDescriptor][]};
  return {groups: new Map(data.groups), known: new Map(data.known)};
});
