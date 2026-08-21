import type {
  AlternativeQuote,
  HotelCandidate,
  PackageCustomization,
  PackagePlan,
  PackageSelection,
  PackageServiceId,
  PartyPricePreview,
  PlanId,
  RoomConfiguration,
  SearchCatalog,
  Travelers,
  TripInput,
  VehicleConfiguration,
} from "@/lib/domain";
import { travelerCount } from "@/lib/domain";
import { splitStay } from "@/lib/trip-utils";
import { PRICING_CONFIG, roundPublicPrice } from "@/lib/pricing/config";

const SAR_PER_USD = 3.75;

export type InternalPricingResult = {
  totalCost: number;
  baseSellingPrice: number;
  paymentFeeAmount: number;
  sellingPrice: number;
  markupAmount: number;
  estimatedProfit: number;
  costFlights: number;
  costHotel: number;
  costVisa: number;
  costMeals: number;
  costTransfer: number;
  costGuide: number;
  costZiyarat: number;
};

type QuoteCore = {
  totalUsd: number;
  perPilgrimUsd: number;
  roomConfiguration: RoomConfiguration;
  vehicleConfiguration: VehicleConfiguration;
  includedServices: PackageServiceId[];
  internal: InternalPricingResult;
};

export function defaultCustomization(input: TripInput): PackageCustomization {
  return {
    accompaniment: true,
    guideMeetingPoint: "airport",
    ziyaratMakkah: true,
    ziyaratMadinah: input.includeMadinah,
    meals: true,
    esim: false,
  };
}

function toUsd(amount: number, currency: "USD" | "SAR") {
  return currency === "USD" ? amount : amount / SAR_PER_USD;
}

function flightCostUsd(catalog: SearchCatalog, id: string, travellers: Travelers) {
  const flight = catalog.flights.find((item) => item.id === id);
  if (!flight) throw new Error(`Missing flight ${id}`);
  const oneTraveller = toUsd(flight.outboundPrice, flight.outboundCurrency) + toUsd(flight.returnPrice, flight.returnCurrency);
  // Current search providers expose one public fare. Until child/infant fare data
  // is normalized separately, every traveller is conservatively priced at that fare.
  return oneTraveller * Math.max(1, travelerCount(travellers));
}

function hotelOneRoomUsd(hotels: HotelCandidate[], id: string) {
  const hotel = hotels.find((item) => item.id === id);
  if (!hotel) throw new Error(`Missing hotel ${id}`);
  return toUsd(hotel.totalPrice, hotel.currency);
}

export function resolveRoomConfiguration(travellers: Travelers): RoomConfiguration {
  const bedOccupants = Math.max(1, travellers.adults + travellers.children);
  const capacityPerRoom = 4;
  const minimumRooms = Math.max(1, Math.ceil(bedOccupants / capacityPerRoom));
  const rooms = Math.max(travellers.rooms, minimumRooms);

  let label: string;
  if (rooms > 1) label = `${rooms} Rooms`;
  else if (bedOccupants <= 1) label = "1 Single Room";
  else if (bedOccupants === 2) label = "1 Double Room";
  else if (bedOccupants === 3) label = "1 Triple Room";
  else label = "1 Quad Room";

  return { rooms, label, capacityPerRoom };
}

export function resolveVehicleConfiguration(travellers: Travelers): VehicleConfiguration {
  const capacityPerVehicle = PRICING_CONFIG.transfer.sedanCapacity;
  const vehicles = Math.max(1, Math.ceil(travelerCount(travellers) / capacityPerVehicle));
  return { vehicles, type: "Sedan", capacityPerVehicle };
}

