import type { Metadata } from "next";
import { LegalPolicyPage } from "@/components/legal/LegalPolicyPage";

export const metadata: Metadata = {
  title: "Privacy Policy — iumrah",
  description: "iumrah Privacy Policy.",
};

export default function PrivacyPage() {
  return <LegalPolicyPage kind="privacy" />;
}
