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
