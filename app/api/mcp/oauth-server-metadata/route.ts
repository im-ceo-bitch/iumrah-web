/** Explicit public metadata check for the Iumrah route-planning OAuth
 * provider. The server's standard RFC 8414 /.well-known route is unchanged.
 */
import { authorizationServerMetadata, json } from "@/lib/iumrah-mcp-oauth";
export const dynamic = "force-dynamic";
export async function GET() { return json(authorizationServerMetadata()); }
