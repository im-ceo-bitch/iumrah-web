import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://iumrah.app"),
  title: { default: "iumrah — Personal Umrah", template: "%s — iumrah" },
  description: "Build a personal Umrah package with flights, Makkah, Madinah and iumrah Care in one Journey.",
  applicationName: "iumrah",
  appleWebApp: { capable: true, title: "iumrah", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", colorScheme: "light dark", themeColor: [{ media: "(prefers-color-scheme: light)", color: "#0d0b0a" }, { media: "(prefers-color-scheme: dark)", color: "#09090b" }] };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="ru" suppressHydrationWarning><body>{children}</body></html>; }
