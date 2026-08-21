export type BookingStatus = "AVAILABILITY_CHECK" | "PAYMENT_PENDING" | "BOOKING_CONFIRMED" | "READY_TO_TRAVEL" | "COMPLETED";
export type AdminLanguage = "ru" | "uz" | "uz-cyrl" | "en";
export type AdminPlanId = "economy" | "standard" | "comfort" | "luxury";

export type BookingSummary = {
  id: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
  lang: AdminLanguage;
  planId: AdminPlanId;
  totalUsd: number;
  perPilgrimUsd: number;
  travelerCount: number;
  rooms: number;
  originCode: string;
  outboundDestination: "JED" | "MED";
  returnOrigin: "JED" | "MED";
  startDate: string;
  endDate: string;
  flightName: string;
  makkahHotel: string;
  madinahHotel: string;
};

export type BookingEvent = {
  id: number;
  status: BookingStatus;
  actorType: "system" | "staff";
  actorId: string;
  note: string;
  createdAt: string;
};

export type Evidence = { url: string; title: string; observedAt: string; faviconUrl?: string | null; imageUrl?: string | null };
export type FlightDetails = {
  id: string; airline: string; outboundOrigin: string; outboundDestination: string; outboundDate: string;
  outboundPrice: number; outboundCurrency: "USD" | "SAR"; returnOrigin: string; returnDestination: string; returnDate: string;
  returnPrice: number; returnCurrency: "USD" | "SAR"; outboundStops: number; returnStops: number;
  outboundDepartureTime?: string | null; outboundArrivalTime?: string | null; returnDepartureTime?: string | null; returnArrivalTime?: string | null;
  outboundDuration?: string | null; returnDuration?: string | null; logoUrl?: string | null; evidence: Evidence[];
};
export type HotelDetails = {
  id: string; city: "makkah" | "madinah"; name: string; stars: 1 | 2 | 3 | 4 | 5; rating: number | null; distanceMeters: number | null;
  checkIn: string; checkOut: string; totalPrice: number; currency: "USD" | "SAR"; imageUrl?: string | null; evidence: Evidence[];
};

export type BookingPayload = {
  id?: string; status?: BookingStatus | "PACKAGE_GENERATED"; createdAt?: string; updatedAt?: string;
  planId?: AdminPlanId; totalUsd?: number; perPilgrimUsd?: number;
  input?: {
    from: string; originCode?: string; arrivalAirportCode?: "JED" | "MED"; cabinClass?: "economy" | "business"; preferredPlan?: AdminPlanId;
    stayPreference?: "value" | "near" | "walkable"; makkahNights?: number; madinahNights?: number; startDate: string; endDate: string;
    flexibleDays: 0 | 1 | 2; hotelPreference: "1" | "2" | "3" | "4" | "5"; includeMadinah: boolean;
    travelers: { adults: number; children: number; infants: number; rooms: number };
  };
  route?: { originCode: string; outboundDestination: "JED" | "MED"; returnOrigin: "JED" | "MED" };
  stay?: { totalDays: number; totalNights: number; makkahCheckIn: string; makkahCheckOut: string; makkahNights: number; madinahCheckIn: string | null; madinahCheckOut: string | null; madinahNights: number };
  selection?: { flightId: string; makkahHotelId: string; madinahHotelId: string | null };
  customization?: { accompaniment: boolean; guideMeetingPoint?: "airport" | "hotel"; ziyaratMakkah: boolean; ziyaratMadinah: boolean; meals: boolean; esim: boolean };
  includedServices?: string[];
  hotelNames?: { makkah: string; madinah: string };
  flight?: string;
  travelerDetails?: {
    contact: { email: string; phone: string; whatsapp: string; emergencyName: string; emergencyPhone: string; emergencyRelation: string; notes: string };
    travelers: Array<{ index: number; kind: "adult" | "child" | "infant"; firstName: string; middleName: string; lastName: string; gender: "male" | "female"; birthDate: string; placeOfBirth: string; nationality: string; countryOfResidence: string; passportNumber: string; passportIssueDate: string; passportExpiryDate: string; passportIssuingCountry: string }>;
    consentAt: string;
  };
  selectionDetails?: {
    generatedAt?: string; pricingMode?: "live" | "search" | "mixed" | "estimate"; pricingNote?: string;
    flight?: FlightDetails | null; makkahHotel?: HotelDetails | null; madinahHotel?: HotelDetails | null;
  };
};

