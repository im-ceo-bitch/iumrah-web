import {
  buildAgencyLanguageAlternates,
  buildAgencyPublicUrl,
} from "@/lib/agencyPublicUrl";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import {
    AgencyLandingData,
  getAgencyLandingByDomain,
  getAgencyLandingBySlug,
} from "@/lib/agencyLanding";
import { getWebsiteTranslations, t } from "@/lib/websiteTranslations";
import {
  getTextDirection,
  isSupportedLanguage,
  supportedLanguages,
  type SupportedLanguage,
} from "@/lib/languages";

type PageProps = {
  params: Promise<{
    lang: string;
    slug: string;
  }>;
};

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://iumrah.com";

const languageLabels: Record<SupportedLanguage, string> = {
  ru: "Русский",
  uz: "O‘zbek",
  kk: "Қазақша",
  id: "Indonesia",
  ur: "اردو",
  tr: "Türkçe",
  ms: "Melayu",
  bn: "বাংলা",
  en: "English",
  fr: "Français",
  ar: "العربية",
};

function buildAgencyUrl(lang: SupportedLanguage, slug: string) {
  return `${SITE_URL}/${lang}/a/${slug}`;
}

function cleanPhone(value: string) {
  return value.replace(/\D/g, "");
}
async function getRequestHost() {
  const requestHeaders = await headers();

  return (
    requestHeaders.get("x-forwarded-host") ||
    requestHeaders.get("host") ||
    ""
  )
    .split(":")[0]
    .replace(/^www\./, "")
    .toLowerCase();
}

