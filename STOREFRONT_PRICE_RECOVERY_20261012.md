# Iumrah Storefront price recovery — 2026-10-12

Source: user-provided `iumrah-web-main.zip` (archive commit `f12dad12492533c7f50b1e0512701d89d2615c9c`).

## Evidence and cause

Observed `GET /api/storefront/packages?mode=flight-first&origins=TAS` returned `cacheState=building`, `itemCount=0`, `totalItemCount=8`, `complete=false`, `nextRefreshCursor=0`, `items=[]`, while the separate published-flight endpoint returned flight options for TAS. This proves the filtered result is empty, not that the complete live inventory is empty. A flight option alone is not a priced Umrah package.

In the checked source, Flight First generation was driven by globally date-ordered batches of eight candidates. Valid packages from other origins could fill the first batch and leave TAS empty. The GET response for any non-empty partial cache hardcoded `nextRefreshCursor:0` and relied on browser-initiated POST to advance. iOS/Android GET clients could therefore remain empty without progress.

## Fix

1. Flight First engine version 5 invalidates old partial-cache generation (the public pricing/markup formula is untouched).
2. Deterministic round-robin ordering across departure cities means the first batch is not monopolized by one airport. TAS goes first, but SKD/FEG/etc. remain eligible.
3. Cloudflare D1 persists attempted candidate offsets, not the count of priced packages. Failures do not send the progress cursor back to zero. The SQL UPSERT uses `MAX` to prevent a slower writer decreasing progress.
4. When the cached catalogue is partial, GET serves existing prices and schedules the next bounded batch using Cloudflare `waitUntil`, so mobile clients do not require a browser to trigger all progress.
5. When no packages exist and all candidate routes have been attempted, the API now reports `STOREFRONT_NO_PRICED_PACKAGES` (or `STOREFRONT_NO_ELIGIBLE_FLIGHT_PAIRS` when there were no eligible routes) instead of incorrectly returning `building` indefinitely.
6. Aggregate logs show attempted, successfully priced and failed candidate counts per batch. Supplier airfare is not presented as a package price.

## Verification

- `node scripts/test-storefront-refresh.mjs` — 5 regression checks, using mocked Cloudflare/Next.js/D1 interactions.
- Tested SQL cursor UPSERT with SQLite, including out-of-order concurrent updates and engine-version reset.
- Syntax-only TypeScript transpilation passed for each edited TS file.
- Full `npm ci`, `next build`, Cloudflare D1 runtime and live provider calls are **not** verified in this environment, because the runtime cannot reach the network. The GitHub ZIP update workflow will run dependency installation, ESLint, TypeScript checking and Cloudflare build before applying the patch.

## Deployment and verification

Upload the single root-level `iumrah-update-storefront-price-recovery-20261012.zip` to the **web** repository's `main` branch (not iOS/Android). Wait until ZIP installer and Cloudflare deployment workflows succeed. Then inspect:

- `/api/storefront/packages?mode=flight-first&origins=TAS`
- `/api/storefront/packages?mode=flight-first` (global catalogue)
- `/api/storefront/packages?mode=hotel-first&origins=TAS` (Hotel First regression check)
- `/api/package/storefront/flights?origin=TAS` (published flights are independent)

Expected: when eligible pairs and successful package quotes exist, `items[]` should include `status=ready`, `pricePerPerson > 0` and `totalPackagePrice > 0`. While generation is incomplete, `nextRefreshCursor` should advance, and the D1 cache should retain previously published entries. If no valid supplier quote exists, a server fix cannot create a legitimate price: read Cloudflare console logs tagged `[storefront-cache] flight-first` for attempted/failed counts and investigate Package Engine/hotel policy.

## Scope

Only the public Flight First generation/caching mechanism is changed; Hotel First, price formulas, markups, signing, app code, and website layout are untouched.
