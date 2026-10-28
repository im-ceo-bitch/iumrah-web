import { json, oauthEnvironment, authorizationServerMetadata, protectedResourceMetadata, OAUTH_ROUTING_VERSION } from "@/lib/iumrah-mcp-review-auth";
export const dynamic = "force-dynamic";
export async function GET() {
  return json({
    version: OAUTH_ROUTING_VERSION,
    configured: oauthEnvironment() !== null,
    protected_resource: protectedResourceMetadata(),
    authorization_server: authorizationServerMetadata(),
    check: "guest-oauth-only; no customer account or private booking access",
  });
}
