import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { buildPageMetadata } from "@/lib/seo";
import { getWebsiteTranslations, t } from "@/lib/websiteTranslations";
import {
  getTextDirection,
  isSupportedLanguage,
  type SupportedLanguage,
} from "@/lib/languages";

type PageProps = {
  params: Promise<{
    lang: string;
  }>;
};
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang } = await params;

  if (!isSupportedLanguage(lang)) {
    return {
      title: "Branded pages — iumrah",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const currentLang: SupportedLanguage = lang;
  const tr = await getWebsiteTranslations(currentLang);

  return buildPageMetadata({
    lang: currentLang,
    path: "/branded-pages",
    title: t(
      tr,
      "seo.branded_pages.title",
      "Branded Umrah Landing Pages for Travel Agencies — iumrah"
    ),
    description: t(
      tr,
      "seo.branded_pages.description",
      "Create SEO-ready branded landing pages for Umrah agencies with agency identity, contacts, subdomains, and access to the iumrah platform."
    ),
    keywords: [
      "Umrah agency landing page",
      "branded travel agency page",
      "Umrah agency website",
      "SEO page for Umrah agency",
      "agency subdomain",
      "iumrah branded pages",
      "Umrah technology platform",
    ],
  });
}

export default async function BrandedPagesPage({ params }: PageProps) {
  const { lang } = await params;

  if (!isSupportedLanguage(lang)) {
    notFound();
  }

  const currentLang: SupportedLanguage = lang;
  const direction = getTextDirection(currentLang);
  const tr = await getWebsiteTranslations(currentLang);

  const includedItems = [
    {
      title: t(brandedTr(tr), "branded.included.item_1.title", "Agency identity"),
      text: t(
        tr,
        "branded.included.item_1.text",
        "Logo, name, brand color, language, and agency contact information."
      ),
    },
    {
      title: t(tr, "branded.included.item_2.title", "Pilgrim entry flow"),
      text: t(
        tr,
        "branded.included.item_2.text",
        "A clear path for pilgrims to download iumrah and enter with Agency ID + PIN."
      ),
    },
    {
      title: t(tr, "branded.included.item_3.title", "Contact buttons"),
      text: t(
        tr,
        "branded.included.item_3.text",
        "WhatsApp, Telegram, phone, email, office location, and direct support links."
      ),
    },
    {
      title: t(tr, "branded.included.item_4.title", "SEO-ready page"),
      text: t(
        tr,
        "branded.included.item_4.text",
        "Public pages can include title, description, country, city, and agency-specific content."
      ),
    },
  ];

  const domainOptions = [
    {
      label: t(tr, "branded.domains.option_1.label", "Included"),
      title: t(tr, "branded.domains.option_1.title", "agency.iumrah.com"),
      text: t(
        tr,
        "branded.domains.option_1.text",
        "The fastest way to give every agency a branded public page powered by iumrah."
      ),
    },
    {
      label: t(tr, "branded.domains.option_2.label", "Premium add-on"),
      title: t(tr, "branded.domains.option_2.title", "agency.com"),
      text: t(
        tr,
        "branded.domains.option_2.text",
        "For agencies that want their own custom domain connected to the same template."
      ),
    },
  ];

  const managementItems = [
    t(tr, "branded.management.item_1", "Publish or unpublish landing pages"),
    t(tr, "branded.management.item_2", "Edit agency logo and brand colors"),
    t(tr, "branded.management.item_3", "Set WhatsApp, Telegram, and contact links"),
    t(tr, "branded.management.item_4", "Control subdomain and custom domain status"),
    t(tr, "branded.management.item_5", "Manage SEO title and description"),
    t(tr, "branded.management.item_6", "Connect the page to agency subscription status"),
  ];

  return (
    <main dir={direction} className="min-h-screen bg-[#FAFAFA] text-[#111111]">
      <Navbar lang={currentLang} translations={tr} />

      <section className="relative overflow-hidden px-6 pb-24 pt-32 md:pb-32 md:pt-40">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_76%_18%,rgba(255,122,26,0.16),transparent_34%),linear-gradient(180deg,#ffffff_0%,#fafafa_58%,#f4f4f4_100%)]" />

        <div className="mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-[#FF7A1A]">
              {t(tr, "branded.hero.label", "Branded Site Experience")}
            </p>

            <h1 className="max-w-5xl text-5xl font-semibold leading-[0.94] tracking-[-0.06em] md:text-8xl md:leading-[0.92]">
              {t(
                tr,
                "branded.hero.title",
                "A landing page for every Umrah agency."
              )}
            </h1>

            <p className="mt-8 max-w-2xl text-lg leading-8 text-black/55 md:text-xl">
              {t(
                tr,
                "branded.hero.subtitle",
                "Each agency can receive a premium landing page for its pilgrims — connected to iumrah, powered by Supabase, and managed from Iumrah Business."
              )}
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href={`/${currentLang}/contact`}
                className="rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_50px_rgba(0,0,0,0.16)] transition duration-300 hover:scale-[1.025] hover:bg-black active:scale-[0.98]"
              >
                {t(tr, "branded.hero.cta_primary", "Create agency page")}
              </Link>

              <Link
                href={`/${currentLang}/agencies`}
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black shadow-[0_18px_50px_rgba(0,0,0,0.08)] ring-1 ring-black/5 transition duration-300 hover:scale-[1.025] hover:ring-black/10 active:scale-[0.98]"
              >
                {t(tr, "branded.hero.cta_secondary", "For agencies")}
              </Link>
            </div>
          </div>

          <div className="relative min-h-[520px]">
            <div className="absolute inset-x-0 top-0 rounded-[52px] bg-white p-5 shadow-[0_44px_130px_rgba(0,0,0,0.11)] ring-1 ring-black/5">
              <div className="rounded-[42px] bg-[#111111] p-6 text-white">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-white/35">
                      {t(tr, "branded.preview.label", "Live preview")}
                    </p>
                    <h3 className="mt-2 text-3xl font-semibold tracking-[-0.05em]">
                      {t(tr, "branded.preview.title", "Safa Travel")}
                    </h3>
                  </div>

                  <div className="rounded-full bg-[#FF7A1A] px-4 py-2 text-xs font-bold text-white">
                    {t(tr, "branded.preview.badge", "Published")}
                  </div>
                </div>

                <div className="mt-7 rounded-[32px] bg-white p-6 text-[#111111]">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black/35">
                    {t(tr, "branded.preview.domain_label", "Agency page")}
                  </p>
                  <p className="mt-3 font-mono text-lg font-semibold tracking-[-0.03em] text-black">
                    safa.iumrah.com
                  </p>

                  <div className="mt-6 grid gap-3">
                    {[
                      t(tr, "branded.preview.row_1", "Download iumrah"),
                      t(tr, "branded.preview.row_2", "Enter Agency ID + PIN"),
                      t(tr, "branded.preview.row_3", "Contact on WhatsApp"),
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

            <div className="absolute bottom-2 left-0 max-w-[340px] rounded-[36px] bg-[#FF7A1A] p-6 text-white shadow-[0_30px_90px_rgba(255,122,26,0.28)]">
              <p className="text-sm font-semibold text-white/75">
                {t(tr, "branded.hero_card.label", "One template")}
              </p>
              <h3 className="mt-2 text-3xl font-semibold leading-[0.98] tracking-[-0.05em]">
                {t(
                  tr,
                  "branded.hero_card.title",
                  "Many agencies. No manual rebuilds."
                )}
              </h3>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-black/35">
            {t(tr, "branded.included.label", "What the page includes")}
          </p>

          <h2 className="max-w-4xl text-5xl font-semibold leading-[0.98] tracking-[-0.06em] md:text-7xl">
            {t(
              tr,
              "branded.included.title",
              "Everything a pilgrim needs before opening the app."
            )}
          </h2>

          <div className="mt-12 grid gap-5 md:grid-cols-4">
            {includedItems.map((card) => (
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
          <div className="grid gap-12 md:grid-cols-[0.85fr_1.15fr]">
            <div>
              <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-white/35">
                {t(tr, "branded.domains.label", "Subdomains and custom domains")}
              </p>

              <h2 className="text-5xl font-semibold leading-[0.98] tracking-[-0.06em] md:text-7xl">
                {t(
                  tr,
                  "branded.domains.title",
                  "Start fast. Upgrade when the agency wants its own domain."
                )}
              </h2>
            </div>

            <div className="grid gap-4">
              {domainOptions.map((item) => (
                <div
                  key={item.title}
                  className="rounded-[34px] bg-white/[0.07] p-6 ring-1 ring-white/10"
                >
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#FF7A1A]">
                    {item.label}
                  </p>
                  <h3 className="mt-3 font-mono text-2xl font-semibold tracking-[-0.04em]">
                    {item.title}
                  </h3>
                  <p className="mt-4 text-base leading-7 text-white/55">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 pb-28">
        <div className="mx-auto max-w-7xl rounded-[52px] bg-white p-8 shadow-[0_44px_130px_rgba(0,0,0,0.08)] ring-1 ring-black/5 md:p-14">
          <div className="grid gap-12 md:grid-cols-[1fr_0.9fr]">
            <div>
              <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-[#FF7A1A]">
                {t(tr, "branded.management.label", "Managed from Iumrah Business")}
              </p>

              <h2 className="text-5xl font-semibold leading-[0.98] tracking-[-0.06em] md:text-7xl">
                {t(
                  tr,
                  "branded.management.title",
                  "Create and control agency pages without rebuilding the site."
                )}
              </h2>

              <p className="mt-7 max-w-2xl text-lg leading-8 text-black/55">
                {t(
                  tr,
                  "branded.management.text",
                  "The branded page uses one reusable template. Iumrah Business controls the agency data, branding, contacts, landing page status, and domain settings through Supabase."
                )}
              </p>
            </div>

            <div className="grid content-center gap-3">
              {managementItems.map((item) => (
                <div
                  key={item}
                  className="rounded-2xl bg-[#F5F5F5] px-5 py-4 text-sm font-semibold text-black/65"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function brandedTr<T>(value: T): T {
  return value;
}