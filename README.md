# iumrah web

Production web application for building personal Umrah packages.

## Architecture

- Next.js 16 + React 19 + TypeScript
- OpenNext on Cloudflare Workers
- Tavily Search for public flight/hotel web research
- Gemini 3.7 Flash as a parser only — no Google Search grounding
- Deterministic Package Engine for Economy / Comfort / Signature
- Guaranteed planning-estimate fallback when live research is unavailable
- Four public languages: RU, UZ Latin, UZ Cyrillic, EN

## Generation pipeline

`POST /api/generate` always tries to return a usable journey for valid trip input.

1. When both `TAVILY_API_KEY` and `GEMINI_API_KEY` are configured, Tavily performs four Basic Search requests: outbound flight, return flight, Makkah hotel and Madinah hotel.
2. Gemini receives only Tavily excerpts and converts them into structured candidates. Gemini does not use Google Search grounding.
3. Source URLs are accepted only from Tavily. Candidate prices are rejected unless the amount is present in the referenced search excerpt.
4. If public search, Gemini parsing, quota, timeout, or evidence validation is unavailable, `lib/estimate-catalog.ts` creates a clearly labelled planning catalog instead of returning a dead-end "no prices" error.
5. `lib/package-engine.ts` then builds Economy / Comfort / Signature and owns all package arithmetic.

## Free configuration

For live public-search prices, add both server secrets:

- `GEMINI_API_KEY`
- `TAVILY_API_KEY`

Tavily requires an API key. Its free developer allowance can be used without paid Google Search grounding. If the Tavily key is not configured, iumrah still generates an **estimate** package so the product flow remains testable.

No Tavily or Gemini npm SDK is required; the server uses native `fetch()`.

## UI

The main iumrah journey card keeps the previous iumrah visual language. Date and traveler editing open as full-screen mobile travel portals with a custom calendar, flexibility controls, steppers, safe-area handling, and sticky actions.

## Deployment

Production is deployed to `iumrah.app` through OpenNext + Cloudflare Workers. Root-level `iumrah-update*.zip` files are verified by GitHub Actions before application.
