# Iumrah MCP OAuth routing isolation — v2.3 (2026-10-26)

## Confirmed facts from the current source archive

- `iumrah.app` and its `iumrah.app/*` route target `iumrah-web` in Cloudflare according to the supplied screenshots.
- Existing `DB` remains bound to `iumrah-web-db` and `IUMRAH_MCP_OAUTH_DB` to the separate `iumrah-mcp-oauth` D1 database.
- The source already declares Iumrah-specific OAuth routes (`/oauth/authorize`, `/oauth/token`, `/.well-known/oauth-*`) and resource `https://iumrah.app/api/mcp` with scope `routes:read`.
- Public screenshots, however, show the `/.well-known` paths responding with metadata for `/api/catalog/hotels/chatgpt-mcp` and `hotels.read`, which is not returned by any file in this archive. The exact upstream or cache layer responsible for that discrepancy is not provable from the ZIP alone. Do not alter or remove the hotel's MCP or Cloudflare bindings to fix it.

## Patch behavior

- Changes the **Iumrah MCP's unauthenticated 401 challenge** so its `WWW-Authenticate` points to the unambiguous resource metadata address `https://iumrah.app/api/mcp/oauth-resource` rather than the shared `/.well-known/oauth-protected-resource` path.
- Implements `GET /api/mcp/oauth-resource` with the Iumrah resource URI and `routes:read` scope. This is an RFC 9728-compatible explicit resource metadata URL; it is advertised to clients by the 401 challenge.
- Adds `GET /api/mcp/oauth-check`: safe public read-only diagnostics including `configured: true/false` (secret length/binding presence only), identity, expected authorization endpoints, and metadata URLs; does **not** return secrets, tokens, customer data or source prices.
- Adds `GET /api/mcp/oauth-server-metadata` as a conflict-free explicit diagnostics endpoint. The normal `/.well-known/oauth-authorization-server` route stays as-is to retain standards discovery for other clients.
- Marks JSON metadata responses with `X-Iumrah-MCP-OAuth: iumrah-mcp-oauth-v2.3` so responses can be traced unambiguously. No cache bypass rules, origin redirects, domain DNS changes, or new databases.
- Does NOT change existing `DB` / `IUMRAH_MCP_OAUTH_DB` bindings, OAuth token issuance and validation, website features, hotel API, or plugin ZIP.

## Check in this exact order after a green Cloudflare deploy

1. `https://iumrah.app/api/mcp/oauth-check` — must show `service:"iumrah-public-route-planner"`, `version:"iumrah-mcp-oauth-v2.3"`, `configured:true`, `protected_resource_metadata_url:"https://iumrah.app/api/mcp/oauth-resource"`. If `configured:false`, check the secret and D1 binding in the active *production deployment*; do NOT share the secret.
2. `https://iumrah.app/api/mcp/oauth-resource` — must return `resource:"https://iumrah.app/api/mcp"` and `scopes_supported:["routes:read"]`. It must not return `hotels.read`.
3. `https://iumrah.app/api/mcp/oauth-server-metadata` — must return `authorization_endpoint:"https://iumrah.app/oauth/authorize"` and `token_endpoint:"https://iumrah.app/oauth/token"`.
4. Test an unauthenticated `POST https://iumrah.app/api/mcp` using curl or Postman. It must return 401 with a `WWW-Authenticate` header pointing to `https://iumrah.app/api/mcp/oauth-resource`.
5. In the **existing** verified Iumrah plugin Draft v2.1.1, open MCPs → Connect app → Connect, complete guest consent and run the tool scan. Existing `mcp.json` already contains `authorizationUrl` and `tokenUrl` explicit overrides and `routes:read`.
6. Video walkthrough URL and successful tool scan are still needed before Submit for review.

## If steps 1–4 pass but the portal still uses hotel OAuth

That conclusively narrows the problem to **the platform's root-issuer discovery or an external edge override of shared `.well-known`**. Do **not** keep re-uploading the same plugin ZIP or modifying secrets: compare Cloudflare request traces for `/.well-known/oauth-authorization-server` and `/api/mcp/oauth-server-metadata`. Consider an independent OAuth issuer hostname with its own well-known discovery if the external override cannot be removed. The source ZIP cannot prove what external Worker, Cloudflare rule or cache is returning the hotel's metadata.

## Tested

TypeScript syntax transpilation, MCP 401 discovery header, scoped metadata, mocked D1 PKCE flow, bearer-token protected MCP initialize, expired/reused code behavior (mock D1). A complete OpenNext production build and live external endpoint checks are not available in this runtime; the GitHub ZIP update installer runs npm CI/lint/tsc/Next/OpenNext before committing.
