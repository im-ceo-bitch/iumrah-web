import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomePage } from "@/components/HomePage";
import { SiteHeader } from "@/components/SiteHeader";
import { BottomNav } from "@/components/BottomNav";
import { isLanguage, languages, type Language } from "@/lib/domain";
import { copy } from "@/lib/i18n";
import { pageLanguageTag, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) return {};
  return pageMetadata(lang, "home");
}

export default async function LanguagePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const current = lang as Language;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `iumrah — ${copy[current].titleA} ${copy[current].titleB}`,
    url: `https://iumrah.app/${current}`,
    inLanguage: pageLanguageTag(current),
    isPartOf: { "@id": "https://iumrah.app/#website" },
    about: { "@id": "https://iumrah.app/#organization" },
  };

  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    <SiteHeader lang={current} text={copy[current]} />
    <HomePage lang={current} text={copy[current]} />
    <BottomNav lang={current} />
  </>;
}
