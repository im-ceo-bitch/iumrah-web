import { notFound } from "next/navigation";
import { HomePage } from "@/components/HomePage";
import { Navbar } from "@/components/Navbar";
import { getDictionary, isLanguage } from "@/lib/i18n";

type Props = {
  params: Promise<{ lang: string }>;
};

export default async function LanguageHome({ params }: Props) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const dictionary = getDictionary(lang);

  return (
    <div lang={lang === "uz-cyrl" ? "uz-Cyrl" : lang}>
      <Navbar lang={lang} dictionary={dictionary} />
      <HomePage lang={lang} dictionary={dictionary} />
    </div>
  );
}
