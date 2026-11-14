import { forwardCanonicalBooking } from "@/lib/canonical-booking-server";
export const dynamic = "force-dynamic";
export async function POST(request: Request) { return forwardCanonicalBooking(request, "/api/bookings"); }
