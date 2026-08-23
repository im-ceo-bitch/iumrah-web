import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://iumrah.app"),
  title: { default: "iumrah — Personal Umrah Packages", template: "%s | iumrah" },
  description: "Build a personal Umrah journey with flights, Makkah, Madinah, transfers and iumrah Care in one clear package.",
  applicationName: "iumrah",
  creator: "iumrah Project",
  publisher: "iumrah Project",
  category: "travel",
  referrer: "origin-when-cross-origin",
  appleWebApp: { capable: true, title: "iumrah", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0d0b0a" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://iumrah.app/#organization",
      name: "iumrah Project",
      alternateName: "iumrah",
      url: "https://iumrah.app",
      logo: "https://iumrah.app/iumrah-logo-square.png",
      description: "Personal Umrah journey planning and support platform.",
    },
    {
      "@type": "WebSite",
      "@id": "https://iumrah.app/#website",
      url: "https://iumrah.app",
      name: "iumrah",
      alternateName: "iumrah Project",
      publisher: { "@id": "https://iumrah.app/#organization" },
      inLanguage: ["en", "ru", "uz-Latn", "uz-Cyrl"],
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c") }}
        />
        {children}
      </body>
    </html>
  );
}
