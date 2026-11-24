import { notFound } from "next/navigation";
import { AccountTripExperience } from "@/components/account/AccountTripExperience";
export const dynamic = "force-dynamic";
export default async function AccountTripPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^IUM-\d{4}-[A-Z2-9]{7}$/.test(id)) notFound();
  return <AccountTripExperience id={id} />;
}
