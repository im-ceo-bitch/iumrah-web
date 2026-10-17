"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Symbol } from "@/components/design/Symbol";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { helpArticles, helpCategories, helpLanguage, type HelpCategory } from "@/lib/help-content";
import { helpUI } from "@/lib/help-ui";
import styles from "./HelpCenter.module.css";

export function HelpCenterClient() {
  const { locale } = useSiteLocale();
  const language = helpLanguage(locale);
  const t = helpUI[language];
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<HelpCategory | "all">("all");

  const results = useMemo(() => {
    const term = query.trim().toLocaleLowerCase(language === "uz-Cyrl" ? "uz-Cyrl" : language);
    return helpArticles.filter((article) => {
      if (category !== "all" && article.category !== category) return false;
      if (!term) return true;
      const { title, summary, steps } = article.copy[language];
      return [title, summary, ...steps].some((value) => value.toLocaleLowerCase(language === "uz-Cyrl" ? "uz-Cyrl" : language).includes(term));
    });
  }, [category, language, query]);

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{t.eyebrow}</p>
          <h1>{t.title}</h1>
          <p>{t.introduction}</p>
        </header>

        <div className={styles.searchField}>
          <Symbol name="magnify" size={22} />
          <input type="search" autoComplete="off" aria-label={t.searchLabel} placeholder={t.search} value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>

        <div className={styles.categories} role="group" aria-label={t.all}>
          <button type="button" aria-pressed={category === "all"} onClick={() => setCategory("all")}>{t.all}</button>
          {helpCategories.map((key) => (
            <button type="button" key={key} aria-pressed={category === key} onClick={() => setCategory(key)}>{t.categories[key]}</button>
          ))}
        </div>

        <div className={styles.resultsBar}><strong>{t.resultCount(results.length)}</strong></div>
        {results.length ? (
          <div className={styles.articleGrid}>
            {results.map((article) => (
              <Link href={`/help/${article.slug}`} key={article.slug} className={styles.articleCard}>
                <span className={styles.topicLabel}>{t.categories[article.category]}</span>
                <h2>{article.copy[language].title}</h2>
                <p>{article.copy[language].summary}</p>
                <span className={styles.articleArrow}><Symbol name="arrowRight" size={18} /></span>
              </Link>
            ))}
          </div>
        ) : (
          <div className={styles.noResults}><h2>{t.noResults}</h2><p>{t.noResultsHint}</p><Link href="/support">{t.support}</Link></div>
        )}
        <HelpContact />
      </div>
    </main>
  );
}

export function HelpContact() {
  const { locale } = useSiteLocale();
  const t = helpUI[helpLanguage(locale)];
  return (
    <aside className={styles.contactCard}>
      <div><h2>{t.contactTitle}</h2><p>{t.contactBody}</p></div>
      <div className={styles.contactActions}>
        <a href="tel:+998508898845" className={styles.primaryLink}><Symbol name="phone" size={18} />{t.call}</a>
        <a href="https://t.me/saudiclub966" target="_blank" rel="noopener noreferrer" className={styles.secondaryLink}><Symbol name="message" size={18} />{t.telegram}</a>
        <Link href="/support" className={styles.secondaryLink}>{t.support}</Link>
      </div>
    </aside>
  );
}
