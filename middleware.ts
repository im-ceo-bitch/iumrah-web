import { NextResponse, type NextRequest } from "next/server";

const supportedLanguages = [
  "ru",
  "uz",
  "kk",
  "id",
  "ur",
  "tr",
  "ms",
  "bn",
  "en",
  "fr",
  "ar",
] as const;

const defaultLanguage = "en";
const rootDomain = "iumrah.com";

type SupportedLanguage = (typeof supportedLanguages)[number];

function isSupportedLanguage(value: string): value is SupportedLanguage {
  return supportedLanguages.includes(value as SupportedLanguage);
}

function detectLanguage(request: NextRequest): SupportedLanguage {
  const acceptLanguage = request.headers.get("accept-language");

  if (!acceptLanguage) {
    return defaultLanguage;
  }

  const languages = acceptLanguage
    .split(",")
    .map((item) => item.split(";")[0]?.trim().toLowerCase())
    .filter(Boolean);

  for (const language of languages) {
    const shortCode = language.split("-")[0];

    if (isSupportedLanguage(shortCode)) {
      return shortCode;
    }
  }

  return defaultLanguage;
}

function getHost(request: NextRequest) {
  return (
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    ""
  )
    .split(":")[0]
    .toLowerCase();
}

function getAgencySubdomain(host: string) {
  if (!host.endsWith(`.${rootDomain}`)) {
    return null;
  }

  const subdomain = host.replace(`.${rootDomain}`, "");

  if (!subdomain || subdomain === "www" || subdomain === "app") {
    return null;
  }

  return subdomain;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = getHost(request);
  const agencySubdomain = getAgencySubdomain(host);

  if (agencySubdomain) {
    const url = request.nextUrl.clone();
    const firstSegment = pathname.split("/").filter(Boolean)[0];
    const lang = firstSegment && isSupportedLanguage(firstSegment)
      ? firstSegment
      : detectLanguage(request);

    url.pathname = `/${lang}/a/${agencySubdomain}`;

    return NextResponse.rewrite(url);
  }

  if (pathname === "/") {
    const detectedLanguage = detectLanguage(request);
    const url = request.nextUrl.clone();

    url.pathname = `/${detectedLanguage}`;

    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
  ],
};
