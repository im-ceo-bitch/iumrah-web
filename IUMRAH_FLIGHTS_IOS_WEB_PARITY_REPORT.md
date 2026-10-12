# iumrah Flights — iOS → Web parity update, 12 October 2026

## Sources and scope

- Source of UI/behavior: `kepler-ios-main.zip` / `Sources/Views/Flights/IumrahFlightDiscoveryView.swift` and its `FlightDiscoveryOfferDetailView`, `FlightDiscoveryMonthGrid`, `FlightDiscoveryPriceGraphSheet`, `FlightDiscoveryTicketCard`.
- Sources of exact flight/data rules: `Sources/Services/AviasalesFlightDiscoveryService.swift`, `Sources/Services/FlightDiscoveryVerifiedSegment.swift`, and `Sources/FlightEngine/FlightReferenceCatalog.swift`.
- Target: `iumrah-web-main 2.zip`, with the previously issued 2026-10-12 final localization patch **incorporated**. Do not install the earlier language ZIP separately.

## Included flight behavior / fixes

- Existing global and curated search, origin/destination pickers, one-way / return, Umrah itinerary scope, two-month calendar, travelers, airlines / direct filters, favorites, price chart and full ticket detail are preserved. Existing `/api/flights/data` and storefront API contracts are not replaced.
- Empty-results card now includes the native-style explicit retry action (without page refresh or clearing preferences).
- Price chart merges both independently observed supplier sources (monthly offers and grouped calendar) and survives one source being unavailable. Does not fabricate data.
- Arrival time uses actual destination airport time zone (native FlightReferenceCatalog mapping) where the supplier sent an ISO time with explicit zone; otherwise shows an honest unconfirmed time instead of incorrectly presenting UTC as airport-local time.
- Optional provider-confirmed multi-leg itinerary renders separately, with carrier, flight number, connection airport and connection duration **only if complete data passes strict end-to-end segment verification** (inspired by native FlightDiscoveryItineraryValidator). Cached fares with no segments remain clearly labeled as unconfirmed for connections.
- Recheck of a round-trip cached fare will not silently accept a quote for a different return date/carrier/flight number. Price refresh remains a *cached offer recheck*, not a guaranteed live booking.
- Passenger counter ensures infants cannot outnumber adults when lowering adult count; mobile one-column cards / focus rings / safe-area friendly sheet styles maintained.
- Previous seven-language patch (RU, EN, UZ-Latin, UZ-Cyrl, TR, ID, MS) integrated as cumulative web update. **Arabic is not included in this patch.**

## Local verification performed

- Existing `scripts/verify-flights.cjs`: 18 checks passed.
- Added `scripts/verify-flight-parity.cjs`: 17 checks passed (itinerary validation, time zones, data coverage, no invented fares).
- TypeScript TS/TSX **parsing**, JS/CJS/MJS `node --check` and PostCSS parsing of 207 app files: no syntax diagnostics.
- ZIP CRC, safe relative root paths, simulated extraction and file-by-file SHA256 parity: checked at package creation.
- Git whitespace diff check on a clean baseline checkout: checked at package creation.

## Not independently verified / limitations

- Full `npm run lint`, `npx tsc --noEmit`, `npm run build` and OpenNext Cloudflare production build: **not verified**. Local `npm ci` timed out / packages unavailable. Syntax tests do not replace compiler/build CI.
- No macOS SwiftUI/iOS simulator rendering or browser screenshots against running site were possible. Cross-platform **pixel-for-pixel** visual equivalence (375/414pt, Safari, desktop) is **not certified**; native controls, fonts, haptics and platform safe areas differ inherently.
- Browser cannot inherit native app private device notifications / background price tracking merely by copying SwiftUI; web favorites are stored locally. Do not claim push notification parity.
- Flight provider cached-fare responses do not supply connection segment details by default. These are rendered *only* if an authorized upstream integration later includes them.
- No TestFlight / iOS project files are modified. The ZIP Installer and GitHub workflow are untouched.

## Installation

Upload only this `iumrah-update-ios-flights-web-20261012.zip` at the web-repository root in a ZIP-only commit. The existing `iumrah-zip-update.yml` should validate, build and apply it. Wait for the CI result before production deployment. **This archive is a CI candidate, not a production-certified build.**
