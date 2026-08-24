import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";
import { ProjectStoryPage } from "@/components/ProjectStoryPage";
import { SiteHeader } from "@/components/SiteHeader";
import { copy } from "@/lib/i18n";
import { isLanguage, languages, type Language } from "@/lib/domain";
import {
  PROJECT_SITE_URL,
  SITE_URL,
  pageLanguageTag,
  projectDomainMetadata,
} from "@/lib/seo";

export function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) return {};
  return projectDomainMetadata(lang);
}

function canonicalFor(lang: Language) {
  return lang === "en" ? `${PROJECT_SITE_URL}/` : `${PROJECT_SITE_URL}/${lang}`;
}

export default async function ProjectDomainPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const current = lang as Language;
  const canonical = canonicalFor(current);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${PROJECT_SITE_URL}/#organization`,
        name: "iumrah Project",
        alternateName: "iumrah",
        url: PROJECT_SITE_URL,
        logo: `${SITE_URL}/iumrah-logo-square.png`,
        sameAs: [SITE_URL],
        description: "An independent Umrah project born from real experience in Makkah and built to serve pilgrims with clarity, dignity and care.",
      },
      {
        "@type": "WebSite",
        "@id": `${PROJECT_SITE_URL}/#website`,
        url: PROJECT_SITE_URL,
        name: "iumrah Project",
        publisher: { "@id": `${PROJECT_SITE_URL}/#organization` },
        inLanguage: ["en", "ru", "uz-Latn", "uz-Cyrl"],
      },
      {
        "@type": "AboutPage",
        "@id": `${canonical}#webpage`,
        name: "iumrah Project",
        url: canonical,
        inLanguage: pageLanguageTag(current),
        isPartOf: { "@id": `${PROJECT_SITE_URL}/#website` },
        about: { "@id": `${PROJECT_SITE_URL}/#organization` },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <SiteHeader lang={current} text={copy[current]} />
      <ProjectStoryPage lang={current} mainSiteUrl={SITE_URL} />
      <BottomNav lang={current} />
    </>
  );
}
