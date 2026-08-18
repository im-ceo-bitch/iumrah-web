# iumrah web

Production web application for building personal Umrah packages.

## Architecture

- Next.js 16 + React 19 + TypeScript
- OpenNext on Cloudflare Workers
- Gemini 2.5 Flash + Google Search grounding for public flight/hotel research
- Deterministic server-side Package Engine for Economy / Comfort / Signature
- Four public languages: RU, UZ Latin, UZ Cyrillic, EN

## Separation of responsibilities

`lib/gemini.ts` only researches public candidates and source evidence. It does not calculate package totals, margins, or ranking.

`lib/package-engine.ts` owns stay splitting, normalization, ranking, service components, and final package arithmetic.

`app/api/generate/route.ts` is the server boundary. `GEMINI_API_KEY` is read only from Cloudflare secrets / server environment.

## Deployment

Production is deployed to `iumrah.app` through OpenNext + Cloudflare Workers. Root-level `iumrah-update*.zip` files are verified by GitHub Actions before they are committed and deployed.