async function getAgencyLandingForRequest(
  slug: string
): Promise<AgencyLandingData | null> {
  const bySlug = await getAgencyLandingBySlug(slug);

  if (bySlug) {
    return bySlug;
  }

  const host = await getRequestHost();

  if (!host || host.includes("localhost")) {
    return null;
  }

  return getAgencyLandingByDomain(host);
}
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang, slug } = await params;

  if (!isSupportedLanguage(lang)) {
    return {
      title: "Agency page — iumrah",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const currentLang: SupportedLanguage = lang;

  const [tr, agencyData] = await Promise.all([
    getWebsiteTranslations(currentLang),
    getAgencyLandingForRequest(slug)
  ]);

  if (!agencyData) {
    return {
      title: "Agency page not found — iumrah",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const { agency, branding, landingPage } = agencyData;

  if (landingPage && !landingPage.is_published) {
    return {
      title: "Agency page unavailable — iumrah",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const displayName = branding?.display_name || agency.name;

  const title =
    landingPage?.seo_title ||
    `${displayName} — ${t(
      tr,
      "agency_page.seo.title_suffix",
      "Official Umrah pilgrim page"
    )}`;

  const description =
    landingPage?.seo_description ||
    landingPage?.hero_subtitle ||
    `${displayName} ${t(
      tr,
      "agency_page.seo.description_fallback",
      "provides Umrah group information, agency contacts, and access to the iumrah platform for pilgrims."
    )}`;

 

  
  const canonicalUrl = buildAgencyPublicUrl({
  lang: currentLang,
  slug: agency.slug,
  domain: agencyData.domain,
});

const languageAlternates = buildAgencyLanguageAlternates(
  agency.slug,
  agencyData.domain
);

  return {
    title,
    description,
    keywords: [
      displayName,
      "Umrah agency",
      "Umrah travel agency",
      "Umrah guide",
      "Umrah group",
      "iumrah platform",
      agency.country || "",
      agency.city || "",
    ].filter(Boolean),
    alternates: {
      canonical: canonicalUrl,
      languages: languageAlternates,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: displayName,
      type: "website",
      locale: currentLang,
      images: landingPage?.og_image_url
        ? [
            {
              url: landingPage.og_image_url,
              width: 1200,
              height: 630,
              alt: displayName,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: landingPage?.og_image_url ? [landingPage.og_image_url] : undefined,
    },
    robots: landingPage?.noindex
      ? {
          index: false,
          follow: false,
        }
      : {
          index: true,
          follow: true,
        },
  };
}

export default async function AgencyLandingPage({ params }: PageProps) {
  const { lang, slug } = await params;

  if (!isSupportedLanguage(lang)) {
    notFound();
  }

  const currentLang: SupportedLanguage = lang;
  const direction = getTextDirection(currentLang);

  const [tr, agencyData] = await Promise.all([
    getWebsiteTranslations(currentLang),
    getAgencyLandingForRequest(slug),
  ]);

  if (!agencyData) {
    notFound();
  }

  const { agency, branding, contacts, landingPage, domain } = agencyData;

  if (landingPage && !landingPage.is_published) {
    notFound();
  }

  const displayName = branding?.display_name || agency.name;
  const primaryColor =
    branding?.primary_color || branding?.accent_color || "#111111";

  const publicDomain = domain?.domain || `${agency.slug}.iumrah.com`;
  const cityCountry = [agency.city, agency.country].filter(Boolean).join(", ");
  const canonicalUrl = buildAgencyPublicUrl({
  lang: currentLang,
  slug: agency.slug,
  domain,
});

  const heroTitle =
    landingPage?.hero_title ||
    t(
      tr,
      "agency_page.hero.title_fallback",
      `Your Umrah journey with ${displayName}.`
    );

  const heroSubtitle =
    landingPage?.hero_subtitle ||
    t(
      tr,
      "agency_page.hero.subtitle_fallback",
      "Find your group instructions, travel contacts, digital guide access, and important journey details in one calm place."
    );

  const shortDescription =
    landingPage?.short_description ||
    t(
      tr,
      "agency_page.about.text_fallback",
      `${displayName} gives its pilgrims access to a modern digital journey experience powered by the iumrah platform.`
    );

  const sectionOneTitle =
    landingPage?.section_1_title ||
    t(tr, "agency_page.section_1.title_fallback", "Before your journey");

  const sectionOneBody =
    landingPage?.section_1_body ||
    t(
      tr,
      "agency_page.section_1.body_fallback",
      "Prepare for Umrah with clear instructions, important contacts, and access to your group digital guide."
    );

  const sectionTwoTitle =
    landingPage?.section_2_title ||
    t(
      tr,
      "agency_page.section_2.title_fallback",
      "Access to the iumrah platform"
    );

  const sectionTwoBody =
    landingPage?.section_2_body ||
    t(
      tr,
      "agency_page.section_2.body_fallback",
      "Use your Agency ID and PIN to unlock your agency’s branded experience inside the iumrah platform."
    );

  const sectionThreeTitle =
    landingPage?.section_3_title ||
    t(tr, "agency_page.section_3.title_fallback", "Support during the trip");

  const sectionThreeBody =
    landingPage?.section_3_body ||
    t(
      tr,
      "agency_page.section_3.body_fallback",
      "Contact your agency, follow your ritual flow, and keep important guidance available during the journey."
    );

  const contactButtons = [
    contacts?.whatsapp
      ? {
          label: t(tr, "agency_page.contact.whatsapp", "WhatsApp"),
          href: `https://wa.me/${cleanPhone(contacts.whatsapp)}`,
          external: true,
        }
      : null,
    contacts?.telegram
      ? {
          label: t(tr, "agency_page.contact.telegram", "Telegram"),
          href: contacts.telegram.startsWith("http")
            ? contacts.telegram
            : `https://t.me/${contacts.telegram.replace("@", "")}`,
          external: true,
        }
      : null,
    contacts?.phone
      ? {
          label: t(tr, "agency_page.contact.phone", "Call"),
          href: `tel:${contacts.phone}`,
          external: false,
        }
      : null,
    contacts?.email
      ? {
          label: t(tr, "agency_page.contact.email", "Email"),
          href: `mailto:${contacts.email}`,
          external: false,
        }
      : null,
  ].filter(Boolean) as Array<{
    label: string;
    href: string;
    external: boolean;
  }>;

  const infoCards = [
    {
      title: t(tr, "agency_page.info.group.title", "Group instructions"),
      text: t(
        tr,
        "agency_page.info.group.text",
        "Important details from your agency are collected in one place for easier preparation."
      ),
    },
    {
      title: t(tr, "agency_page.info.platform.title", "iumrah platform access"),
      text: t(
        tr,
        "agency_page.info.platform.text",
        "Use your Agency ID and PIN to open your agency’s branded experience inside the iumrah platform."
      ),
    },
    {
      title: t(tr, "agency_page.info.contact.title", "Direct agency contact"),
      text: t(
        tr,
        "agency_page.info.contact.text",
        "Reach your agency through the contact buttons whenever you need support."
      ),
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: displayName,
    url: canonicalUrl,
    description: shortDescription,
    areaServed: [agency.city, agency.country].filter(Boolean),
    address: contacts?.address
      ? {
          "@type": "PostalAddress",
          streetAddress: contacts.address,
          addressLocality: agency.city || undefined,
          addressCountry: agency.country || undefined,
        }
      : undefined,
    email: contacts?.email || undefined,
    telephone: contacts?.phone || contacts?.whatsapp || undefined,
    sameAs: [
      contacts?.website,
      contacts?.telegram,
      contacts?.google_maps_url,
    ].filter(Boolean),
    parentOrganization: {
      "@type": "Organization",
      name: "iumrah",
      url: SITE_URL,
    },
  };

  return (
    <main dir={direction} className="min-h-screen bg-[#FAFAFA] text-[#111111]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <header className="fixed left-0 right-0 top-0 z-50 px-4 pt-4 md:px-6 md:pt-5">
        <div className="mx-auto max-w-7xl">
          <div className="flex h-20 items-center justify-between rounded-[34px] bg-white/88 px-4 shadow-[0_18px_70px_rgba(0,0,0,0.10)] ring-1 ring-black/5 backdrop-blur-2xl md:h-16 md:rounded-full md:px-5">
            <Link
              href={buildAgencyPublicUrl({
  lang: currentLang,
  slug: agency.slug,
  domain,
})}
              className="flex min-w-0 items-center gap-3"
            >
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-3xl text-lg font-bold text-white shadow-[0_14px_40px_rgba(0,0,0,0.14)]"
                style={{ backgroundColor: primaryColor }}
              >
                {branding?.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={branding.logo_url}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  displayName.slice(0, 1).toUpperCase()
                )}
              </div>

              <div className="min-w-0">
                <p className="truncate text-lg font-semibold tracking-[-0.04em] text-[#111111]">
                  {displayName}
                </p>
                <p className="hidden text-xs font-semibold text-black/35 sm:block">
                  {t(
                    tr,
                    "agency_page.header.subtitle",
                    "Official pilgrim page"
                  )}
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              <details className="group relative">
                <summary className="flex h-11 cursor-pointer list-none items-center gap-2 rounded-full bg-[#F4F4F4] px-4 text-sm font-semibold text-black/70 ring-1 ring-black/5 transition duration-300 hover:scale-[1.025] hover:bg-white active:scale-[0.98]">
                  <span>🌐</span>
                  <span className="hidden uppercase sm:inline">
                    {currentLang}
                  </span>
                </summary>

                <div className="absolute right-0 top-14 w-[250px] overflow-hidden rounded-[28px] bg-white p-3 shadow-[0_26px_90px_rgba(0,0,0,0.14)] ring-1 ring-black/5">
                  <div className="grid gap-1">
                    {supportedLanguages.map((item) => (
                      <Link
                        key={item}
                        href={buildAgencyPublicUrl({
  lang: item,
  slug: agency.slug,
  domain,
})}
                        className={[
                          "flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold transition",
                          item === currentLang
                            ? "bg-[#111111] text-white"
                            : "text-black/65 hover:bg-[#F5F5F5] hover:text-black",
                        ].join(" ")}
                      >
                        <span>{languageLabels[item]}</span>
                        <span
                          className={
                            item === currentLang
                              ? "text-white/55"
                              : "text-black/35"
                          }
                        >
                          {item.toUpperCase()}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </details>

              {contacts?.whatsapp ? (
                <a
                  href={`https://wa.me/${cleanPhone(contacts.whatsapp)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hidden rounded-full px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_40px_rgba(0,0,0,0.12)] transition duration-300 hover:scale-[1.025] active:scale-[0.98] md:inline-flex"
                  style={{ backgroundColor: primaryColor }}
                >
                  {t(tr, "agency_page.header.contact", "Contact agency")}
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden px-6 pb-24 pt-32 md:pb-32 md:pt-40">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_76%_18%,rgba(255,122,26,0.12),transparent_34%),linear-gradient(180deg,#ffffff_0%,#fafafa_58%,#f4f4f4_100%)]" />

        <div className="mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-black/35">
              {t(tr, "agency_page.hero.label", "Agency pilgrim page")}
            </p>

            <h1 className="max-w-5xl text-5xl font-semibold leading-[0.94] tracking-[-0.06em] md:text-8xl md:leading-[0.92]">
              {heroTitle}
            </h1>

            <p className="mt-8 max-w-2xl text-lg leading-8 text-black/55 md:text-xl">
              {heroSubtitle}
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href="#access"
                className="rounded-full px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_50px_rgba(0,0,0,0.16)] transition duration-300 hover:scale-[1.025] active:scale-[0.98]"
                style={{ backgroundColor: primaryColor }}
              >
                {t(tr, "agency_page.hero.cta_access", "View access details")}
              </Link>

              {contacts?.whatsapp ? (
                <a
                  href={`https://wa.me/${cleanPhone(contacts.whatsapp)}`}
                  className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black shadow-[0_18px_50px_rgba(0,0,0,0.08)] ring-1 ring-black/5 transition duration-300 hover:scale-[1.025] hover:ring-black/10 active:scale-[0.98]"
                  target="_blank"
                  rel="noreferrer"
                >
                  {t(tr, "agency_page.hero.cta_whatsapp", "Contact on WhatsApp")}
                </a>
              ) : null}
            </div>

            {cityCountry ? (
              <p className="mt-6 text-sm leading-6 text-black/40">
                {cityCountry}
              </p>
            ) : null}
          </div>

          <div className="relative mx-auto min-h-[520px] w-full max-w-[500px] md:max-w-none">
            <div className="absolute inset-x-0 top-0 rounded-[52px] bg-white p-5 shadow-[0_44px_130px_rgba(0,0,0,0.11)] ring-1 ring-black/5">
              <div className="rounded-[42px] bg-[#111111] p-6 text-white">
                <p className="text-sm font-semibold text-white/35">
                  {t(tr, "agency_page.preview.label", "Travel group page")}
                </p>

                <h3 className="mt-4 text-4xl font-semibold leading-[0.95] tracking-[-0.06em]">
                  {t(
                    tr,
                    "agency_page.preview.title",
                    "Your agency details, platform access, and support."
                  )}
                </h3>

                <div className="mt-7 rounded-[32px] bg-white p-6 text-[#111111]">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black/35">
                    {t(tr, "agency_page.preview.domain_label", "Public page")}
                  </p>

                  <p className="mt-3 font-mono text-lg font-semibold tracking-[-0.03em] text-black">
                    {publicDomain}
                  </p>

                  <div className="mt-6 grid gap-3">
                    {[
                      t(tr, "agency_page.preview.row_1", "Agency contacts"),
                      t(tr, "agency_page.preview.row_2", "Group instructions"),
                      t(
                        tr,
                        "agency_page.preview.row_3",
                        "iumrah platform access"
                      ),
                    ].map((item) => (
                      <div
                        key={item}
                        className="rounded-2xl bg-[#F4F4F4] px-5 py-4 text-sm font-semibold text-black/65"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute bottom-2 left-0 max-w-[340px] rounded-[36px] bg-[#111111] p-6 text-white shadow-[0_30px_90px_rgba(0,0,0,0.22)] ring-1 ring-white/10">
              <p className="text-sm font-semibold text-white/55">
                {t(tr, "agency_page.hero_card.label", "For your group")}
              </p>
              <h3 className="mt-2 text-3xl font-semibold leading-[0.98] tracking-[-0.05em]">
                {t(
                  tr,
                  "agency_page.hero_card.title",
                  "A calmer way to prepare for Umrah."
                )}
              </h3>
            </div>
          </div>
        </div>
      </section>

      <section id="access" className="px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-black/35">
            {t(tr, "agency_page.info.label", "For pilgrims")}
          </p>

          <h2 className="max-w-4xl text-5xl font-semibold leading-[0.98] tracking-[-0.06em] md:text-7xl">
            {t(
              tr,
              "agency_page.info.title",
              "Everything important from your agency, in one place."
            )}
          </h2>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {infoCards.map((card) => (
              <div
                key={card.title}
                className="rounded-[36px] bg-white p-7 shadow-[0_24px_80px_rgba(0,0,0,0.055)] ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_90px_rgba(0,0,0,0.10)]"
              >
                <h3 className="text-2xl font-semibold leading-tight tracking-[-0.04em]">
                  {card.title}
                </h3>
                <p className="mt-4 text-base leading-7 text-black/55">
                  {card.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 pb-24">
        <div className="mx-auto max-w-7xl rounded-[52px] bg-[#111111] p-8 text-white shadow-[0_44px_130px_rgba(0,0,0,0.14)] md:p-14">
          <div className="grid gap-12 md:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-white/35">
                {t(tr, "agency_page.about.label", "About the journey")}
              </p>

              <h2 className="text-5xl font-semibold leading-[0.98] tracking-[-0.06em] md:text-7xl">
                {sectionOneTitle}
              </h2>

              <p className="mt-7 max-w-2xl text-lg leading-8 text-white/58">
                {sectionOneBody}
              </p>
            </div>

            <div className="grid content-center gap-4">
              <div className="rounded-[34px] bg-white/[0.07] p-6 ring-1 ring-white/10">
                <h3 className="text-3xl font-semibold tracking-[-0.05em]">
                  {sectionTwoTitle}
                </h3>
                <p className="mt-4 text-base leading-7 text-white/55">
                  {sectionTwoBody}
                </p>
              </div>

              <div className="rounded-[34px] bg-white/[0.07] p-6 ring-1 ring-white/10">
                <h3 className="text-3xl font-semibold tracking-[-0.05em]">
                  {sectionThreeTitle}
                </h3>
                <p className="mt-4 text-base leading-7 text-white/55">
                  {sectionThreeBody}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 pb-28">
        <div className="mx-auto max-w-7xl rounded-[52px] bg-white p-8 shadow-[0_44px_130px_rgba(0,0,0,0.08)] ring-1 ring-black/5 md:p-14">
          <div className="grid gap-12 md:grid-cols-[1fr_0.9fr]">
            <div>
              <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-black/35">
                {t(tr, "agency_page.contact.label", "Agency contact")}
              </p>

              <h2 className="text-5xl font-semibold leading-[0.98] tracking-[-0.06em] md:text-7xl">
                {t(
                  tr,
                  "agency_page.contact.title",
                  "Need help? Contact your agency directly."
                )}
              </h2>

              <p className="mt-7 max-w-2xl text-lg leading-8 text-black/55">
                {t(
                  tr,
                  "agency_page.contact.text",
                  "Use the official contact details below for questions about your group, package, meeting points, or travel support."
                )}
              </p>
            </div>

            <div className="grid content-center gap-3">
              {contactButtons.length > 0 ? (
                contactButtons.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noreferrer" : undefined}
                    className="rounded-2xl px-5 py-4 text-sm font-semibold text-white transition duration-300 hover:scale-[1.01] active:scale-[0.98]"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {item.label}
                  </a>
                ))
              ) : (
                <div className="rounded-2xl bg-[#F5F5F5] px-5 py-4 text-sm font-semibold text-black/55">
                  {t(
                    tr,
                    "agency_page.contact.empty",
                    "Contact details will be provided by the agency."
                  )}
                </div>
              )}

              {contacts?.website ? (
                <a
                  href={contacts.website}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-2xl bg-[#F5F5F5] px-5 py-4 text-sm font-semibold text-black/65 transition hover:bg-[#EEEEEE]"
                >
                  {t(tr, "agency_page.contact.website", "Website")}
                </a>
              ) : null}

              {contacts?.address ? (
                <div className="rounded-2xl bg-[#F5F5F5] px-5 py-4 text-sm font-semibold text-black/65">
                  {contacts.address}
                </div>
              ) : null}

              {contacts?.google_maps_url ? (
                <a
                  href={contacts.google_maps_url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-2xl bg-[#F5F5F5] px-5 py-4 text-sm font-semibold text-black/65 transition hover:bg-[#EEEEEE]"
                >
                  {t(tr, "agency_page.contact.maps", "Open location")}
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {landingPage?.show_powered_by_iumrah !== false ? (
        <footer className="px-6 pb-10">
          <div className="mx-auto max-w-7xl text-center text-xs font-semibold text-black/30">
            {t(tr, "agency_page.footer.powered", "Powered by iumrah")}
          </div>
        </footer>
      ) : null}
    </main>
  );
}