import { notFound } from "next/navigation";
import { HomePage } from "@/components/HomePage";
import { SiteHeader } from "@/components/SiteHeader";
import { BottomNav } from "@/components/BottomNav";
import { isLanguage, type Language } from "@/lib/domain";
import { copy } from "@/lib/i18n";

export default async function LanguagePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const current = lang as Language;
  return <><SiteHeader lang={current} text={copy[current]} /><HomePage lang={current} text={copy[current]} /><BottomNav lang={current} /></>;
}
