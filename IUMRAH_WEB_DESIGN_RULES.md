# Iumrah Web Design Rules

Status: **MANDATORY**
Version: 2026-09-14
Scope: every new or modified public Iumrah web page, section, component and marketing surface.

This file is the visual and product-presentation contract for the Iumrah website. Read it before changing UI. If a public marketing-page rule here conflicts with an older note in `DESIGN_SYSTEM.md`, this file wins.

## 1. Product benchmark

Tripsy.app is the primary benchmark for product-web polish, rhythm and Apple-platform feeling. Use the benchmark for composition quality, spacing, large editorial typography, product-first storytelling and calm UI surfaces. Do not copy Tripsy text, assets, screenshots or brand identity.

Iumrah remains its own brand:

- white Apple-like product surfaces;
- black / near-black typography;
- warm Iumrah orange only for primary conversion and selective emphasis;
- real Iumrah travel content as the product visual;
- centered storytelling axis;
- large rounded cards and media;
- calm, premium, minimal interface.

Auto Sale Umar may be used only as a reference for **page skeleton / information architecture**: strong hero, large sequential sections, clear narrative cadence, product blocks, trust/service blocks and a complete closing/footer. Do not import its automotive styling.

## 2. Mandatory centered composition

Public website storytelling is centered by default and should remain centered across desktop, tablet and mobile.

Pattern for major sections:

`eyebrow → very large centered headline → short centered explanation → one large product/visual block`

Rules:

- Hero headline: centered.
- Hero supporting copy: centered.
- Section headline: centered.
- Section supporting copy: centered.
- Primary/secondary CTA group: centered.
- Functional content inside a product card may be left-aligned for scanability.
- Do not alternate left/right heading alignment for visual variety.

## 3. Typography

Typography is one of Iumrah's primary brand elements.

### Marketing hero

- Desktop target: `clamp(74px, 9.7vw, 150px)`.
- Mobile target: approximately `54px–78px` depending on viewport.
- Weight: `850–900`.
- Line height: `.86–.92`.
- Tracking: approximately `-.055em` to `-.078em`.
- Short lines and deliberate wrapping are preferred.

### Major section headline

- Desktop target: `clamp(60px, 7.8vw, 116px)`.
- Mobile target: approximately `48px–58px`.
- Weight: `840–900`.
- Line height: `.88–.94`.

### Font family

- Public website typography uses one consistent non-rounded Apple-like sans stack.
- Do not use `ui-rounded`, `SF Pro Rounded` or page-local rounded font overrides on the public website.
- Hierarchy comes from size, weight, spacing and contrast, not by switching to a rounded font family.

### Supporting copy

- Lower visual contrast than the headline.
- Comfortable line-height around `1.48–1.55`.
- Avoid long paragraphs; usually 1–3 sentences.
- Keep centered narrative copy to a readable width.

Do not reduce headline scale to make a weak composition easier. Simplify the section first.

## 4. White Apple-like color language

Public product pages should feel like a premium Apple-platform application expanded into the web.

Canonical public-page palette:

- Main background: `#ffffff`.
- Secondary section: `#f5f5f7`.
- Primary text: approximately `#101012` / `#111113`.
- Secondary text: approximately `#74767d`.
- Tertiary text: approximately `#96979f`.
- Primary CTA: Iumrah orange `#ff681c`.
- Dark control / secondary high-emphasis surface: `#111113`.

Rules:

- White/neutral UI is the default.
- Orange is not decoration; use it primarily for conversion, a key generated-state accent or focus.
- Do not introduce unrelated blue/purple gradients into marketing chrome.
- Photography can be colorful, but surrounding UI remains neutral.

## 5. Cards and surfaces

- Major cards: approximately `34px–48px` radius depending on scale.
- Product media should be large and visually dominant.
- Same card family = same radius, media ratio, padding and shadow system.
- Use subtle borders and soft elevation; no harsh black shadows.
- Avoid nested card-on-card-on-card compositions.
- Mobile product collections may use horizontal snap rails when this improves browsing.

## 6. Buttons

- Primary CTA: orange pill, large touch target, heavy label.
- Secondary CTA: neutral light or near-black depending on context.
- Main conversion buttons should usually be `58px–64px` high.
- Avoid tiny SaaS buttons on marketing pages.
- One obvious primary action per scene.

## 7. Icon system — Cupertino only

**All functional web UI icons must use `components/design/Symbol.tsx`, backed by Cupertino Icons.**

Mandatory rules:

- Do not draw custom inline SVG paths for normal interface icons.
- Do not use Material Icons, Lucide, Heroicons, Font Awesome or emoji as interface icons.
- Do not paste raw Unicode icon glyphs directly into feature components.
- If an icon is missing, add its Cupertino codepoint to `SymbolName` / `codepoints` centrally, then use `<Symbol />`.
- Logos, airline marks, hotel photography and brand marks are assets, not UI icons, and are exempt.

