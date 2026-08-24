import type { MetadataRoute } from "next";
import { headers } from "next/headers";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = ((await headers()).get("host") ?? "")
    .split(":")[0]
    .toLowerCase();

  if (host === "iumrahproject.com" || host === "www.iumrahproject.com") {
    return {
      rules: {
        userAgent: "*",
        allow: "/",
        disallow: ["/project-site/", "/api/", "/admin"],
      },
      sitemap: "https://iumrahproject.com/sitemap.xml",
      host: "https://iumrahproject.com",
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin", "/*/login", "/*/booking", "/project-site/"],
    },
    sitemap: "https://iumrah.app/sitemap.xml",
    host: "https://iumrah.app",
  };
}
