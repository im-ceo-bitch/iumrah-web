import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const ts = require("typescript");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const content = read("lib/help-content.ts");
const block = content.match(/export const helpArticles: HelpArticle\[\] = (\[[\s\S]+?\]);\s*export function helpLanguage/);
assert.ok(block, "Missing help article catalog");
const articles = JSON.parse(block[1]);
assert.ok(articles.length >= 15 && articles.length <= 20, "The help center must contain 15–20 articles");
const slugs = new Set();
const fourLocales = ["ru", "en", "uz", "uz-Cyrl"];
const validCategories = ["planning", "booking", "documents", "changes", "trip"];
for (const article of articles) {
  assert.match(article.slug, /^[a-z]+(?:-[a-z]+)*$/, `Unsafe article slug: ${article.slug}`);
  assert.ok(!slugs.has(article.slug), `Duplicate slug ${article.slug}`);
  slugs.add(article.slug);
  assert.ok(validCategories.includes(article.category), `Unknown category ${article.category}`);
  for (const locale of fourLocales) {
    const copy = article.copy[locale];
    assert.ok(copy && copy.title && copy.summary, `Incomplete ${locale} copy: ${article.slug}`);
    assert.ok(copy.steps.length >= 2, `Missing ${locale} steps: ${article.slug}`);
    assert.ok(!copy.steps.some((step) => !step.trim()), `Empty ${locale} step: ${article.slug}`);
    assert.ok(!/ё[‘ʻ]/.test([copy.title, copy.summary, ...copy.steps].join(" ")), `Broken Uzbek glyph: ${article.slug}`);
    if (locale === "uz") assert.ok(!/[А-ЯЁа-яёЎўҚқҒғҲҳ]/.test([copy.title, copy.summary, ...copy.steps].join(" ")), `Cyrillic in Latin Uzbek: ${article.slug}`);
  }
}
const routes = ["app/help/page.tsx", "app/help/[slug]/page.tsx"];
for (const file of routes) assert.ok(read(file).includes("export default"), `Missing page export ${file}`);
assert.ok(read("components/home/MarketingFooter.tsx").includes('<Link href="/help">'), "Help center missing in footer");
assert.ok(read("components/site/SiteHeader.tsx").includes('href: "/help"'), "Help center missing in global navigation");
assert.ok(read("components/support/SupportHomeClient.tsx").includes('href="/help"'), "Help center missing on Support page");
assert.ok(read("lib/seo/sitemap.ts").includes('`/help/${article.slug}`'), "Article sitemap entries missing");
const changed = [
  "lib/help-content.ts", "lib/help-ui.ts", "lib/seo/sitemap.ts",
  "components/help/HelpCenterClient.tsx", "components/help/HelpArticleClient.tsx",
  "app/help/page.tsx", "app/help/[slug]/page.tsx", "components/site/SiteHeader.tsx",
  "components/home/MarketingFooter.tsx", "components/support/SupportHomeClient.tsx",
];
for (const file of changed) {
  const sourceFile = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  assert.equal(sourceFile.parseDiagnostics.length, 0, `Syntax error in ${file}: ${sourceFile.parseDiagnostics.map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, " ")).join("; ")}`);
}
console.log(`Help Center: ${articles.length} articles × ${fourLocales.length} locales, links, routes, syntax OK`);
