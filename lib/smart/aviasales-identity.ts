/** Port of JourneyStore.aviasalesProviderIdentity from iOS V7.
 * The PackageEngine MUST re-resolve the selected identity against supplier Data API.
 */
import type { DirectJourneyOption, StorefrontLeg } from "../web-package";
import type { SmartPreferences, SmartPlanResponse } from "./ios-v7-contract";

type RawPair = NonNullable<SmartPlanResponse["dataPairs"]>[number];
type Offer = {
  id: string; origin: string; destination: string; airlineName: string;
  airlineCode: string; flightNumber: string;
  departureAt: string; arrivalAt: string; durationMinutes: number; transfers: number;
};
const IATA = /^[A-Z]{3}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const clean = (value: unknown) => typeof value === "string" ? value.trim() : "";
const identityToken = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "") || "-";

function readOffer(input: unknown): Offer {
  if (!input || typeof input !== "object") throw Error("SMART_DATA_OFFER_INVALID");
  const raw = input as Record<string, unknown>;
  const origin = clean(raw.origin).toUpperCase();
  const destination = clean(raw.destination).toUpperCase();
  const airlineCode = clean(raw.airlineCode).toUpperCase();
  const flightNumber = clean(raw.flightNumber).toUpperCase();
  const departureAt = clean(raw.departureAt);
  const departureMs = Date.parse(departureAt);
  const durationMinutes = Number(raw.durationMinutes);
  const transfers = Number(raw.transfers ?? raw.stops);
  // The real Smart DataPair does not promise arrivalAt. See Business
  // package-engine/src/smart-configurator.ts (DataOffer). iOS derives arrival
  // from departureAt + durationMinutes when staging cached offers.
  const arrivalAt = clean(raw.arrivalAt) || (Number.isFinite(departureMs) && Number.isFinite(durationMinutes)
    ? new Date(departureMs + durationMinutes * 60_000).toISOString() : "");
  if (!IATA.test(origin) || !IATA.test(destination) || origin === destination ||
    !DAY.test(departureAt.slice(0,10)) || !Number.isFinite(departureMs) ||
    !Number.isFinite(Date.parse(arrivalAt)) || Date.parse(arrivalAt) <= departureMs ||
    !Number.isInteger(durationMinutes) || durationMinutes <= 0 || durationMinutes > 3 * 24 * 60 ||
    !Number.isInteger(transfers) || transfers < 0 || transfers > 5 ||
    !airlineCode || !flightNumber || !/^[A-Z0-9]{2,5}$/.test(airlineCode))
    throw Error("SMART_DATA_OFFER_INVALID");
  return {id:clean(raw.id),origin,destination,departureAt,arrivalAt,airlineCode,flightNumber,
    airlineName:clean(raw.airlineName)||airlineCode,durationMinutes,transfers};
}
function leg(offer: Offer): StorefrontLeg {
  return {airline:offer.airlineName,airline_code:offer.airlineCode,flight_number:offer.flightNumber,
    origin:offer.origin,destination:offer.destination,departure_at:offer.departureAt,
    arrival_at:offer.arrivalAt,stops:offer.transfers,duration_minutes:offer.durationMinutes,cabin_class:"economy"};
}
export function smartAviasalesJourney(pair: RawPair, p: SmartPreferences, today: string): DirectJourneyOption {
  if(p.party.childAges.length) throw Error("SMART_AVIASALES_PARTY_FARE_UNAVAILABLE");
  const outbound = readOffer(pair.outbound), inbound = readOffer(pair.inbound);
  const first = p.scope === "makkah" ? "JED" : p.firstCity;
  const last = p.scope === "makkah" ? "JED" : first === "JED" ? "MED" : "JED";
  if (outbound.origin !== p.origin || outbound.destination !== first ||
      inbound.origin !== last || inbound.destination !== p.origin ||
      !DAY.test(pair.departureDay) || !DAY.test(pair.returnDay) ||
      pair.departureDay < today || !pair.departureDay.startsWith(p.month) ||
      pair.returnDay <= pair.departureDay ||
      outbound.departureAt.slice(0, 10) !== pair.departureDay ||
      inbound.departureAt.slice(0, 10) !== pair.returnDay ||
      Date.parse(inbound.departureAt) <= Date.parse(outbound.arrivalAt))
    throw Error("SMART_DATA_PAIR_MISMATCH");
  const days = Math.round((Date.parse(`${pair.returnDay}T00:00:00Z`) -
    Date.parse(`${pair.departureDay}T00:00:00Z`)) / 86400000) + 1;
  if (Math.abs(days-p.durationDays)>4) throw Error("SMART_DATA_PAIR_DURATION_INVALID");
  const parts = ["aviasales","pair",outbound.origin,outbound.destination,pair.departureDay,pair.returnDay,
    identityToken(outbound.airlineCode),identityToken(outbound.flightNumber),
    identityToken(inbound.airlineCode),identityToken(inbound.flightNumber)];
  // Twelve tokens represent an open-jaw return, exactly as PackageEngine expects.
  if(inbound.origin!==outbound.destination||inbound.destination!==outbound.origin)
    parts.push(inbound.origin,inbound.destination);
  const providerItineraryId=parts.join(":");
  if(providerItineraryId.length>220) throw Error("SMART_AVIASALES_IDENTITY_INVALID");
  return {id:providerItineraryId,providerItineraryId,
    outboundOfferId:outbound.id||providerItineraryId,inboundOfferId:inbound.id||providerItineraryId,
    outbound:leg(outbound),inbound:leg(inbound),currency:"USD",observedAt:new Date().toISOString()};
}
