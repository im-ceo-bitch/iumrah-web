import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingPage } from "@/components/BookingPage";
import { BottomNav } from "@/components/BottomNav";
import { SiteHeader } from "@/components/SiteHeader";
import { isLanguage, type Language } from "@/lib/domain";
import { copy } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) return {};
  return {
    title: lang === "ru" ? "Моё бронирование" : lang === "uz" ? "Mening bronim" : lang === "uz-cyrl" ? "Менинг броним" : "My booking",
    robots: { index: false, follow: false },
  };
}

export default async function BookingRoute({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const current = lang as Language;
  return <><SiteHeader lang={current} text={copy[current]} /><BookingPage lang={current} /><BottomNav lang={current} /></>;
}
