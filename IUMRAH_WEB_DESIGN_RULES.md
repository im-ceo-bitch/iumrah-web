# Iumrah Public Web Design Contract

Status: **MANDATORY**
Version: **2026-09-16 / Public UI v5 — HARD GATE**
Priority: **highest public-UI rule in this repository; enforced by build**
Scope: Home, Flights, Package Detail, Configurator, Care, Product Stories, About and every future public Iumrah web surface.

This contract exists to prevent page-by-page design improvisation. The visual system is derived from the public Auto Sale Umar website/repository geometry and interaction model, translated to Iumrah content and Cupertino icons. Public pages must feel like one product.

## 0. Enforcement — this is executable policy

This document is a visual reference. The previous `scripts/design-guard.mjs` build gate has been removed; `design/public-ui-policy.json` is retained as non-blocking reference data.

- `npm run lint`, `npm run build` and `npm run deploy` run the Design Guard first through npm pre-scripts.
- A new public route must be registered in `design/public-ui-policy.json` before it can build.
- Every new component/page stylesheet is strict by default, regardless of folder name. Existing legacy CSS is a finite explicit allowlist; new legacy files are forbidden.
- Strict public CSS cannot introduce raw card radii or raw elevation values. Use semantic `--public-radius-*` and `--public-shadow-*` tokens. `box-shadow: none` is the only raw elevation value allowed and is mandatory for flat Home content cards.
- Product code cannot create raw `<select>` / `<input>` / `<textarea>` controls outside canonical field primitives and the finite named legacy debt. Use canonical public UI primitives.
- Third-party icon libraries and inline SVG UI icons are blocked. Cupertino `Symbol` is the only functional icon system.
- Product pages cannot import the old `components/design-system` showcase layer.
- There is exactly one global `SiteHeader`, mounted by `app/layout.tsx`.
- Do not weaken, disable, bypass, rename or delete the guard to make a design compile. Change the design to comply with the contract instead.

Canonical public primitives live in `components/public-ui/`. Use them for buttons, compact filters, airport/choice controls, count pills and list groups/rows before creating any new visual control.

## 1. Sources of truth

Implementation order:

1. `design/public-ui-policy.json` (reference inventory; not a build gate).
2. `app/design-system.css` public tokens.
3. `components/public-ui/` canonical controls and list primitives.
4. `components/site/SiteHeader.tsx` + `SiteHeader.module.css` for global chrome.
5. This document.
6. Existing feature CSS only when it does not conflict with items 1–5.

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
- radius `28px` at every breakpoint;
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

1. borderless six-video story rail at exactly `50dvh`;
2. `Iumrah Platform / Flights / Hotels` switch;
3. `Who Iumrah is for` audience rail;
4. `Iumrah Services` rail;
5. Configurator + Iumrah Care build rail;
6. two interactive `Our products` cards, matching the native-app product language and motion;
7. trust / connected-trip marketing blocks;
8. personal-Umrah FAQ;
9. About-project card;
10. production black footer with App Store action.

Home content surfaces are **flat**: `platformTabs`, audience cards, service cards, build cards, product cards, marketing cards, FAQ group and About card use `box-shadow: none`. Depth comes from border, surface contrast, media and motion. The global PublicChrome remains elevated.

The real product (packages, services, routes, Care) is the visual subject. Avoid decorative generic feature grids when a real product object can be shown.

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

## 15. Definition of done — public UI

A public UI change is not complete when it merely looks acceptable in one screenshot. It is complete only when all of these are true:

- the route is registered in `design/public-ui-policy.json`;
- no new local header, icon library, inline SVG, raw radius or raw shadow exists;
- filters/buttons/list rows use canonical `components/public-ui/` primitives where a primitive exists;
- functional icon containers are circular when the canonical component says circle;
- filter height remains `64px` desktop / `60px` mobile;
- header controls remain `50px` desktop / `48px` mobile;
- public card/list/control radii come from the frozen semantic radius scale;
- typography is from the frozen public type scale/system stack;
- lint, TypeScript and production build pass;
- lint, TypeScript, Next production build and OpenNext/Cloudflare build pass when the environment can install dependencies.

If a proposed design needs a new primitive, add it to the shared system first, document it here, lock its geometry in policy/guard, then consume it from pages. A page must never be the first place where a new design language appears.

## Home page composition contract — v4

The public `/` route has a frozen composition. Future agents must preserve this order and must not replace it with a generic marketing landing page:

