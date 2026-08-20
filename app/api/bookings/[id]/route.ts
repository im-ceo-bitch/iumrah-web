import { NextResponse } from "next/server";
import { ensureBookingSchema, getBookingDb, hashBookingToken, isBookingStatus, type BookingPayload } from "@/lib/booking-store";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Params) {
  const { id } = await params;
  const token = request.headers.get("x-booking-token")?.trim() ?? "";
  if (!/^IUM-\d{4}-[A-Z2-9]{7}$/.test(id) || token.length < 24 || token.length > 128) {
    return NextResponse.json({ error: "BOOKING_NOT_FOUND" }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  const db = getBookingDb();
  if (!db) return NextResponse.json({ error: "BOOKING_DB_NOT_CONFIGURED" }, { status: 503, headers: { "Cache-Control": "no-store" } });

  try {
    await ensureBookingSchema(db);
    const tokenHash = await hashBookingToken(token);
    const row = await db.prepare("SELECT status, created_at, updated_at, payload_json FROM bookings WHERE id = ? AND access_token_hash = ? LIMIT 1")
      .bind(id, tokenHash)
      .first<{ status: string; created_at: string; updated_at: string; payload_json: string }>();
    if (!row) return NextResponse.json({ error: "BOOKING_NOT_FOUND" }, { status: 404, headers: { "Cache-Control": "no-store" } });

    const payload = JSON.parse(row.payload_json) as BookingPayload;
    const booking: BookingPayload = {
      ...payload,
      id,
      status: isBookingStatus(row.status) ? row.status : "AVAILABILITY_CHECK",
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
    return NextResponse.json({ booking }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("booking-read-failed", error);
    return NextResponse.json({ error: "BOOKING_READ_FAILED" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
