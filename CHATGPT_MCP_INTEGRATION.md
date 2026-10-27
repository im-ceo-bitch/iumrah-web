# Iumrah ChatGPT / MCP v2 — public, independent discovery

## Why it changed

The previous MCP v1.1 had `readStorefrontCache()` access, which read cached ready packages and hotel / flight prices from Cloudflare D1. v2 **removes ALL** direct reads of internal databases, cache, Package Engine, private hotel prices, flight supplier feeds, and account / booking data *from the MCP integration*. Existing website and iOS database/application functionality is **unchanged**.

A prettier UI does not create hotel inventory. The public MCP no longer claims to know hotel availability or a real package price. Those are available only when the traveler proceeds to Iumrah's normal booking experience.

## Data flow

ChatGPT → `https://iumrah.app/api/mcp` → static public trip-format templates and public site links → ChatGPT prose + optional embedded carousel → Iumrah website.

**No MCP → D1/R2/internal pricing API connection. No internal price exposed.**

## Tools

1. `explore_iumrah_routes` — optional origin_code, days (7/10/14), travelers, route_type; returns non-priced example formats.
2. `show_iumrah_routes` — same filters; returns data + interactive inline `ui://iumrah/journey-cards/v2.html` widget.
3. `list_iumrah_departure_airports` — list of airport *selectors*; no live schedule lookup.
4. `get_iumrah_public_pages` — canonical links to `/generator`, `/hotels`, `/flights` and homepage.

**Removed** `search_umrah_packages` and `get_umrah_package`; these depended on the ready-package cache.

## UI

The widget uses MCP Apps standard `_meta.ui.resourceUri` and `resources/list` + `resources/read` to load a static HTML page. The iframe receives `ui/notifications/tool-result` through the standard MCP Apps bridge and renders cards. It offers local day filters plus buttons which open only `https://iumrah.app` links. It does not authenticate, fetch public APIs, query internal databases, book, or take payment. The images are *destination/brand illustrations*, never verified photographs of a particular bookable hotel.

Widget URI: `ui://iumrah/journey-cards/v2.html`.

## Current limitations

- UI shows **trip formats**, not individual bookable hotel offers; it is visual discovery, not Booking.com's verified inventory.
- No hotel price, availability, room type, cancellation terms, payment, or flight seat information; the user must follow through on Iumrah.
- No passenger identity, private bookings or user sessions.
- Exact trip length and hotel nights are planning examples. Routes may be filtered for 7, 10 or 14 days, not searched for specific dates.
- To add *live* hotel cards, integrate a licensed public supplier API (or other explicitly authorized public feed) with availability, currency, property IDs, room types, images, booking/redirect links and cache policy. Do **not** reconnect internal supplier net rates or the existing Package Engine.

## Authentication and deployment (review 2026-10-27)

The four tools use **public static trip-format data** and require **no account access**.
Plugin manifest `mcp.json` MUST say `auth.type: "none"`, and tools advertise
`securitySchemes: [{ "type": "noauth" }]`. The public MCP endpoint must
respond to unauthenticated POST calls. The legacy guest OAuth endpoints still
exist for backwards compatibility but are not used by this plugin version.
Do not use the old OAuth `routes:read` client settings in the OpenAI portal.
No D1 OAuth database/secret is needed for these public planning tools.

## Production test

After pushing `iumrah-update*.zip` to the web repo and waiting for Cloudflare deploy:

```bash
curl -sS https://iumrah.app/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'

curl -sS https://iumrah.app/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"show_iumrah_routes","arguments":{"origin_code":"TAS","days":7,"travelers":2}}}'

curl -sS https://iumrah.app/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":3,"method":"resources/read","params":{"uri":"ui://iumrah/journey-cards/v2.html"}}'
```

Then ChatGPT Plugins → choose your draft → MCPs → Rescan. A ChatGPT sandbox render is not verified by a local smoke test; visually test the card and both links in an installed test plugin.

Note: site URL `https://iumrah.app/api/mcp` remains unchanged; no new API keys required.
