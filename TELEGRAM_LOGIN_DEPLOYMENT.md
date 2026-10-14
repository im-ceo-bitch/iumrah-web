# iumrah · Telegram direct notifications (no /start)

## What changed

The web booking checkout **and** the package configurator show a Telegram consent button.
A guest can subscribe before creating a booking, without an iumrah account. The
verified Telegram user ID is attached to the **booking ID** using a single-use,
15-minute ticket. No phone number or @username is trusted to authorize a message.
Existing bookings can also subscribe via /integrations/telegram using their
existing protected booking token. The former `/api/telegram/link` endpoint is
left in place for older clients; new web UI does **not** call it.

After consent, booking creation and staff status transitions enqueue/send bot
messages for `AVAILABILITY_CHECK`, `PAYMENT_PENDING`, `BOOKING_CONFIRMED`,
`READY_TO_TRAVEL`, `COMPLETED`. Other systems updating bookings outside these Web
routes must call the notification queue themselves; a database write alone
cannot trigger Next.js code.

The bot sends only a booking ID and status (no passport or payment data). Failed
network sends are retained in D1 for retry; Telegram 400/403 indicates denied
permissions or blocking and disables that booking's delivery until fresh consent.

## Required configuration BEFORE it can send real notifications

1. In **@BotFather > your existing bot > Login Widget**, register every
   permitted origin (e.g. `https://iumrah.app`, and `https://iumrah.uz` if used)
   and obtain your **Client ID**. The default Telegram Login signature algorithm
   must be **RS256** (not ES256/EdDSA).
2. Set Cloudflare Worker `iumrah-web` environment var `TELEGRAM_LOGIN_CLIENT_ID`
   to the Client ID given by BotFather. This is a public identifier.
3. Set the **Cloudflare secret** `IUMRAH_TELEGRAM_BOT_TOKEN` to the Bot API token
   **of the same existing bot** selected in step 1. Example:
   `npx wrangler secret put IUMRAH_TELEGRAM_BOT_TOKEN` (from the project root).
   Never commit a bot token or put it in `NEXT_PUBLIC_*`. If your bot token is
   managed only inside `anonymous-chat-bot`, provision the same token securely
   as an additional secret for `iumrah-web`; service bindings do not automatically
   export each other's secrets.
4. (Optional but strongly recommended) Create Cloudflare secret
   `IUMRAH_TELEGRAM_RETRY_SECRET` as a random string of 24+ characters, and
   schedule an authenticated **POST** every 1–5 minutes to
   `/api/internal/telegram/retry` with header
   `Authorization: Bearer <IUMRAH_TELEGRAM_RETRY_SECRET>`. The endpoint processes
   up to 25 pending status notifications per call, up to 8 attempts each.
5. Confirm the site does **not** send `Cross-Origin-Opener-Policy: same-origin`
   on booking pages. The official Telegram popup needs `same-origin-allow-popups`
   or no COOP header.

If the first three items are missing, the Telegram button displays a clear
unavailable state. Booking continues normally without Telegram delivery.

## Technical/security notes

- Official JS library: `https://telegram.org/js/telegram-login.js`.
- Server validates OIDC JWT with Telegram JWKS, RS256 signature, issuer,
  audience, expiry, issued-at, and a 10-minute browser nonce.
- The browser receives a single-use ticket; only its SHA-256 hash and the
  verified Telegram ID are stored server-side in D1.
- Subscription and consumption of the ticket are in the same D1 batch as the
  booking insert. No extra iumrah registration is required.
- Telegram direct message permission **must** be explicitly approved by the
  user in the official Telegram authorization popup. No API can write to an
  arbitrary Telegram @username or phone without that permission.
- Token verification alone cannot prove that the user approved message access;
  Telegram Bot API `sendMessage` is the definitive delivery check.
- Telegram can be blocked, temporarily unavailable, or rate-limited. UI must
  not promise guaranteed delivery; inspect the D1 outbox and retry endpoint.

## Smoke test for production (requires working Cloudflare secrets)

1. In a fresh browser, open the booking checkout on `iumrah.app`.
2. Tap **Get Telegram notifications**, approve message access in official popup;
   you must *not* be asked to send `/start` to the bot.
3. Create an anonymous booking. Verify the bot sends the new booking ID and
   availability status; no Telegram nickname is required in the booking profile.
4. Advance one valid staff status transition; verify a **single** new bot message.
5. Test a rejected popup; booking must still be possible without notifications.
6. Repeat with an existing booking on `/integrations/telegram`.
7. Verify bot denial/block does not cause a booking creation or staff update failure.
