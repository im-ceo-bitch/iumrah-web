import type { Metadata } from "next";
import { HelpCenterClient } from "@/components/help/HelpCenterClient";

export const metadata: Metadata = {
  title: "Центр помощи | iumrah",
  description: "Инструкции по бронированию индивидуальной Умры, оплате, документам, изменениям и поддержке в поездке.",
};

export default function HelpPage() {
  return <HelpCenterClient />;
}
