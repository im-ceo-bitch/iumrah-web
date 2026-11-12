import type { Metadata, Viewport } from "next";
import { SiteLocaleProvider } from "@/components/site/SiteLocaleProvider";
import { PrimaryTabHeader } from "@/components/platform/PrimaryTabHeader";
import { SiteHeader } from "@/components/site/SiteHeader";
import { CupertinoIconScope } from "@/components/design/CupertinoIconScope";
import { MarketingFooter } from "@/components/home/MarketingFooter";
import "./design-system.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://iumrah.app"),
  title: "iumrah — Independent Umrah",
  description: "Build and book your Umrah package with direct flights, curated hotels and iumrah Care.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f6f7f9",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <head>
        <link
          rel="preload"
          href="/vendor/cupertino_icons/1.0.9/assets/CupertinoIcons.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <SiteLocaleProvider><CupertinoIconScope><SiteHeader /><PrimaryTabHeader />{children}<MarketingFooter /></CupertinoIconScope></SiteLocaleProvider>
      </body>
    </html>
  );
}
