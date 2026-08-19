import type { TripInput } from "@/lib/domain";

const DAY_MS = 86_400_000;

function utcDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`);
}

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function addDays(iso: string, days: number) {
  return isoDate(new Date(utcDate(iso).getTime() + days * DAY_MS));
}

export function numberOfNights(startDate: string, endDate: string) {
  return Math.max(1, Math.round((utcDate(endDate).getTime() - utcDate(startDate).getTime()) / DAY_MS));
}

export function splitStay(input: TripInput) {
  const totalNights = numberOfNights(input.startDate, input.endDate);
  const totalDays = totalNights + 1;

  if (!input.includeMadinah) {
    return {
      totalNights,
      totalDays,
      makkahNights: totalNights,
      madinahNights: 0,
      makkahCheckIn: input.startDate,
      makkahCheckOut: input.endDate,
      madinahCheckIn: null,
      madinahCheckOut: null,
    };
  }

  const makkahNights = Math.max(1, Math.min(totalNights - 1, Math.ceil(totalNights * 0.6)));
  const madinahNights = Math.max(1, totalNights - makkahNights);
  const makkahCheckOut = addDays(input.startDate, makkahNights);

  return {
    totalNights,
    totalDays,
    makkahNights,
    madinahNights,
    makkahCheckIn: input.startDate,
    makkahCheckOut,
    madinahCheckIn: makkahCheckOut,
    madinahCheckOut: input.endDate,
  };
}
