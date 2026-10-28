import { ISSUER, issueCode, json, oauthEnvironment, validAuthorize } from "@/lib/iumrah-mcp-review-auth";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store", "Content-Type": "text/html; charset=utf-8", "Referrer-Policy": "no-referrer", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'", "X-Content-Type-Options": "nosniff" };
const esc = (value: string) => value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] ?? char));
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  if (!oauthEnvironment()) return new Response("Iumrah OAuth is not yet configured.", { status: 503 });
  if (!validAuthorize(params)) return new Response("Invalid OAuth authorization request.", { status: 400 });
  const fields = [...params.entries()].map(([key, val]) => `<input type="hidden" name="${esc(key)}" value="${esc(val)}">`).join("");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Authorize Iumrah</title><style>body{font:16px -apple-system,BlinkMacSystemFont,Arial,sans-serif;color:#111;background:#f7f7f7;padding:32px 16px}main{max-width:420px;margin:12vh auto;background:white;padding:30px;border:1px solid #ddd;border-radius:18px}h1{font-size:28px;margin:0 0 16px}p{line-height:1.6;color:#555}button{font:inherit;width:100%;padding:14px;border:0;border-radius:10px;background:black;color:white;margin-top:18px}small{color:#666}</style></head><body><main><h1>Iumrah</h1><p>Authorize ChatGPT to view public Umrah route-planning options and airport selectors. This is <strong>guest access</strong>: no Iumrah account, hotel pricing, private bookings or payment data will be accessed.</p><form method="post">${fields}<button type="submit">Continue with public planning</button></form><p><small>Permission: routes:read · <a href="https://iumrah.app/privacy">Privacy</a> · <a href="https://iumrah.app/terms">Terms</a></small></p></main></body></html>`;
  return new Response(html, { headers });
}
export async function POST(request: Request) {
  if (!(request.headers.get("content-type") ?? "").includes("application/x-www-form-urlencoded")) return json({ error: "invalid_request" }, 415);
  const params = new URLSearchParams(await request.text());
  if (!validAuthorize(params)) return json({ error: "invalid_request" }, 400);
  const code = await issueCode(params);
  if (!code) return json({ error: "temporarily_unavailable" }, 503);
  const redirect = new URL(params.get("redirect_uri")!);
  redirect.searchParams.set("code", code);
  redirect.searchParams.set("state", params.get("state")!);
  redirect.searchParams.set("iss", ISSUER);
  return Response.redirect(redirect.toString(), 302);
}