function includedServices(input: TripInput, customization: PackageCustomization): PackageServiceId[] {
  const services: PackageServiceId[] = ["flight", "makkahHotel"];
  if (input.includeMadinah) services.push("madinahHotel");
  services.push("visa");
  if (customization.meals) services.push("meals");
  services.push("transfer");
  if (customization.accompaniment) services.push("accompaniment");
  if (customization.ziyaratMakkah) services.push("ziyaratMakkah");
  if (input.includeMadinah && customization.ziyaratMadinah) services.push("ziyaratMadinah");
  services.push("care");
  if (customization.esim) services.push("esim");
  return services;
}

function calculateCore(
  input: TripInput,
  catalog: SearchCatalog,
  planId: PlanId,
  selection: PackageSelection,
  customization: PackageCustomization,
): QuoteCore {
  const count = Math.max(1, travelerCount(input.travelers));
  const stay = splitStay(input);
  const roomConfiguration = resolveRoomConfiguration(input.travelers);
  const vehicleConfiguration = resolveVehicleConfiguration(input.travelers);

  const costFlights = flightCostUsd(catalog, selection.flightId, input.travelers);
  const makkahHotelCost = hotelOneRoomUsd(catalog.makkahHotels, selection.makkahHotelId) * roomConfiguration.rooms;
  const madinahHotelCost = input.includeMadinah && selection.madinahHotelId
    ? hotelOneRoomUsd(catalog.madinahHotels, selection.madinahHotelId) * roomConfiguration.rooms
    : 0;
  const costHotel = makkahHotelCost + madinahHotelCost;

  const costVisa = PRICING_CONFIG.visaPerTravellerUsd * count;
  const mealTravellers = input.travelers.adults + input.travelers.children;
  const costMeals = customization.meals
    ? PRICING_CONFIG.mealPerDayUsd[planId] * stay.totalDays * mealTravellers
    : 0;

  const transferUnit = input.includeMadinah
    ? PRICING_CONFIG.transfer.withMadinahPerSedanUsd
    : PRICING_CONFIG.transfer.makkahOnlyPerSedanUsd;
  const costTransfer = transferUnit * vehicleConfiguration.vehicles;

  const costGuide = customization.accompaniment
    ? (input.includeMadinah
        ? PRICING_CONFIG.accompanimentWithMadinahPerGroupUsd
        : PRICING_CONFIG.accompanimentMakkahOnlyPerGroupUsd)
    : 0;

  const costZiyarat =
    (customization.ziyaratMakkah ? PRICING_CONFIG.makkahZiyaratPerGroupUsd : 0) +
    (input.includeMadinah && customization.ziyaratMadinah ? PRICING_CONFIG.madinahZiyaratPerGroupUsd : 0);

  const esimCost = customization.esim ? PRICING_CONFIG.esimUnitCostUsd * count : 0;
  const careCost = PRICING_CONFIG.careVariableCostUsd;

  const totalCost = costFlights + costHotel + costVisa + costMeals + costTransfer + costGuide + costZiyarat + esimCost + careCost;
  const markupAmount = totalCost * PRICING_CONFIG.packageMarkupRate;
  const baseSellingPrice = totalCost + markupAmount;
  const sellingPrice = baseSellingPrice / (1 - PRICING_CONFIG.paymentFeeRate);
  const paymentFeeAmount = sellingPrice - baseSellingPrice;
  const estimatedProfit = sellingPrice - paymentFeeAmount - totalCost;

  // Round only the public per-pilgrim price, then derive the public group total
  // from that value. This guarantees that the numbers displayed to the user
  // always reconcile exactly: per pilgrim × traveller count = total.
  const perPilgrimUsd = roundPublicPrice(sellingPrice / count);
  const totalUsd = perPilgrimUsd * count;

  return {
    totalUsd,
    perPilgrimUsd,
    roomConfiguration,
    vehicleConfiguration,
    includedServices: includedServices(input, customization),
    internal: {
      totalCost,
      baseSellingPrice,
      paymentFeeAmount,
      sellingPrice,
      markupAmount,
      estimatedProfit,
      costFlights,
      costHotel,
      costVisa,
      costMeals,
      costTransfer,
      costGuide,
      costZiyarat,
    },
  };
}

