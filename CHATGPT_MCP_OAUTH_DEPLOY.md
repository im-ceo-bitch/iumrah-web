# Iumrah MCP OAuth v2.1 — production checklist

## Purpose

This patch activates OAuth 2.1 (authorization code + PKCE S256) for the **public read-only** Iumrah route planning MCP. It does not connect to hotel prices, Package Engine, D1, booking accounts or inventory. This is a guest-consent OAuth flow, not a sign-in to an identifiable Iumrah customer account. Do not present it as account login.

## One-time Cloudflare configuration — required BEFORE plugin connection

1. Create a Cloudflare D1 database dedicated to OAuth codes, e.g. `iumrah-mcp-oauth` (Cloudflare Dashboard > Storage & databases > D1 > Create database). It is completely separate from the existing Iumrah application database.
2. Bind that database to the **iumrah-web** Worker/Production as variable `IUMRAH_MCP_OAUTH_DB`. In source-controlled `wrangler.jsonc`, keep the D1 binding in sync with the database’s real ID (never invent an ID). Required sample for `wrangler.jsonc` (APPEND a second object to the EXISTING `d1_databases` list):

   ```jsonc
   "d1_databases": [
     { "binding": "DB" },
     { "binding": "IUMRAH_MCP_OAUTH_DB", "database_id": "<real OAuth D1 database id>", "database_name": "iumrah-mcp-oauth" }
   ]
   ```

   Do not replace other sections of `wrangler.jsonc`.
3. Generate a **new random secret** of at least 32 characters, for example using `openssl rand -base64 48`. Add it to Worker Production variables as **Secret** called `IUMRAH_MCP_OAUTH_SECRET`. Do not put the value in GitHub, the plugin ZIP or any chat.
4. Deploy `iumrah-update-20261025-chatgpt-mcp-oauth-v21.zip` to the existing `iumrah-web` repo with the ZIP installer; ensure the Worker binding is persisted through GitHub deploys. `OPENAI_APPS_CHALLENGE` remains unchanged.
5. Run checks:
   - GET https://iumrah.app/.well-known/oauth-authorization-server → 200 JSON with S256, token and authorization endpoints.
   - GET https://iumrah.app/.well-known/oauth-protected-resource → 200 JSON listing the `https://iumrah.app/api/mcp` resource.
   - Unauthenticated POST https://iumrah.app/api/mcp → 401 and `WWW-Authenticate` challenge.
   - Visit `/oauth/authorize` only with a valid OpenAI OAuth authorize URL, click **Continue with public planning**, verify redirect to ChatGPT and bearer-authorized `tools/list`.
6. In OpenAI Platform > Plugins > Iumrah > Upload new version, upload `iumrah-chatgpt-plugin-v21-oauth.zip`, then MCPs > Connect app > Connect > Continue, authorize guest access.
7. Re-scan tools. Show 4 tools: `explore_iumrah_routes`, `show_iumrah_routes`, `list_iumrah_departure_airports`, `get_iumrah_public_pages`. Complete video walkthrough URL before Submit for review.

### Important constraints

- New OAuth layer uses **only a separately bound D1 OAuth database for 120-second codes**; no internal Iumrah database access. The table is created on first authorization.
- On the OAuth consent page, users grant **read-only public trip planning**, with no account identity or payment information.
- This implementation is a standalone demo OAuth provider for publicly accessible data. For future authenticated customer booking or account information, integrate a mature identity provider and real customer authentication instead of expanding guest OAuth.
- OAuth codes are consumed atomically using a single D1 UPDATE ... RETURNING query. Guest consent does not establish a named account, so this authorization flow must not be extended to private bookings or payments.
- If plugin portal displays stale OAuth client registration on an existing draft, reconnect with a fresh client config. Do not delete the previously verified plugin until the new connection has been confirmed.
