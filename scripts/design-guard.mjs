import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const policyPath = path.join(root, "design/public-ui-policy.json");
const policy = JSON.parse(fs.readFileSync(policyPath, "utf8"));
const failures = [];
const notes = [];

const posix = (value) => value.split(path.sep).join("/");
const rel = (value) => posix(path.relative(root, value));
const read = (file) => fs.readFileSync(file, "utf8");
const exists = (file) => fs.existsSync(path.join(root, file));
const fail = (file, message) => failures.push(`${file}: ${message}`);

function walk(dir) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return [];
  const out = [];
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    if (["node_modules", ".next", ".open-next", ".git"].includes(entry.name)) continue;
    const target = path.join(full, entry.name);
    if (entry.isDirectory()) out.push(...walk(rel(target)));
    else out.push(target);
  }
  return out;
}

function routeFromPage(file) {
  const source = rel(file);
  if (source === "app/page.tsx") return "/";
  const relative = source.replace(/^app\//, "").replace(/\/page\.tsx$/, "");
  return relative ? `/${relative}` : "/";
}

function isStrictCss(file) {
  const r = rel(file);
  if (policy.strictCssFiles.includes(r)) return true;
  return policy.strictCssRoots.some((dir) => r.startsWith(`${dir}/`));
}

function cssDeclarations(text, property) {
  const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(?:^|[;{\\n])\\s*${escaped}\\s*:\\s*([^;}]+)`, "gi");
  return [...text.matchAll(re)].map((match) => match[1].trim());
}

function usesToken(value, tokens) {
  if (["0", "none", "inherit", "initial", "unset"].includes(value)) return true;
  return tokens.some((token) => value.includes(`var(${token})`));
}

// 1) The contract itself is part of the build, not documentation-only.
for (const required of [
  "IUMRAH_WEB_DESIGN_RULES.md",
  "app/design-system.css",
  "components/design/Symbol.tsx",
  "components/site/SiteHeader.tsx",
  "components/public-ui/PublicUI.tsx",
  "components/public-ui/PublicUI.module.css",
  "components/home/HomePage.tsx",
  "components/home/HomePage.module.css",
  "components/home/ConfiguratorSystemPage.tsx",
  "components/home/ConfiguratorNetwork.tsx",
  "components/home/ConfiguratorSystemPage.module.css",
  "components/hotels/HotelsPage.tsx",
  "components/hotels/HotelsPage.module.css",
  "app/hotels/page.tsx"
]) {
  if (!exists(required)) fail(required, "required design-system source is missing");
}


// 1b) Core geometry tokens are locked to the approved contract values.
const designCss = read(path.join(root, "app/design-system.css"));
for (const [token, expectedValues] of Object.entries(policy.lockedTokenValues || {})) {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`${escaped}\\s*:\s*([^;]+);`, "g");
  const actualValues = [...designCss.matchAll(re)].map((match) => match[1].trim());
  const actualSet = new Set(actualValues);
  const expectedSet = new Set(expectedValues);
  if (!actualValues.length) {
    fail("app/design-system.css", `locked token ${token} is missing`);
    continue;
  }
  for (const value of actualSet) {
    if (!expectedSet.has(value)) fail("app/design-system.css", `locked token ${token} has unapproved value "${value}"`);
  }
  for (const value of expectedSet) {
    if (!actualSet.has(value)) fail("app/design-system.css", `locked token ${token} must include approved value "${value}"`);
  }
}

// 2) Every public Next page must be registered. A page cannot quietly invent a new visual system.
const pageFiles = walk("app").filter((file) => file.endsWith("/page.tsx"));
const actualRoutes = new Set(pageFiles.map(routeFromPage));
const declaredRoutes = new Set([...policy.publicRoutes, ...policy.internalRoutes]);
for (const route of actualRoutes) {
  if (!declaredRoutes.has(route)) fail(`app${route === "/" ? "" : route}/page.tsx`, `route ${route} is not registered in design/public-ui-policy.json`);
}
for (const route of policy.publicRoutes) {
  if (!actualRoutes.has(route)) fail("design/public-ui-policy.json", `registered public route ${route} has no app page`);
}

// 3) One global PublicChrome only.
const layout = read(path.join(root, "app/layout.tsx"));
if (!layout.includes('import { SiteHeader } from "@/components/site/SiteHeader"')) fail("app/layout.tsx", "must import the one canonical SiteHeader");
if ((layout.match(/<SiteHeader\s*\/>/g) || []).length !== 1) fail("app/layout.tsx", "must mount exactly one SiteHeader");
if (!layout.includes('import "./design-system.css"')) fail("app/layout.tsx", "must import app/design-system.css before feature styles");
for (const file of walk("app").concat(walk("components"))) {
  if (!/\.(tsx?|jsx?)$/.test(file)) continue;
  const r = rel(file);
  if (r === "app/layout.tsx" || r === "components/site/SiteHeader.tsx") continue;
  const text = read(file);
  if (text.includes("components/site/SiteHeader") || /<SiteHeader\b/.test(text)) fail(r, "page-local SiteHeader is forbidden; global chrome lives in app/layout.tsx");
}

// 4) Cupertino-only icon system. Public pages never own SVG markup; the one canonical
// Symbol component owns the self-contained vector glyphs so icons cannot become
// missing-font squares when an external font CDN is unavailable.
const sourceFiles = walk("app").concat(walk("components")).filter((file) => /\.(tsx?|jsx?)$/.test(file));
for (const file of sourceFiles) {
  const r = rel(file);
  const text = read(file);
  for (const packageName of policy.forbiddenIconPackages) {
    if (text.includes(packageName)) fail(r, `forbidden icon package ${packageName}; use components/design/Symbol.tsx`);
  }
  if (r !== "components/design/Symbol.tsx" && /<svg\b/i.test(text)) fail(r, "inline SVG UI icon is forbidden; use Cupertino Symbol");
}

// 4b) Critical Cupertino symbols are self-contained. The production UI must not
// depend on a remote icon font: that was the source of missing-glyph squares on
// iOS Safari. The canonical Symbol component must own the vectors.
const symbolSource = read(path.join(root, "components/design/Symbol.tsx"));
for (const name of [
  "chevronRight", "chevronDown", "globe", "menu", "airplane",
  "bed", "heart", "share", "star", "antenna", "numberCircle",
  "envelope", "lock", "archive", "branch", "arrowLeft", "apple",
  "close", "arrowRight", "exclamationCircle",
]) {
  if (!symbolSource.includes(`${name}:`)) {
    fail("components/design/Symbol.tsx", `${name} must remain in the canonical Cupertino Symbol set`);
  }
}
if (!symbolSource.includes('<svg')) fail("components/design/Symbol.tsx", "canonical Cupertino symbols must be embedded vectors");
const globalsSource = read(path.join(root, "app/globals.css"));
if (globalsSource.includes('CupertinoIcons.ttf') || globalsSource.includes('@font-face')) {
  fail("app/globals.css", "public icons must not depend on a remote Cupertino font file");
}

// 4c) No private-use-area glyphs or legacy text-symbol icons anywhere in the
// public React surface. They render as squares or unrelated characters when the
// originating icon font is unavailable. Every UI icon must go through Symbol.
const legacyUiGlyphs = /[⌾◉✈▦◆♥◫↶↗]/u;
const privateUseGlyph = /[\uE000-\uF8FF]/u;
for (const file of sourceFiles) {
  const r = rel(file);
  const text = read(file);
  if (privateUseGlyph.test(text)) fail(r, "private-use-area icon glyph is forbidden; use the self-contained Cupertino Symbol vector");
  if (legacyUiGlyphs.test(text)) fail(r, "legacy Unicode UI icon glyph is forbidden; use components/design/Symbol.tsx");
}

// 4c.1) Migrated legacy surfaces are stricter than the historical public tree.
// Route arrows, stars, checks and close/warning pictograms must not fall back to
// Unicode or CSS generated-content. Once a surface is listed in policy, it stays
// Cupertino-only and can only render functional pictograms through Symbol.tsx.
const migratedUiGlyphs = /[→←↑↓↗↘↙↖⌾◉✈▦◆♥◫↶✓✔★☆✕×›‹⌄⌃]/u;
for (const r of policy.cupertinoOnlySurfaceFiles || []) {
  if (!exists(r)) {
    fail(r, "Cupertino-only migrated surface is missing");
    continue;
  }
  const text = read(path.join(root, r));
  if (migratedUiGlyphs.test(text)) fail(r, "migrated surface contains a Unicode UI pictogram; use components/design/Symbol.tsx");
  if (!text.includes('@/components/design/Symbol')) fail(r, "migrated surface must consume the canonical Cupertino Symbol owner");
}
for (const r of policy.cupertinoOnlyStyleFiles || []) {
  if (!exists(r)) {
    fail(r, "Cupertino-only migrated stylesheet is missing");
    continue;
  }
  const text = read(path.join(root, r));
  if (migratedUiGlyphs.test(text)) fail(r, "CSS-generated Unicode icon is forbidden on a migrated surface; render a Symbol in React instead");
}


const bookingIconSource = read(path.join(root, "components/booking/BookingClient.tsx"));
for (const required of ['name="close"', 'name="arrowRight"']) {
  if (!bookingIconSource.includes(required)) fail("components/booking/BookingClient.tsx", `Booking Cupertino migration missing semantic symbol: ${required}`);
}
const generatorIconSource = read(path.join(root, "components/generator/FixedDatesGenerator.tsx"));
for (const required of ['name="arrowLeft"', 'name="close"', 'name="star"', 'name="arrowRight"']) {
  if (!generatorIconSource.includes(required)) fail("components/generator/FixedDatesGenerator.tsx", `Generator Cupertino migration missing semantic symbol: ${required}`);
}
const supportIconSource = read(path.join(root, "components/support/SupportClient.tsx"));
if (!supportIconSource.includes('name="exclamationCircle"')) fail("components/support/SupportClient.tsx", "Support failed-message state must use Cupertino exclamationCircle");
if (/message-failed[^>]*>\s*!\s*</.test(supportIconSource)) fail("components/support/SupportClient.tsx", "Support must not use a text exclamation mark as a status icon");

// 4d) Critical public surfaces must consume semantic Cupertino symbols, not
// generic stand-ins. This locks the exact regression that removed/mis-rendered
// account, legal and App Store icons in production.
const accountSource = read(path.join(root, "components/account/AccountExperience.tsx"));
for (const required of ['leadingIcon="envelope"', 'leadingIcon="lock"', '<Symbol name="apple"']) {
  if (!accountSource.includes(required)) fail("components/account/AccountExperience.tsx", `missing canonical account icon contract: ${required}`);
}
const legalSource = read(path.join(root, "components/legal/LegalPolicyPage.tsx"));
for (const required of ['<Symbol name={section.icon}', '"lock"', '"arrowLeft"']) {
  if (!legalSource.includes(required)) fail("components/legal/LegalPolicyPage.tsx", `legal policy must use canonical Symbol icons: ${required}`);
}
if (/iconGlyph\s*[:=]/.test(legalSource)) fail("components/legal/LegalPolicyPage.tsx", "legacy text icon map is forbidden");
const footerSource = read(path.join(root, "components/home/MarketingFooter.tsx"));
if (!footerSource.includes('<Symbol name="apple"')) fail("components/home/MarketingFooter.tsx", "App Store footer must use the self-contained Apple vector symbol");

// 4e) Home, Flights and Hotels share one media/navigation surface. This prevents
// three pages from silently drifting into different tabs, icon sets or video chrome.
if (exists("components/public-ui/PlatformMediaNav.tsx") || exists("components/public-ui/PlatformMediaNav.module.css")) {
  fail("components/public-ui/PlatformMediaNav.tsx", "duplicate PlatformMediaNav implementation is forbidden; canonical source is components/platform/PlatformMediaNav");
}
const platformMediaSource = read(path.join(root, "components/platform/PlatformMediaNav.tsx"));
for (const required of ['const STORIES = [', 'active: PlatformSection', '<Symbol name=', 'href="/flights"', 'href="/hotels"', 'speakerSlash', 'speaker']) {
  if (!platformMediaSource.includes(required)) fail("components/platform/PlatformMediaNav.tsx", `shared PlatformMediaNav contract missing: ${required}`);
}
for (const [file, active] of [
  ["components/home/HomePage.tsx", "platform"],
  ["components/flights/FlightsPage.tsx", "flights"],
  ["components/hotels/HotelsPage.tsx", "hotels"],
]) {
  const text = read(path.join(root, file));
  if (!text.includes('from "@/components/platform/PlatformMediaNav"')) fail(file, "must import the one canonical components/platform/PlatformMediaNav");
  if (!text.includes(`<PlatformMediaNav active="${active}" />`)) fail(file, `must render shared PlatformMediaNav with active=${active}`);
  if (text.includes('className={styles.platformTabs}') || text.includes('<HomeVideoCarousel')) fail(file, "page-local platform tabs/video carousel are forbidden; use shared PlatformMediaNav");
}

// 5) Prevent parallel design systems from being introduced into product pages.
for (const file of sourceFiles) {
  const r = rel(file);
  if (r.startsWith("app/design-lab/") || r.startsWith("components/design-system/")) continue;
  const text = read(file);
  if (text.includes("@/components/design-system")) fail(r, "legacy showcase design-system import is forbidden in product UI; use components/public-ui or components/ui");
}

// 6) Strict CSS: radius and elevation must use semantic tokens; font sizes come from a frozen scale.
const cssFiles = walk("app").concat(walk("components")).filter((file) => file.endsWith(".css"));
for (const file of cssFiles) {
  if (!isStrictCss(file)) continue;
  const r = rel(file);
  if (r === "components/public-ui/PublicUI.module.css") {
    notes.push(`${r} is canonical component CSS and may consume public tokens.`);
  }
  const text = read(file);

  for (const value of cssDeclarations(text, "border-radius")) {
    if (value === "50%") continue;
    if (!usesToken(value, policy.radiusTokens)) fail(r, `raw border-radius "${value}" is forbidden; use a --public-radius-* token`);
  }

  for (const value of cssDeclarations(text, "box-shadow")) {
    if (value === "none") continue;
    if (!usesToken(value, policy.shadowTokens)) fail(r, `raw box-shadow "${value}" is forbidden; use a --public-shadow-* token or none`);
  }

  for (const value of cssDeclarations(text, "font-family")) {
    if (!value.includes("var(--public-font)") && value !== "inherit") fail(r, `font-family must be var(--public-font), got "${value}"`);
  }

  for (const value of cssDeclarations(text, "font-size")) {
    if (value.includes("var(--") || value.startsWith("clamp(") || policy.allowedRawFontSizes.includes(value)) continue;
    fail(r, `font-size "${value}" is outside the frozen public type scale`);
  }

  for (const fragment of policy.forbiddenFontFragments) {
    if (text.includes(fragment)) fail(r, `forbidden public font fragment "${fragment}"`);
  }
}

// 7) Every NEW component/page stylesheet is strict by default. Legacy debt is finite and explicit.
// This deliberately scans all component CSS, not a hand-picked set of feature folders,
// so a future page cannot bypass the contract by creating a new directory.
for (const file of cssFiles) {
  const r = rel(file);
  const internalOnly = r.startsWith("components/design-system/") || r.startsWith("app/design-lab/");
  const globalFoundation = ["app/design-system.css", "app/globals.css"].includes(r);
  if (internalOnly || globalFoundation || isStrictCss(file) || policy.legacyCssAllowlist.includes(r)) continue;
  fail(r, "stylesheet is outside the hard public contract; migrate it to strict tokens or use canonical public-ui primitives");
}

// 8) Product code may not create naked form controls. Only canonical field primitives
// and the finite, named legacy debt may own raw HTML inputs/selects/textareas.
for (const file of sourceFiles) {
  const r = rel(file);
  const canonicalOwner = r.startsWith("components/public-ui/") || r.startsWith("components/ui/") || r.startsWith("app/design-lab/") || r.startsWith("components/design-system/");
  if (canonicalOwner || (policy.legacySourceAllowlist || []).includes(r)) continue;
  const text = read(file);
  if (/<select\b/i.test(text)) fail(r, "raw <select> is forbidden in product UI; use PublicFilterSelect or a canonical field primitive");
  if (/<input\b/i.test(text)) fail(r, "raw <input> is forbidden in product UI; use a canonical field primitive");
  if (/<textarea\b/i.test(text)) fail(r, "raw <textarea> is forbidden in product UI; use a canonical field primitive");
}

// 8b) Critical component geometry is canonical, not merely token-compatible.
// These assertions are selector-specific: swapping a circular choice icon to an
// approved rounded-square token is still a contract violation.
function cssRuleBlock(text, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = text.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`, "m"));
  return match?.[1] ?? null;
}
function cssProperty(block, property) {
  const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = block.match(new RegExp(`(?:^|;)\\s*${escaped}\\s*:\s*([^;]+)`, "m"));
  return match?.[1]?.trim() ?? null;
}
for (const [file, selectorRules] of Object.entries(policy.canonicalCssRules || {})) {
  if (!exists(file)) {
    fail(file, "canonical CSS source is missing");
    continue;
  }
  const text = read(path.join(root, file));
  for (const [selector, declarations] of Object.entries(selectorRules)) {
    const block = cssRuleBlock(text, selector);
    if (!block) {
      fail(file, `canonical selector ${selector} is missing`);
      continue;
    }
    for (const [property, expected] of Object.entries(declarations)) {
      const actual = cssProperty(block, property);
      if (actual !== expected) fail(file, `${selector} must keep ${property}: ${expected}; got ${actual ?? "<missing>"}`);
    }
  }
}

