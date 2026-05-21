import { supportedLanguages, type SupportedLanguage } from "@/lib/languages";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://iumrah.com";

type AgencyDomain =
  | {
      domain: string | null;
      is_active?: boolean | null;
    }
  | null
  | undefined;

function normalizeDomain(domain: string) {
  return domain
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .split(":")[0]
    .toLowerCase()
    .trim();
}

export function getAgencyPublicDomain(domain: AgencyDomain) {
  if (!domain?.domain || domain.is_active === false) {
    return null;
  }

  return normalizeDomain(domain.domain);
}

export function buildAgencyPathUrl(lang: SupportedLanguage, slug: string) {
  return `${SITE_URL}/${lang}/a/${slug}`;
}

export function buildAgencyPublicUrl({
  lang,
  slug,
  domain,
}: {
  lang: SupportedLanguage;
  slug: string;
  domain?: AgencyDomain;
}) {
  const publicDomain = getAgencyPublicDomain(domain);

  if (publicDomain) {
    return `https://${publicDomain}/${lang}`;
  }

  return buildAgencyPathUrl(lang, slug);
}

export function buildAgencyLanguageAlternates(
  slug: string,
  domain?: AgencyDomain
) {
  return Object.fromEntries(
    supportedLanguages.map((lang) => [
      lang,
      buildAgencyPublicUrl({ lang, slug, domain }),
    ])
  );
}