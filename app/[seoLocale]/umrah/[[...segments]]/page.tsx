import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadSeoCatalog } from "@/lib/seo/store";
import { isSeoLocale, SEO_LOCALES, SEO_ORIGIN, seoPath } from "@/lib/seo/catalog";
import { SEO_COPY, seoTitle } from "@/lib/seo/copy";
import { PublicButtonLink } from "@/components/public-ui";
import { StorefrontPackageCard } from "@/components/flights/StorefrontPackageCard";
import styles from "@/components/seo/SeoCatalog.module.css";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 24;
type Props = { params: Promise<{ seoLocale: string; segments?: string[] }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
async function resolve(props: Props) {
  const params = await props.params;
  if (!isSeoLocale(params.seoLocale)) notFound();
  const locale = params.seoLocale;
  const key = (params.segments ?? []).join("/");
  const data = await loadSeoCatalog();
  const descriptor = data.known.get(key);
  if (!descriptor) notFound();
  const group = data.groups.get(key);
  const query = await props.searchParams;
  const raw = query.page;
  if (raw !== undefined && (typeof raw !== "string" || !/^[1-9]\d*$/.test(raw))) notFound();
  const page = Number(raw ?? 1);
  const pages = Math.max(1, Math.ceil((group?.items.length ?? 0) / PAGE_SIZE));
  if (!Number.isSafeInteger(page) || page > pages) notFound();
  return { ...data, descriptor, group, locale, key, page, pages, query };
}
export async function generateMetadata(props: Props): Promise<Metadata> {
  const { descriptor, group, locale, key, page, query } = await resolve(props);
  const copy = SEO_COPY[locale];
  const suffix = page > 1 ? `?page=${page}` : "";
  const canonical = `${SEO_ORIGIN}${seoPath(locale, key)}${suffix}`;
  const title = `${seoTitle(descriptor, locale)}${page > 1 ? ` · ${copy.page} ${page}` : ""} | iumrah`;
  const description = `${seoTitle(descriptor, locale)}. ${copy.intro}`;
  const filtered = Object.keys(query).some((key) => key !== "page" && !key.startsWith("utm_") && !["gclid", "fbclid"].includes(key));
  return {
    title, description,
    alternates: { canonical, languages: Object.fromEntries([...SEO_LOCALES.map((lang) => [lang, `${SEO_ORIGIN}${seoPath(lang, key)}${suffix}`]), ["x-default", `${SEO_ORIGIN}${seoPath("ru", key)}${suffix}`]]) },
    robots: { index: Boolean(group?.items.length) && !filtered, follow: true },
    openGraph: { title, description, url: canonical, type: "website", siteName: "iumrah" },
  };
}
export default async function SeoPage(props: Props) {
  const { descriptor, group, groups, locale, key, page, pages } = await resolve(props);
  const c = SEO_COPY[locale];
  const title = seoTitle(descriptor, locale);
  const items = group?.items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) ?? [];
  const path = seoPath(locale, key);
  const related = [...groups.values()].filter((candidate) => candidate.descriptor.key !== key && candidate.descriptor.key !== "" &&
    (!key || !descriptor.origin || candidate.descriptor.origin === descriptor.origin || ["city", "hotel"].includes(candidate.descriptor.kind)));
  const json = { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", "@id": `${SEO_ORIGIN}${path}`, name: title, inLanguage: locale, description: c.intro },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: c.all, item: `${SEO_ORIGIN}${seoPath(locale)}` },
      ...(key ? [{ "@type": "ListItem", position: 2, name: title, item: `${SEO_ORIGIN}${path}` }] : []),
    ] },
    { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: (page - 1) * PAGE_SIZE + index + 1, name: `${item.originCity} · ${item.hotelName} · ${item.startDate}`, url: `${SEO_ORIGIN}/flights/package/${item.id}` })) },
  ] };
  return <main className={styles.page} lang={locale}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }} />
    <nav className={styles.languages} aria-label={c.languages}>{SEO_LOCALES.map((lang) => <Link key={lang} href={seoPath(lang, key)} hrefLang={lang} aria-current={lang === locale ? "page" : undefined}>{({ ru: "Русский", uz: "O‘zbekcha", en: "English", "uz-Cyrl": "Ўзбекча", tr: "Türkçe", id: "Bahasa Indonesia", ms: "Bahasa Melayu" })[lang]}</Link>)}</nav>
    {key ? <Link href={seoPath(locale)}>{c.browse}</Link> : null}
    <header className={styles.heading}><h1>{title}</h1><p>{c.intro}</p></header>
    {group?.items.length ? <>
      <div className={styles.summary}><strong>{c.count}: {group.items.length}</strong>{group.updatedAt ? <span>{c.updated}: <time dateTime={group.updatedAt}>{new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tashkent" }).format(new Date(group.updatedAt))} (UTC+5)</time></span> : null}</div>
      <div className={styles.grid}>{items.map((item) => <StorefrontPackageCard key={item.id} item={item} localeOverride={locale} />)}</div>
      {pages > 1 ? <nav className={styles.pagination} aria-label={c.page}>{page > 1 ? <PublicButtonLink href={page === 2 ? path : `${path}?page=${page - 1}`}>{c.previous}</PublicButtonLink> : null}<span>{c.page} {page} / {pages}</span>{page < pages ? <PublicButtonLink href={`${path}?page=${page + 1}`}>{c.next}</PublicButtonLink> : null}</nav> : null}
    </> : <section className={styles.empty}><p>{c.empty}</p><div className={styles.actions}><PublicButtonLink href={seoPath(locale)}>{c.browse}</PublicButtonLink><PublicButtonLink href="/care" tone="light">{c.support}</PublicButtonLink></div></section>}
    <section className={styles.related}><h2>{c.related}</h2>{(["origin", "route", "month", "hotel", "city"] as const).map((kind) => {
      const links = related.filter((entry) => entry.descriptor.kind === kind);
      if (!links.length) return null;
      return <div key={kind}><h3>{c[({ origin: "origins", route: "routes", month: "months", hotel: "hotels", city: "cities" })[kind] as keyof typeof c]}</h3><ul>{links.map(({ descriptor: entry }) => <li key={entry.key}><Link href={seoPath(locale, entry.key)}>{seoTitle(entry, locale)}</Link></li>)}</ul></div>;
    })}</section>
    <section className={styles.faq}><h2>{c.faq}</h2><p>{c.window}</p><p>{c.notice}</p><h3>{c.question}</h3><p>{c.answer}</p></section>
  </main>;
}
