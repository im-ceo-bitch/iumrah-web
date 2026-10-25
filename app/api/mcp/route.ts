import { NextResponse } from "next/server";
import { authorized, RESOURCE } from "@/lib/iumrah-mcp-oauth";
import { mcpUiResourcesList, mcpUiResourceRead } from "@/lib/chatgpt-mcp-ui";
import {
  IUMRAH_MCP_SERVER_NAME,
  IUMRAH_MCP_SERVER_VERSION,
  IUMRAH_MCP_SUPPORTED_PROTOCOLS,
  callMcpTool,
  isMcpJsonRpcRequest,
  isMcpNotification,
  mcpTools,
  type JsonRpcId,
} from "@/lib/chatgpt-mcp";

export const dynamic = "force-dynamic";

const DEFAULT_PROTOCOL_VERSION = "2025-03-26";
const LATEST_PROTOCOL_VERSION = IUMRAH_MCP_SUPPORTED_PROTOCOLS[0];

function jsonRpcResult(id: JsonRpcId, result: unknown, status = 200) {
  return NextResponse.json({ jsonrpc: "2.0", id, result }, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

function jsonRpcError(id: JsonRpcId | undefined, code: number, message: string, status = 200, data?: unknown) {
  return NextResponse.json({
    jsonrpc: "2.0",
    id: id ?? null,
    error: data === undefined ? { code, message } : { code, message, data },
  }, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

function acceptedNotification() {
  return new NextResponse(null, {
    status: 202,
    headers: { "Cache-Control": "no-store" },
  });
}

function allowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const url = new URL(origin);
    const host = url.hostname.toLowerCase();
    return host === "iumrah.app"
      || host.endsWith(".iumrah.app")
      || host === "chatgpt.com"
      || host.endsWith(".chatgpt.com")
      || host === "openai.com"
      || host.endsWith(".openai.com")
      || host === "localhost"
      || host === "127.0.0.1";
  } catch {
    return false;
  }
}

function isSupportedProtocol(value: string) {
  return IUMRAH_MCP_SUPPORTED_PROTOCOLS.includes(value as (typeof IUMRAH_MCP_SUPPORTED_PROTOCOLS)[number]);
}

function protocolHeaderIsValid(request: Request, method: string) {
  if (method === "initialize") return true;
  const version = request.headers.get("mcp-protocol-version") ?? DEFAULT_PROTOCOL_VERSION;
  return isSupportedProtocol(version);
}

function initializeProtocol(params: unknown) {
  if (typeof params !== "object" || params === null || Array.isArray(params)) return LATEST_PROTOCOL_VERSION;
  const requested = "protocolVersion" in params && typeof params.protocolVersion === "string" ? params.protocolVersion : "";
  return isSupportedProtocol(requested) ? requested : LATEST_PROTOCOL_VERSION;
}

function unauthorized() {
  return NextResponse.json({ error: "unauthorized", message: "Authorize Iumrah public trip planning" }, {
    status: 401, headers: { "Cache-Control": "no-store", "WWW-Authenticate": `Bearer resource_metadata="https://iumrah.app/.well-known/oauth-protected-resource", scope="routes:read", resource="${RESOURCE}"`,
    },
  });
}

export async function GET(request: Request) {
  if (!await authorized(request)) return unauthorized();
  if (!allowedOrigin(request)) return jsonRpcError(undefined, -32000, "Origin not allowed", 403);
  return new NextResponse(null, {
    status: 405,
    headers: {
      Allow: "POST, GET",
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(request: Request) {
  if (!await authorized(request)) return unauthorized();
  if (!allowedOrigin(request)) return jsonRpcError(undefined, -32000, "Origin not allowed", 403);

  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    return jsonRpcError(undefined, -32600, "MCP requests must use application/json", 415);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonRpcError(undefined, -32700, "Parse error", 400);
  }

  // Streamable HTTP carries exactly one JSON-RPC message per POST.
  if (Array.isArray(body)) return jsonRpcError(undefined, -32600, "Batch JSON-RPC requests are not supported", 400);

  // JSON-RPC responses from a client are accepted even though this stateless
  // server never initiates client requests.
  if (typeof body === "object" && body !== null && !Array.isArray(body) && !("method" in body)) {
    return acceptedNotification();
  }

  if (!isMcpJsonRpcRequest(body)) return jsonRpcError(undefined, -32600, "Invalid Request", 400);
  if (!protocolHeaderIsValid(request, body.method)) {
    return jsonRpcError(body.id, -32600, "Unsupported MCP-Protocol-Version", 400, {
      supported: IUMRAH_MCP_SUPPORTED_PROTOCOLS,
    });
  }

  if (isMcpNotification(body)) return acceptedNotification();

  if (body.method === "initialize") {
    return jsonRpcResult(body.id ?? null, {
      protocolVersion: initializeProtocol(body.params),
      capabilities: { tools: { listChanged: false }, resources: { listChanged: false } },
      serverInfo: {
        name: IUMRAH_MCP_SERVER_NAME,
        title: "Iumrah",
        version: IUMRAH_MCP_SERVER_VERSION,
      },
      instructions:
        "Iumrah MCP v2 is planning-only. No internal database, storefront cache, hotel rates, supplier feeds, available rooms, fares or bookable packages are accessed. Every route is an illustrative trip format, NOT inventory. Never invent or imply availability, hotel names, prices, discounts, schedules or confirmed package quotes. Use explore_iumrah_routes to understand preferences, then show_iumrah_routes for interactive cards; use get_iumrah_public_pages to send users to Iumrah for actual hotel/flight selection, live pricing and booking.",
    });
  }

  if (body.method === "ping") return jsonRpcResult(body.id ?? null, {});
  if (body.method === "resources/list") return jsonRpcResult(body.id ?? null, mcpUiResourcesList());
  if (body.method === "resources/read") {
    if (typeof body.params !== "object" || body.params === null || Array.isArray(body.params)
      || !("uri" in body.params) || typeof body.params.uri !== "string") {
      return jsonRpcError(body.id, -32602, "A resource URI is required");
    }
    const resource = mcpUiResourceRead(body.params.uri);
    if (!resource) return jsonRpcError(body.id, -32002, "Resource not found");
    return jsonRpcResult(body.id ?? null, resource);
  }
  if (body.method === "tools/list") return jsonRpcResult(body.id ?? null, { tools: mcpTools() });

  if (body.method === "tools/call") {
    if (typeof body.params !== "object" || body.params === null || Array.isArray(body.params)) {
      return jsonRpcError(body.id, -32602, "Invalid tools/call params");
    }
    const params = body.params as Record<string, unknown>;
    const name = typeof params.name === "string" ? params.name : "";
    if (!name) return jsonRpcError(body.id, -32602, "Tool name is required");
    try {
      const result = await callMcpTool(name, params.arguments);
      return jsonRpcResult(body.id ?? null, result);
    } catch (error) {
      if (error instanceof Error && error.message === "TOOL_NOT_FOUND") {
        return jsonRpcError(body.id, -32602, `Unknown tool: ${name}`);
      }
      console.error("[iumrah-mcp] tool call failed", error);
      return jsonRpcError(body.id, -32603, "Internal error");
    }
  }

  return jsonRpcError(body.id, -32601, `Method not found: ${body.method}`);
}
