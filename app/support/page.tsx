import type { Viewport } from "next";
import { SupportHomeClient } from "@/components/support/SupportHomeClient";

export const viewport: Viewport = { themeColor: "#09090a", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default function SupportPage() {
  return <SupportHomeClient />;
}
