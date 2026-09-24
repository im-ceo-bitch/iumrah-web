# Iumrah ChatGPT / MCP integration

## Production endpoint

After this web repository is deployed to `iumrah.app`, the MCP endpoint is:

`https://iumrah.app/api/mcp`

The endpoint implements stateless MCP Streamable HTTP over JSON-RPC. It intentionally does not expose an SSE stream; `GET /api/mcp` returns `405`, while client messages are sent with `POST /api/mcp`.

## v1 scope: read-only storefront

The first public version exposes only server-authoritative, non-personal storefront data:

- `search_umrah_packages`
- `get_umrah_package`
- `list_iumrah_departure_airports`

It does **not** expose booking records, Iumrah IDs, account sessions, passenger/passport data, payment actions, admin data, raw supplier offer IDs or supplier component fares.

All package prices come from the existing Iumrah storefront cache written by the server-side Package Engine. The MCP layer does not recalculate or invent prices. The current cache price basis is **2 adults / 1 room** and the tool contract explicitly prevents a model from arithmetically rescaling it to another party size.

## Architecture

`ChatGPT -> /api/mcp -> lib/chatgpt-mcp.ts -> storefront cache -> Package Engine`

The iOS application and the website keep their existing architecture. MCP is another read-only client of the same server-owned package data, not a second pricing or booking system.

## MCP compatibility

Supported protocol versions:

- `2025-11-25`
- `2025-06-18`
- `2025-03-26`

The server supports:

- `initialize`
- `notifications/initialized` (accepted as a notification)
- `ping`
- `tools/list`
- `tools/call`

The endpoint validates foreign `Origin` headers and accepts known Iumrah/OpenAI/ChatGPT origins plus requests with no Origin header (normal server-to-server MCP traffic).

## Local smoke requests

Initialize:

```bash
curl -i http://localhost:3000/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"iumrah-smoke","version":"1.0"}}}'
```

List tools:

```bash
curl -i http://localhost:3000/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -H 'MCP-Protocol-Version: 2025-11-25' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}'
```

Search ready packages (requires a configured D1 storefront cache):

```bash
curl -i http://localhost:3000/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -H 'MCP-Protocol-Version: 2025-11-25' \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"search_umrah_packages","arguments":{"origin_code":"TAS","limit":5}}}'
```

## Deployment / ChatGPT connection

1. Deploy this web repository normally to Cloudflare/OpenNext so the public endpoint exists at `https://iumrah.app/api/mcp`.
2. Confirm `initialize` and `tools/list` against the production URL.
3. Connect that URL as the Iumrah MCP server in the ChatGPT developer/plugin flow.
4. Keep v1 read-only for review. Add authenticated account/booking actions only as a separate version with explicit user authorization and action confirmations.

No iOS deployment is required for this MCP v1 because the iOS client already uses `https://iumrah.app` as its production API base and this change does not modify its API contract.


## Review metadata

For OpenAI public plugin review, every tool explicitly declares `securitySchemes: [{ type: "noauth" }]` and mirrors the scheme in `_meta.securitySchemes` for compatibility. Every tool also declares `readOnlyHint`, `destructiveHint`, `openWorldHint`, and an `outputSchema` matching its successful `structuredContent` payload.

Public review support files:

- Terms: `https://iumrah.app/terms`
- Privacy: `https://iumrah.app/privacy`
- Support: `https://iumrah.app/support`
- Domain challenge: `https://iumrah.app/.well-known/openai-apps-challenge`
- Submission copy/test cases: `OPENAI_PLUGIN_REVIEW.md`

When the OpenAI submission portal gives a domain-verification token, set it as the production Cloudflare environment variable `OPENAI_APPS_CHALLENGE`. The challenge route returns only that exact token with `text/plain`.

## Iumrah Business live hotel tools (merged MCP v1.3)

The existing public MCP URL remains unchanged:

`https://iumrah.app/api/mcp`

The same MCP now also exposes four internal operational hotel tools:

- `list_internal_hotel_databases`
- `search_internal_hotels`
- `get_internal_hotel`
- `export_internal_hotel_prices`

These tools do **not** use storefront snapshots. They proxy the live operator-controlled Iumrah Business feed at:

`https://iumrah.app/api/catalog/hotels/chatgpt-hotels`

The Iumrah Business Hotel Sync screen remains the access authority. While **Open ChatGPT access** is enabled, every internal hotel tool reads the current `HOTELS_DB` feed. When the operator closes access, the live feed returns `403` and these MCP tools return an explicit access-closed tool error. The MCP endpoint itself stays at the same URL and never becomes a `404`.

No second ChatGPT app or second MCP server is required. Existing ChatGPT drafts/installations only need their tool list refreshed/rescanned after this web deployment.

The internal tools are read-only. Price monitoring returns `iumrah.hotel-price-update.v3` JSON via the export feed/result template; the operator still reviews and applies that JSON in Iumrah Business.


## Primary Hotels isolation

Primary Hotels are intentionally excluded from all internal ChatGPT hotel search/export tools and bulk price-update workflows. Their current package price is the manual override maintained in iumrah Business → Primary Hotels. Assigning a hotel as Primary immediately removes it from ChatGPT monitoring; removing the Primary assignment makes it eligible again.
