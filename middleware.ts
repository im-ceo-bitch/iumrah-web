import { NextResponse, type NextRequest } from "next/server";
import { defaultLanguage, isLanguage } from "@/lib/domain";

const CEO_HOST = "ceo.iumrah.app";
const MAIN_HOST = "iumrah.app";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const host = (request.headers.get("host") ?? request.nextUrl.hostname)
    .split(":")[0]
    .toLowerCase();

  // The CEO subdomain is a separate public experience. Its root is internally
  // served by /ceo, while the browser stays on https://ceo.iumrah.app/.
  if (host === CEO_HOST) {
    if (path === "/") {
      const url = request.nextUrl.clone();
      url.pathname = "/ceo";
      return NextResponse.rewrite(url);
    }

    // Allow only the CEO experience and its own assets on this hostname.
    if (path === "/ceo" || path.startsWith("/ceo/")) {
      return NextResponse.next();
    }

    // Keep framework/static requests untouched.
    if (
      path.startsWith("/_next/") ||
      path === "/favicon.ico" ||
      path === "/icon.svg" ||
      path === "/robots.txt" ||
      path === "/sitemap.xml"
    ) {
      return NextResponse.next();
    }

    // Never expose the main iumrah pages through the CEO hostname.
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // Keep the personal experience off the main production hostname.
  if (host === MAIN_HOST && (path === "/ceo" || path.startsWith("/ceo/"))) {
    return NextResponse.redirect(new URL(`/${defaultLanguage}`, request.url));
  }

  // Original iumrah.app routing remains unchanged.
  if (path === "/") {
    return NextResponse.redirect(new URL(`/${defaultLanguage}`, request.url));
  }

  const first = path.split("/").filter(Boolean)[0];
  if (first && !isLanguage(first) && !path.startsWith("/api")) {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml).*)"],
};
