import type { TripInput } from "@/lib/domain";

const DAY_MS = 86_400_000;

function utcDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`);
}

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number) {
  return isoDate(new Date(utcDate(iso).getTime() + days * DAY_MS));
}

export function numberOfNights(startDate: string, endDate: string) {
  return Math.max(1, Math.round((utcDate(endDate).getTime() - utcDate(startDate).getTime()) / DAY_MS));
}

export function outboundAirport(input: TripInput): "JED" | "MED" {
  if (!input.includeMadinah) return "JED";
  return input.arrivalAirportCode === "MED" ? "MED" : "JED";
}

export function returnAirport(input: TripInput): "JED" | "MED" {
  if (!input.includeMadinah) return "JED";
  return outboundAirport(input) === "JED" ? "MED" : "JED";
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

  const requestedMakkah = Number.isInteger(input.makkahNights) ? Math.max(1, Number(input.makkahNights)) : null;
  const requestedMadinah = Number.isInteger(input.madinahNights) ? Math.max(1, Number(input.madinahNights)) : null;

  let makkahNights: number;
  let madinahNights: number;
  if (requestedMakkah && requestedMadinah && requestedMakkah + requestedMadinah === totalNights) {
    makkahNights = requestedMakkah;
    madinahNights = requestedMadinah;
  } else if (requestedMakkah && requestedMakkah < totalNights) {
    makkahNights = requestedMakkah;
    madinahNights = totalNights - requestedMakkah;
  } else if (requestedMadinah && requestedMadinah < totalNights) {
    madinahNights = requestedMadinah;
    makkahNights = totalNights - requestedMadinah;
  } else {
    makkahNights = Math.max(1, Math.min(totalNights - 1, Math.ceil(totalNights * 0.6)));
    madinahNights = Math.max(1, totalNights - makkahNights);
  }

  // The itinerary order follows the selected arrival airport. If the user lands in
  // Madinah first, the stay is Madinah -> Makkah; otherwise Makkah -> Madinah.
  if (outboundAirport(input) === "MED") {
    const madinahCheckIn = input.startDate;
    const madinahCheckOut = addDays(input.startDate, madinahNights);
    return {
      totalNights,
      totalDays,
      makkahNights,
      madinahNights,
      makkahCheckIn: madinahCheckOut,
      makkahCheckOut: input.endDate,
      madinahCheckIn,
      madinahCheckOut,
    };
  }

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
