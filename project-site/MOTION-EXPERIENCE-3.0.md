# iumrah Project — Motion Experience 3.0

Scope: successful project homepage responses (`/`, `/ru`, `/ar`) on iumrahproject.com only. The existing 2.0 investor page, product assets, verified claims, section identifiers, business calculations, forms/controls, platform links and contact destinations are preserved. No routing, Worker configuration, shared booking UI, API or dependency change.

The two supplied videos are quality references for scroll-paced storytelling and procedural motion, not reproduced designs. The original investor hero uses a warm graphite/emerald palette, real WebGL 3D point geometry, inclined orbital belts, accessible pause/resume and a static CSS fallback. It is an abstract visual, not a map or live network visualization.

Performance/accessibility: bounded framebuffer and particle budget, pause outside the viewport and when the document is hidden, reduced-motion support, native pointer events without blocking touch scrolling, progressive content animations, and static content if JavaScript or WebGL is unavailable. Frame rate on physical devices has not been measured. Existing content remains accessible without JavaScript; calculator enhancement follows the pre-existing contract.

## Checks
Run:
- `node project-site/motion-experience.test.mjs` (HTML assertions and mocked WebGL lifecycle; not shader or GPU verification)
- `node scripts/test-project-routing.mjs`
- `node scripts/test-project-design-v2.mjs`
- `node scripts/test-project-package.mjs`
- `node scripts/test-project-agency.mjs`
- `node scripts/test-project-finance.mjs`
- `node scripts/test-project-founder.mjs`
- `node scripts/test-iumrah-routing.mjs`
- `node scripts/test-iumrah-uz-edge.mjs`
- `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npx opennextjs-cloudflare build`

The nine dependency-free checks passed in the supplied snapshot. The repository-wide checks require npm dependencies that were unavailable in the local cache; full build and visual/GPU verification remain pending. Local Chromium was missing its actual executable. Do not claim 60 FPS or production validation until confirmed.

Visual acceptance: test the 3 locales on narrow iPhone Safari and desktop Safari/Chromium. Confirm animation renders, pause/resume works, reduced motion shows a static visual, headline/buttons do not clip, no horizontal page overflow, locale menus/section links work, and all calculators still update. Verify other domains remain visually unchanged. No deployment was performed.
