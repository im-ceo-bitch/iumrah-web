import { NextResponse } from "next/server";
import { accountAuthedUpstream, accountCookieOptions, IUMRAH_ACCOUNT_COOKIE } from "@/lib/iumrah-account";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const upstream = await accountAuthedUpstream(request, "/api/catalog/hotels/client/account/logout", {
    method: "POST",
    body: JSON.stringify({}),
  });
  if (upstream) await upstream.arrayBuffer().catch(() => undefined);
  const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(IUMRAH_ACCOUNT_COOKIE, "", accountCookieOptions(0));
  return response;
}