## 8. Product-first storytelling

Like the Tripsy benchmark, the website should show the real product rather than decorative generic illustrations.

For Iumrah this means priority goes to:

- real package cards;
- real direct-flight dates;
- real hotels;
- actual route structure;
- Configurator output;
- booking state;
- Iumrah Care;
- itinerary / trip information.

Use these product objects as the hero visuals of sections instead of generic feature-icon grids whenever practical.

## 9. Package-price presentation — critical business rule

Consumer-facing Iumrah cards **must not expose the raw supplier price of an individual hotel or flight**.

The iOS application is the reference behavior:

- hotel card primary price = **complete Umrah package price per pilgrim** for that hotel choice;
- flight card primary price = **complete package price per pilgrim** for that flight choice;
- total for the selected traveler group can be shown secondarily;
- raw hotel nightly cost, raw flight fare, markup and supplier costs remain hidden from the consumer UI;
- while recalculating, show a package-calculation state, not a temporary raw component price.

The authoritative arithmetic is server-owned. Web UI must use Package Engine responses rather than reconstructing confidential package arithmetic in the browser.

Relevant server surfaces currently used by the product include:

- `/api/package/quote`
- `/api/package/storefront/quote`
- `/api/package/storefront/flights`
- `/api/package/flights/recommendations`
- `/api/package/flights/recommendations/resolve`
- `/api/package/primary-hotel`

Never move supplier cost, markup, payment fee, margin or profit formulas into public frontend code.

## 10. Ready-package cards

Homepage/direct-date package cards must represent real server-calculated products whenever data is available. The canonical visual anatomy is the iOS storefront card in `Sources/Views/Tabs/HotelsHomeView.swift`, specifically `StorefrontFlightOptionCard`. Do not invent a separate generic web card when this iOS product pattern already exists.

Mandatory card structure:

- hotel/package photography is the top media surface; keep it visually generous but not taller than the information body;
- outbound airline logo appears over the photo, and the return airline logo appears beside it when the carrier differs;
- a dark translucent pill over the photo shows route scope and tier, for example `Мекка + Медина · STANDARD`;
- first body row = direct route on the left and final package price per pilgrim on the right;
- airline names / flight numbers sit directly under the route;
- outbound and return date/time blocks are shown together as a pair;
- route duration / package scope appears as a compact secondary line;
- generated state appears in a soft capsule: `Сгенерировано iumrah Configurator` or the localized equivalent;
- group total may appear only as quiet secondary information;
- card corners, typography density, media treatment and hierarchy should feel like the iOS Hotels/Flights storefront, translated to responsive web.

Do not replace this with oversized generic itinerary rows, a giant isolated price block, or decorative UI that does not exist in the product. Do not display invented fallback prices. If live pricing is unavailable, display a neutral recalculation/availability state and send the user to Configurator.


## 10A. Flights-page contract

The dedicated `/flights` page is not a copy of the mobile in-app promo card. It should translate the same product into a Tripsy-level web layout:

- large editorial headline and short supporting copy first;
- automatic departure-airport detection card visible near the filters;
- immediate filters for origin and destination;
- available package count visible before the grid;
- the content body is a real package grid using the same storefront card family as the homepage rail;
- do not introduce a separate visual language just for the flights page;
- on mobile, filters stack vertically and cards must keep clean boundaries without clipping.

## 10B. Header / navigation contract

The public website header should keep a Tripsy-like premium dropdown behavior:

- wordmark visible in the top control bar;
- globe button for localization and menu button for navigation;
- both controls use rounded Cupertino-icon buttons;
- dropdown panel opens smoothly as a floating white surface below the header;
- locale switching must expose the four website locales already used by the product: `ru`, `en`, `uz`, `uz-Cyrl`.

## 11. Responsive behavior

- Design from real iPhone widths, not one desktop artboard reduced with `scale()`.
- Content must respect viewport edges at 320px+.
- No clipped card boundaries.
- No fixed widths that produce horizontal page overflow.
- Keep large mobile headings; reduce decoration and gaps before destroying hierarchy.
- Horizontal rails must intentionally own their overflow and use snap behavior.

## 12. Page rhythm

A long Iumrah page should feel like one story rather than a list of widgets.

Recommended cadence:

1. centered brand / conversion hero;
2. live product or ready-package block;
3. platform / itinerary visual;
4. core product capability;
5. configurator process;
6. hotel / comfort or other real product showcase;
7. Iumrah Care / trust layer;
8. strong final conversion section;
9. complete brand footer with `Since 2026`.

Use large vertical breathing room between major scenes.

## 13. Pre-ship visual QA

Before shipping a new page or block, check:

- Is the narrative axis centered?
- Are the main headings large and heavy enough?
- Does the page remain primarily white / `#f5f5f7`?
- Is orange reserved for the intended primary emphasis?
- Are all functional icons Cupertino `Symbol` icons?
- Does each product card show package pricing rather than component pricing?
- Is server pricing used instead of browser-side confidential arithmetic?
- Does mobile preserve card boundaries and avoid page overflow?
- Does the block look like the same Iumrah product as the homepage?
- Is the real product the visual subject rather than generic decoration?

