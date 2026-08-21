import { AdminBookingDetailPage } from "@/components/AdminBookingDetail";
export const metadata = { title: "Booking · iumrah Control", robots: { index: false, follow: false } };
export default async function AdminBookingRoute({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <AdminBookingDetailPage id={id} />; }
