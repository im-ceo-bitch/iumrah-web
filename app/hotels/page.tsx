import type { Viewport } from "next";
import { HotelsPage } from "@/components/hotels/HotelsPage";

export const viewport: Viewport = { themeColor: "#09090a", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default function Hotels() {
  return <HotelsPage />;
}
