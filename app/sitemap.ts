import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";
import { supportedLanguages, type SupportedLanguage } from "@/lib/languages";
import { buildAgencyPublicUrl } from "@/lib/agencyPublicUrl";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://iumrah.com";

const staticRoutes = ["", "/agencies", "/branded-pages", "/contact"];

function buildLocalizedUrl(lang: SupportedLanguage, path: string) {
  return `${SITE_URL}/${lang}${path}`;
}

function buildLanguageAlternates(path: string) {
  return Object.fromEntries(
    supportedLanguages.map((lang) => [lang, buildLocalizedUrl(lang, path)])
  );
}

async function getPublishedAgencyPages(): Promise<
  Array<{
    slug: string;
    updatedAt?: string;
    domain: {
      domain: string | null;
      is_active: boolean | null;
    } | null;
  }>
> {
  const { data: agencies, error: agenciesError } = await supabase
    .from("agencies")
    .select("id, slug, updated_at, status")
    .eq("status", "active");

  if (agenciesError || !agencies) {
    console.error("Failed to load agencies for sitemap:", agenciesError?.message);
    return [];
  }

  const { data: landingPages, error: landingPagesError } = await supabase
    .from("agency_landing_pages")
    .select("agency_id, is_published, noindex, updated_at")
    .eq("is_published", true)
    .eq("noindex", false);

  if (landingPagesError || !landingPages) {
    console.error(
      "Failed to load agency landing pages for sitemap:",
      landingPagesError?.message
    );
    return [];
  }

  const { data: domains, error: domainsError } = await supabase
    .from("agency_domains")
    .select("agency_id, domain, is_primary, is_active")
    .eq("is_primary", true)
    .eq("is_active", true);

  if (domainsError) {
    console.error("Failed to load agency domains for sitemap:", domainsError.message);
  }

  const publishedAgencyIds = new Map(
    landingPages.map((page) => [page.agency_id, page.updated_at])
  );

  const domainsByAgencyId = new Map(
    (domains || []).map((domain) => [
      domain.agency_id,
      {
        domain: domain.domain,
        is_active: domain.is_active,
      },
    ])
  );

  return agencies
    .filter((agency) => publishedAgencyIds.has(agency.id))
    .map((agency) => ({
      slug: agency.slug,
      updatedAt: publishedAgencyIds.get(agency.id) || agency.updated_at,
      domain: domainsByAgencyId.get(agency.id) || null,
    }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const agencyPagesData = await getPublishedAgencyPages();

  const staticPages: MetadataRoute.Sitemap = supportedLanguages.flatMap((lang) =>
    staticRoutes.map((path) => ({
      url: buildLocalizedUrl(lang, path),
      lastModified: now,
      changeFrequency: path === "" ? "weekly" : "monthly",
      priority: path === "" ? 1 : 0.8,
      alternates: {
        languages: buildLanguageAlternates(path),
      },
    }))
  );

  const agencyPages: MetadataRoute.Sitemap = agencyPagesData.flatMap((agency) =>
    supportedLanguages.map((lang) => ({
      url: buildAgencyPublicUrl({
        lang,
        slug: agency.slug,
        domain: agency.domain,
      }),
      lastModified: agency.updatedAt ? new Date(agency.updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.75,
    }))
  );

  return [...staticPages, ...agencyPages];
}