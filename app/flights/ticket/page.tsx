import { Suspense } from "react";
import type { Metadata } from "next";
import { FlightTicketPage } from "@/components/flights/FlightTicketPage";

export const metadata: Metadata = {
  title: "Авиабилет — iumrah Flights",
  description: "Маршрут, расписание и проверка актуальной цены авиабилета Aviasales.",
  robots: { index: false, follow: false }, // recent cached fare, not durable SEO content
};

export default function FlightTicketRoute() {
  return <Suspense fallback={<div style={{ minHeight: "100dvh", background: "#f5f5f7" }} />}><FlightTicketPage /></Suspense>;
}
