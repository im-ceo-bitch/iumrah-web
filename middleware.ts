import { NextResponse, type NextRequest } from "next/server";
import { defaultLanguage, isLanguage } from "@/lib/domain";

const CEO_HOST = "ceo.iumrah.app";
const MAIN_HOST = "iumrah.app";
const PROJECT_HOST = "iumrahproject.com";
const PROJECT_WWW_HOST = "www.iumrahproject.com";
const MAIN_ORIGIN = "https://iumrah.app";
const PROJECT_ORIGIN = "https://iumrahproject.com";

function projectPublicPath(lang: string) {
  return lang === "en" ? "/" : `/${lang}`;
}

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const host = (request.headers.get("host") ?? request.nextUrl.hostname)
    .split(":")[0]
    .toLowerCase();

  // Keep a single canonical hostname for the standalone iumrah Project site.
  if (host === PROJECT_WWW_HOST) {
    const url = new URL(`${PROJECT_ORIGIN}${path}`);
    url.search = request.nextUrl.search;
    return NextResponse.redirect(url, 308);
  }

  // iumrahproject.com is a dedicated, indexable brand/story website. It reuses
  // the existing Project experience without exposing iumrah.app canonicals.
  if (host === PROJECT_HOST) {
    // Framework files and public assets must remain directly accessible on this host.
    if (
      path.startsWith("/_next/") ||
      path === "/robots.txt" ||
      path === "/sitemap.xml" ||
      /\.[A-Za-z0-9]{2,8}$/.test(path)
    ) {
      return NextResponse.next();
    }

    if (path === "/") {
      const url = request.nextUrl.clone();
      url.pathname = "/project-site/en";
      return NextResponse.rewrite(url);
    }

    // The internal rendering path must never become a public/canonical URL.
    if (path === "/project-site" || path.startsWith("/project-site/")) {
      return NextResponse.redirect(new URL(PROJECT_ORIGIN), 308);
    }

    const segments = path.split("/").filter(Boolean);
    const first = segments[0];

    if (first && isLanguage(first)) {
      const rest = segments.slice(1).join("/");
      const canonicalPath = projectPublicPath(first);

      // English lives at the project-domain root; other languages use /ru, /uz, /uz-cyrl.
      if (!rest) {
        if (first === "en") {
          return NextResponse.redirect(new URL(PROJECT_ORIGIN), 308);
        }
        const url = request.nextUrl.clone();
        url.pathname = `/project-site/${first}`;
        return NextResponse.rewrite(url);
      }

      // Normalize old/main-site-style project URLs to this domain's canonical language URL.
      if (rest === "project") {
        return NextResponse.redirect(new URL(`${PROJECT_ORIGIN}${canonicalPath}`), 308);
      }

      // Operational product pages continue on the main iumrah platform.
      const url = new URL(`${MAIN_ORIGIN}${path}`);
      url.search = request.nextUrl.search;
      return NextResponse.redirect(url, 308);
    }

    if (path === "/project") {
      return NextResponse.redirect(new URL(PROJECT_ORIGIN), 308);
    }

    // Non-story product routes belong to iumrah.app.
    const url = new URL(`${MAIN_ORIGIN}/en${path}`);
    url.search = request.nextUrl.search;
    return NextResponse.redirect(url, 308);
  }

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

  // Keep internal alternate-host render paths off the main production hostname.
  if (host === MAIN_HOST && (path === "/project-site" || path.startsWith("/project-site/"))) {
    return NextResponse.redirect(new URL(`/${defaultLanguage}/project`, request.url));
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