If any answer is no, revise before shipping.

## 14. Public navigation — canonical control bar

The public-site navigation is a single floating light control surface inspired by the reference supplied on 2026-09-14.

Mandatory behavior:

- one large light rounded shell, not a conventional thin desktop navbar;
- Iumrah brand logo on the left;
- globe control immediately beside the menu control on the right;
- both controls are circular and use Cupertino Icons through `components/design/Symbol.tsx`;
- opening the menu expands the same shell vertically with a smooth height/opacity transition;
- menu links are large, heavy and centered with generous vertical spacing;
- the primary action sits at the bottom as an Iumrah-orange pill;
- localization opens inside the same expandable shell and exposes RU, EN, UZ Latin and UZ Cyrillic;
- do not introduce a second competing navbar on public product pages.

## 15. Public typography consistency

Public website marketing and storefront surfaces use the site's normal Apple/system sans stack consistently. Do not use `ui-rounded` or `SF Pro Rounded` for new public-site components. Rounded geometry belongs to controls and cards, not to a separate rounded typeface.

## 16. Storefront daily cache

Flights and hotel-first storefronts must not force each visitor to wait for Package Engine calculations.

Canonical behavior:

- D1 stores server-authoritative storefront package payloads for both `flight-first` and `hotel-first` entry modes;
- a complete storefront cache is valid for 24 hours;
- if a complete cache becomes stale, keep serving it immediately while a fresh calculation runs in the background;
- if the cache is empty, direct-flight candidates may appear first in `calculating` state and pricing is filled after the server refresh completes;
- never show raw supplier airfare or hotel price while the package price is pending;
- client pages may briefly poll the storefront endpoint while a cold cache warms, but they must stop once ready data arrives;
- cached pricing remains server-owned and must never be written from untrusted browser-calculated values.

## Daily storefront cache contract

The public Flight First / Hotel First storefront must never make the pilgrim wait on visible cards for package arithmetic.

- D1 stores only fully priced, server-authoritative storefront packages.
- Cache validity is exactly 24 hours from `generated_at` to `expires_at`.
- `flight-first` and `hotel-first` each have one current cache row; do not create one table or row per visitor/day.
- Legacy cache keys must be removed when the cache schema version advances.
- Never persist `status: calculating`, null package prices, supplier fares, markups, margins or raw hotel costs in the public cache.
- Flight First uses the same package policy as the iOS Hotels/Flights storefront: short JED/JED products use the Comfort hotel policy; 4–15 day two-city products use the Standard Makkah + Madinah hotel policy. Prefer the same fixed storefront hotels as iOS, then fall back to the PackageEngine `primary_hotels` recommendation layer when the fixed hotel cannot produce a valid server quote.
- Hotel First uses the iOS automatic tier policy: 5★ = Luxury, 4★ = Comfort, lower star categories = Standard. Every cached Hotel First card must contain its complete server package price and real hotel cover image.
- The package price always comes from PackageEngine. The web worker may orchestrate and cache, but must never reproduce supplier/margin arithmetic in browser code.
- After expiry, the previous fully priced snapshot may be served only as a fail-safe while a replacement is being generated; it must never be replaced by an incomplete snapshot.

### Daily cache completeness additions

- Flight First refresh must aggregate every configured Uzbekistan storefront origin before composing packages; a successful TAS response must never suppress regional origins such as SKD, FEG, NMA, UGC, BHK, NCU, TMJ, KSQ or AZN.
- A cached Flight First card must carry the actual selected Makkah hotel cover image; if the list payload has no cover, resolve the hotel detail before falling back.
- Public storefront components consume ready cache records only. Do not expose a long-lived `calculating` package as a substitute for a failed cache build.

## Daily storefront cache runtime rule

The web Worker calls the PackageEngine and hotel catalogue Workers on the same `iumrah.app` Cloudflare zone. Server-side storefront generation therefore requires Cloudflare's `global_fetch_strictly_public` compatibility flag (or a future service binding). Without it, same-zone Worker subrequests can bypass/fail and the storefront will collapse to `0` packages even while iOS sees published flights.

Storefront cache behavior:

- D1 keeps one stable Flight First snapshot and one stable Hotel First snapshot.
- Each successful snapshot expires exactly 24 hours after generation.
- Expired snapshots stay readable until a replacement snapshot is fully priced.
- A first-ever empty cache may synchronously bootstrap a small set of fully priced cards, then expand the full catalogue with `ctx.waitUntil`.
- Never delete the last usable snapshot before the replacement is written.
- Never persist `calculating` cards.
- If D1 persistence fails but server pricing succeeds, the API may return the fully priced live bootstrap instead of showing `0` packages.
