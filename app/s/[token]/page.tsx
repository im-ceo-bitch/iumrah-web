import type { Metadata } from "next";
import { PublicTrip } from "@/components/booking/PublicTrip";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Shared Umrah · iumrah",
  description: "Read-only shared Umrah journey. Personal data and documents are never displayed.",
  robots: { index: false, follow: false, noarchive: true },
  referrer: "no-referrer",
};
export default async function SharedTripPage({ params }: { params: Promise<{token: string}> }) {
  const { token } = await params;
  return <PublicTrip token={token} />;
}
