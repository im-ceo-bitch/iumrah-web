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

## Iumrah public UI contract — v9 (authoritative)

This section supersedes older Home v4/v5/v6 notes. The public product has one enforced visual grammar.

- `components/platform/PlatformMediaNav.tsx` is the sole owner of the shared 50dvh six-video rail, sound control and three-way `Iumrah Platform / Flights / Hotels` switcher. Home, Flights and Hotels must consume it; page-local copies are forbidden.
- All functional public icons use the self-contained `components/design/Symbol.tsx` Cupertino/SF-style vector set. Remote icon fonts, page-local SVG icons and third-party icon packages are forbidden because they can render missing-glyph squares on Safari.
- Public filters are fixed at 60px desktop / 56px mobile. Canonical text-field and choice icons are circular and token-sized. Cards/panels are flat by default; the public card/panel elevation tokens resolve to `none`.
- Typography is a frozen finite scale. Arbitrary `clamp()` values are blocked by Design Guard just like arbitrary raw font sizes.
- Radii, header geometry, form geometry, shared list rows and platform navigation are selector-locked in `design/public-ui-policy.json`. A page cannot substitute another approved radius token to change a canonical circle or control shape.
- `/products/configurator` follows the native iOS `IumrahBackendSystemPresentationView` geometry: 20px mobile side gutters, 38px title, 420px network stage, 50px circular module nodes, 3 metric cards, 58px module rows and 30px system cards.
- Hotels remain server-priced full Iumrah packages. The client must never calculate or expose a standalone supplier hotel rate.

The six approved media assets are `story-01.mp4` through `story-06.mp4`. Video starts muted for autoplay reliability; the 44×44 circular Cupertino speaker control is the only sound toggle.
