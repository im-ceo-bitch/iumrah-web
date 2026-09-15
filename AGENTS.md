<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->


## Iumrah web UI contract

Before creating or modifying any web UI, read `IUMRAH_WEB_DESIGN_RULES.md` and `DESIGN_SYSTEM.md`. For public/marketing pages, `IUMRAH_WEB_DESIGN_RULES.md` is mandatory and wins if older documentation conflicts with it. Functional icons must go through `components/design/Symbol.tsx` (Cupertino Icons); do not add page-local SVG icon paths or another icon library. Consumer hotel/flight cards must show server-authoritative package pricing, never raw component supplier prices.

Additional current public-web contract: the homepage ready-packages section must behave like a rail of real published package cards with a clear "view all" path into `/flights`; the dedicated `/flights` page must use the same storefront card family, offer auto-detected departure filtering, and keep the top header with the wordmark, globe control, and smoothly animated dropdown menu.

Storefront cache contract: public flight/hotel storefront data is server-owned. D1 must cache both `flight-first` and `hotel-first` package payloads for 24 hours with stale-while-revalidate behavior. Never accept browser-calculated prices as authoritative cache writes. Public header behavior and typography rules are defined in sections 14–16 of `IUMRAH_WEB_DESIGN_RULES.md` and are mandatory.

Storefront cache invariant: public Flight First / Hotel First cards are read from a 24-hour D1 snapshot containing ready server prices and hotel imagery. Never write pending/calculating cards into D1 and never overwrite a good cache with a partial refresh. Keep only the stable daily row for each mode and clean legacy storefront cache keys after a successful replacement.

Storefront daily-cache completeness: aggregate all configured Uzbekistan origins, persist only fully quoted ready packages, and cache the actual selected hotel image with the package. A successful TAS fetch must not short-circuit regional Flight First inventory.

Cloudflare storefront runtime note: server-side PackageEngine/catalog requests are same-zone Worker-to-Worker calls. Keep `global_fetch_strictly_public` in `wrangler.jsonc` unless the architecture is migrated to explicit service bindings. The daily storefront cache must retain the last complete snapshot until a fully priced replacement is written; do not reintroduce all-or-nothing cache deletion on version changes.

Current storefront UI invariants: `SiteHeader` in root `app/layout.tsx` is the single public header and page components must not mount another one. Text CTAs are pill/rounded-rectangle controls; oversized circular chevron actions are prohibited. Storefront cards display the per-person package price exactly once and use the canonical localized “Automatically built in Iumrah Configurator” stamp. Package cards link to `/flights/package/[id]`; that page follows the iOS `StorefrontUmrahPackageDetailView`, uses a ~90dvh flight picker with airport selection, automatically repairs the return leg after an outbound-origin change, keeps hotel selection non-clickable for now, and routes booking through the existing `/booking` draft flow. The daily Flight First cache must be complete (not capped to 16); homepage presentation may show only 10 while `/flights` consumes the full snapshot.
