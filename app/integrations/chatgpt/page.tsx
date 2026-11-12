import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "iumrah",
  robots: { index: false, follow: false },
};

export default function ChatGPTIntegrationRoute() {
  notFound();
}
