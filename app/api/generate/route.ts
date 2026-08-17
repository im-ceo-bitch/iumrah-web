import { NextResponse } from "next/server";
import { generateJourney, type TripInput } from "@/lib/package-engine";
import type { HotelPreference } from "@/lib/packages";

const hotelPreferences: HotelPreference[] = ["any", "4+", "5"];

function isIntegerInRange(value: unknown, min: number, max: number) {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}

function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isTripInput(value: unknown): value is TripInput {
  if (!value || typeof value !== "object") return false;
  const input = value as Partial<TripInput>;
  const travelers = input.travelers;

  return (
    typeof input.from === "string" &&
    input.from.trim().length >= 2 &&
    input.from.trim().length <= 80 &&
    isIsoDate(input.startDate) &&
    isIsoDate(input.endDate) &&
    input.endDate > input.startDate &&
    (input.flexibleDays === 0 || input.flexibleDays === 1 || input.flexibleDays === 2) &&
    hotelPreferences.includes(input.hotelPreference as HotelPreference) &&
    Boolean(travelers) &&
    isIntegerInRange(travelers?.adults, 1, 12) &&
    isIntegerInRange(travelers?.children, 0, 8) &&
    isIntegerInRange(travelers?.infants, 0, 4) &&
    isIntegerInRange(travelers?.rooms, 1, 6)
  );
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    if (!isTripInput(body)) {
      return NextResponse.json({ error: "INVALID_TRIP_INPUT" }, { status: 400 });
    }

    const journey = generateJourney({ ...body, from: body.from.trim() });

    return NextResponse.json(
      { journey },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } },
    );
  } catch {
    return NextResponse.json({ error: "GENERATION_FAILED" }, { status: 500 });
  }
}
