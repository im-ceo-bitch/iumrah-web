import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";
import { SupportPage } from "@/components/SupportPage";
import { SiteHeader } from "@/components/SiteHeader";
import { isLanguage, type Language } from "@/lib/domain";
import { copy } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) return {};
  return pageMetadata(lang, "support");
}

export default async function SupportRoute({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const current = lang as Language;
  return <><SiteHeader lang={current} text={copy[current]} /><SupportPage lang={current} /><BottomNav lang={current} /></>;
}
