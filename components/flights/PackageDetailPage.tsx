"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Symbol } from "@/components/design/Symbol";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import {
  loadStorefrontPackages,
  STORE_ORIGINS,
  storefrontOriginCity,
  storefrontStayForPackage,
  type StorefrontPackage,
} from "@/lib/storefront-packages";
import {
  fetchHotelDetail,
  requestPackageQuote,
  resolveHotelRoom,
  savePackageDraft,
  type DirectJourneyOption,
  type StorefrontLeg,
} from "@/lib/web-package";
import styles from "./PackageDetailPage.module.css";

type Direction = "outbound" | "inbound";
type InfoKind = "visa" | "transfer" | "meals" | "guide" | "care" | "refund" | "trust";

type FlightChoice = {
  id: string;
  leg: StorefrontLeg;
  observedAt: string;
  isPrimary: boolean;
  isSelected: boolean;
};

const TEXT = {
  ru: {
    back: "Авиабилеты",
    title: "Пакет Умры",
    configurator: "Iumrah Configurator",
    flights: "Перелёты",
    hotels: "Отели",
    included: "Что включено",
    outbound: "Туда",
    inbound: "Обратно",
    change: "Изменить",
    direct: "прямой",
    days: "дней",
    nights: "ночей",
    makkahOnly: "Только Мекка",
    makkahMadinah: "Мекка + Медина",
    packagePrice: "Итоговая цена поездки",
    perPerson: "за 1 человека",
    forTwo: "пакет на двоих",
    book: "Забронировать поездку",
    preparing: "Подготавливаем бронирование…",
    generated: "Автоматически собрано в Iumrah Configurator",
    flightPickerOut: "Изменить перелёт туда",
    flightPickerIn: "Изменить обратный рейс",
    matching: "Подходящие рейсы",
    other: "Другие актуальные рейсы",
    choose: "Выбрать",
    selected: "Выбран",
    repricing: "Пересчитываем пакет",
    noFlights: "Подходящих рейсов сейчас нет.",
    flightError: "Не удалось пересчитать пакет для этого рейса.",
    departureAirport: "Аэропорт вылета",
    airportHint: "Выберите аэропорт — ниже показаны все актуальные прямые рейсы из базы. Цена билета скрыта; после выбора пересчитывается только итоговая цена пакета.",
    hotelLocked: "Выбор отеля будет доступен следующим обновлением.",
    visa: "Туристическая виза",
    transfer: "Трансферы",
    meals: "Питание",
    guide: "Iumrah Guide",
    care: "Iumrah Care",
    refund: "Политика возврата",
    trust: "Доверие перед бронированием",
    details: "Подробнее",
    done: "Готово",
    departure: "Вылет",
    arrival: "Прилёт",
    duration: "В пути",
    cabin: "Класс",
    flight: "Рейс",
    bookingError: "Не удалось подготовить пакет к бронированию. Попробуйте ещё раз.",
    includedLabel: "Включено в пакет", travelers: "Паломники", travelerSummary: "2 взрослых · 1 номер", makkahZiyarat: "Зияраты в Мекке", madinahZiyarat: "Зияраты в Медине",
  },
  en: {
    back: "Flights", title: "Umrah package", configurator: "Iumrah Configurator", flights: "Flights", hotels: "Hotels", included: "What's included",
    outbound: "Outbound", inbound: "Return", change: "Change", direct: "direct", days: "days", nights: "nights", makkahOnly: "Makkah only", makkahMadinah: "Makkah + Madinah",
    packagePrice: "Final trip price", perPerson: "for 1 person", forTwo: "package for two", book: "Book this trip", preparing: "Preparing booking…",
    generated: "Automatically built in Iumrah Configurator", flightPickerOut: "Change outbound flight", flightPickerIn: "Change return flight", matching: "Matching flights", other: "Other current flights",
    choose: "Choose", selected: "Selected", repricing: "Recalculating package", noFlights: "No matching flights are available right now.", flightError: "This flight could not be applied to the package.",
    departureAirport: "Departure airport", airportHint: "Choose an airport to see every current direct flight in the published inventory. Ticket fares stay hidden; only the final package price is recalculated.",
    hotelLocked: "Hotel changing will be enabled in the next update.", visa: "Tourist visa", transfer: "Transfers", meals: "Meals", guide: "Iumrah Guide", care: "Iumrah Care", refund: "Refund policy",
    trust: "Confidence before booking", details: "Details", done: "Done", departure: "Departure", arrival: "Arrival", duration: "Duration", cabin: "Cabin", flight: "Flight",
    bookingError: "The package could not be prepared for booking. Please try again.",
    includedLabel: "Included in package", travelers: "Pilgrims", travelerSummary: "2 adults · 1 room", makkahZiyarat: "Makkah ziyarat", madinahZiyarat: "Madinah ziyarat",
  },
  uz: {
    back: "Aviachiptalar", title: "Umra paketi", configurator: "Iumrah Configurator", flights: "Parvozlar", hotels: "Mehmonxonalar", included: "Nimalar kiradi",
    outbound: "Borish", inbound: "Qaytish", change: "O‘zgartirish", direct: "to‘g‘ridan-to‘g‘ri", days: "kun", nights: "tun", makkahOnly: "Faqat Makka", makkahMadinah: "Makka + Madina",
    packagePrice: "Safarning yakuniy narxi", perPerson: "1 kishi uchun", forTwo: "ikki kishi uchun paket", book: "Safarni bron qilish", preparing: "Bron tayyorlanmoqda…",
    generated: "Iumrah Configurator avtomatik yig‘di", flightPickerOut: "Borish reysini o‘zgartirish", flightPickerIn: "Qaytish reysini o‘zgartirish", matching: "Mos reyslar", other: "Boshqa dolzarb reyslar",
    choose: "Tanlash", selected: "Tanlangan", repricing: "Paket qayta hisoblanmoqda", noFlights: "Hozir mos reyslar yo‘q.", flightError: "Bu reys bilan paketni qayta hisoblab bo‘lmadi.",
    departureAirport: "Jo‘nash aeroporti", airportHint: "Aeroportni tanlang — quyida bazadagi barcha dolzarb to‘g‘ridan-to‘g‘ri reyslar ko‘rsatiladi. Chipta narxi yashirin; faqat yakuniy paket narxi qayta hisoblanadi.",
    hotelLocked: "Mehmonxona tanlovi keyingi yangilanishda ochiladi.", visa: "Turistik viza", transfer: "Transferlar", meals: "Ovqatlanish", guide: "Iumrah Guide", care: "Iumrah Care", refund: "Qaytarish siyosati",
    trust: "Bron oldidan ishonch", details: "Batafsil", done: "Tayyor", departure: "Jo‘nash", arrival: "Yetib kelish", duration: "Yo‘lda", cabin: "Klass", flight: "Reys",
    bookingError: "Paketni bron qilishga tayyorlab bo‘lmadi. Qayta urinib ko‘ring.",
    includedLabel: "Paketga kiritilgan", travelers: "Ziyoratchilar", travelerSummary: "2 katta · 1 xona", makkahZiyarat: "Makka ziyoratlari", madinahZiyarat: "Madina ziyoratlari",
  },
  "uz-Cyrl": {
    back: "Авиачипталар", title: "Умра пакети", configurator: "Iumrah Configurator", flights: "Парвозлар", hotels: "Меҳмонхоналар", included: "Нималар киради",
    outbound: "Бориш", inbound: "Қайтиш", change: "Ўзгартириш", direct: "тўғридан-тўғри", days: "кун", nights: "тун", makkahOnly: "Фақат Макка", makkahMadinah: "Макка + Мадина",
    packagePrice: "Сафарнинг якуний нархи", perPerson: "1 киши учун", forTwo: "икки киши учун пакет", book: "Сафарни брон қилиш", preparing: "Брон тайёрланмоқда…",
    generated: "Iumrah Configurator автоматик йиғди", flightPickerOut: "Бориш рейсини ўзгартириш", flightPickerIn: "Қайтиш рейсини ўзгартириш", matching: "Мос рейслар", other: "Бошқа долзарб рейслар",
    choose: "Танлаш", selected: "Танланган", repricing: "Пакет қайта ҳисобланмоқда", noFlights: "Ҳозир мос рейслар йўқ.", flightError: "Бу рейс билан пакетни қайта ҳисоблаб бўлмади.",
    departureAirport: "Жўнаш аэропорти", airportHint: "Аэропортни танланг — қуйида базадаги барча долзарб тўғридан-тўғри рейслар кўрсатилади. Чипта нархи яширин; фақат якуний пакет нархи қайта ҳисобланади.",
    hotelLocked: "Меҳмонхона танлови кейинги янгиланишда очилади.", visa: "Туристик виза", transfer: "Трансферлар", meals: "Овқатланиш", guide: "Iumrah Guide", care: "Iumrah Care", refund: "Қайтариш сиёсати",
    trust: "Брон олдидан ишонч", details: "Батафсил", done: "Тайёр", departure: "Жўнаш", arrival: "Етиб келиш", duration: "Йўлда", cabin: "Класс", flight: "Рейс",
    bookingError: "Пакетни брон қилишга тайёрлаб бўлмади. Қайта уриниб кўринг.",
    includedLabel: "Пакетга киритилган", travelers: "Зиёратчилар", travelerSummary: "2 катта · 1 хона", makkahZiyarat: "Макка зиёратлари", madinahZiyarat: "Мадина зиёратлари",
  },
} as const;

