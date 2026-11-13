import type { Metadata, Viewport } from "next";
import { HomePage } from "@/components/home/HomePage";

export const metadata: Metadata = { alternates: { canonical: "https://iumrah.app/" } };

export const viewport: Viewport = { themeColor: "#09090a", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default function Page() {
  return <HomePage />;
}
