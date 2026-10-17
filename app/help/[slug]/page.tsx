import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HelpArticleClient } from "@/components/help/HelpArticleClient";
import { getHelpArticle, helpArticles } from "@/lib/help-content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return helpArticles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getHelpArticle(slug);
  if (!article) return {};
  return {
    title: `${article.copy.ru.title} | iumrah`,
    description: article.copy.ru.summary,
  };
}

export default async function HelpArticlePage({ params }: Props) {
  const { slug } = await params;
  if (!getHelpArticle(slug)) notFound();
  return <HelpArticleClient slug={slug} />;
}