const INFO_COPY: Record<InfoKind, Record<"ru" | "en" | "uz" | "uz-Cyrl", { title: string; body: string; bullets?: string[] }>> = {
  visa: {
    ru: { title: "Saudi eVisa для Умры", body: "Туристическая eVisa используется для этой поездки: многократный въезд, срок действия и длительность пребывания определяются условиями выданной визы." },
    en: { title: "Saudi eVisa for Umrah", body: "A tourist eVisa is used for this journey. Entry count, validity and permitted stay follow the visa that is issued." },
    uz: { title: "Umra uchun Saudi eVisa", body: "Ushbu safar uchun turistik eVisa ishlatiladi. Kirish soni, amal qilish muddati va qolish vaqti berilgan viza shartlariga bog‘liq." },
    "uz-Cyrl": { title: "Умра учун Saudi eVisa", body: "Ушбу сафар учун туристик eVisa ишлатилади. Кириш сони, амал қилиш муддати ва қолиш вақти берилган виза шартларига боғлиқ." },
  },
  transfer: {
    ru: { title: "Трансферы поездки", body: "Трансферы связывают аэропорт, отель и переезд между Меккой и Мединой, если Медина включена в маршрут." },
    en: { title: "Trip transfers", body: "Transfers connect the airport, hotel and the Makkah–Madinah intercity leg when Madinah is part of the route." },
    uz: { title: "Safar transferlari", body: "Transferlar aeroport, mehmonxona va Madina kiritilgan bo‘lsa Makka–Madina yo‘lini bog‘laydi." },
    "uz-Cyrl": { title: "Сафар трансферлари", body: "Трансферлар аэропорт, меҳмонхона ва Мадина киритилган бўлса Макка–Мадина йўлини боғлайди." },
  },
  meals: {
    ru: { title: "Питание", body: "Состав питания зависит от категории пакета и выбранного отеля. Доступные дополнительные приёмы пищи пересчитываются в итоговой цене пакета." },
    en: { title: "Meals", body: "Meal inclusion depends on package tier and hotel. Optional meal choices are reflected in the final package price." },
    uz: { title: "Ovqatlanish", body: "Ovqatlanish tarkibi paket toifasi va mehmonxonaga bog‘liq. Qo‘shimcha ovqatlar yakuniy paket narxida qayta hisoblanadi." },
    "uz-Cyrl": { title: "Овқатланиш", body: "Овқатланиш таркиби пакет тоифаси ва меҳмонхонага боғлиқ. Қўшимча овқатлар якуний пакет нархида қайта ҳисобланади." },
  },
  guide: {
    ru: { title: "Iumrah Guide", body: "Команда Iumrah в Саудовской Аравии помогает с ключевыми этапами поездки: встречей, переездами, организационными вопросами Умры и зияратов." },
    en: { title: "Iumrah Guide", body: "The Iumrah team in Saudi Arabia supports the key stages of the journey: arrival, transfers, Umrah logistics and ziyarat." },
    uz: { title: "Iumrah Guide", body: "Saudiya Arabistonidagi Iumrah jamoasi kutib olish, transferlar, Umra va ziyoratlarning tashkiliy bosqichlarida yordam beradi." },
    "uz-Cyrl": { title: "Iumrah Guide", body: "Саудия Арабистонидаги Iumrah жамоаси кутиб олиш, трансферлар, Умра ва зиёратларнинг ташкилий босқичларида ёрдам беради." },
  },
  care: {
    ru: { title: "Iumrah Care", body: "Поддержка остаётся доступной до бронирования и во время поездки по вопросам пакета, оплаты, изменений и маршрута." },
    en: { title: "Iumrah Care", body: "Support remains available before booking and during the journey for package, payment, changes and route questions." },
    uz: { title: "Iumrah Care", body: "Bron qilishdan oldin va safar davomida paket, to‘lov, o‘zgarishlar va yo‘nalish bo‘yicha yordam mavjud." },
    "uz-Cyrl": { title: "Iumrah Care", body: "Брон қилишдан олдин ва сафар давомида пакет, тўлов, ўзгаришлар ва йўналиш бўйича ёрдам мавжуд." },
  },
  refund: {
    ru: { title: "Политика возврата", body: "Возврат рассчитывается отдельно по каждому компоненту.", bullets: [
      "Авиабилеты: базовые тарифы считаются невозвратными, если выбранный тариф прямо не указывает иное. Изменение и возврат — по правилам авиакомпании.",
      "Отели: базовая цена использует невозвратный тариф, если конкретный вариант не показывает бесплатную отмену.",
      "Трансфер: полный возврат не позднее чем за 120 часов до подачи автомобиля; позже удерживается $100. После начала услуги или при неявке возврата нет.",
      "Сервисы Iumrah: неиспользованные сервисы возвращаются до начала соответствующей услуги; начавшаяся или оказанная услуга считается использованной.",
    ] },
    en: { title: "Refund policy", body: "Refunds are calculated separately for every component.", bullets: [
      "Flights: base fares are treated as non-refundable unless the selected fare explicitly states otherwise. Changes and refunds follow airline rules.",
      "Hotels: the base package uses a non-refundable rate unless the selected option shows free cancellation.",
      "Transfer: full refund until 120 hours before pickup; later cancellations carry a $100 fee. No refund after service starts or for no-show.",
      "Iumrah services: unused services are refundable before that service starts; a started or delivered service is treated as used.",
    ] },
    uz: { title: "Qaytarish siyosati", body: "Qaytarish har bir komponent bo‘yicha alohida hisoblanadi.", bullets: ["Aviachiptalar tanlangan tarif va aviakompaniya qoidalariga bog‘liq.", "Mehmonxona bazaviy narxi odatda qaytarilmaydigan tarifga asoslanadi.", "Transfer 120 soatgacha to‘liq qaytariladi; keyin $100 ushlab qolinadi.", "Boshlanmagan Iumrah xizmatlari xizmat boshlanishidan oldin qaytariladi."] },
    "uz-Cyrl": { title: "Қайтариш сиёсати", body: "Қайтариш ҳар бир компонент бўйича алоҳида ҳисобланади.", bullets: ["Авиачипталар танланган тариф ва авиакомпания қоидаларига боғлиқ.", "Меҳмонхона базавий нархи одатда қайтарилмайдиган тарифга асосланади.", "Трансфер 120 соатгача тўлиқ қайтарилади; кейин $100 ушлаб қолинади.", "Бошланмаган Iumrah хизматлари хизмат бошланишидан олдин қайтарилади."] },
  },
  trust: {
    ru: { title: "Доверие перед бронированием", body: "Iumrah фиксирует состав заказа и сумму в бронировании. Отель и Iumrah Services контролируются Iumrah; выполнение, задержка и отмена рейса находятся в зоне ответственности авиакомпании." },
    en: { title: "Confidence before booking", body: "Iumrah records the order contents and amount in the booking. The hotel and Iumrah Services are controlled by Iumrah; flight operation, delay and cancellation remain the airline’s responsibility." },
    uz: { title: "Bron oldidan ishonch", body: "Iumrah buyurtma tarkibi va summasini bron ichida qayd etadi. Mehmonxona va Iumrah Services Iumrah tomonidan nazorat qilinadi; reys aviakompaniya javobgarligida." },
    "uz-Cyrl": { title: "Брон олдидан ишонч", body: "Iumrah буюртма таркиби ва суммасини брон ичида қайд этади. Меҳмонхона ва Iumrah Services Iumrah томонидан назорат қилинади; рейс авиакомпания жавобгарлигида." },
  },
};

