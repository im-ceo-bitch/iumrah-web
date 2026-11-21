/** SmartConfiguratorStore.EditKind parity with iOS V7.
 * A supplier-verified package is immutable until its replacement passes a fresh
 * PackageEngine quote. Neither the UI nor a failed supplier response may mutate
 * the previous draft/quoteProof.
 */
import { assembleSmartPublished, assembleSmartDataPair, type SmartAssemblyPhase } from "./assemble-ios-v7";
import type { SmartFlightCandidate } from "@/lib/smart-plan";
import type { SmartPreferences, SmartPlanResponse } from "./ios-v7-contract";
import { requestPackageQuote, type WebPackageDraft } from "@/lib/web-package";
import { validateSupplierRooms } from "@/lib/nuitee/web-quote-contract";

export type SmartVehicle = "malibu" | "carnival" | "yukon";
export const SMART_VEHICLE_CAPACITY: Readonly<Record<SmartVehicle, number>> = {
  malibu: 3, carnival: 7, yukon: 6,
}; // Sources/Models/TransferModels.swift

function checkNotCancelled(signal?: AbortSignal): void {
  if (signal?.aborted) throw new DOMException("Cancelled", "AbortError");
}

export async function repriceSmartSelection(
  previous: WebPackageDraft,
  choice: { transferVehicle: SmartVehicle },
  onPhase: (phase: SmartAssemblyPhase) => void,
  signal?: AbortSignal,
): Promise<WebPackageDraft> {
  checkNotCancelled(signal);
  const count = previous.travelers.adults + previous.travelers.children + previous.travelers.infants;
  if (SMART_VEHICLE_CAPACITY[choice.transferVehicle] < count) {
    throw new Error("SMART_TRANSFER_CAPACITY_UNAVAILABLE");
  }
  if (!previous.nuiteeRooms?.length || !validateSupplierRooms(previous.nuiteeRooms, {
    ...previous.travelers,
    includeMadinah: previous.stay.madinahNights > 0,
    stays: previous.stay,
  })) throw new Error("SMART_ROOM_OCCUPANCY_MISMATCH");
  onPhase("price");
  const quote = await requestPackageQuote({
    tier: previous.tier,
    travelers: previous.travelers,
    journey: previous.journey,
    stay: previous.stay,
    meals: previous.meals,
    transferVehicle: choice.transferVehicle,
    haramainEnabled: previous.haramainEnabled,
    haramainFareClass: previous.haramainFareClass,
    haramainTicketCount: previous.haramainTicketCount,
    makkahHotelId: previous.makkahHotel.id,
    makkahRoomId: previous.makkahRoomId,
    madinahHotelId: previous.stay.madinahNights > 0 ? previous.madinahHotel.id : null,
    madinahRoomId: previous.stay.madinahNights > 0 ? previous.madinahRoomId : null,
    nuiteeRooms: previous.nuiteeRooms,
  });
  checkNotCancelled(signal);
  if (quote.resolvedTier && quote.resolvedTier !== previous.tier) throw new Error("SMART_TIER_MISMATCH");
  if (!quote.quoteId?.startsWith("server-") || !quote.quoteProof?.trim() ||
      quote.bookingAllowed !== true || !Number.isFinite(quote.totalPackagePrice) || quote.totalPackagePrice <= 0) {
    throw new Error("SMART_QUOTE_UNAVAILABLE");
  }
  onPhase("ready");
  return {...previous, transferVehicle: choice.transferVehicle, quote, createdAt: new Date().toISOString()};
}

/** Changing flights can change hotel dates, so do not reuse an old offerId or
 * its original stay windows. Reassemble full supplier inventory and quote first. */
export async function replaceSmartFlight(
  previous: WebPackageDraft,
  candidate: SmartFlightCandidate,
  preferences: SmartPreferences,
  onPhase: (phase: SmartAssemblyPhase) => void,
  signal?: AbortSignal,
): Promise<WebPackageDraft> {
  checkNotCancelled(signal);
  const next = await assembleSmartPublished(candidate, preferences, previous.tier, onPhase, signal);
  checkNotCancelled(signal);
  // iOS carries forward the selected transfer if the passenger capacity allows it.
  if (previous.transferVehicle && previous.transferVehicle !== next.transferVehicle) {
    return repriceSmartSelection(next, {transferVehicle: previous.transferVehicle}, onPhase, signal);
  }
  return next;
}

/** A cached Aviasales DataPair is never an actionable ticket on its own:
 * PackageEngine resolves its exact identity before returning bookingAllowed.
 * Adult-only policy is enforced before contacting suppliers. */
export async function replaceSmartDataFlight(
  previous: WebPackageDraft,
  pair: NonNullable<SmartPlanResponse["dataPairs"]>[number],
  preferences: SmartPreferences,
  onPhase: (phase: SmartAssemblyPhase) => void,
  signal?: AbortSignal,
): Promise<WebPackageDraft> {
  checkNotCancelled(signal);
  if (preferences.party.childAges.length) throw new Error("SMART_AVIASALES_PARTY_FARE_UNAVAILABLE");
  const next = await assembleSmartDataPair(pair, preferences, previous.tier, onPhase, signal);
  checkNotCancelled(signal);
  if (previous.transferVehicle && previous.transferVehicle !== next.transferVehicle) {
    return repriceSmartSelection(next, {transferVehicle:previous.transferVehicle}, onPhase, signal);
  }
  return next;
}