function inputForAdultParty(input: TripInput, adults: number): TripInput {
  const rooms = Math.max(1, Math.ceil(adults / 4));
  return {
    ...input,
    travelers: { adults, children: 0, infants: 0, rooms },
  };
}

function groupSavings(
  input: TripInput,
  catalog: SearchCatalog,
  planId: PlanId,
  selection: PackageSelection,
  customization: PackageCustomization,
  actualTotalUsd: number,
) {
  const count = travelerCount(input.travelers);
  if (count <= 1 || input.travelers.children > 0 || input.travelers.infants > 0) return 0;
  const solo = calculateCore(inputForAdultParty(input, 1), catalog, planId, selection, customization);
  return Math.max(0, roundPublicPrice(solo.totalUsd * count - actualTotalUsd));
}

function partyPreviews(
  input: TripInput,
  catalog: SearchCatalog,
  planId: PlanId,
  selection: PackageSelection,
  customization: PackageCustomization,
): PartyPricePreview[] {
  if (input.travelers.children > 0 || input.travelers.infants > 0) return [];
  const currentCount = travelerCount(input.travelers);
  return [1, 2, 3, 4].map((travellers) => {
    const previewInput = travellers === currentCount ? input : inputForAdultParty(input, travellers);
    const preview = calculateCore(previewInput, catalog, planId, selection, customization);
    return {
      travellers,
      totalUsd: preview.totalUsd,
      perPilgrimUsd: preview.perPilgrimUsd,
      roomConfiguration: preview.roomConfiguration,
    };
  });
}

function alternativeQuotes(
  input: TripInput,
  catalog: SearchCatalog,
  planId: PlanId,
  selection: PackageSelection,
  customization: PackageCustomization,
) {
  const quote = (next: PackageSelection): AlternativeQuote => {
    const result = calculateCore(input, catalog, planId, next, customization);
    const id = next.flightId !== selection.flightId
      ? next.flightId
      : next.makkahHotelId !== selection.makkahHotelId
        ? next.makkahHotelId
        : next.madinahHotelId ?? "";
    return { id, totalUsd: result.totalUsd, perPilgrimUsd: result.perPilgrimUsd };
  };

  const requestedStars = Number(input.hotelPreference);
  return {
    flights: catalog.flights.map((item) => quote({ ...selection, flightId: item.id })),
    makkahHotels: catalog.makkahHotels
      .filter((item) => item.stars === requestedStars)
      .map((item) => quote({ ...selection, makkahHotelId: item.id })),
    madinahHotels: input.includeMadinah
      ? catalog.madinahHotels
          .filter((item) => item.stars === requestedStars)
          .map((item) => quote({ ...selection, madinahHotelId: item.id }))
      : [],
  };
}

export function calculatePackagePlan(
  input: TripInput,
  catalog: SearchCatalog,
  planId: PlanId,
  selection: PackageSelection,
  customization: PackageCustomization,
): PackagePlan {
  const core = calculateCore(input, catalog, planId, selection, customization);
  return {
    id: planId,
    totalUsd: core.totalUsd,
    perPilgrimUsd: core.perPilgrimUsd,
    groupSavingsUsd: groupSavings(input, catalog, planId, selection, customization, core.totalUsd),
    selection,
    customization,
    roomConfiguration: core.roomConfiguration,
    vehicleConfiguration: core.vehicleConfiguration,
    includedServices: core.includedServices,
    partyPreviews: partyPreviews(input, catalog, planId, selection, customization),
    alternativeQuotes: alternativeQuotes(input, catalog, planId, selection, customization),
  };
}

export function debugPackagePricing(
  input: TripInput,
  catalog: SearchCatalog,
  planId: PlanId,
  selection: PackageSelection,
  customization: PackageCustomization,
) {
  return calculateCore(input, catalog, planId, selection, customization).internal;
}
