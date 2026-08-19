import { notFound } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";
import { SiteHeader } from "@/components/SiteHeader";
import { PackageBuilder } from "@/components/PackageBuilder";
import { isLanguage, type Language } from "@/lib/domain";
import { copy } from "@/lib/i18n";

export default async function BuildPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const current = lang as Language;
  return <><SiteHeader lang={current} text={copy[current]} /><PackageBuilder lang={current} text={copy[current]} /><BottomNav lang={current} /></>;
}
