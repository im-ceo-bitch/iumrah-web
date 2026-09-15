# Iumrah Public Web Design Contract

Status: **MANDATORY**
Version: **2026-09-15 / Public UI v2**
Priority: **highest public-UI rule in this repository**
Scope: Home, Flights, Package Detail, Configurator, Care and every future public Iumrah web surface.

This contract exists to prevent page-by-page design improvisation. The visual system is derived from the public Auto Sale Umar website/repository geometry and interaction model, translated to Iumrah content and Cupertino icons. Public pages must feel like one product.

## 1. Sources of truth

Implementation order:

1. `app/design-system.css` public tokens.
2. `components/site/SiteHeader.tsx` + `SiteHeader.module.css` for global chrome.
3. This document.
4. Existing feature CSS only when it does not conflict with items 1–3.

Do not invent a new radius, button, header, shadow, width, animation curve or typography scale locally just because a page needs one.

## 2. Global public geometry

Canonical values:

- public content max width: `1120px`;
- wide media max width: `1280px`;
- standard desktop page gutter: `24px`;
- standard mobile page gutter: `22px`;
- major section spacing: `96px` desktop, `76px` mobile;
- system spring: `cubic-bezier(.16, 1, .3, 1)`;
- standard product-card radius: `30px`;
- large editorial/card radius: `38px`;
- major split-panel radius: `42px`;
- all primary/secondary text buttons are pills: radius `999px`.

These values are design-system primitives, not suggestions.

## 3. Global PublicChrome — one component only

Every public page uses the single global `SiteHeader` mounted from `app/layout.tsx`. Never create a page-local navbar/header.

Canonical closed chrome:

- `position: fixed`;
- `top: 6px` desktop / `5px` mobile;
- side inset `8px` desktop / `6px` mobile;
- `max-width: 1120px`;
- minimum height `66px` desktop / `64px` mobile;
- outer padding `7px 8px`;
- radius `999px`;
- border `rgba(60,60,67,.13)`;
- glass `rgba(248,248,246,.84)`;
- backdrop `blur(32px) saturate(170%)`;
- shadow `0 18px 50px rgba(15,17,20,.10)` plus subtle inset highlight.

Header controls:

- circular control `50×50px` desktop, `48×48px` mobile;
- border uses chrome line token;
- control surface `rgba(255,255,255,.86)`;
- press state `scale(.94)`;
- Iumrah functional icons always come from Cupertino Icons via `components/design/Symbol.tsx`.

Drawer:

- top offset `72px` desktop / `69px` mobile;
- width `min(620px, 100%)`;
- radius `28px` desktop / `26px` mobile;
- backdrop `blur(38px) saturate(170%)`;
- opening transform starts at `translateY(-14px) scale(.985)`;
- open transition `transform .46s cubic-bezier(.16,1,.3,1)`;
- opacity `.22s ease`;
- backdrop is `rgba(0,0,0,.22)`.

Do not replace this with a full-screen sheet, expanding page block, thick rectangular header or a custom panel on one page.

## 4. Typography

Use only the system Apple stack on public web:

`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", sans-serif`

Do not use SF Pro Rounded / ui-rounded on public Home or Flights.

Editorial scale:

- hero headline: `clamp(3.35rem, 8.2vw, 7.2rem)`;
- major section headline: `clamp(3rem, 7.2vw, 6.1rem)`;
- headline line-height: `.92`;
- headline tracking: `-.065em`;
- eyebrow/kicker: `12px`, weight `800`, tracking `.24em`, uppercase;
- large supporting copy: `clamp(1.06rem, 2.5vw, 1.42rem)`, line-height `1.55`, tracking `-.02em`.

On mobile, maintain editorial hierarchy. Reduce decoration/spacing before reducing heading weight.

## 5. Page skeleton

Public long-form pages follow the Auto Sale Umar cadence:

`global chrome → strong media/editorial scene → large editorial statement → real product inventory/rail → capability/story block → trust/service block → final CTA → complete footer`

Home and Flights must look related. Flights is not a separate app skin.

## 6. Alignment

The public v2 system is editorial, not universally centered.

- Major story headings default to left alignment.
- Supporting copy aligns to its heading.
- Product-card internals are left-aligned for scanning.
- Center alignment is reserved for a clearly intentional isolated state (empty state, compact modal confirmation, etc.).

Do not center every section by default.

## 7. Cards

Canonical product/storefront card:

- radius `30px`;
- border `rgba(60,60,67,.12)`;
- white surface;
- shadow `0 14px 42px rgba(0,0,0,.045)`;
- media ratio approximately `16/10`;
- body padding `15–16px`;
- image is dominant but information body stays compact;
- press state `scale(.985)`;
- desktop hover may rise by at most `2px`.

