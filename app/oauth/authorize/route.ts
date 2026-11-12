// MCP / ChatGPT integration temporarily suspended. No OAuth or application DB access.
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  return Response.json({ error: "service_unavailable", message: "MCP integration temporarily unavailable" }, {
    status: 503, headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(): Promise<Response> {
  return Response.json({ error: "service_unavailable", message: "MCP integration temporarily unavailable" }, {
    status: 503, headers: { "Cache-Control": "no-store" },
  });
}