// 8c) The Home story carousel is a frozen product surface: all six approved
// iOS-origin story videos must remain registered and physically present.
const homeCarouselSource = read(path.join(root, "components/platform/PlatformMediaNav.tsx"));
for (const story of policy.homeVideoStories || []) {
  if (!homeCarouselSource.includes(`"${story}"`)) {
    fail("components/platform/PlatformMediaNav.tsx", `required Home story ${story} is not registered`);
  }
  const publicAsset = `public${story}`;
  if (!exists(publicAsset)) fail(publicAsset, "required Home story asset is missing");
}
if ((policy.homeVideoStories || []).length !== 6) {
  fail("design/public-ui-policy.json", "Home carousel must define exactly six approved story videos");
}

// 8d) Hotels cards are package storefront cards, never hotel-rate cards. The
// browser may display only the final public totals returned by the server cache;
// PackageEngine owns flight/hotel supplier resolution and package arithmetic.
if (policy.serverOwnedHotelPricing) {
  const hotelsSource = read(path.join(root, "components/hotels/HotelsPage.tsx"));
  const storefrontSource = read(path.join(root, "lib/storefront-packages.ts"));
  const packageSource = read(path.join(root, "lib/web-package.ts"));
  const routeSource = read(path.join(root, "app/api/storefront/packages/route.ts"));

  if (!hotelsSource.includes('mode: "hotel-first"')) fail("components/hotels/HotelsPage.tsx", "Hotels must load the server-owned hotel-first storefront mode");
  if (!hotelsSource.includes("origins: [origin]")) fail("components/hotels/HotelsPage.tsx", "Hotels must request the selected departure origin from the server cache");
  if (!hotelsSource.includes("item.pricePerPerson") || !hotelsSource.includes("item.totalPackagePrice")) fail("components/hotels/HotelsPage.tsx", "Hotels cards must display full package totals returned by the server");
  for (const forbidden of ["hotelNightly", "nightlyUsd", "supplierPrice", "hotel.price"]) {
    if (hotelsSource.includes(forbidden)) fail("components/hotels/HotelsPage.tsx", `client-side standalone hotel price fragment ${forbidden} is forbidden`);
  }
  if (!storefrontSource.includes("buildHotelFirstStorefrontPackages") || !storefrontSource.includes("requestHotelStorefrontQuote")) fail("lib/storefront-packages.ts", "hotel-first snapshots must be built from PackageEngine quotes on the server");
  if (!storefrontSource.includes("candidatesForOrigins([origin], baseUrl)")) fail("lib/storefront-packages.ts", "Hotels storefront must resolve the iOS-style published baseline per departure origin");
  if (!routeSource.includes("origins: [scopedOrigin]") || !routeSource.includes('scope: scopedOrigin')) fail("app/api/storefront/packages/route.ts", "hotel-first cache must be built and stored per selected departure origin");
  if (!packageSource.includes('apiUrl("/api/package/storefront/quote", baseUrl)')) fail("lib/web-package.ts", "hotel package pricing must call PackageEngine /api/package/storefront/quote");
  if (!routeSource.includes("buildHotelFirstStorefrontPackages") || !routeSource.includes('"hotel-first"') || !routeSource.includes("rebuildHotelCache")) fail("app/api/storefront/packages/route.ts", "server cache route must own hotel-first generation");
  const cacheSource = read(path.join(root, "lib/storefront-cache.ts"));
  if (!cacheSource.includes("storefront:hotel-first:${origin}:daily") || !cacheSource.includes("scope?: string")) fail("lib/storefront-cache.ts", "hotel-first daily cache must be scoped by departure origin");
  if (routeSource.includes("buildHotelFirstStorefrontPackages({\n    maxHotels,\n    origins: Array.from(STORE_ORIGINS)")) fail("app/api/storefront/packages/route.ts", "hotel-first must never fan out every origin in one Cloudflare request");
}

