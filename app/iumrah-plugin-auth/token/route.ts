import { exchangeCode, oauthError } from "@/lib/iumrah-mcp-review-auth";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  if (!(request.headers.get("content-type") ?? "").includes("application/x-www-form-urlencoded")) return oauthError("invalid_request", "Expected form-urlencoded", 415);
  return exchangeCode(new URLSearchParams(await request.text()));
}
