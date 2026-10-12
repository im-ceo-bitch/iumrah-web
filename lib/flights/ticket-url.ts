import type { FlightOffer, VerifiedFlightSegment } from "./discovery";

export type FlightTicket = {
  offer: FlightOffer;
  adults: number;
  children: number;
  infants: number;
  currency: string;
};

/** A complete shareable flight detail URL; no browser session storage required. */
export function flightTicketHref(offer: FlightOffer, adults = 1, children = 0, infants = 0, currency = "usd") {
  const data: FlightTicket = { offer, adults, children, infants, currency };
  return `/flights/ticket?${new URLSearchParams({ ticket: JSON.stringify(data) })}`;
}

export function parseFlightTicket(raw: string | null): FlightTicket | null {
  if (!raw || raw.length > 24000) return null;
  try {
    const v: unknown = JSON.parse(raw);
    if (!v || typeof v !== "object" || Array.isArray(v)) return null;
    const row = v as Record<string, unknown>;
    const src = row.offer;
    if (!src || typeof src !== "object" || Array.isArray(src)) return null;
    const o = src as Record<string, unknown>;
    const iata = (value: unknown) => typeof value === "string" && /^[A-Z]{3}$/.test(value);
    const safe = (value: unknown) => typeof value === "string" && value.length <= 150;
    const nullable = (value: unknown) => value === null || value === undefined || safe(value);
    if (!iata(o.origin) || !iata(o.destination) || !safe(o.id) || !safe(o.departureAt) ||
        !/^\d{4}-\d{2}-\d{2}T/.test(o.departureAt as string) ||
        !Number.isFinite(o.price) || (o.price as number) <= 0 || (o.price as number) > 2000000 ||
        !safe(o.airlineCode) || !safe(o.flightNumber) ||
        !nullable(o.returnAt) || !nullable(o.returnAirlineCode) || !nullable(o.returnFlightNumber) ||
        !Number.isInteger(o.transfers) || (o.transfers as number) < 0 || (o.transfers as number) > 10 ||
        !Number.isFinite(o.durationMinutes) || (o.durationMinutes as number) < 0 ||
        (o.returnTransfers !== null && o.returnTransfers !== undefined && (!Number.isInteger(o.returnTransfers) || (o.returnTransfers as number) < 0)) ||
        (o.returnDurationMinutes !== null && o.returnDurationMinutes !== undefined && (!Number.isFinite(o.returnDurationMinutes) || (o.returnDurationMinutes as number) < 0)) ||
        (o.bookingUrl !== null && o.bookingUrl !== undefined && !(typeof o.bookingUrl === "string" && o.bookingUrl.length <= 2048))) return null;
    const validSegments = (value: unknown, start: string, end: string, transfers: number): VerifiedFlightSegment[] | null => {
      if (!Array.isArray(value) || !value.length || value.length > 8 || (transfers >= 0 && value.length !== transfers + 1)) return null;
      const legs = value as VerifiedFlightSegment[];
      let priorArrival = 0;
      for (const [index, leg] of legs.entries()) {
        if (!leg || !/^[A-Z]{3}$/.test(leg.originAirport) || !/^[A-Z]{3}$/.test(leg.destinationAirport) ||
            typeof leg.airlineCode !== "string" || leg.airlineCode.length > 8 ||
            typeof leg.flightNumber !== "string" || leg.flightNumber.length > 16 ||
            (index ? leg.originAirport !== legs[index - 1].destinationAirport : leg.originAirport !== start)) return null;
        const depart = typeof leg.departureAt === "string" ? Date.parse(leg.departureAt) : NaN;
        const arrive = typeof leg.arrivalAt === "string" ? Date.parse(leg.arrivalAt) : NaN;
        if (!Number.isFinite(depart) || !Number.isFinite(arrive) || arrive <= depart ||
            (index && depart < priorArrival) ||
            !/(?:Z|[+-]\d{2}:\d{2})$/.test(leg.departureAt) ||
            !/(?:Z|[+-]\d{2}:\d{2})$/.test(leg.arrivalAt)) return null;
        priorArrival = arrive;
      }
      return legs[legs.length - 1].destinationAirport === end ? legs : null;
    };
    const clamp = (value: unknown, min: number, max: number) => typeof value === "number" && Number.isInteger(value) ? Math.max(min, Math.min(max, value)) : min;
    return {
      offer: {
        id: o.id as string,
        origin: o.origin as string,
        destination: o.destination as string,
        originAirport: iata(o.originAirport) ? o.originAirport as string : o.origin as string,
        destinationAirport: iata(o.destinationAirport) ? o.destinationAirport as string : o.destination as string,
        price: o.price as number,
        airlineCode: o.airlineCode as string,
        flightNumber: o.flightNumber as string,
        departureAt: o.departureAt as string,
        returnAt: typeof o.returnAt === "string" && /^\d{4}-\d{2}-\d{2}T/.test(o.returnAt) ? o.returnAt : null,
        returnAirlineCode: typeof o.returnAirlineCode === "string" ? o.returnAirlineCode : null,
        returnFlightNumber: typeof o.returnFlightNumber === "string" ? o.returnFlightNumber : null,
        transfers: o.transfers as number,
        returnTransfers: typeof o.returnTransfers === "number" ? o.returnTransfers : null,
        durationMinutes: o.durationMinutes as number,
        returnDurationMinutes: typeof o.returnDurationMinutes === "number" ? o.returnDurationMinutes : null,
        bookingUrl: typeof o.bookingUrl === "string" && o.bookingUrl.length <= 2048 ? o.bookingUrl : null,
        ...(o.outboundSegments === undefined ? {} : { outboundSegments: validSegments(o.outboundSegments, o.origin as string, o.destination as string, o.transfers as number) }),
        ...(o.inboundSegments === undefined ? {} : { inboundSegments: typeof o.returnAt === "string" ? validSegments(o.inboundSegments, o.destination as string, o.origin as string, typeof o.returnTransfers === "number" ? o.returnTransfers : -1) : null }),
      },
      adults: clamp(row.adults, 1, 9),
      children: clamp(row.children, 0, 8),
      infants: clamp(row.infants, 0, 8),
      currency: row.currency === "rub" || row.currency === "eur" ? row.currency : "usd",
    };
  } catch { return null; }
}