export type BookingDocument = { id: number; bookingId: string; travelerIndex: number; kind: "passport"; fileName: string; contentType: string; sizeBytes: number; createdAt: string; downloadUrl: string };
export type BookingDetail = { booking: BookingSummary; payload: BookingPayload; events: BookingEvent[]; documents?: BookingDocument[] };
export type ChatMessage = { id: number; bookingId: string; senderType: "pilgrim" | "staff"; senderId: string; body: string; createdAt: string };
export type ChatThread = { booking: BookingSummary; lastMessageAt: string; lastMessagePreview: string; lastSenderType: "pilgrim" | "staff" | null; unreadForStaff: boolean };
export type ChatDetail = { booking: BookingSummary; messages: ChatMessage[] };

export const statusCopy: Record<BookingStatus, { label: string; short: string; tone: string }> = {
  AVAILABILITY_CHECK: { label: "Ожидает подтверждения наличия", short: "Наличие", tone: "checking" },
  PAYMENT_PENDING: { label: "Готово к оплате", short: "Оплата", tone: "payment" },
  BOOKING_CONFIRMED: { label: "Бронирование подтверждено", short: "Бронь", tone: "confirmed" },
  READY_TO_TRAVEL: { label: "Готово к поездке", short: "Поездка", tone: "ready" },
  COMPLETED: { label: "Поездка завершена", short: "Готово", tone: "done" },
};
export const nextStatus: Partial<Record<BookingStatus, { status: BookingStatus; action: string; helper: string }>> = {
  AVAILABILITY_CHECK: { status: "PAYMENT_PENDING", action: "Подтвердить наличие", helper: "У клиента откроется этап оплаты." },
  PAYMENT_PENDING: { status: "BOOKING_CONFIRMED", action: "Подтвердить бронирование", helper: "Используйте после получения оплаты и фиксации компонентов." },
  BOOKING_CONFIRMED: { status: "READY_TO_TRAVEL", action: "Отметить готовым к поездке", helper: "Документы и маршрут готовы для паломника." },
  READY_TO_TRAVEL: { status: "COMPLETED", action: "Завершить поездку", helper: "Финальный статус после возвращения." },
};
export const planCopy = { economy: "Эконом", standard: "Стандарт", comfort: "Комфорт", luxury: "Люкс" } as const;
export const languageCopy: Record<AdminLanguage, string> = { ru: "Русский", uz: "O‘zbek", "uz-cyrl": "Ўзбек", en: "English" };
export const serviceCopy: Record<string, string> = {
  flight: "Перелёт", makkahHotel: "Отель · Мекка", madinahHotel: "Отель · Медина", visa: "Виза", meals: "Питание",
  transfer: "Полный трансфер", accompaniment: "Сопровождение", ziyaratMakkah: "Зиярат · Мекка", ziyaratMadinah: "Зиярат · Медина", care: "iumrah Care 24/7", esim: "eSIM",
};
export function money(value: number, currency = "USD") { return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(Number.isFinite(value) ? value : 0); }
export function dateLabel(value: string, includeTime = false) {
  const parsed = new Date(includeTime ? value : `${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return value || "—";
  return new Intl.DateTimeFormat("ru-RU", includeTime ? { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(parsed);
}
export function yesNo(value: boolean | undefined) { return value ? "Да" : "Нет"; }