function localeCode(locale: string) {
  if (locale === "uz-Cyrl") return "uz-Cyrl-UZ";
  if (locale === "uz") return "uz-UZ";
  if (locale === "en") return "en-US";
  return "ru-RU";
}

function money(value: number | null, currency: string, locale: string) {
  const amount = value ?? 0;
  if (currency.toUpperCase() === "USD") return `${Math.round(amount)} $`;
  return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}

function dateTime(value: string, locale: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
}

function duration(minutes: number) {
  const h = Math.floor(Math.max(0, minutes) / 60);
  const m = Math.max(0, minutes) % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

function airlineLogoSource(code: string) {
  const normalized = code.trim().toUpperCase();
  if (normalized === "C6") return "/iumrah/centrum-air-logo.png";
  return /^[A-Z0-9]{2}$/.test(normalized) ? `https://www.gstatic.com/flights/airline_logos/70px/${normalized}.png` : null;
}

function publicLegToStorefront(leg: StorefrontPackage["outbound"]): StorefrontLeg {
  return {
    airline: leg.airline,
    airline_code: leg.airlineCode,
    flight_number: leg.flightNumber,
    origin: leg.origin,
    destination: leg.destination,
    departure_at: leg.departureAt,
    arrival_at: leg.arrivalAt,
    duration_minutes: leg.durationMinutes,
    stops: leg.stops,
    cabin_class: leg.cabinClass,
  };
}

export function PackageDetailPage({ packageId }: { packageId: string }) {
  const router = useRouter();
  const { locale } = useSiteLocale();
  const t = TEXT[locale];
  const intl = localeCode(locale);
  const [item, setItem] = useState<StorefrontPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Direction | null>(null);
  const [flightSheet, setFlightSheet] = useState<Direction | null>(null);
  const [choices, setChoices] = useState<FlightChoice[]>([]);
  const [choiceOrigins, setChoiceOrigins] = useState<string[]>([]);
  const [pickerOrigin, setPickerOrigin] = useState<string>("");
  const [choicesLoading, setChoicesLoading] = useState(false);
  const [repricing, setRepricing] = useState(false);
  const [flightError, setFlightError] = useState<string | null>(null);
  const [infoSheet, setInfoSheet] = useState<InfoKind | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [heroImageIndex, setHeroImageIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadStorefrontPackages({ maxPackages: 500 })
      .then((items) => {
        if (!cancelled) setItem(items.find((candidate) => candidate.id === packageId) ?? null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [packageId]);

  useEffect(() => {
    if (!flightSheet || !item) return;
    let cancelled = false;
    const query = new URLSearchParams({
      packageId: item.id,
      direction: flightSheet,
      outboundOfferId: item.outboundOfferId,
      inboundOfferId: item.inboundOfferId,
    });
    fetch(`/api/storefront/flight-choices?${query.toString()}`, { cache: "no-store" })
      .then((response) => response.json())
      .then((body: { choices?: FlightChoice[]; originOptions?: string[]; currentOrigin?: string }) => {
        if (cancelled) return;
        const nextChoices = Array.isArray(body.choices) ? body.choices : [];
        const nextOrigins = Array.isArray(body.originOptions) ? body.originOptions : [];
        setChoices(nextChoices);
        setChoiceOrigins(nextOrigins);
        if (flightSheet === "outbound") {
          setPickerOrigin((existing) => existing || body.currentOrigin || item.originCode);
        }
      })
      .catch(() => {
        if (!cancelled) setChoices([]);
      })
      .finally(() => {
        if (!cancelled) setChoicesLoading(false);
      });
    return () => { cancelled = true; };
  }, [flightSheet, item]);

  function openFlightSheet(direction: Direction) {
    setChoices([]);
    setChoiceOrigins([]);
    setPickerOrigin(item?.originCode ?? "");
    setFlightError(null);
    setChoicesLoading(true);
    setFlightSheet(direction);
  }

  async function selectFlight(choice: FlightChoice) {
    if (!item || !flightSheet) return;
    setRepricing(true);
    setFlightError(null);
    try {
      const response = await fetch("/api/storefront/requote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          packageId: item.id,
          direction: flightSheet,
          choiceId: choice.id,
          outboundOfferId: item.outboundOfferId,
          inboundOfferId: item.inboundOfferId,
        }),
      });
      const body = await response.json() as { ok?: boolean; package?: StorefrontPackage };
      if (!response.ok || !body.ok || !body.package) throw new Error("REQUOTE_FAILED");
      setItem(body.package);
      setFlightSheet(null);
    } catch {
      setFlightError(t.flightError);
    } finally {
      setRepricing(false);
    }
  }

  async function bookPackage() {
    if (!item?.makkahHotelId || item.pricePerPerson === null || item.totalPackagePrice === null) return;
    setBookingLoading(true);
    setBookingError(null);
    try {
      const travelers = { adults: 2, children: 0, infants: 0, rooms: 1 };
      const makkahHotel = await fetchHotelDetail(item.makkahHotelId);
      const madinahHotel = item.madinahHotelId ? await fetchHotelDetail(item.madinahHotelId) : makkahHotel;
      const [makkahRoomId, madinahRoomId] = await Promise.all([
        resolveHotelRoom(makkahHotel.id, travelers),
        item.madinahHotelId ? resolveHotelRoom(madinahHotel.id, travelers) : Promise.resolve(null),
      ]);
      const outbound = publicLegToStorefront(item.outbound);
      const inbound = publicLegToStorefront(item.inbound);
      const journey: DirectJourneyOption = {
        id: item.providerItineraryId,
        providerItineraryId: item.providerItineraryId,
        outboundOfferId: item.outboundOfferId,
        inboundOfferId: item.inboundOfferId,
        outbound,
        inbound,
        currency: item.currency,
        observedAt: new Date().toISOString(),
      };
      const stay = storefrontStayForPackage(item.kind, item.startDate, item.endDate);
      const quote = await requestPackageQuote({
        tier: item.tier,
        travelers,
        journey,
        stay,
        meals: { makkahLunch: false, makkahDinner: false, madinahDinner: false },
        transferVehicle: null,
        haramainEnabled: false,
        haramainFareClass: "economy",
        haramainTicketCount: 0,
        makkahHotelId: makkahHotel.id,
        makkahRoomId,
        madinahHotelId: item.kind === "makkah-madinah" ? madinahHotel.id : null,
        madinahRoomId: item.kind === "makkah-madinah" ? madinahRoomId : null,
      });
      savePackageDraft({
        version: 1,
        createdAt: new Date().toISOString(),
        originCode: item.originCode,
        tier: item.tier,
        travelers,
        journey,
        stay,
        meals: { makkahLunch: false, makkahDinner: false, madinahDinner: false },
        transferVehicle: null,
        haramainEnabled: false,
        haramainFareClass: "economy",
        haramainTicketCount: 0,
        makkahHotel,
        madinahHotel,
        makkahRoomId,
        madinahRoomId,
        quote,
      });
      router.push("/booking");
    } catch {
      setBookingError(t.bookingError);
    } finally {
      setBookingLoading(false);
    }
  }

  if (loading) {
    return <main className={styles.page}><div className={styles.loadingCard}><span className={styles.spinner} /><span>{t.repricing}</span></div></main>;
  }

  if (!item) {
    return (
      <main className={styles.page}>
        <div className={styles.notFound}>
          <Symbol name="airplane" size={30} />
          <h1>{t.noFlights}</h1>
          <Link href="/flights" className={styles.neutralButton}>{t.back}</Link>
        </div>
      </main>
    );
  }

  const scope = item.kind === "makkah-only" ? t.makkahOnly : t.makkahMadinah;
  const heroPrice = money(item.pricePerPerson, item.currency, intl);
  const heroImages = item.hotelImages?.length ? item.hotelImages : [item.imageUrl];
  const heroImage = heroImages[Math.min(heroImageIndex, heroImages.length - 1)] ?? item.imageUrl;

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <div className={styles.pageTop}>
          <Link href="/flights" className={styles.backButton}>
            <Symbol name="chevron" size={18} />
            <span>{t.back}</span>
          </Link>
          <span className={styles.pageTitle}>{t.title}</span>
          <span className={styles.topSpacer} />
        </div>

        <section className={styles.hero} style={{ backgroundImage: `linear-gradient(180deg, rgba(8,8,10,.05), rgba(8,8,10,.68)), url("${heroImage.replace(/"/g, "%22")}")` }}>
          {heroImages.length > 1 ? (
            <div className={styles.heroPager} aria-label="Hotel photos">
              {heroImages.map((image, index) => (
                <button
                  type="button"
                  key={`${image}:${index}`}
                  data-active={index === heroImageIndex ? "true" : "false"}
                  aria-label={`Photo ${index + 1}`}
                  onClick={() => setHeroImageIndex(index)}
                />
              ))}
            </div>
          ) : null}
          <div className={styles.heroCopy}>
            <span className={styles.heroKicker}><Symbol name="sparkles" size={17} /> {t.configurator}</span>
            <h1>{item.outbound.origin} → {item.outbound.destination} · {item.inbound.origin} → {item.inbound.destination}</h1>
            <div className={styles.heroPrice}><strong>{heroPrice}</strong><span>{t.perPerson}</span></div>
          </div>
        </section>

        <section className={styles.overview}>
          <span className={styles.overviewIcon}><Symbol name="airplane" size={24} /></span>
          <div>
            <strong>{item.totalDays} {t.days} · {scope}</strong>
            <span>{item.tier.charAt(0).toUpperCase() + item.tier.slice(1)} · {item.totalNights} {t.nights}</span>
          </div>
        </section>

        <SectionTitle eyebrow="IUMRAH FLIGHTS SCANNER" title={t.flights} />
        <FlightLegCard title={t.outbound} leg={item.outbound} expanded={expanded === "outbound"} onToggle={() => setExpanded(expanded === "outbound" ? null : "outbound")} onChange={() => openFlightSheet("outbound")} changeText={t.change} directText={t.direct} labels={t} locale={intl} />
        <FlightLegCard title={t.inbound} leg={item.inbound} expanded={expanded === "inbound"} onToggle={() => setExpanded(expanded === "inbound" ? null : "inbound")} onChange={() => openFlightSheet("inbound")} changeText={t.change} directText={t.direct} labels={t} locale={intl} />

        <SectionTitle eyebrow="IUMRAH HOTELS" title={t.hotels} />
        <div className={styles.hotelCard} aria-label={t.hotelLocked}>
          <div className={styles.hotelImage} style={{ backgroundImage: `url("${item.imageUrl.replace(/"/g, "%22")}")` }} />
          <div className={styles.hotelCopy}>
            <strong>{item.hotelName}</strong>
            <span>{scope} · {item.totalNights} {t.nights}</span>
            <small>{t.hotelLocked}</small>
          </div>
        </div>
        {item.hotelSecondaryName ? (
          <div className={styles.secondaryHotelCard}>
            <Symbol name="bed" size={20} />
            <div><strong>{item.hotelSecondaryName}</strong><span>Madinah</span></div>
          </div>
        ) : null}

        <SectionTitle eyebrow="IUMRAH" title={t.included} />
        <div className={styles.servicesCard}>
          <ServiceButton icon="shield" title={t.visa} subtitle="Saudi eVisa" onClick={() => setInfoSheet("visa")} />
          <ServiceButton icon="car" title={t.transfer} subtitle={t.includedLabel} onClick={() => setInfoSheet("transfer")} />
          <ServiceButton icon="heart" title={t.meals} subtitle={t.includedLabel} onClick={() => setInfoSheet("meals")} />
          <ServiceButton icon="person" title={t.guide} subtitle={t.includedLabel} onClick={() => setInfoSheet("guide")} />
          <StaticServiceRow icon="location" title={t.makkahZiyarat} subtitle={t.includedLabel} />
          {item.kind === "makkah-madinah" ? <StaticServiceRow icon="map" title={t.madinahZiyarat} subtitle={t.includedLabel} /> : null}
          <ServiceButton icon="message" title={t.care} subtitle={t.includedLabel} onClick={() => setInfoSheet("care")} />
        </div>

        <section className={styles.travelersCard}>
          <span className={styles.travelersIcon}><Symbol name="person" size={21} /></span>
          <span><strong>{t.travelers}</strong><small>{t.travelerSummary}</small></span>
          <Symbol name="check" size={18} />
        </section>

        <button type="button" className={styles.refundCard} onClick={() => setInfoSheet("refund")}>
          <span className={styles.trustIcon}><Symbol name="shield" size={19} /></span>
          <span><strong>{t.refund}</strong><small>{t.details}</small></span>
          <Symbol name="chevronRight" size={18} />
        </button>

        <button type="button" className={styles.trustCard} onClick={() => setInfoSheet("trust")}>
          <span className={styles.trustIcon}><Symbol name="shield" size={19} /></span>
          <span><strong>{t.trust}</strong><small>{t.details}</small></span>
          <Symbol name="chevronRight" size={18} />
        </button>

        <section className={styles.priceCard}>
          <span>{t.packagePrice}</span>
          <div className={styles.priceLine}><strong>{heroPrice}</strong><small>{t.perPerson}</small></div>
          <p>{money(item.totalPackagePrice, item.currency, intl)} · {t.forTwo}</p>
        </section>

        {bookingError ? <p className={styles.errorText}>{bookingError}</p> : null}
        <button type="button" className={styles.bookButton} onClick={bookPackage} disabled={bookingLoading}>
          <span>{bookingLoading ? t.preparing : t.book}</span>
          <Symbol name="arrowRight" size={19} />
        </button>

        <span className={styles.generatedStamp}><Symbol name="sparkles" size={15} /> {t.generated}</span>
      </div>

      {flightSheet ? (
        <FlightPickerSheet
          direction={flightSheet}
          title={flightSheet === "outbound" ? t.flightPickerOut : t.flightPickerIn}
          choices={choices}
          originOptions={choiceOrigins}
          pickerOrigin={pickerOrigin}
          currentOrigin={item.originCode}
          expectedSaudi={flightSheet === "outbound" ? item.outbound.destination : item.inbound.origin}
          loading={choicesLoading}
          repricing={repricing}
          error={flightError}
          t={t}
          locale={intl}
          onClose={() => setFlightSheet(null)}
          onOriginChange={setPickerOrigin}
          onSelect={selectFlight}
        />
      ) : null}

      {infoSheet ? (
        <InfoSheet kind={infoSheet} locale={locale} done={t.done} onClose={() => setInfoSheet(null)} />
      ) : null}
    </main>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return <div className={styles.sectionTitle}><span>{eyebrow}</span><h2>{title}</h2></div>;
}

function FlightLegCard({ leg, title, expanded, onToggle, onChange, changeText, directText, labels, locale }: {
  leg: StorefrontPackage["outbound"];
  title: string;
  expanded: boolean;
  onToggle: () => void;
  onChange: () => void;
  changeText: string;
  directText: string;
  labels: { departure: string; arrival: string; duration: string; cabin: string; flight: string };
  locale: string;
}) {
  const logo = airlineLogoSource(leg.airlineCode);
  return (
    <article className={styles.flightCard}>
      <div className={styles.flightMain}>
        <span className={styles.airlineLogo}>{logo ? <span style={{ backgroundImage: `url("${logo}")` }} /> : <Symbol name="airplane" size={20} />}</span>
        <button type="button" className={styles.flightSummary} onClick={onToggle}>
          <small>{title}</small>
          <strong>{leg.origin} → {leg.destination}</strong>
          <span>{leg.airline} {leg.flightNumber} · {dateTime(leg.departureAt, locale)}</span>
        </button>
        <div className={styles.flightActions}>
          <span className={styles.directBadge}><Symbol name="airplane" size={16} /> {directText}</span>
          <button type="button" className={styles.changeButton} onClick={onChange}>{changeText}</button>
        </div>
      </div>
      {expanded ? (
        <div className={styles.flightFacts}>
          <Fact label={labels.departure} value={dateTime(leg.departureAt, locale)} />
          <Fact label={labels.arrival} value={dateTime(leg.arrivalAt, locale)} />
          <Fact label={labels.duration} value={duration(leg.durationMinutes)} />
          <Fact label={labels.cabin} value={leg.cabinClass || "Economy"} />
          <Fact label={labels.flight} value={leg.flightNumber} />
        </div>
      ) : null}
    </article>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return <div className={styles.factLine}><span>{label}</span><strong>{value}</strong></div>;
}

function ServiceButton({ icon, title, subtitle, onClick }: { icon: "shield" | "car" | "heart" | "person" | "message"; title: string; subtitle: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.serviceButton} onClick={onClick}>
      <span className={styles.serviceIcon}><Symbol name={icon} size={20} /></span>
      <span className={styles.serviceCopy}><strong>{title}</strong><small>{subtitle}</small></span>
      <Symbol name="chevronRight" size={16} />
    </button>
  );
}

function StaticServiceRow({ icon, title, subtitle }: { icon: "location" | "map"; title: string; subtitle: string }) {
  return (
    <div className={styles.staticServiceRow}>
      <span className={styles.serviceIcon}><Symbol name={icon} size={20} /></span>
      <span className={styles.serviceCopy}><strong>{title}</strong><small>{subtitle}</small></span>
      <span className={styles.includedCheck}><Symbol name="check" size={14} /></span>
    </div>
  );
}

function FlightPickerSheet({ direction, title, choices, originOptions, pickerOrigin, currentOrigin, expectedSaudi, loading, repricing, error, t, locale, onClose, onOriginChange, onSelect }: {
  direction: Direction;
  title: string;
  choices: FlightChoice[];
  originOptions: string[];
  pickerOrigin: string;
  currentOrigin: string;
  expectedSaudi: string;
  loading: boolean;
  repricing: boolean;
  error: string | null;
  t: { matching: string; other: string; repricing: string; noFlights: string; direct: string; selected: string; choose: string; departureAirport: string; airportHint: string };
  locale: string;
  onClose: () => void;
  onOriginChange: (origin: string) => void;
  onSelect: (choice: FlightChoice) => void;
}) {
  const normalizedOrigin = (pickerOrigin || currentOrigin).toUpperCase();
  const availableOrigins = useMemo(() => {
    const source = new Set<string>([currentOrigin.toUpperCase(), ...STORE_ORIGINS, ...originOptions]);
    return [...source].filter((code) => code.length === 3);
  }, [currentOrigin, originOptions]);

  const visibleChoices = useMemo(() => {
    if (direction !== "outbound") return choices;
    return choices.filter((choice) => choice.leg.origin.toUpperCase() === normalizedOrigin);
  }, [choices, direction, normalizedOrigin]);

  const primaryChoices = useMemo(() => visibleChoices.filter((choice) => {
    if (direction === "outbound") {
      return choice.leg.origin.toUpperCase() === normalizedOrigin && choice.leg.destination.toUpperCase() === expectedSaudi.toUpperCase();
    }
    return choice.isPrimary;
  }), [direction, expectedSaudi, normalizedOrigin, visibleChoices]);

  const primaryIds = useMemo(() => new Set(primaryChoices.map((choice) => choice.id)), [primaryChoices]);
  const otherChoices = useMemo(() => visibleChoices.filter((choice) => !primaryIds.has(choice.id)), [primaryIds, visibleChoices]);

  return (
    <div className={styles.sheetBackdrop} role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}>
      <section className={styles.flightSheet} role="dialog" aria-modal="true" aria-label={title}>
        <span className={styles.sheetHandle} />
        <div className={styles.sheetHeader}>
          <h2>{title}</h2>
          <button type="button" onClick={onClose} aria-label={t.repricing}><Symbol name="close" size={18} /></button>
        </div>
        <div className={styles.sheetScroll}>
          {direction === "outbound" ? (
            <div className={styles.airportPickerBlock}>
              <label htmlFor="package-flight-origin">{t.departureAirport}</label>
              <div className={styles.airportPickerControl}>
                <span className={styles.airportPickerIcon}><Symbol name="airplane" size={20} /></span>
                <select id="package-flight-origin" value={normalizedOrigin} onChange={(event) => onOriginChange(event.target.value)}>
                  {availableOrigins.map((code) => <option value={code} key={code}>{code} · {storefrontOriginCity(code)}</option>)}
                </select>
                <Symbol name="chevronDown" size={16} />
              </div>
              <p>{t.airportHint}</p>
            </div>
          ) : null}

          {loading ? <div className={styles.sheetLoading}><span className={styles.spinner} /> {t.repricing}</div> : null}
          {!loading && !primaryChoices.length && !otherChoices.length ? <p className={styles.noChoices}>{t.noFlights}</p> : null}
          {primaryChoices.length ? <ChoiceSection title={t.matching} choices={primaryChoices} t={t} locale={locale} disabled={repricing} onSelect={onSelect} /> : null}
          {otherChoices.length ? <ChoiceSection title={t.other} choices={otherChoices} t={t} locale={locale} disabled={repricing} onSelect={onSelect} /> : null}
          {error ? <p className={styles.errorText}>{error}</p> : null}
        </div>
        {repricing ? <div className={styles.repricingOverlay}><span className={styles.spinner} /><strong>{t.repricing}</strong></div> : null}
      </section>
    </div>
  );
}

