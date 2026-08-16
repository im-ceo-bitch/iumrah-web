import { NextResponse, type NextRequest } from "next/server";
import { defaultLanguage, supportedLanguages, type Language } from "@/lib/i18n";

function detectLanguage(request: NextRequest): Language {
  const accept = request.headers.get("accept-language")?.toLowerCase() ?? "";
  if (accept.includes("uz-cyrl")) return "uz-cyrl";

  for (const token of accept.split(",")) {
    const code = token.trim().split(";")[0]?.split("-")[0];
    if (code && supportedLanguages.includes(code as Language)) return code as Language;
  }
  return defaultLanguage;
}

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname !== "/") return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = `/${detectLanguage(request)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/"],
};
