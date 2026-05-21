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
      title: "Contact iumrah",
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
    path: "/contact",
    title: t(
      tr,
      "seo.contact.title",
      "Contact iumrah — Umrah Platform for Pilgrims and Agencies"
    ),
    description: t(
      tr,
      "seo.contact.description",
      "Contact iumrah for Umrah agency partnerships, branded app access, branded landing pages, and premium digital guidance for pilgrims."
    ),
    keywords: [
      "contact iumrah",
      "Umrah agency partnership",
      "Umrah platform contact",
      "branded Umrah app contact",
      "pilgrim guidance platform",
      "Umrah travel technology",
    ],
  });
}

export default async function ContactPage({ params }: PageProps) {
  const { lang } = await params;

  if (!isSupportedLanguage(lang)) {
    notFound();
  }

  const currentLang: SupportedLanguage = lang;
  const direction = getTextDirection(currentLang);
  const tr = await getWebsiteTranslations(currentLang);

  const contactCards = [
    {
      title: t(tr, "contact.card.agencies.title", "For Umrah agencies"),
      text: t(
        tr,
        "contact.card.agencies.text",
        "Talk to iumrah about branded app access, agency landing pages, group mode, and digital support for your pilgrims."
      ),
    },
    {
      title: t(tr, "contact.card.partnership.title", "For partnerships"),
      text: t(
        tr,
        "contact.card.partnership.text",
        "Connect with the iumrah project for collaborations, travel networks, and future platform opportunities."
      ),
    },
    {
      title: t(tr, "contact.card.pilgrims.title", "For pilgrims"),
      text: t(
        tr,
        "contact.card.pilgrims.text",
        "Get early access updates and learn how iumrah can help you prepare for a calmer Umrah journey."
      ),
    },
  ];

  const processSteps = [
    t(tr, "contact.process.step_1", "Tell us about your agency or journey"),
    t(tr, "contact.process.step_2", "We understand your needs and language"),
    t(tr, "contact.process.step_3", "We prepare the right iumrah experience"),
    t(tr, "contact.process.step_4", "You receive the next steps clearly"),
  ];

  const details = [
    {
      label: t(tr, "contact.details.email.label", "Email"),
      value: t(tr, "contact.details.email.value", "contact@iumrah.com"),
    },
    {
      label: t(tr, "contact.details.focus.label", "Main focus"),
      value: t(tr, "contact.details.focus.value", "Umrah agencies and pilgrims"),
    },
    {
      label: t(tr, "contact.details.response.label", "Response"),
      value: t(tr, "contact.details.response.value", "Partnership and early access requests"),
    },
  ];

  return (
    <main dir={direction} className="min-h-screen bg-[#FAFAFA] text-[#111111]">
      <Navbar lang={currentLang} translations={tr} />

      <section className="relative overflow-hidden px-6 pb-24 pt-32 md:pb-32 md:pt-40">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_75%_18%,rgba(255,122,26,0.16),transparent_34%),linear-gradient(180deg,#ffffff_0%,#fafafa_58%,#f4f4f4_100%)]" />

        <div className="mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-[#FF7A1A]">
              {t(tr, "contact.hero.label", "Contact iumrah")}
            </p>

            <h1 className="max-w-5xl text-5xl font-semibold leading-[0.94] tracking-[-0.06em] md:text-8xl md:leading-[0.92]">
              {t(tr, "contact.hero.title", "Bring iumrah to your pilgrims.")}
            </h1>

            <p className="mt-8 max-w-2xl text-lg leading-8 text-black/55 md:text-xl">
              {t(
                tr,
                "contact.hero.subtitle",
                "For agencies, partnerships, and early access, contact the iumrah project team and tell us how you want to use the platform."
              )}
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <a
                href="mailto:contact@iumrah.com"
                className="rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_50px_rgba(0,0,0,0.16)] transition duration-300 hover:scale-[1.025] hover:bg-black active:scale-[0.98]"
              >
                {t(tr, "contact.hero.cta_primary", "Email iumrah")}
              </a>

              <Link
                href={`/${currentLang}/agencies`}
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black shadow-[0_18px_50px_rgba(0,0,0,0.08)] ring-1 ring-black/5 transition duration-300 hover:scale-[1.025] hover:ring-black/10 active:scale-[0.98]"
              >
                {t(tr, "contact.hero.cta_secondary", "For agencies")}
              </Link>
            </div>
          </div>

          <div className="relative min-h-[520px]">
            <div className="absolute inset-x-0 top-0 rounded-[52px] bg-white p-5 shadow-[0_44px_130px_rgba(0,0,0,0.11)] ring-1 ring-black/5">
              <div className="rounded-[42px] bg-[#111111] p-6 text-white">
                <p className="text-sm font-semibold text-white/35">
                  {t(tr, "contact.preview.label", "Message preview")}
                </p>

                <h3 className="mt-4 text-4xl font-semibold leading-[0.95] tracking-[-0.06em]">
                  {t(
                    tr,
                    "contact.preview.title",
                    "We are an Umrah agency and want branded access."
                  )}
                </h3>

                <div className="mt-7 grid gap-3">
                  {details.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-[26px] bg-white/[0.08] p-5 ring-1 ring-white/10"
                    >
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/35">
                        {item.label}
                      </p>
                      <p className="mt-2 text-lg font-semibold tracking-[-0.03em] text-white">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="absolute bottom-2 left-0 max-w-[340px] rounded-[36px] bg-[#FF7A1A] p-6 text-white shadow-[0_30px_90px_rgba(255,122,26,0.28)]">
              <p className="text-sm font-semibold text-white/75">
                {t(tr, "contact.hero_card.label", "Simple next step")}
              </p>
              <h3 className="mt-2 text-3xl font-semibold leading-[0.98] tracking-[-0.05em]">
                {t(
                  tr,
                  "contact.hero_card.title",
                  "Send one message. We will guide the rest."
                )}
              </h3>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-black/35">
            {t(tr, "contact.cards.label", "Who can contact us")}
          </p>

          <h2 className="max-w-4xl text-5xl font-semibold leading-[0.98] tracking-[-0.06em] md:text-7xl">
            {t(
              tr,
              "contact.cards.title",
              "Built for serious agencies, partners, and pilgrims."
            )}
          </h2>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {contactCards.map((card) => (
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
                {t(tr, "contact.process.label", "How it works")}
              </p>

              <h2 className="text-5xl font-semibold leading-[0.98] tracking-[-0.06em] md:text-7xl">
                {t(
                  tr,
                  "contact.process.title",
                  "A clear path from first message to setup."
                )}
              </h2>
            </div>

            <div className="grid gap-4">
              {processSteps.map((item, index) => (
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
          <div className="grid gap-10 md:grid-cols-[1fr_0.8fr] md:items-center">
            <div>
              <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-[#FF7A1A]">
                {t(tr, "contact.final.label", "Ready when you are")}
              </p>

              <h2 className="text-5xl font-semibold leading-[0.98] tracking-[-0.06em] md:text-7xl">
                {t(
                  tr,
                  "contact.final.title",
                  "Start with one agency, one group, or one journey."
                )}
              </h2>
            </div>

            <div>
              <p className="text-lg leading-8 text-black/55">
                {t(
                  tr,
                  "contact.final.text",
                  "iumrah is being built as a premium digital layer for Umrah. The fastest way to begin is to contact us and explain your agency, your pilgrims, or your partnership idea."
                )}
              </p>

              <a
                href="mailto:contact@iumrah.com"
                className="mt-8 inline-flex rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold text-white transition duration-300 hover:scale-[1.025] hover:bg-black active:scale-[0.98]"
              >
                {t(tr, "contact.final.cta", "Contact iumrah")}
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}