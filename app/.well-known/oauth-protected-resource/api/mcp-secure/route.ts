import { json, protectedResourceMetadata } from "@/lib/iumrah-mcp-review-auth";
export const dynamic = "force-dynamic";
export async function GET() { return json(protectedResourceMetadata()); }
