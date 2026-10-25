# Iumrah MCP OAuth v2.2 — Cloudflare production deployment

## Existing assets
- OAuth D1 created: `iumrah-mcp-oauth` (`f3c66b45-09a6-477a-97e7-04223c27e0ca`)
- OAuth binding: `IUMRAH_MCP_OAUTH_DB` (NOT `DB`).
- Original application `DB` binding is retained unchanged by the patch.
- This ZIP is uploaded to the **root of the existing iumrah-web GitHub repo** as one separate commit, as expected by `iumrah-update*.zip` installer.
- No need to reupload the OpenAI plugin ZIP: plugin v2.1.1 already declares OAuth settings on the portal.

## Before GitHub deployment
1. In Cloudflare Dashboard > Workers & Pages > `iumrah-web` > Settings > Variables and Secrets > Production, create a **Secret** named `IUMRAH_MCP_OAUTH_SECRET` with an independently generated random value (>= 32 chars, recommended >= 48 random bytes). Do NOT share this secret or add it to GitHub.
2. Keep existing `OPENAI_APPS_CHALLENGE` environment variable. The domain has already been verified; avoid deleting it.
3. Confirm `wrangler.jsonc` has the existing DB binding and the new second `IUMRAH_MCP_OAUTH_DB` binding. This ZIP contains the combined config based on the source archive provided to ChatGPT. If your live repo wrangler.jsonc has since changed, reconcile new entries rather than replacing newer settings.
4. Upload `iumrah-update-20261025-chatgpt-mcp-oauth-v22.zip` via the GitHub ZIP update workflow and ensure both update installer and deployment workflows are green.

## Live smoke tests
- `https://iumrah.app/.well-known/oauth-authorization-server` returns JSON containing `authorization_endpoint`, `token_endpoint` and `S256`.
- `https://iumrah.app/.well-known/oauth-protected-resource` returns JSON containing `https://iumrah.app/api/mcp`.
- `https://iumrah.app/oauth/authorize` with no parameters returns `400 Invalid OAuth authorization request.` (not a 404). This is expected.
- Unauthenticated POST `/api/mcp` returns `401` with `WWW-Authenticate: Bearer` challenge.
- In OpenAI Platform > Plugins > Iumrah > MCPs > Connect app > Connect/Continue, you should see an **Iumrah guest consent screen**. Press `Continue with public planning`. This redirects to ChatGPT and should unlock MCP tool scan.

## Restrictions
- This is a guest-consent OAuth 2.1 + PKCE S256 flow, NOT an identifiable Iumrah account login.
- Uses a dedicated Cloudflare D1 only for ephemeral, one-time OAuth authorization codes.
- Never reads the site's D1 business data, internal hotel pricing, actual live inventory, or customers' bookings.
- The new secret is required at runtime, but is NEVER committed to source control.
- Until the OAuth flow and actual MCP tool scan complete, do not click Submit for review; demo video is also mandatory.
