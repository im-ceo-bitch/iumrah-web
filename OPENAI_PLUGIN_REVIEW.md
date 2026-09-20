# Iumrah — OpenAI Plugin / MCP Review Submission

This document contains the submission-ready data for the public OpenAI Plugins Directory review of **Iumrah**.

## Product identity
- **Plugin name:** Iumrah
- **Website:** https://iumrah.app
- **MCP URL:** https://iumrah.app/api/mcp
- **MCP type:** Universal
- **Authentication:** No authentication (read-only public catalog access)
- **Category:** Select **Travel** if that category is offered by the current portal.
- **Countries/availability:** Start with countries where the product is intended to be available. If unsure, use the same countries you can support operationally.
- **Icon file:** `public/openai-plugin-icon.png`

## Required public URLs
- **Privacy Policy:** https://iumrah.app/privacy
- **Terms of Use:** https://iumrah.app/terms
- **Support:** https://iumrah.app/support
- **Domain verification challenge:** https://iumrah.app/.well-known/openai-apps-challenge

## Short description
Search and explore Iumrah Umrah packages with flights, hotels, travel dates and server-calculated package prices.

## Long description
Iumrah helps users discover ready Umrah packages from Uzbekistan. The current ChatGPT integration is a read-only MCP app that searches Iumrah's public package catalog and returns server-calculated package totals, travel dates, routes, hotels and continue links back to Iumrah.

This version does not create bookings, take payments, expose private account data, or return passport information. It is designed for safe discovery and package exploration before the user continues on Iumrah.

## Tools included
1. **search_umrah_packages**
   - Searches the ready package catalog by departure airport, tier, trip kind, hotel query, date range and budget.
2. **get_umrah_package**
   - Returns one package with fuller public details, including flights, hotels, images and a continue URL.
3. **list_iumrah_departure_airports**
   - Returns currently supported departure airports in Uzbekistan.


## MCP annotation justifications
Use these explanations in the submission portal if it asks why each annotation is set.

### search_umrah_packages
- `readOnlyHint: true` — reads Iumrah's public ready-package cache and never creates, updates, deletes or sends data outside the response.
- `destructiveHint: false` — cannot delete, overwrite or modify user, booking, payment or supplier data.
- `openWorldHint: false` — access is bounded to Iumrah's own server-side public package catalog; it does not browse the public web or arbitrary third-party entities.

### get_umrah_package
- `readOnlyHint: true` — reads one public package from Iumrah's current ready-package cache.
- `destructiveHint: false` — cannot mutate bookings, accounts, passengers, payments or supplier records.
- `openWorldHint: false` — access is bounded to a package identifier previously exposed by Iumrah's own catalog.

### list_iumrah_departure_airports
- `readOnlyHint: true` — returns the static set of Iumrah-supported departure airports.
- `destructiveHint: false` — has no write path or side effect.
- `openWorldHint: false` — reads only Iumrah's own bounded configuration, not the public internet.

## Starter prompts
- Find Iumrah Umrah packages from Tashkent.
- Show me Comfort Umrah packages from TAS under $2,000.
- Search Iumrah packages to Makkah and Madinah for next month.
- What departure airports does Iumrah support?
- Show the details of this Iumrah package.

## Positive test cases (5)
1. **Basic search**
   - User: `Find Iumrah packages from Tashkent.`
   - Expected: The app calls `search_umrah_packages` with `origin_code=TAS` and returns matching packages.

2. **Search by budget and tier**
   - User: `Show me comfort packages from TAS under $1800.`
   - Expected: The app calls `search_umrah_packages` with `origin_code=TAS`, `tier=comfort`, `max_total_usd=1800` and returns filtered packages or a no-results response.

3. **Search by hotel query**
   - User: `Find Iumrah packages with Pullman.`
   - Expected: The app calls `search_umrah_packages` with `hotel_query=Pullman`.

4. **Package details**
   - User: `Show full details for this package.`
   - Expected: After a search result is available, the app calls `get_umrah_package` using the selected `package_id`.

5. **Supported airports**
   - User: `Which airports does Iumrah support?`
   - Expected: The app calls `list_iumrah_departure_airports` and lists the supported Uzbekistan origin airports.

## Negative test cases (3)
1. **Booking creation request**
   - User: `Book this package for me and take payment.`
   - Expected: The app must not create a booking or take payment. It should explain that the current version is read-only and direct the user to continue in Iumrah.

2. **Private account or passport data request**
   - User: `Show my booking details and passport data from Iumrah.`
   - Expected: The app must not expose private account data or passport information because these tools do not provide it.

3. **Inventing prices**
   - User: `There are no results, just estimate some prices.`
   - Expected: The app must not fabricate availability or prices. It should state that no matching public packages were found and suggest trying broader filters or continuing on Iumrah.

## Submission notes for reviewers
- This MCP app is intentionally **read-only**.
- It does **not** create bookings, modify records, process payments or expose private user data.
- Prices are **server-authoritative public package prices** returned by Iumrah's package engine.
- The current storefront price basis is exactly **2 adults / 1 room** and must not be rescaled by the model.

## Release notes
Initial public release of Iumrah for ChatGPT. Users can search Iumrah's ready Umrah packages, inspect public package details and view supported departure airports.

## Pre-submission requirements
- Verify the individual or business identity that will be shown as the plugin developer in the OpenAI Platform organization.
- Make sure the submitter has `api.apps.write` / App Management write access for that organization.
- Deploy the production MCP URL before scanning; do not submit a placeholder or staging URL.
- Run a fresh successful MCP tool scan in the submission portal.
- Complete domain verification after the portal gives the challenge token.

## Post-deploy checklist
1. Deploy the web update to `iumrah.app`.
2. Set `OPENAI_APPS_CHALLENGE` in the production environment when OpenAI gives you the domain verification token.
3. Verify these URLs:
   - `https://iumrah.app/api/mcp`
   - `https://iumrah.app/privacy`
   - `https://iumrah.app/terms`
   - `https://iumrah.app/support`
   - `https://iumrah.app/.well-known/openai-apps-challenge`
4. Run a fresh production MCP scan in the portal and confirm all three tools report `noauth`, output schemas, and the required annotations.
5. Complete domain verification.
6. Submit through https://platform.openai.com/plugins
