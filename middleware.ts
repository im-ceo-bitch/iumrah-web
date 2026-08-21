import { NextResponse, type NextRequest } from "next/server";
import { defaultLanguage, isLanguage } from "@/lib/domain";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const hostname = request.headers.get("host")?.split(":")[0]?.toLowerCase();

  if (hostname === "ceo.iumrah.app" && path === "/") {
    const destination = request.nextUrl.clone();
    destination.pathname = "/ceo";
    return NextResponse.rewrite(destination);
  }

  if (path === "/") return NextResponse.redirect(new URL(`/${defaultLanguage}`, request.url));
  const first = path.split("/").filter(Boolean)[0];
  if (first && !isLanguage(first) && !path.startsWith("/api")) return NextResponse.next();
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml).*)"] };
