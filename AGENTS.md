<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version may contain APIs, conventions or structure that differ from training data. Read the relevant guide in `node_modules/next/dist/docs/` when available and heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Iumrah public UI contract — mandatory

Before changing Home, Flights, package detail, Configurator, Care or any public Iumrah surface, read `IUMRAH_WEB_DESIGN_RULES.md`, `design/public-ui-policy.json`, `app/design-system.css`, and the canonical components in `components/public-ui/`.

The public design system is not page-local. It is derived from the Auto Sale Umar public UI geometry and interaction model and is implemented through shared tokens/components.

Hard enforcement rules:

- Run `npm run design:check` before and after every public UI change. A failing Design Guard means the change is invalid.
- Never bypass the guard, add a new legacy exemption, or weaken an allowed scale just to make a page pass. Migrate the page/control instead.
- New routes must be registered in `design/public-ui-policy.json`. Every new component/page stylesheet is strict by default, even in a newly created folder.
- Do not build raw public form controls or page-local button/card systems when `components/public-ui/` or `components/ui/` already provides the primitive.
- Radii/elevation on strict public CSS must be semantic public tokens; do not add arbitrary numeric radius or shadow values.


- one global `SiteHeader` mounted from `app/layout.tsx`; never add a page-local public navbar;
- public max-width/gutters/radii/motion/typography come from the public design tokens;
- all functional icons use `components/design/Symbol.tsx` (Cupertino Icons only);
- text CTAs are pills; circles are icon-only controls;
- storefront cards use the canonical package card family and never duplicate the primary package price;
- consumer flight/hotel cards show server-authoritative complete package pricing, never raw supplier component prices;
- Home ready-packages is a horizontal rail; Flights is the full package inventory surface;
- do not add SF Pro Rounded/ui-rounded to Home or Flights;
- do not invent new card/button/header patterns without first adding them to the design contract.

Before producing an update ZIP, apply it to an up-to-date repository copy and run the complete available preflight: ZIP-root validation, `git diff --check`, ESLint, TypeScript, Next production build and OpenNext/Cloudflare build when dependencies/network allow. Do not call an archive production-ready if a required check failed.

## Home page composition contract — v5

The public `/` route has a frozen composition. Future agents must preserve this order and must not replace it with a generic marketing landing page:

1. Global `SiteHeader` from `app/layout.tsx`. No page-local header.
2. Borderless full-bleed native-story video rail. Exactly six approved home videos, `height: 50dvh`; no card frame, no side radius.
3. Three-way platform switch directly under video: `Iumrah Platform` (`/`), `Flights` (`/flights`) and `Hotels` (`/hotels`).
4. `Who Iumrah is for` audience rail with three approved native-app cards and circular Cupertino icon containers.
5. `Iumrah Services` rail using native-app imagery and copy for Transfer, Ziyarat, eSIM, Flights and Care.
6. `Build your Umrah` rail: Configurator + Iumrah Care cards.
7. `Our products` rail: interactive Configurator and Advisor cards. Their native-app motion language is part of the product identity; `/products/configurator` and `/products/advisor` are registered public routes.
8. Confidence / philosophy / connected-trip marketing surfaces.
9. Personal-Umrah FAQ.
10. About-project card linking to `/about`.
11. Shared production `MarketingFooter` with the App Store action.

### Frozen Home geometry

Home content cards are flat: no drop shadows. `box-shadow: none` is canonical for the platform switch and Home audience/service/build/product cards; borders, surfaces and media create separation. The only intentionally elevated Home chrome is the global `SiteHeader`. `components/home/HomePage.module.css` is part of `canonicalCssRules` in `design/public-ui-policy.json`. All Home icons use `components/design/Symbol.tsx`; no SVG/icon package exceptions.
## Iumrah Home v6 — carousel media contract

- The Home hero carousel uses exactly six approved iOS-origin story videos: `story-01.mp4` through `story-06.mp4`.
- The carousel starts muted so browser autoplay remains reliable; the only audio control is the canonical circular Cupertino speaker button over the video stage.
- The sound control is 44×44, circular, shadowless, glass-backed, and must use `Symbol` (`speaker` / `speakerSlash`).
- Removing a registered story asset or changing the sound-control geometry must block `design:check`.
## Public UI v10 — global Cupertino icon and shared media contract

- `components/design/Symbol.tsx` is the **only** owner of functional public-web icons. It uses self-contained vector geometry so Safari/Chrome never depend on a private-use icon font.
- Private-use-area glyphs (`U+E000–U+F8FF`), text-symbol icon maps, remote Cupertino icon fonts, inline page SVG icons and third-party icon libraries are forbidden. `npm run design:check` must block them.
- Account fields use semantic symbols (`envelope`, `lock`, `numberCircle`, `person`) and Apple actions use the vector `apple` symbol; never use the `` text glyph.
- Privacy and Refund use canonical `SymbolName` values; do not use Unicode glyphs such as `⌾`, `◉`, `✈`, `◆`, `♥`, `↶` or `↗`.
- Home, Flights and Hotels must render the single shared `PlatformMediaNav`. It owns the same six-video carousel, 44×44 circular sound control and the three-way `Iumrah Platform / Flights / Hotels` switch. Page-local clones are forbidden.
- Any new public icon is added to `Symbol.tsx` first, documented in the contract if it changes semantics, and then consumed by pages. A page must never invent its own icon source.
