# iumrah Web — booking-created experience V2

Base: `iumrah-web-main.zip` (3ea1fcb3496b8974303f60a17ca9a7b5f3db6634). Native reference: `iumrah-beta-update-20261114-booking-created-experience-v1.zip`.

- One shared `BookingCreatedExperience` for the final configurator and `/booking`; the old promotion-heavy celebration is replaced. Existing mobile app handoff remains in saved booking details.
- Native Canvas port: all 18 rings, 553 points, depth ordering, five layered circles per point, HSV spectral color, two luminance waves, 4.60-second loop, 108px viewport. Respects reduced motion and page visibility; renders up to 30 fps at device pixel ratio (capped at 3).
- Same binary user-selected 44.1 kHz stereo PCM WAV as iOS (1.38449s). Web Audio is resumed in the submit gesture and the check starts at 360ms, with the original 240ms draw and 3px lift. No sound on reopening saved bookings. Browser-blocked audio has an explicit play fallback. Vibration is best-effort; iOS Safari does not expose native Core Haptics or silent-switch state to websites.
- 30-minute availability estimate using server creation/start/history timestamps, bounded by an earlier server deadline. After zero: still checking; no payment or status transition. Protected GET refreshes every 20 seconds while checking and on return to the page. No changes to server deadlines, quote commitments, payment, account linking or D1.
- Verified contact channel shown only after successful canonical verified-phone/email attachment; persisted destination is masked. Telegram uses existing verified OIDC consent/attachment and subscription state, styled monochrome only in confirmation. A successful contact attachment is not a delivery receipt. No new notification transport or backend mutations.
- 7 supported web locales; Arabic is not in this web repository's `SiteLocale` (the iOS version has 8). No new locale system introduced.

## V2 sound replacement
- User-supplied MP3 decoded to 16-bit WAV without trimming or gain changes. SHA-256: `8cee475a36a92382a04e4c1fb9bfef6fce444cab130aa71e55e474324c48a21d`. No playback logic changes.
- V1 verification below applies to unchanged code; V2 audio and updated contract test checked locally, browser playback not verified.

## Verification
- TypeScript transpile syntax checked for changed source; strict semantic TypeScript check of the pure animation/timer/audio module passed.
- Localisation audit, UI regression suite including new booking-created tests, unified booking/account/OTP contract, MCP, routing and deployment mock tests passed. New tests cover 12 ETA cases, 8 statuses, 7 locale tables, seamless spectral loop, WAV hash, both checkout integrations, and verified destination persistence. Git diff whitespace check passed.
- `npm ci` failed with npm registry DNS EAI_AGAIN; full Next and OpenNext builds could not start (binaries unavailable), full project TypeScript check could not resolve dependencies, and ESLint binary was unavailable. No claim of production build or real browser/device visual QA. Live SMS/email/Telegram delivery is not verified by mock tests. Validate CI and test checkout on Safari/Chrome before production.

## Installation
Upload the root-level `iumrah-update-20261114-booking-created-experience-v2.zip` to the web repo. The existing ZIP installer expects `iumrah-update*.zip`. No `.github/workflows` or secrets included. Run the normal Web deploy only after CI passes; no backend/D1 deploy for this patch.
