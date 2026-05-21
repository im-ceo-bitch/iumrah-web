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
      title: "iumrah for agencies",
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
    path: "/agencies",
    title: t(
      tr,
      "seo.agencies.title",
      "iumrah for Umrah Agencies — Branded App and Site Experience"
    ),
    description: t(
      tr,
      "seo.agencies.description",
      "Give your pilgrims branded app access, Agency ID and PIN login, premium Umrah guidance, and connected landing pages powered by iumrah."
    ),
    keywords: [
      "Umrah agency app",
      "Umrah agency platform",
      "branded Umrah app",
      "Umrah tour agency website",
      "pilgrim app for agencies",
      "Agency ID PIN Umrah",
      "iumrah business",
    ],
  });
}
export default async function AgenciesPage({ params }: PageProps) {
  const { lang } = await params;

  if (!isSupportedLanguage(lang)) {
    notFound();
  }

  const currentLang: SupportedLanguage = lang;
  const direction = getTextDirection(currentLang);
  const tr = await getWebsiteTranslations(currentLang);

  const valueCards = [
    {
      title: t(tr, "agencies.value.app.title", "Branded App Experience"),
      text: t(
        tr,
        "agencies.value.app.text",
        "Give your pilgrims a premium app experience with your agency identity, logo, language, and group access."
      ),
    },
    {
      title: t(tr, "agencies.value.site.title", "Branded Site Experience"),
      text: t(
        tr,
        "agencies.value.site.text",
        "Create a public landing page for your agency, connected to your contacts, offer, and pilgrim journey."
      ),
    },
    {
      title: t(tr, "agencies.value.access.title", "Agency ID + PIN"),
      text: t(
        tr,
        "agencies.value.access.text",
        "Pilgrims enter through a simple agency code and PIN, without creating individual app accounts."
      ),
    },
    {
      title: t(tr, "agencies.value.premium.title", "Premium access unlocked"),
      text: t(
        tr,
        "agencies.value.premium.text",
        "Your pilgrims receive access to premium guidance while your agency subscription is active."
      ),
    },
  ];

  const workflow = [
    t(tr, "agencies.workflow.step_1", "Add your agency profile"),
    t(tr, "agencies.workflow.step_2", "Set logo, language, contacts, and access"),
    t(tr, "agencies.workflow.step_3", "Share the app and branded landing page"),
    t(tr, "agencies.workflow.step_4", "Pilgrims enter with Agency ID + PIN"),
  ];

  const businessItems = [
    t(tr, "agencies.business.item_1", "Sales status"),
    t(tr, "agencies.business.item_2", "Renewal tracking"),
    t(tr, "agencies.business.item_3", "Agency contacts"),
    t(tr, "agencies.business.item_4", "Landing page control"),
    t(tr, "agencies.business.item_5", "Brand settings"),
    t(tr, "agencies.business.item_6", "Subscription periods"),
  ];

  return (
    <main dir={direction} className="min-h-screen bg-[#FAFAFA] text-[#111111]">
      <Navbar lang={currentLang} translations={tr} />

      <section className="relative overflow-hidden bg-[#111111] px-6 pb-24 pt-32 text-white md:pb-32 md:pt-40">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_16%,rgba(255,122,26,0.28),transparent_34%),linear-gradient(180deg,#111111_0%,#171717_100%)]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-white/40">
              {t(tr, "agencies.hero.label", "For Umrah agencies")}
            </p>

            <h1 className="max-w-5xl text-5xl font-semibold leading-[0.94] tracking-[-0.06em] md:text-8xl md:leading-[0.92]">
              {t(
                tr,
                "agencies.hero.title",
                "Give every pilgrim a branded digital experience."
              )}
            </h1>

            <p className="mt-8 max-w-2xl text-lg leading-8 text-white/58 md:text-xl">
              {t(
                tr,
                "agencies.hero.subtitle",
                "iumrah helps Umrah agencies offer a branded app experience, premium pilgrim guidance, Agency ID + PIN access, and a connected landing page without building technology from scratch."
              )}
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href={`/${currentLang}/contact`}
                className="rounded-full bg-[#FF7A1A] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_50px_rgba(255,122,26,0.28)] transition duration-300 hover:scale-[1.025] active:scale-[0.98]"
              >
                {t(tr, "agencies.hero.cta_primary", "Talk to iumrah")}
              </Link>

              <Link
                href={`/${currentLang}/branded-pages`}
                className="rounded-full bg-white/10 px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/15 transition duration-300 hover:scale-[1.025] hover:bg-white hover:text-black active:scale-[0.98]"
              >
                {t(tr, "agencies.hero.cta_secondary", "See branded pages")}
              </Link>
            </div>
          </div>

          <div className="relative min-h-[520px]">
            <div className="absolute inset-x-0 top-0 rounded-[52px] bg-white/[0.08] p-5 shadow-[0_44px_130px_rgba(0,0,0,0.24)] ring-1 ring-white/10 backdrop-blur-2xl md:right-0">
              <div className="rounded-[42px] bg-white p-6 text-[#111111] shadow-[0_30px_90px_rgba(0,0,0,0.18)]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-black/35">
                      {t(tr, "agencies.mockup.label", "Agency workspace")}
                    </p>
                    <h3 className="mt-2 text-3xl font-semibold tracking-[-0.05em]">
                      {t(tr, "agencies.mockup.title", "Safa Travel")}
                    </h3>
                  </div>

                  <div className="rounded-full bg-[#111111] px-4 py-2 text-xs font-bold text-white">
                    {t(tr, "agencies.mockup.status", "Active")}
                  </div>
                </div>

                <div className="mt-7 grid gap-3">
                  {[
                    t(tr, "agencies.mockup.row_1", "Agency ID: 48291073"),
                    t(tr, "agencies.mockup.row_2", "Default language: Turkish"),
                    t(tr, "agencies.mockup.row_3", "Premium access: Enabled"),
                    t(tr, "agencies.mockup.row_4", "Landing page: Published"),
                  ].map((item) => (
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

            <div className="absolute bottom-2 left-0 max-w-[340px] rounded-[36px] bg-[#FF7A1A] p-6 text-white shadow-[0_30px_90px_rgba(255,122,26,0.28)]">
              <p className="text-sm font-semibold text-white/75">
                {t(tr, "agencies.card.label", "One system")}
              </p>
              <h3 className="mt-2 text-3xl font-semibold leading-[0.98] tracking-[-0.05em]">
                {t(
                  tr,
                  "agencies.card.title",
                  "App, site, access, and agency data connected."
                )}
              </h3>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-black/35">
            {t(tr, "agencies.value.label", "What agencies receive")}
          </p>

          <h2 className="max-w-4xl text-5xl font-semibold leading-[0.98] tracking-[-0.06em] md:text-7xl">
            {t(
              tr,
              "agencies.value.title",
              "A premium digital layer for your Umrah groups."
            )}
          </h2>

          <div className="mt-12 grid gap-5 md:grid-cols-4">
            {valueCards.map((card) => (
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
                {t(tr, "agencies.workflow.label", "Simple for pilgrims")}
              </p>

              <h2 className="text-5xl font-semibold leading-[0.98] tracking-[-0.06em] md:text-7xl">
                {t(
                  tr,
                  "agencies.workflow.title",
                  "No complicated onboarding."
                )}
              </h2>
            </div>

            <div className="grid gap-4">
              {workflow.map((item, index) => (
                <div
                  key={item}
                  className="flex items-center gap-5 rounded-[30px] bg-white/[0.07] p-5 ring-1 ring-white/10"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-black">
                    {index + 1}
                  </div>
                  <p className="text-lg font-semibold tracking-[-0.03em] text-white/82">
                    {item}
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
                {t(tr, "agencies.business.label", "Managed from Iumrah Business")}
              </p>

              <h2 className="text-5xl font-semibold leading-[0.98] tracking-[-0.06em] md:text-7xl">
                {t(
                  tr,
                  "agencies.business.title",
                  "Control agencies, sales, renewals, and branded experiences from one place."
                )}
              </h2>

              <p className="mt-7 max-w-2xl text-lg leading-8 text-black/55">
                {t(
                  tr,
                  "agencies.business.text",
                  "Iumrah Business is the internal management layer for adding agencies, tracking sales status, managing subscription periods, and controlling branded app and site data."
                )}
              </p>
            </div>

            <div className="grid content-center gap-3">
              {businessItems.map((item) => (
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