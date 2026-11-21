/**
 * The native IumrahManualJourneyStore receives components from the Flights and
 * Nuitee catalogues. The web equivalent deliberately stages catalog choices
 * as *unpriced intent*. It must always re-resolve a published flight or live
 * Nuitee offer before a PackageEngine booking quote can exist.
 */
export const MANUAL_FLIGHT_INTENT_KEY = "iumrah.flights.selected.offer.v1";
export const MANUAL_HOTEL_INTENT_KEY = "iumrah.nuitee.hotelSelections.v1";
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const IATA = /^[A-Z]{3}$/;
const MAX_FLIGHT_AGE = 24 * 3600000;
const MAX_ROOM_AGE = 8 * 60000; // shorter than the Nuitee provider quote TTL
const text = (value: unknown) => typeof value === "string" ? value.trim() : "";
const parsedDay = (value: unknown) => {
  const day = text(value).slice(0, 10);
  return DAY.test(day) && Number.isFinite(Date.parse(`${day}T00:00:00Z`)) ? day : "";
};
export type StagedFlightIntent = {
  id: string; origin: string; destination: string; departureDay: string;
  flightNumber: string; airlineCode: string;
  returnDay: string | null; adults: number; addedAt: number;
};
export type StagedRoomIntent = {
  city: "makkah" | "madinah"; hotelId: string; hotelName: string;
  offerId: string; roomId: string; roomName: string;
  checkin: string; checkout: string; adults: number; selectedAt: number;
};
type Readable = Pick<Storage, "getItem">;
export function readManualFlightIntent(storage: Readable, today: string, now = Date.now()): StagedFlightIntent | null {
  try {
    const raw = storage.getItem(MANUAL_FLIGHT_INTENT_KEY);
    if (!raw || raw.length > 16000) return null;
    const staged = JSON.parse(raw) as Record<string, unknown>;
    const offer = staged.offer as Record<string, unknown> | null;
    if (!offer || typeof offer !== "object") return null;
    const origin = text(offer.origin).toUpperCase(), destination = text(offer.destination).toUpperCase();
    const day = parsedDay(offer.departureAt), returned = parsedDay(offer.returnAt);
    const time = Date.parse(text(staged.addedAt));
    const adults = Number(staged.adults);
    if (!IATA.test(origin) || !IATA.test(destination) || origin === destination ||
        day < today || !day || !Number.isFinite(time) || time > now || now - time > MAX_FLIGHT_AGE ||
        !Number.isInteger(adults) || adults < 1 || adults > 6 ||
        Number(staged.children) !== 0 || Number(staged.infants) !== 0 ||
        !text(offer.flightNumber) || !text(offer.airlineCode) ||
        (!["JED", "MED"].includes(origin) && !["JED", "MED"].includes(destination))) return null;
    return { id: text(offer.id), origin, destination, departureDay: day,
      flightNumber: text(offer.flightNumber).toUpperCase(), airlineCode: text(offer.airlineCode).toUpperCase(),
      returnDay: returned > day ? returned : null, adults, addedAt: time };
  } catch { return null; }
}
export function readManualRoomIntent(storage: Readable, city: "makkah" | "madinah", today: string, now = Date.now()): StagedRoomIntent | null {
  try {
    const raw = storage.getItem(MANUAL_HOTEL_INTENT_KEY);
    if (!raw || raw.length > 32000) return null;
    const data = JSON.parse(raw) as Record<string, unknown>;
    const room = data[city] as Record<string, unknown> | null;
    if (!room || room.provider !== "nuitee") return null;
    const selectedAt = Date.parse(text(room.selectedAt));
    const checkin = parsedDay(room.checkin), checkout = parsedDay(room.checkout);
    const adults = Number(room.adults);
    if (!checkin || !checkout || checkin < today || checkout <= checkin ||
        !text(room.hotelId) || !text(room.offerId) || !text(room.roomId) ||
        !Number.isFinite(selectedAt) || selectedAt > now || now - selectedAt > MAX_ROOM_AGE ||
        !Number.isInteger(adults) || adults < 1 || adults > 6) return null;
    return { city, hotelId:text(room.hotelId), hotelName:text(room.hotelName), offerId:text(room.offerId),
      roomId:text(room.roomId), roomName:text(room.roomName), checkin, checkout, adults, selectedAt };
  } catch { return null; }
}
export function matchesPublishedFlight(intent: StagedFlightIntent, option: {
  outbound: { origin: string; destination: string; flight_number: string; airline_code: string };
  outboundDate: string;
}): boolean {
  return option.outbound.origin === intent.origin && option.outbound.destination === intent.destination &&
    option.outbound.flight_number.toUpperCase() === intent.flightNumber &&
    option.outbound.airline_code.toUpperCase() === intent.airlineCode &&
    option.outboundDate.slice(0, 10) === intent.departureDay;
}
export function matchesLiveRoom(intent: StagedRoomIntent, live: {offerId:string;roomId:string},
  hotelId: string, checkin: string, checkout: string, adults: number): boolean {
  return intent.hotelId === hotelId && intent.offerId === live.offerId && intent.roomId === live.roomId &&
    intent.checkin === checkin && intent.checkout === checkout && intent.adults === adults;
}
