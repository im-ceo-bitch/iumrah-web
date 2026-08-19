import { notFound } from "next/navigation";
import { BookingPage } from "@/components/BookingPage";
import { BottomNav } from "@/components/BottomNav";
import { isLanguage, type Language } from "@/lib/domain";

export default async function BookingRoute({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const current = lang as Language;
  return <><BookingPage lang={current} /><BottomNav lang={current} /></>;
}
