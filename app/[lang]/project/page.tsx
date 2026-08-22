import { notFound } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";
import { ProjectStoryPage } from "@/components/ProjectStoryPage";
import { SiteHeader } from "@/components/SiteHeader";
import { copy } from "@/lib/i18n";
import { isLanguage, type Language } from "@/lib/domain";

export default async function ProjectPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const current = lang as Language;

  return (
    <>
      <SiteHeader lang={current} text={copy[current]} />
      <ProjectStoryPage lang={current} />
      <BottomNav lang={current} />
    </>
  );
}
