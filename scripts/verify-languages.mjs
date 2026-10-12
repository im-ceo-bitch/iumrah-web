/**
 * Dependency-free locale bridge regression test.
 * Run with: node scripts/verify-languages.mjs
 * A successful test validates catalogue completeness/consistency, NOT a
 * Next.js build, visual QA, or translation accuracy of every web page.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (name) => readFileSync(join(root, name), "utf8");
const json = (name) => JSON.parse(read(name));
const langs = ["tr", "id", "ms"];
const originals = ["ru", "en", "uz", "uz-Cyrl"];
const site = read("lib/site-i18n.ts");
const seo = read("lib/seo/catalog.ts");
const provider = read("components/site/SiteLocaleProvider.tsx");

for (const locale of [...originals, ...langs]) {
  assert.match(site, new RegExp(`code: "${locale}"`), `Language selector missing ${locale}`);
  assert.match(seo, new RegExp(`"${locale}"`), `SEO locale missing ${locale}`);
}
for (const locale of langs) {
  assert.match(provider, new RegExp(`\\|${locale}`), `Locale route pattern missing ${locale}`);
}

function paths(value, prefix = "") {
  if (value == null) return []; // Sparse overlay arrays may leave unchanged, non-text catalogue positions.
  if (Array.isArray(value)) return value.flatMap((entry, index) => paths(entry, `${prefix}[${index}]`));
  if (value && typeof value === "object") return Object.entries(value).flatMap(([key, entry]) => paths(entry, `${prefix}.${key}`));
  assert.equal(typeof value, "string", `${prefix} should be a string`);
  assert.ok(value.trim(), `${prefix} is an empty translation`);
  return [prefix];
}

const sections = ["site", "home", "homeExtra", "homeEra", "footer", "hotels", "seo", "seoHotels", "phrases", "account", "auth", "booking", "bookingPage", "packageDetail"];
let expectedPaths = null;
for (const lang of langs) {
  const web = json(`data/web-${lang}-overrides.json`);
  const ios = json(`data/ios-${lang}-phrase-seed.json`);
  for (const section of sections) assert.ok(web[section], `${lang} missing ${section}`);
  assert.equal(Object.keys(web.site.nav).length, 9, `${lang}: missing header navigation keys`);
  assert.equal(Object.keys(web.site.home).length, 46, `${lang}: missing hero copy keys`);
  assert.ok(Object.keys(web.seo).length >= 30, `${lang}: incomplete SEO phrases`);
  assert.ok(Object.keys(web.booking).length >= 60, `${lang}: incomplete booking copy`);
  assert.ok(Object.keys(web.packageDetail).length >= 80, `${lang}: incomplete package detail copy`);
  assert.ok(Object.keys(web.account).length >= 30, `${lang}: incomplete account copy`);
  assert.ok(Object.keys(ios).length > 20, `${lang}: iOS seed missing`);
  const allPaths = paths(web).sort();
  if (expectedPaths) assert.deepEqual(allPaths, expectedPaths, `${lang}: translation key parity failed`);
  else expectedPaths = allPaths;
  console.log(`${lang}: ${allPaths.length} translated web strings, ${Object.keys(ios).length} iOS seed phrases`);
}

for (const file of [
  "components/home/HomePage.tsx",
  "components/home/MarketingFooter.tsx",
  "components/hotels/HotelsPage.tsx",
  "components/booking/BookingClient.tsx",
  "components/flights/PackageDetailPage.tsx",
  "components/account/AccountExperience.tsx",
]) {
  const content = read(file);
  assert.ok(content.startsWith('"use client"'), `${file}: client directive not first`);
  assert.match(content, /localizeCopy\(/, `${file}: translation bridge not wired`);
}
console.log(`PASS: 7 selectable languages, 3 new languages, ${expectedPaths.length} consistent override keys`);


// Release preflight: text key parity for the generator and Care chat.
const generators = langs.map((lang) => json(`data/generator-${lang}.json`));
const generatorKeys = Object.keys(generators[0]).sort();
assert.ok(generatorKeys.length >= 240, `Insufficient generator coverage: ${generatorKeys.length}`);
for (const [index, dict] of generators.entries()) {
  assert.deepEqual(Object.keys(dict).sort(), generatorKeys, `${langs[index]} generator key mismatch`);
  assert.ok(!Object.values(dict).some((value) => !value || /[А-Яа-яЁё]/.test(value)), `${langs[index]} generator has untranslated Cyrillic`);
}
const chat = json('data/support-chat-i18n.json');
const chatKeys = Object.keys(chat.en).sort();
assert.ok(chatKeys.length >= 24, 'Care chat translations incomplete');
for (const lang of [...originals.filter((name) => name !== 'ru'), ...langs]) {
  assert.deepEqual(Object.keys(chat[lang]).sort(), chatKeys, `${lang} Care chat missing keys`);
  assert.ok(!Object.values(chat[lang]).some((value) => !value || (langs.includes(lang) && /[А-Яа-яЁё]/.test(value))), `${lang} Care chat contains untranslated text`);
}
for (const lang of langs) {
  const web = json(`data/web-${lang}-overrides.json`);
  for (const key of ['destinations', 'copyright', 'mobileAppAria', 'sitemapAria'])
    assert.ok(web.footer[key], `${lang}: footer text missing: ${key}`);
  for (const [key, value] of Object.entries(web.phrases))
    assert.ok(value.trim() && !/[А-Яа-яЁё]/.test(value), `${lang}: untranslated phrase: ${key}`);
}
assert.match(read('components/generator/FinalPackageStep.tsx'), /bookingPayload\(draft, profile, locale\)/, 'Generator booking locale not forwarded to API');
assert.match(read('components/generator/FixedDatesGenerator.tsx'), /generatorDateLocale\(locale\)/, 'Generator date locale not used');
assert.match(read('components/support/SupportClient.tsx'), /chatDictionary\[locale\]/, 'Chat UI not connected to locale');
console.log(`PASS: generator ${generatorKeys.length} keys in TR/ID/MS; Care chat ${chatKeys.length} keys in 6 non-Russian languages`);

// Booking language must survive API normalization instead of silently being stored as Russian.
const domain = read('lib/domain.ts');
const bookingStore = read('lib/booking-store.ts');
for (const lang of langs) {
  assert.match(domain, new RegExp(`\\"${lang}\\"`), `booking domain language ${lang} missing`);
  assert.match(bookingStore, new RegExp(`value === "${lang}"`), `booking normalization loses ${lang}`);
}
console.log('PASS: booking language model and persistence recognize TR/ID/MS');
