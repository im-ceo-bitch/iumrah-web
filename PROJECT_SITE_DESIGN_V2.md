# iumrah Project — Design Architecture 2.0

Scope: only the standalone investor experience hosted on iumrahproject.com.
This update assumes the cumulative 01–08 project-site release is already
installed. It deliberately leaves the booking application, domains, routing,
Worker configuration, dependencies, deployment scripts, models and private
investor export unchanged.

## Visual direction
Original iumrah editorial system, informed by the supplied Tripsy video as a
quality reference (generous whitespace, product-first narrative, floating
navigation and contrasting footer). It does not reproduce Tripsy's interface
or assets. iumrah's own marks, neutral white/ink, restrained forest accent,
and real pilgrimage photography are used.

- Sticky inset header, native details menus, keyboard and focus affordances.
- Hero shows the founder-provided screenshot of iumrah.app, cropped visually
  to omit browser chrome; the screenshot is labeled in all three languages.
  Existing project photographs and brand artwork illustrate flights, hotels
  and ziyarat. No hypothetical native app screen or agency screenshot is
  represented as real.
- Distinct full-width editorial chapters, large titles, minimal nested frames,
  readable diagrams and more direct links to the founder.
- Mobile model controls mirror the canonical rendered results in a sticky
  summary (not a separate calculation). The detailed results and announcements
  are unchanged. All input scenarios remain local and read-only.
- The footer contains the existing platform carousel and a dark link area.

## Domain safety
All layout, style, browser code and localized copy are under project-site.
Media is served via the existing explicit project allowlist. Existing public
assets are reused byte for byte; the only addition is a screenshot
under public/iumrah/project-showcase. No existing booking files or assets are
replaced. No automatic messages, payments, submissions, tracking, or booking
API calls have been added.

## Validation
Run these after applying the patch:

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- `npx opennextjs-cloudflare build`
- `node scripts/test-project-design-v2.mjs`
- `npx wrangler deploy --config wrangler.uz.jsonc --dry-run --outdir /tmp/iumrah-design-v2-worker`
- `node scripts/test-project-production.mjs /tmp/iumrah-design-v2-worker`

The final public deployment is performed by the repository owner's usual
GitHub Actions process. No real Cloudflare deploy is performed by this patch.
