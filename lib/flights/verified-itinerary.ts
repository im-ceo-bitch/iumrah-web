/** Port of FlightDiscoveryItineraryValidator from iOS.
 * Only display intermediate airports after *all* segments pass validation.
 * Cached-fare APIs do not supply these details, so null is the normal case.
 */
import type { VerifiedFlightSegment } from "./discovery";

const iata = (value: unknown): value is string => typeof value === "string" && /^[A-Z]{3}$/.test(value.toUpperCase());
const instant = (value: unknown): number | null => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : null;
};
export function verifiedItinerary(
  segments: VerifiedFlightSegment[] | null | undefined,
  origin: string, destination: string, transfers: number,
): VerifiedFlightSegment[] | null {
  if (!Array.isArray(segments) || segments.length === 0 || segments.length > 8) return null;
  if (transfers >= 0 && segments.length !== transfers + 1) return null;
  let previousArrival: number | null = null;
  let previousDestination = "";
  for (const [i, leg] of segments.entries()) {
    if (!leg || !iata(leg.originAirport) || !iata(leg.destinationAirport)) return null;
    if (leg.originAirport.toUpperCase() === leg.destinationAirport.toUpperCase()) return null;
    if (i === 0 && leg.originAirport.toUpperCase() !== origin.toUpperCase()) return null;
    if (i > 0 && leg.originAirport.toUpperCase() !== previousDestination) return null;
    const departure = instant(leg.departureAt);
    const arrival = instant(leg.arrivalAt);
    if (departure === null || arrival === null || arrival <= departure) return null;
    if (previousArrival !== null && departure < previousArrival) return null;
    if (typeof leg.airlineCode !== "string" || leg.airlineCode.length > 8 || typeof leg.flightNumber !== "string" || leg.flightNumber.length > 16) return null;
    previousArrival = arrival;
    previousDestination = leg.destinationAirport.toUpperCase();
  }
  return previousDestination === destination.toUpperCase() ? segments : null;
}
export function layoverMinutes(previous: VerifiedFlightSegment, following: VerifiedFlightSegment): number | null {
  if (previous.destinationAirport.toUpperCase() !== following.originAirport.toUpperCase()) return null;
  const arrival = instant(previous.arrivalAt);
  const departure = instant(following.departureAt);
  return arrival === null || departure === null || departure < arrival ? null : Math.floor((departure - arrival) / 60000);
}
