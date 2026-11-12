/**
 * Dedicated OAuth 2.1 MCP endpoint for OpenAI public review (v2.1.4).
 * Separate URL and path-scoped issuer avoid pre-existing OAuth discovery
 * collisions on root /.well-known endpoints and stale portal connections.
 * All 4 tools are read-only; no business DB nor named customer account.
 */
import { GET as underlyingGET, POST as underlyingPOST } from "@/app/api/mcp/route";
import { authorized, RESOURCE_METADATA_URL, SCOPE } from "@/lib/iumrah-mcp-review-auth";
import { mcpTools } from "@/lib/chatgpt-mcp";
export const dynamic = "force-dynamic";
const AUTH_SCHEMES = [{ type: "oauth2" as const, scopes: [SCOPE] }];
const VERSION = "guest-oauth-review-2.1.4";

function unauthorized(): Response {
  return Response.json({ error: "unauthorized", error_description: "Connect Iumrah using OAuth to use the public planner." }, {
    status: 401,
    headers: {
      "WWW-Authenticate": `Bearer resource_metadata="${RESOURCE_METADATA_URL}", scope="${SCOPE}"`,
      "Cache-Control": "no-store",
      "X-Iumrah-MCP-Release": VERSION,
    },
  });
}

export async function GET(request: Request): Promise<Response> {
  if (!await authorized(request)) return unauthorized();
  return underlyingGET(request);
}

export async function POST(request: Request): Promise<Response> {
  if (!await authorized(request)) return unauthorized();
  // Override tool metadata on authenticated transport; the original public
  // endpoint deliberately continues to advertise noauth.
  try {
    const msg = await request.clone().json() as Record<string, unknown>;
    if (msg && !Array.isArray(msg) && msg.method === "tools/list" &&
        (typeof msg.id === "number" || typeof msg.id === "string" || msg.id === null)) {
      const response = await underlyingPOST(request);
      if (response.status !== 200) return response;
      const body = await response.json() as Record<string, unknown>;
      if ("error" in body) return responseWithJson(body, response.status);
      const tools = mcpTools().map(tool => ({
        ...tool,
        securitySchemes: AUTH_SCHEMES,
        _meta: { ...tool._meta, securitySchemes: AUTH_SCHEMES },
      }));
      return responseWithJson({ jsonrpc: "2.0", id: msg.id, result: { tools } }, response.status);
    }
  } catch { /* Pass malformed requests to base endpoint's JSON-RPC parser. */ }
  return underlyingPOST(request);
}

function responseWithJson(data: unknown, status: number): Response {
  return Response.json(data, { status, headers: {
    "Cache-Control": "no-store", "X-Iumrah-MCP-Release": VERSION,
  } });
}
