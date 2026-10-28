# Iumrah OAuth review release 2.1.4

## What this fixes
The `invalid_scope` error can result from another authorization server owning root `/.well-known/oauth-authorization-server` metadata for a different scope. This version uses a distinct issuer path (`https://iumrah.app/iumrah-plugin-auth`), a separate MCP resource (`https://iumrah.app/api/mcp-secure`), and the same requested / advertised scope (`routes:read`). It uses the already configured dedicated OAuth D1 database and secret. Prior MCP paths remain unchanged. The OAuth screen is **guest consent only**, NOT a login to an Iumrah customer account.

## Deployment and live checks
1. Upload the **code PATCH** into the existing GitHub repository with the ZIP updater. Verify Installer and Cloudflare Deploy succeed.
2. Cloudflare production: verify existing D1 binding `IUMRAH_MCP_OAUTH_DB` and secret `IUMRAH_MCP_OAUTH_SECRET` (at least 32 characters). Never share the secret or commit it. Green Actions do NOT prove the secret is configured.
3. In browser: `https://iumrah.app/api/mcp-secure/oauth-check`. It must say `configured: true`, and the authorization_server.issuer must be `https://iumrah.app/iumrah-plugin-auth`. If `configured: false`, set the secret and check D1 binding, then redeploy.
4. Open `https://iumrah.app/.well-known/oauth-authorization-server/iumrah-plugin-auth` and check issuer, S256, token_endpoint_auth_methods_supported `["none"]`.
5. Open `https://iumrah.app/api/mcp-secure/oauth-resource` and check resource, scopes `routes:read`, issuer.
6. An unauthenticated `POST /api/mcp-secure` must return HTTP 401 + `WWW-Authenticate` metadata URL above. Do not expect the browser GET to return a tool list.
7. Upload **OpenAI_PLUGIN ZIP** 2.1.4 in OpenAI Platform. MCP key is `iumrah-oauth`. Select `Connect`, authenticate through the guest-consent screen, then `Rescan`. The defined Client ID `iumrah-openai-review-214` is public (no client secret). Use the callback URL provided by the OpenAI portal; the server currently permits the documented stable and callback-specific `chatgpt.com` paths.
8. Confirm 4 tools discovered, no findings, provide review video, then submit.

## Known limits
The code is testable locally but successful OAuth must be verified against deployed Cloudflare and the real OpenAI portal. This is a guest OAuth flow for public static travel routes, not an identity login; it does not expose reservations or customer records.

## If it still fails
Record the full authorization redirect URL **with code/state values redacted** and compare `client_id`, `redirect_uri`, `scope`, `resource`. Check Cloudflare request log for `/iumrah-plugin-auth/authorize` and the status of `/api/mcp-secure/oauth-check`. If navigation still points to `/oauth/authorize` or hotel-scopes, the portal is still on the OLD connection, not this new `iumrah-oauth` MCP.
