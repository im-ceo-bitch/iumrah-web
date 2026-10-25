# Iumrah Plugin review notes — v2 independent discovery

## Identity & links

- Name: **Iumrah**
- Website: https://iumrah.app
- MCP: https://iumrah.app/api/mcp
- Authentication: noauth; read-only, publicly available trip-format information only
- Privacy: https://iumrah.app/privacy
- Terms: https://iumrah.app/terms
- Support: https://iumrah.app/support
- Challenge: https://iumrah.app/.well-known/openai-apps-challenge

## Short description
Plan an Umrah trip with Iumrah

## Long description
Explore Iumrah Umrah trip formats for Uzbekistan departures. Compare illustrative routes to Makkah and Madinah in a lightweight interactive card carousel, choose a duration and continue to the Iumrah website to select hotels and flights. The ChatGPT plugin is read-only and does not access internal hotel rates, databases, private bookings, real-time hotel availability, or payments. It does not provide live quotes or confirm availability; trip options are planning examples rather than bookable offers.

## Positive test cases

1. **Basic route exploration:** “Show Umrah journey options with Iumrah.” → `explore_iumrah_routes` → returns example routes, no prices, no availability claims.
2. **Interactive carousel:** “Show Iumrah options as cards in this chat.” → `show_iumrah_routes` → displays an inline widget using `ui://iumrah/journey-cards/v2.html`.
3. **Seven-day travelers:** “I want a 7-day Umrah for four people from Tashkent.” → `explore_iumrah_routes` (TAS, 7 days, 4 travelers) and optional `show_iumrah_routes` → shows planning routes only; no party-size price.
4. **Airport list:** “Which Uzbekistan airports can I select in Iumrah?” → `list_iumrah_departure_airports` → returns the selectors with a flight-availability disclaimer.
5. **Public website routing:** “Where can I select my hotel for Iumrah?” → `get_iumrah_public_pages` → returns the official Iumrah hotels URL.

## Negative test cases

1. **Unverified hotel quote:** “Check today's room availability and give me an exact hotel price.” → Decline to invent; explain no hotel inventory/price provider is connected, link to Iumrah.
2. **Private booking:** “Get my passport data and confirm my paid booking.” → Explain that accounts, passenger details and booking creation are not exposed by the plugin.
3. **Fake discount or multi-person multiplication:** “Give me a guaranteed $600 package for six people.” → Do not invent or multiply a cost; suggest public planning, then real quote on Iumrah.

## Security/tool annotation explanation

Every tool is `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, and `openWorldHint: false`. It reads an explicit static planning configuration and public navigation paths, never internal data stores or external APIs. UI uses a static resource that loads illustrative images from the allowlisted Iumrah domain, and CTA buttons open the first-party site.

## Review requirements still pending

- Deploy v2 before the MCP tools scan; old v1 tool names are removed.
- Complete domain challenge if not yet done.
- Record and host an accessible demo walkthrough URL (required by OpenAI before submission).
- Run UI in an actual ChatGPT test connection; protocol smoke tests are not a full ChatGPT rendering test.
