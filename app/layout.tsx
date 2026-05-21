import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://iumrah.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "iumrah",
  title: {
    default: "iumrah — Premium Umrah Guidance",
    template: "%s",
  },
  description:
    "Premium Umrah guidance for pilgrims and modern Umrah agencies, with step-by-step flow, Voice Guide, offline support, multilingual access, and branded agency experiences.",
  keywords: [
    "iumrah",
    "Umrah",
    "Umrah guide",
    "Umrah app",
    "Umrah platform",
    "Umrah voice guide",
    "Umrah agency platform",
    "branded Umrah app",
    "pilgrim guidance",
    "Muslim travel",
  ],
  authors: [{ name: "iumrah project" }],
  creator: "iumrah project",
  publisher: "iumrah project",
  openGraph: {
    type: "website",
    siteName: "iumrah",
    title: "iumrah — Premium Umrah Guidance",
    description:
      "Step-by-step Umrah flow, Voice Guide, offline support, multilingual access, and branded agency experiences.",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: "iumrah — Premium Umrah Guidance",
    description:
      "Premium Umrah guidance for pilgrims and modern Umrah agencies.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}