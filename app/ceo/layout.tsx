import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { absolute: "Abdulaziz — Digital Presence" },
  description: "Personal digital presence of Abdulaziz — product, direction and systems.",
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0908",
};

export default function CeoLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}
