import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";
import { ProjectStoryPage } from "@/components/ProjectStoryPage";
import { SiteHeader } from "@/components/SiteHeader";
import { copy } from "@/lib/i18n";
import { isLanguage, languages, type Language } from "@/lib/domain";
import { pageLanguageTag, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) return {};
  return pageMetadata(lang, "project");
}

export default async function ProjectPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const current = lang as Language;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "iumrah Project",
    url: `https://iumrah.app/${current}/project`,
    inLanguage: pageLanguageTag(current),
    isPartOf: { "@id": "https://iumrah.app/#website" },
    about: { "@id": "https://iumrah.app/#organization" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteHeader lang={current} text={copy[current]} />
      <ProjectStoryPage lang={current} />
      <BottomNav lang={current} />
    </>
  );
}
