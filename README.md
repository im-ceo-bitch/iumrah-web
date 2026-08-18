# iumrah web

Production web application for building personal Umrah packages.

## Architecture

- Next.js 16 + React 19 + TypeScript
- OpenNext on Cloudflare Workers
- Tavily Search for public flight/hotel web research
- Gemini 3.7 Flash as a parser only — no Google Search grounding
- Deterministic server-side Package Engine for Economy / Comfort / Signature
- Four public languages: RU, UZ Latin, UZ Cyrillic, EN

## Search pipeline

`app/api/generate/route.ts` runs this server-side pipeline:

1. `lib/tavily.ts` performs four Basic Search requests: outbound flight, return flight, Makkah hotel, Madinah hotel.
2. `lib/gemini.ts` receives only the returned Tavily source excerpts and converts them to structured candidates.
3. Source URLs are never accepted from Gemini. Gemini returns Tavily source IDs; the server maps those IDs back to the original Tavily URLs.
4. Candidate prices are rejected unless the quoted amount is present in the referenced Tavily source excerpt.
5. `lib/package-engine.ts` owns stay splitting, normalization, ranking, service components, and final package arithmetic.

Gemini never controls package margins or final arithmetic.

## Free-mode configuration

Required server secret:

- `GEMINI_API_KEY`

Optional server secret:

- `TAVILY_API_KEY`

When `TAVILY_API_KEY` is absent, the search layer uses Tavily keyless mode so the project can be tested without adding a paid service. For a more stable free allowance, create a free Tavily key and add it as `TAVILY_API_KEY` in Cloudflare.

The application uses native `fetch()` for Tavily and Gemini; no additional npm SDK is required.

## Deployment

Production is deployed to `iumrah.app` through OpenNext + Cloudflare Workers. Root-level `iumrah-update*.zip` files are verified by GitHub Actions before they are committed and deployed.
