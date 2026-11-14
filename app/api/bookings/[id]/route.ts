import { forwardCanonicalBooking } from "@/lib/canonical-booking-server";
export const dynamic = "force-dynamic";
async function handle(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return forwardCanonicalBooking(request, `/api/bookings/${encodeURIComponent(id)}`);
}
export const GET = handle;
export const PATCH = handle;
