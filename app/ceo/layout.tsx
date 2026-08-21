import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  metadataBase: new URL("https://ceo.iumrah.app"),
  title: { absolute: "Abdulaziz — Personal Site" },
  description: "Personal digital presence of Abdulaziz — product, automotive, motorsport and the story behind iumrah.",
  alternates: { canonical: "https://ceo.iumrah.app" },
  openGraph: {
    type: "website",
    url: "https://ceo.iumrah.app",
    title: "Abdulaziz — Personal Site",
    description: "Product, automotive, motorsport and the story behind iumrah.",
    images: [{ url: "/ceo/assets/portrait.webp", width: 1254, height: 1254, alt: "Abdulaziz personal site" }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
  themeColor: "#070707",
};

export default function CeoLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}
