import type { Metadata, Viewport } from "next";
import { GuestBookingAccess } from "@/components/booking/GuestBookingAccess";

export const metadata: Metadata = {
  title: "Iumrah — My trips",
  description: "Find and manage your Iumrah booking without an account.",
};

export const viewport: Viewport = { themeColor: "#09090a", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default function AccountPage() {
  return <main style={{padding:"16px"}}><GuestBookingAccess /></main>;
}
