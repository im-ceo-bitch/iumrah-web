import type { Metadata } from "next";
import { LegalPolicyPage } from "@/components/legal/LegalPolicyPage";

export const metadata: Metadata = {
  title: "Refund Policy — iumrah",
  description: "iumrah Refund Policy.",
};

export default function RefundPage() {
  return <LegalPolicyPage kind="refund" />;
}
