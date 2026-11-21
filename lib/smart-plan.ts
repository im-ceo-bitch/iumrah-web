/**
 * Smart flight recommendations for the web. Operates only on server-published
 * direct flights; it does not invent seat availability, ticket prices, or hotel
 * rates. Any selection must still be resolved and requoted by PackageEngine.
 */
import {
  publishedFlightGroups,
  type CuratedFlightRecommendation,
  type PublishedFlightSelection,
} from "./web-package";

export type SmartFlightCandidate = {
  departureDay: string;
  returnDay: string;
  nights: number;
  deviation: number;
  outgoing: CuratedFlightRecommendation;
  incoming: CuratedFlightRecommendation | null;
  selection: PublishedFlightSelection;
};

const dateDay = (value: string) => Date.parse(`${value.slice(0, 10)}T12:00:00Z`);
const daysBetween = (a: string, b: string) => Math.round((dateDay(b) - dateDay(a)) / 86400000);

export function planPublishedSmartFlights(
  source: CuratedFlightRecommendation[],
  preferences: {
    origin: string;
    month: string;
    durationDays: number;
    scope: "makkah" | "both";
    firstCity: "JED" | "MED";
  },
  todayKey: string = new Date().toISOString().slice(0, 10),
): SmartFlightCandidate[] {
  if (!/^\d{4}-(?:0[1-9]|1[0-2])$/.test(preferences.month) ||
      !/^[A-Z]{3}$/.test(preferences.origin) ||
      !Number.isInteger(preferences.durationDays) ||
      preferences.durationDays < 2 || preferences.durationDays > 30) return [];
  const destination = preferences.scope === "makkah" ? "JED" : preferences.firstCity;
  const returnOrigin = preferences.scope === "makkah" ? "JED" : destination === "MED" ? "JED" : "MED";
  // The published catalogue can contain connecting flights too. Smart's
  // non-stop promise is an enforced filter, not just marketing text.
  const direct = source.filter(item =>
    item.nonstop === true && item.outbound.stops === 0 &&
    (!item.inbound || item.inbound.stops === 0));
  const groups = publishedFlightGroups(direct, preferences.origin, destination, returnOrigin);
  const candidates: SmartFlightCandidate[] = [];
  const add = (outgoing: CuratedFlightRecommendation, incoming: CuratedFlightRecommendation | null,
    departureDay: string, returnDay: string, selection: PublishedFlightSelection) => {
    if (!departureDay.startsWith(preferences.month) || departureDay < todayKey) return;
    const nights = daysBetween(departureDay, returnDay);
    if (nights < 2 || nights > 30 || !Number.isFinite(nights)) return;
    candidates.push({
      departureDay, returnDay, nights,
      deviation: Math.abs(nights - preferences.durationDays),
      outgoing, incoming, selection,
    });
  };
  for (const complete of groups.complete) {
    if (!complete.inboundDate) continue;
    add(complete, null, complete.outboundDate.slice(0, 10), complete.inboundDate.slice(0, 10),
      { completeID: complete.id, outboundID: null, returnID: null });
  }
  for (const outgoing of groups.outbound) {
    for (const incoming of groups.returns) {
      const outDay = outgoing.outboundDate.slice(0, 10);
      const inDay = incoming.outboundDate.slice(0, 10);
      if (daysBetween(outDay, inDay) < 2) continue;
      add(outgoing, incoming, outDay, inDay,
        { completeID: null, outboundID: outgoing.id, returnID: incoming.id });
    }
  }
  const ranked = candidates.sort((a,b) => a.deviation-b.deviation || a.departureDay.localeCompare(b.departureDay) || a.returnDay.localeCompare(b.returnDay));
  const seen = new Set<string>();
  return ranked.filter(item => {
    const key = `${item.departureDay}:${item.returnDay}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0,8);
}
