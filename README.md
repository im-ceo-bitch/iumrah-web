# iumrah web

Production web application for automatically building complete Umrah journeys.

## Architecture

- Next.js 16 + React 19 + TypeScript
- OpenNext on Cloudflare Workers
- Tavily Search for public flight/hotel research
- Gemini 3.7 Flash for evidence parsing and normalized structured candidates
- Deterministic server-side Pricing Engine for Economy / Standard / Comfort / Luxury
- Four public languages: RU, UZ Latin, UZ Cyrillic, EN

## Separation of responsibilities

`lib/tavily.ts` searches public travel pages.

`lib/gemini.ts` only parses Tavily evidence into normalized flight/hotel candidates. It does not calculate markup, profit, shared-cost savings, or package totals.

`lib/pricing/config.ts` is the centralized commercial configuration. Current v1 defaults:

- package markup: 50% on total internal cost
- payment fee: 2% of the final charged amount
- visa: USD 120 per traveller
- meals/day: Economy 15, Standard 15, Comfort 50, Luxury 200
- Makkah Ziyarat: USD 100 per group
- Madinah Ziyarat: USD 100 per group
- accompaniment with Madinah: USD 300 per group
- transfer: Sedan capacity 3; USD 300 with Madinah / USD 200 Makkah-only
- eSIM: optional/on request, disabled by default in this version
- iumrah Care 24/7: included by default

`lib/pricing/pricing-engine.ts` is the only source of truth for commercial arithmetic. It calculates shared/per-traveller/per-room/per-vehicle costs, markup, payment fee, group savings, room configuration, vehicle configuration and 1/2/3/4-adult previews.

`lib/package-engine.ts` selects the recommended normalized flight/hotel combination for each package tier and asks the Pricing Engine for the public quote.

`app/api/generate/route.ts` performs the initial public search and package generation.

`app/api/reprice/route.ts` recalculates the same journey without running Tavily/Gemini again when the user changes traveller count, hotel, flight or optional service blocks.

## Public pricing policy

The public UI shows the complete journey price and what is included. It must not show internal purchase-cost breakdowns for flights, hotels, visa, transfer, guide, Ziyarat, meals or other components.

Alternative flight/hotel modals show the resulting **whole-package price** after selection, not the internal component price.

## Deployment

Production is deployed to `iumrah.app` through OpenNext + Cloudflare Workers. Root-level `iumrah-update*.zip` files are verified by GitHub Actions before they are committed and deployed.

## iumrah Full Package Builder v1

This version adds the production-oriented package flow:

- local commercial-airport autocomplete from `data/airports.json` (no airport API in the critical path);
- four-step Package Builder: trip basics, services, stay preferences, review;
- Economy / Standard / Comfort / Luxury package generation;
- cabin preference (Economy / Business);
- Makkah-only or Makkah + Madinah with JED/MED arrival order;
- fullscreen generation experience using:
  - `public/media/iumrah-generator-search.mp4`
  - `public/media/iumrah-generator-ready.mp4`
- real search remains Tavily -> Gemini -> normalized catalog -> central Pricing Engine;
- flight/hotel alternatives are selected in modal lists and reprice the whole journey;
- shared-cost previews and group savings;
- local Booking journey timeline foundation;
- four-tab floating navigation: Home / Build / Booking / Support;
- Support is human-first. There is no AI Helper in this version.

### Airport data

The local dataset is derived from OurAirports and filtered to IATA-coded airports with scheduled commercial service. The UI saves an airport selection/IATA code rather than accepting arbitrary free text as a valid origin.

### Support backend

The Support UI is prepared for a later 1-to-1 operator chat. The live transport/storage backend is intentionally not faked in this release; it can be attached later with Cloudflare D1 + Durable Objects without changing the public support UI.
