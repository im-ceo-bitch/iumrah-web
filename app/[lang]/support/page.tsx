import { notFound } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";
import { SupportPage } from "@/components/SupportPage";
import { isLanguage, type Language } from "@/lib/domain";

export default async function SupportRoute({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const current = lang as Language;
  return <><SupportPage lang={current} /><BottomNav lang={current} /></>;
}