1. Global `SiteHeader` from `app/layout.tsx`. No page-local header.
2. Borderless full-bleed native-story video rail. Exactly six approved home videos, `height: 50dvh`; no card frame, no side radius.
3. Three-way platform switch directly under video: `Iumrah Platform` (`/`), `Flights` (`/flights`) and `Hotels` (`/hotels`).
4. `Who Iumrah is for` / audience rail using the three approved native-app cards. Audience icon containers are circular even though the original native card used rounded squares; public-web Cupertino geometry wins.
5. `Iumrah Services` rail using native-app imagery and copy for Transfer, Ziyarat, eSIM, Flights and Care.
6. `Build your Umrah` rail: black Configurator card + white Iumrah Care request card, both using the native app imagery and the canonical `34px` public large-card token.
7. `Our products` rail: two dark product cards. These may remain non-interactive placeholders until their web products ship.
8. Footer.

### Frozen Home geometry

`components/home/HomePage.module.css` is part of `canonicalCssRules` in `design/public-ui-policy.json`. Visual QA should catch unintended drift such as turning the video into a rounded card, making audience icons non-circular, or changing core Home card geometry unintentionally. All Home icons use `components/design/Symbol.tsx`; no SVG/icon package exceptions.
## Iumrah Home v6 — carousel media contract

- The Home hero carousel uses exactly six approved iOS-origin story videos: `story-01.mp4` through `story-06.mp4`.
- The carousel starts muted so browser autoplay remains reliable; the only audio control is the canonical circular Cupertino speaker button over the video stage.
- The sound control is 44×44, circular, shadowless, glass-backed, and must use `Symbol` (`speaker` / `speakerSlash`).
- Removing a registered story asset or changing the sound-control geometry should be reviewed visually and through normal build checks.
## Public UI v10 — global Cupertino icon and shared media contract

- `components/design/Symbol.tsx` is the **only** owner of functional public-web icons. It uses self-contained vector geometry so Safari/Chrome never depend on a private-use icon font.
- Prefer robust vector icons and avoid fragile private-use glyphs. Cupertino-compatible or third-party icon sources may be used when the requested design calls for them and browser rendering is verified.
- Account fields use semantic symbols (`envelope`, `lock`, `numberCircle`, `person`) and Apple actions use the vector `apple` symbol; never use the `` text glyph.
- Privacy and Refund use canonical `SymbolName` values; do not use Unicode glyphs such as `⌾`, `◉`, `✈`, `◆`, `♥`, `↶` or `↗`.
- Home, Flights and Hotels must render the single shared `PlatformMediaNav`. It owns the same six-video carousel, 44×44 circular sound control and the three-way `Iumrah Platform / Flights / Hotels` switch. Page-local clones are forbidden.
- Any new public icon is added to `Symbol.tsx` first, documented in the contract if it changes semantics, and then consumed by pages. A page must never invent its own icon source.

## Public UI v10.2 — Cupertino-only legacy surface migration

- Booking, Generator and Support are the first legacy application surfaces promoted to the strict Cupertino-only icon contract.
- Functional state, navigation, close, route, rating and status pictograms on those surfaces must be rendered by `components/design/Symbol.tsx`. Text glyphs such as star/check/cross/arrow characters must not be used as substitute icons.
- CSS generated-content icons are forbidden on migrated public surfaces. A visual checkmark, warning or arrow must be a semantic `Symbol`.
- `design/public-ui-policy.json` is a reference inventory only. It does not decide whether a build may proceed.
- Close actions use `close`, back actions use `arrowLeft`, failed message state uses `exclamationCircle`, and route direction uses `arrowRight`.

## Booking created · native iOS parity (2026-11-14)

Both guest checkout paths use `BookingCreatedExperience`. The iOS booking-created screen is the source of truth for this deliberately scoped post-checkout exception: 24px black card, 108px original spectral dome (18 rings, 4.6s cycle), 20px information panels, rounded system title and 64px animated confirmation seal. The native card's 0/6/12px black shadow is represented by a scoped semantic token. The seal is a decorative transition, not an interactive icon; functional controls continue to use `Symbol` and `PublicButton`. Clock and refresh symbols are canonical Cupertino-compatible vectors. Keep the shared header and the existing guest authorization/Telegram consent flows. No green success badge, blue Telegram card or marketing takeover on the confirmation screen. The cross-device App Store handoff belongs in saved booking details. Browser confirmation audio must use the original bundled WAV and user-gesture activation; no autoplay workaround that bypasses browser settings. The customer 30-minute estimate is distinct from backend SLA/payment deadlines.
