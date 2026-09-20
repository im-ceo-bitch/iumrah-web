import type { Metadata } from "next";
import { LegalPolicyPage } from "@/components/legal/LegalPolicyPage";

export const metadata: Metadata = {
  title: "Terms of Use — iumrah",
  description: "iumrah Terms of Use for travel discovery, package configuration and booking.",
};

export default function TermsPage() {
  return <LegalPolicyPage kind="terms" />;
}
