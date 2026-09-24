import type { Metadata } from "next";
import { ChatGPTIntegrationPage } from "@/components/integrations/ChatGPTIntegrationPage";

export const metadata: Metadata = {
  title: "ChatGPT — iumrah",
  description: "Search Iumrah's public Umrah package catalog through ChatGPT.",
};

export default function ChatGPTIntegrationRoute() {
  return <ChatGPTIntegrationPage />;
}
