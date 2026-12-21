# iUmrah combined Worker — local review
The existing routeUz and OpenNext app run in the same Worker as a verified
Rust build. The adapter supplies a request-scoped in-process IUMRAH_BACKEND.fetch;
no service binding to itself, no network recursion. The web transport, direct API
routing, investor host isolation and native workers.dev endpoint are kept.
OpenNext gets only its public assets/release and the backend facade.

1. Obtain kepler-unified-handoff-<git-sha> from existing backend workflow after
   the complete quality gate (manual workflow input handoff_only=true). Do not run production changes.
2. In web repo: npm ci; npm run verify;
   npx opennextjs-cloudflare build --config wrangler.uz.jsonc.
3. node --test scripts/unified-review/*.test.mjs
4. node scripts/unified-review/prepare.mjs /path/to/extracted-handoff
5. npx wrangler deploy --dry-run --config wrangler.unified-review.json --outdir .unified-review/dry-run.
   HTTP testing: npx wrangler dev --local --config wrangler.unified-review.json
   with isolated local fixture schemas; test web Host headers on loopback.
   Never deploy this config remotely.

The source snapshots still report PRODUCTION_READY=false. This review layer
has no scheduled entry, Workflow class, production secrets, storage or domain
cutover. Do not publish until full Rust parity, original Telegram asset mapping,
hotel Workflow/scheduled handling, D1/R2 identities/secret compatibility,
web/API browser and iOS validation, canonical custom domains, and rollback
are separately verified. Existing production config/installer remain unchanged.

Installing this ZIP through the existing main-branch installer triggers the existing iumrah-web production deployment after checks. It does NOT activate the review-only entry or move domains. Verify the current source base and live IUMRAH_BACKEND service binding before uploading. Never deploy the generated review config remotely.
