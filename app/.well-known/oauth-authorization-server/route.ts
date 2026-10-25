import { authorizationServerMetadata, json } from "@/lib/iumrah-mcp-oauth";
export const dynamic = "force-dynamic";
export async function GET() { return json(authorizationServerMetadata()); }
