/**
 * Public operational check of Iumrah's OWN OAuth routing; never exposes
 * tokens, secrets, client/customer information or business database data.
 */
import {
  authorizationServerMetadata, oauthEnvironment, protectedResourceMetadata,
  RESOURCE_METADATA_URL, OAUTH_ROUTING_VERSION, json,
} from "@/lib/iumrah-mcp-oauth";
export const dynamic = "force-dynamic";
export async function GET() {
  const metadata = authorizationServerMetadata();
  const protectedResource = protectedResourceMetadata();
  return json({
    service: "iumrah-public-route-planner",
    version: OAUTH_ROUTING_VERSION,
    configured: oauthEnvironment() !== null,
    protected_resource_metadata_url: RESOURCE_METADATA_URL,
    protected_resource: protectedResource,
    authorization_server: metadata,
  });
}
