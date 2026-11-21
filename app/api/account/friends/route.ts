import { forwardSecurity } from "@/lib/account-security-gateway";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  return forwardSecurity(request, "/api/package/client/account/friends", { method: "GET", cache: "no-store" });
}