function ChoiceSection({ title, choices, t, locale, disabled, onSelect }: { title: string; choices: FlightChoice[]; t: { matching: string; other: string; repricing: string; noFlights: string; direct: string; selected: string; choose: string }; locale: string; disabled: boolean; onSelect: (choice: FlightChoice) => void }) {
  return (
    <div className={styles.choiceSection}>
      <h3>{title}</h3>
      <div className={styles.choiceList}>
        {choices.map((choice) => {
          const logo = airlineLogoSource(choice.leg.airline_code);
          return (
            <button type="button" className={styles.choiceCard} data-selected={choice.isSelected ? "true" : "false"} key={choice.id} disabled={disabled || choice.isSelected} onClick={() => onSelect(choice)}>
              <span className={styles.choiceLogo}>{logo ? <span style={{ backgroundImage: `url("${logo}")` }} /> : <Symbol name="airplane" size={19} />}</span>
              <span className={styles.choiceCopy}>
                <strong>{choice.leg.origin} → {choice.leg.destination}</strong>
                <span>{choice.leg.airline} {choice.leg.flight_number}</span>
                <small>{dateTime(choice.leg.departure_at, locale)} · {t.direct}</small>
              </span>
              <span className={styles.choiceAction}>{choice.isSelected ? t.selected : t.choose}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function InfoSheet({ kind, locale, done, onClose }: { kind: InfoKind; locale: "ru" | "en" | "uz" | "uz-Cyrl"; done: string; onClose: () => void }) {
  const content = INFO_COPY[kind][locale];
  return (
    <div className={styles.sheetBackdrop} role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}>
      <section className={styles.infoSheet} role="dialog" aria-modal="true" aria-label={content.title}>
        <span className={styles.sheetHandle} />
        <div className={styles.sheetHeader}><h2>{content.title}</h2><button type="button" onClick={onClose}><Symbol name="close" size={18} /></button></div>
        <div className={styles.infoBody}>
          <p>{content.body}</p>
          {content.bullets?.map((bullet) => <div className={styles.policyRow} key={bullet}><span><Symbol name="check" size={16} /></span><p>{bullet}</p></div>)}
        </div>
        <button type="button" className={styles.doneButton} onClick={onClose}>{done}</button>
      </section>
    </div>
  );
}