For Iumrah storefront cards, preserve all required product information:

- date range;
- airline logo(s);
- route scope and trip duration;
- outbound + return route;
- airline/flight numbers;
- outbound/return timing summary;
- selected hotel name(s);
- final package price per pilgrim;
- optional quiet group total;
- single action pill;
- generated-by-Iumrah state.

Never show the same primary package price twice in one card.

## 8. Pricing rule

Never expose raw component supplier prices to consumers.

Flight/Hotel storefront cards show server-authoritative complete package pricing. Supplier flight fare, nightly hotel cost, markup, margin and payment-fee internals remain hidden.

Daily storefront cache must contain fully computed package price and chosen hotel/flight data before a package is presented as ready.

## 9. Buttons

Text actions use pills, never oversized circular CTA buttons.

Canonical button:

- min-height `54px` (compact utility variants may use `44–48px`);
- horizontal padding `18–20px`;
- radius `999px`;
- weight `750–800`;
- press state `scale(.97)`.

Allowed primary styles:

- black pill / white text for principal product navigation;
- Iumrah orange only for a deliberate conversion action where orange emphasis is required;
- white/light pill on dark editorial surfaces.

A circle is only for an icon-only control such as header/menu/back/share, not a text CTA.

## 10. Icon system

All functional Iumrah web icons are Cupertino Icons through `Symbol.tsx`.

Forbidden for new public UI:

- Lucide;
- Material Icons;
- Heroicons;
- Font Awesome;
- page-local SVG paths;
- emoji used as UI icons.

The Auto Sale Umar repository is the geometry/interactions reference; its Lucide glyphs are not copied into Iumrah.

## 11. Horizontal rails

Use product rails for browse-first sections:

- `display:flex`;
- `overflow-x:auto`;
- scrollbar hidden;
- `scroll-snap-type:x mandatory` for cards;
- `scroll-snap-stop:always` where supported;
- gap approximately `14–16px`;
- card width around `clamp(300px, 31vw, 360px)` for storefront packages;
- full-bleed rail may extend to viewport edges while headings stay inside the 1120px container.

Home ready packages shows up to 10 cards but its total counter reflects the full storefront snapshot. `/flights` renders the full filtered snapshot.

## 12. Flights page

Canonical Flights hierarchy:

1. editorial kicker + large heading;
2. explanatory text and Configurator CTA;
3. one large utility/filter card;
4. detected departure airport as a selectable utility control;
5. From / To filters using the same surface/radius family;
6. count pill;
7. package inventory using the canonical storefront card;
8. empty state only when the actual returned package set is empty.

Do not duplicate page headings, price blocks, headers or CTA systems.

## 13. Home page

Canonical Home hierarchy:

1. large media hero below PublicChrome;
2. left-aligned editorial mission statement;
3. ready-package rail with live package cards;
4. product/capability rail;
5. private-Umrah hotel/experience split card;
6. dark Iumrah Care/trust block;
7. final conversion row;
8. restrained brand footer.

The real product (packages, hotels, routes, Care) is the visual subject. Avoid decorative generic feature grids when a real product object can be shown.

## 14. Motion

Canonical spring: `cubic-bezier(.16, 1, .3, 1)`.

- control press: `.20–.22s`;
- drawer open transform: `.46s`;
- drawer close transform: `.42s`;
- standard card press: `scale(.985)`;
- icon control press: `scale(.94)`.

Do not add unrelated easing curves per page.

## 15. Responsive contract

- Support real iPhone widths from 320px upward.
- Public page mobile gutter is `22px` (may reduce to `17px` at extremely narrow widths).
- Header controls reduce from 50 to 48px.
- Split cards collapse to one column.
- Two-column inventory collapses to one column.
- Rails retain horizontal browsing instead of shrinking cards until unreadable.
- No horizontal page overflow outside intentional rails.

## 16. Pre-ship checklist

Before shipping public UI, verify all answers are **yes**:

- Is the page using the one global `SiteHeader`?
- Does chrome match the fixed geometry above?
- Are all functional icons Cupertino `Symbol` icons?
- Does typography use the public editorial scale?
- Are product cards from the canonical family?
- Is the package price shown once as the primary price?
- Are text CTA buttons pills rather than giant circles?
- Are container width, gutters and section spacing token-driven?
- Does mobile retain clear card boundaries and readable typography?
- Does Flights look like a continuation of Home?
- Are supplier/component prices hidden?
- Does `git diff --check` pass?
- Does TypeScript/ESLint/build pass in CI before merge?

If any answer is no, the update is not ready.
