"use client";

import Link from "next/link";
import { Symbol } from "@/components/design/Symbol";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { getHelpArticle, helpArticles, helpLanguage } from "@/lib/help-content";
import { helpUI } from "@/lib/help-ui";
import { HelpContact } from "./HelpCenterClient";
import styles from "./HelpCenter.module.css";

export function HelpArticleClient({ slug }: { slug: string }) {
  const article = getHelpArticle(slug);
  const { locale } = useSiteLocale();
  const language = helpLanguage(locale);
  const t = helpUI[language];
  if (!article) return null;
  const content = article.copy[language];
  const related = helpArticles.filter((item) => item.category === article.category && item.slug !== slug).slice(0, 3);

  return (
    <main className={styles.page}>
      <div className={styles.reading}>
        <Link className={styles.backLink} href="/help"><Symbol name="arrowLeft" size={17}/>{t.back}</Link>
        <article className={styles.articleDetail}>
          <div className={styles.articleHeader}>
            <span className={styles.topicLabel}>{t.categories[article.category]}</span>
            <h1>{content.title}</h1>
            <time dateTime="2026-10-17">{t.updated}</time>
          </div>
          <section className={styles.answer}><h2>{t.shortAnswer}</h2><p>{content.summary}</p></section>
          <section className={styles.steps}><h2>{t.nextSteps}</h2><ol>{content.steps.map((step) => <li key={step}>{step}</li>)}</ol></section>
          <div className={styles.relatedPolicies}>
            <Link href="/booking">{t.booking}<Symbol name="chevronRight" size={15}/></Link>
            <Link href="/refund">{t.refund}<Symbol name="chevronRight" size={15}/></Link>
            <Link href="/terms">{t.terms}<Symbol name="chevronRight" size={15}/></Link>
          </div>
        </article>
        <HelpContact />
        {related.length > 0 && (
          <section className={styles.related}>
            <h2>{t.moreArticles}</h2><p>{t.moreIntro}</p>
            <div className={styles.relatedList}>
              {related.map((item) => <Link href={`/help/${item.slug}`} key={item.slug}>{item.copy[language].title}<Symbol name="arrowRight" size={18}/></Link>)}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
