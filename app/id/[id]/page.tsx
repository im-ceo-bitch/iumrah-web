import type { Metadata } from "next";
import { PublicIdentityExperience } from "@/components/account/AccountExperience";

export const metadata: Metadata = {
  title: "Iumrah ID — Digital Pilgrim Identity",
  description: "Protected Iumrah digital pilgrim identity and safe trip summary.",
  robots: { index: false, follow: false },
};

export default async function IumrahIDPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ v?: string | string[] }> }) {
  const { id } = await params;
  const query = await searchParams;
  const shareToken = Array.isArray(query.v) ? query.v[0] ?? "" : query.v ?? "";
  return <PublicIdentityExperience id={id} shareToken={shareToken} />;
}
