import type { Metadata } from "next";
import { AccountExperience } from "@/components/account/AccountExperience";

export const metadata: Metadata = {
  title: "Iumrah ID — Account",
  description: "One Iumrah account for your digital pilgrim ID, active trip, hotels, flights and trip history.",
};

export default function AccountPage() {
  return <AccountExperience />;
}