// 9) The production scripts must include the guard so GitHub ZIP installer/deploy cannot bypass it.
const pkg = JSON.parse(read(path.join(root, "package.json")));
for (const script of ["prelint", "prebuild", "predeploy", "prepreview", "preupload"]) {
  if (pkg.scripts?.[script] !== "npm run design:check") fail("package.json", `${script} must be exactly "npm run design:check"`);
}
if (pkg.scripts?.["design:check"] !== "node scripts/design-guard.mjs") fail("package.json", "design:check must execute scripts/design-guard.mjs");
if (!pkg.scripts?.verify?.startsWith("npm run design:check")) fail("package.json", "verify must start with the Design Guard");

const nextConfig = read(path.join(root, "next.config.ts"));
if (!nextConfig.includes('execFileSync(process.execPath, ["scripts/design-guard.mjs"]')) {
  fail("next.config.ts", "Next configuration must execute the Design Guard so direct Next/OpenNext builds cannot bypass the UI contract");
}

if (failures.length) {
  console.error(`\nIumrah Design Guard v${policy.contractVersion} — BLOCKED\n`);
  for (const issue of failures) console.error(`  • ${issue}`);
  console.error(`\n${failures.length} design-contract violation(s). Build/deploy must not continue.\n`);
  process.exit(1);
}

console.log(`Iumrah Design Guard v${policy.contractVersion}: PASS`);
console.log(`Registered public routes: ${policy.publicRoutes.length}`);
console.log(`Strict CSS files checked: ${cssFiles.filter(isStrictCss).length}`);
console.log("Cupertino-only icons, single PublicChrome, frozen radii/shadows/type scale and canonical controls are enforced.");
