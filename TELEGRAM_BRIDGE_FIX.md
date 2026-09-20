# Telegram booking link bridge

The website now reaches the Telegram Worker through a Cloudflare Service Binding:

- binding: `IUMRAH_TELEGRAM_BOT`
- service: `anonymous-chat-bot`

This removes the requirement to configure a public Worker URL for normal production use.
The existing `x-booking-token` is sent server-to-server and is validated by the bot against the canonical iUmrah booking API before a one-time Telegram link is created.

`IUMRAH_TELEGRAM_BRIDGE_SECRET` remains supported as an optional defense-in-depth value and remains required by the bot's `/internal/booking-event` endpoint.
