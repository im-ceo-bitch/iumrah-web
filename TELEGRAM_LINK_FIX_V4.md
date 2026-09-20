# Telegram booking link fix v4

- `/api/telegram/link` now actually calls the `IUMRAH_TELEGRAM_BOT` Cloudflare Service Binding.
- Legacy Worker URL remains only as a compatibility fallback.
- Client errors always expose a diagnostic code.
- The Telegram Worker validates the booking token against the canonical operational trip API and falls back to the authenticated web booking endpoint while operational sync is still catching up.
