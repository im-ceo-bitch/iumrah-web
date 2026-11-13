import type { Metadata, Viewport } from "next";
import { AccountExperience } from "@/components/account/AccountExperience";

export const metadata: Metadata = {
  title: "Iumrah ID — Account",
  description: "One Iumrah account for your digital pilgrim ID, active trip, hotels, flights and trip history.",
};

export const viewport: Viewport = { themeColor: "#09090a", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default function AccountPage() {
  return <AccountExperience />;
}
