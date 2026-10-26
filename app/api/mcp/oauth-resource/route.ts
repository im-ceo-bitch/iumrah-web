/**
 * MCP resource metadata at a non-.well-known address.
 * OAuth RFC 9728 clients can discover this through the resource_metadata
 * link in the HTTP 401 WWW-Authenticate header from /api/mcp.
 *
 * The legacy /.well-known URLs remain for clients that rely on conventional
 * discovery. They can clash with unrelated integrations at the same hostname.
 */
import { json, protectedResourceMetadata, RESOURCE, SCOPE } from "@/lib/iumrah-mcp-oauth";
export const dynamic = "force-dynamic";
export async function GET() {
  return json({ ...protectedResourceMetadata(), resource: RESOURCE, scopes_supported: [SCOPE] });
}
