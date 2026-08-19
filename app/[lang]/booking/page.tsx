import { notFound } from "next/navigation";
import { BookingPage } from "@/components/BookingPage";
import { BottomNav } from "@/components/BottomNav";
import { SiteHeader } from "@/components/SiteHeader";
import { isLanguage, type Language } from "@/lib/domain";
import { copy } from "@/lib/i18n";

export default async function BookingRoute({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const current = lang as Language;
  return <><SiteHeader lang={current} text={copy[current]} /><BookingPage lang={current} /><BottomNav lang={current} /></>;
}
