import type { Viewport } from "next";
import { AppShell } from "@/components/app/AppShell";
import { BookingClient } from "@/components/booking/BookingClient";

export const viewport: Viewport = { themeColor: "#09090a", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default function BookingPage() {
  return <AppShell><BookingClient /></AppShell>;
}
