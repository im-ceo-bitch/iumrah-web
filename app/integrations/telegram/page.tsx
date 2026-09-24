import type { Metadata } from "next";
import { TelegramProductPage } from "@/components/telegram/TelegramProductPage";

export const metadata: Metadata = {
  title: "Telegram — iumrah",
  description: "Connect an iumrah booking to Telegram for booking status, timers and important trip updates.",
};

export default function TelegramIntegrationPage() {
  return <TelegramProductPage />;
}
