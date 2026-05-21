import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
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

const languageFlags = [
  { flag: "🇬🇧", label: "English" },
  { flag: "🇷🇺", label: "Русский" },
  { flag: "🇺🇿", label: "O‘zbek" },
  { flag: "🇰🇿", label: "Қазақша" },
  { flag: "🇮🇩", label: "Indonesia" },
  { flag: "🇵🇰", label: "اردو" },
  { flag: "🇹🇷", label: "Türkçe" },
  { flag: "🇲🇾", label: "Melayu" },
  { flag: "🇧🇩", label: "বাংলা" },
  { flag: "🇫🇷", label: "Français" },
  { flag: "🇸🇦", label: "العربية" },
];

export default async function LangHomePage({ params }: PageProps) {
  const { lang } = await params;

  if (!isSupportedLanguage(lang)) {
    notFound();
  }

  const currentLang: SupportedLanguage = lang;
  const direction = getTextDirection(currentLang);
  const tr = await getWebsiteTranslations(currentLang);

  const features = [
    {
      title: t(tr, "home.features.flow.title", "Step-by-step Umrah flow"),
      text: t(
        tr,
        "home.features.flow.text",
        "Move through Ihram, Tawaf, Sa’i, duas, and completion with a clear ritual path."
      ),
    },
    {
      title: t(tr, "home.features.voice.title", "Voice Guide"),
      text: t(
        tr,
        "home.features.voice.text",
        "Listen to calm guidance when reading on screen is difficult during the journey."
      ),
    },
    {
      title: t(tr, "home.features.offline.title", "Offline guidance"),
      text: t(
        tr,
        "home.features.offline.text",
        "Keep important steps available even when internet connection is weak in Makkah."
      ),
    },
    {
      title: t(tr, "home.features.support.title", "Practical support"),
      text: t(
        tr,
        "home.features.support.text",
        "Get clear help for common Umrah questions when you need to understand the next step."
      ),
    },
  ];

  const journeySteps = [
    t(tr, "home.mockup.step.before", "Before Umrah"),
    t(tr, "home.mockup.step.ihram", "Ihram"),
    t(tr, "home.mockup.step.tawaf", "Tawaf"),
    t(tr, "home.mockup.step.sai", "Sa’i"),
    t(tr, "home.mockup.step.dua", "Dua"),
    t(tr, "home.mockup.step.complete", "Completion"),
  ];

  const independentPoints = [
    t(tr, "home.independent.point_1", "Before the journey"),
    t(tr, "home.independent.point_2", "During the rituals"),
    t(tr, "home.independent.point_3", "When internet is weak"),
    t(tr, "home.independent.point_4", "When questions appear"),
  ];

  return (
    <main dir={direction} className="min-h-screen bg-[#FAFAFA] text-[#111111]">
      <Navbar lang={currentLang} translations={tr} />

      <section className="relative overflow-hidden px-6 pb-20 pt-32 md:pb-32 md:pt-40">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_72%_18%,rgba(255,122,26,0.14),transparent_34%),linear-gradient(180deg,#ffffff_0%,#fafafa_58%,#f4f4f4_100%)]" />

        <div className="mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-[1.05fr_0.95fr] md:gap-16">
          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-black/40">
              {t(tr, "home.hero.label", "Premium Umrah guidance")}
            </p>

            <h1 className="max-w-4xl text-5xl font-semibold leading-[0.94] tracking-[-0.06em] text-[#111111] sm:text-6xl md:text-8xl md:leading-[0.92]">
              {t(
                tr,
                "home.hero.title",
                "Perform Umrah with clarity and calm."
              )}
            </h1>

            <p className="mt-7 max-w-2xl text-lg leading-8 text-black/55 md:mt-8 md:text-xl">
              {t(
                tr,
                "home.hero.subtitle",
                "iumrah helps pilgrims understand every step of Umrah with a guided flow, Voice Guide, offline access, and practical support before, during, and after the journey."
              )}
            </p>

            <div className="mt-9 flex flex-wrap gap-3 md:mt-10">
              <Link
                href={`/${currentLang}#guide`}
                className="rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_50px_rgba(0,0,0,0.16)] transition duration-300 hover:scale-[1.025] hover:bg-black active:scale-[0.98]"
              >
                {t(tr, "home.hero.cta_primary", "Explore the guide")}
              </Link>

              <Link
                href={`/${currentLang}/agencies`}
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black shadow-[0_18px_50px_rgba(0,0,0,0.08)] ring-1 ring-black/5 transition duration-300 hover:scale-[1.025] hover:ring-black/10 active:scale-[0.98]"
              >
                {t(tr, "home.hero.cta_secondary", "For Umrah agencies")}
              </Link>
            </div>

            <p className="mt-6 text-sm leading-6 text-black/40">
              {t(
                tr,
                "home.hero.note",
                "Built for independent pilgrims, families, and first-time Umrah travelers."
              )}
            </p>
          </div>

          <div className="relative mx-auto min-h-[520px] w-full max-w-[460px] md:min-h-[580px] md:max-w-none">
            <div className="absolute inset-x-0 top-0 h-[500px] rounded-[48px] bg-[radial-gradient(circle_at_28%_18%,#ffffff_0%,#f3f3f3_48%,rgba(255,122,26,0.2)_100%)] shadow-[0_44px_130px_rgba(0,0,0,0.12)] ring-1 ring-black/5 md:right-0 md:h-[540px] md:rounded-[56px]" />

            <div className="absolute left-1/2 top-8 h-[470px] w-[240px] -translate-x-1/2 rounded-[42px] border-[10px] border-[#111111] bg-[#111111] p-4 shadow-[0_34px_100px_rgba(0,0,0,0.28)] md:right-8 md:left-auto md:top-10 md:h-[510px] md:w-[260px] md:translate-x-0 md:rounded-[44px]">
              <div className="mb-6 flex items-center justify-between text-white/80">
                <span className="text-sm font-semibold">iumrah</span>
                <span className="rounded-full bg-[#FF7A1A] px-3 py-1 text-xs font-bold text-white">
                  {t(tr, "home.mockup.badge", "Guide")}
                </span>
              </div>

              <div className="rounded-[30px] bg-white p-4 text-[#111111]">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-black/35">
                  {t(tr, "home.mockup.label", "Umrah Flow")}
                </p>

                <h3 className="mt-3 text-2xl font-semibold leading-tight tracking-[-0.04em]">
                  {t(
                    tr,
                    "home.mockup.title",
                    "What to do next, clearly."
                  )}
                </h3>

                <div className="mt-6 space-y-3">
                  {journeySteps.map((item, index) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 rounded-2xl bg-[#F4F4F4] p-3"
                    >
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-white">
                        {index + 1}
                      </div>
                      <span className="text-sm font-semibold">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="absolute bottom-0 left-0 max-w-[330px] rounded-[34px] bg-white/90 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.12)] ring-1 ring-black/5 backdrop-blur-xl md:bottom-10 md:max-w-[340px] md:rounded-[36px]">
              <p className="text-sm font-semibold text-[#FF7A1A]">
                {t(tr, "home.voice_card.label", "Voice Guide")}
              </p>
              <h3 className="mt-2 text-2xl font-semibold leading-tight tracking-[-0.04em]">
                {t(
                  tr,
                  "home.voice_card.title",
                  "Listen when you need calm step-by-step guidance."
                )}
              </h3>
            </div>
          </div>
        </div>
      </section>

      <section id="guide" className="px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-black/35">
            {t(tr, "home.features.label", "One calm path")}
          </p>

          <h2 className="max-w-3xl text-5xl font-semibold leading-[0.98] tracking-[-0.06em] md:text-7xl">
            {t(
              tr,
              "home.features.title",
              "Everything important for Umrah, in one place."
            )}
          </h2>

          <div className="mt-12 grid gap-5 md:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-[36px] bg-white p-7 shadow-[0_24px_80px_rgba(0,0,0,0.055)] ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_90px_rgba(0,0,0,0.10)]"
              >
                <h3 className="text-2xl font-semibold leading-tight tracking-[-0.04em]">
                  {feature.title}
                </h3>
                <p className="mt-4 text-base leading-7 text-black/55">
                  {feature.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#111111] px-6 py-28 text-white">
        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-white/35">
              {t(tr, "home.independent.label", "For independent pilgrims")}
            </p>

            <h2 className="text-5xl font-semibold leading-[0.98] tracking-[-0.06em] md:text-7xl">
              {t(
                tr,
                "home.independent.title",
                "Less confusion. More presence."
              )}
            </h2>
          </div>

          <div className="flex flex-col justify-center">
            <p className="text-xl leading-9 text-white/60">
              {t(
                tr,
                "home.independent.text",
                "iumrah is designed for pilgrims who want to perform Umrah with more confidence, especially when traveling without a personal guide. The experience focuses on clarity, calm, and practical support at every step."
              )}
            </p>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {independentPoints.map((item) => (
                <div
                  key={item}
                  className="rounded-[30px] bg-white/[0.07] p-6 ring-1 ring-white/10"
                >
                  <p className="text-lg font-semibold tracking-[-0.03em]">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-28">
        <div className="mx-auto max-w-7xl rounded-[52px] bg-white p-8 shadow-[0_44px_130px_rgba(0,0,0,0.08)] ring-1 ring-black/5 md:p-14">
          <div className="grid gap-12 md:grid-cols-2">
            <div>
              <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-[#FF7A1A]">
                {t(tr, "home.umrah_first.label", "Umrah first")}
              </p>

              <h2 className="text-5xl font-semibold leading-[0.98] tracking-[-0.06em] md:text-7xl">
                {t(
                  tr,
                  "home.umrah_first.title",
                  "Built around Umrah. Ready to grow."
                )}
              </h2>
            </div>

            <div className="flex flex-col justify-center">
              <p className="text-lg leading-8 text-black/55">
                {t(
                  tr,
                  "home.umrah_first.text",
                  "The core focus is Umrah: step-by-step guidance, Voice Guide, offline support, and a premium companion experience. Hajj can be added as a seasonal layer, while Umrah remains the main foundation of the platform."
                )}
              </p>

              <Link
                href={`/${currentLang}/agencies`}
                className="mt-8 inline-flex w-fit rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold text-white transition duration-300 hover:scale-[1.025] hover:bg-black active:scale-[0.98]"
              >
                {t(tr, "home.umrah_first.cta", "See iumrah for agencies")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden px-6 pb-28">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[52px] bg-[#111111] py-12 text-white shadow-[0_44px_130px_rgba(0,0,0,0.14)] ring-1 ring-black/5 md:py-16">
          <div className="px-8 md:px-14">
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-white/35">
              {t(tr, "home.international.label", "International Umrah guidance")}
            </p>

            <div className="grid gap-10 md:grid-cols-[1fr_0.75fr] md:items-end">
              <div>
                <h2 className="max-w-4xl text-5xl font-semibold leading-[0.98] tracking-[-0.06em] md:text-7xl">
                  {t(
                    tr,
                    "home.international.title",
                    "Guidance that speaks the pilgrim’s language."
                  )}
                </h2>

                <p className="mt-7 max-w-2xl text-lg leading-8 text-white/55">
                  {t(
                    tr,
                    "home.international.text",
                    "iumrah is built for pilgrims from different countries, with localized pages and a multilingual experience designed to make the journey easier to understand."
                  )}
                </p>
              </div>

              <div className="rounded-[36px] bg-white/[0.08] p-7 ring-1 ring-white/10">
                <p className="text-6xl font-semibold tracking-[-0.06em] text-white">
                  {t(tr, "home.international.stat", "10+")}
                </p>
                <p className="mt-2 text-xl font-semibold text-white/80">
                  {t(tr, "home.international.stat_label", "supported languages")}
                </p>
                <p className="mt-4 text-sm leading-6 text-white/45">
                  {t(
                    tr,
                    "home.international.stat_text",
                    "A global foundation for pilgrims, agencies, and future expansion."
                  )}
                </p>
              </div>
            </div>
          </div>

          <div className="relative mt-12">
            <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-24 bg-gradient-to-r from-[#111111] to-transparent" />
            <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-24 bg-gradient-to-l from-[#111111] to-transparent" />

            <div className="flex w-max animate-[iumrah-marquee_34s_linear_infinite] gap-4 px-4">
              {[...languageFlags, ...languageFlags].map((item, index) => (
                <div
                  key={`${item.label}-${index}`}
                  className="flex min-w-fit items-center gap-3 rounded-full bg-white px-5 py-3 text-[#111111] shadow-[0_16px_40px_rgba(0,0,0,0.16)]"
                >
                  <span className="text-2xl">{item.flag}</span>
                  <span className="text-sm font-semibold">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-black/5 px-6 py-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xl font-semibold">iumrah project</p>
            <p className="mt-2 text-sm text-black/45">
              {t(
                tr,
                "footer.tagline",
                "Premium Umrah guidance for pilgrims and modern agencies."
              )}
            </p>
          </div>

          <Link
            href={`/${currentLang}/contact`}
            className="rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold text-white transition hover:scale-[1.025] active:scale-[0.98]"
          >
            {t(tr, "footer.contact", "Contact")}
          </Link>
        </div>
      </footer>

      <style>
        {`
          @keyframes iumrah-marquee {
            from {
              transform: translateX(0);
            }
            to {
              transform: translateX(-50%);
            }
          }
        `}
      </style>
    </main>
  );
}