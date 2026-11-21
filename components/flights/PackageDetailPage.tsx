"use client";

import { localizedDate, daysWord, nightsWord } from "@/lib/ui-dates";
import { customerRoomName } from "@/lib/ui-room-name";

import type { SiteLocale } from "@/lib/site-i18n";

import type { LegacySiteLocale } from "@/lib/site-i18n";
import { localizeCopy } from "@/lib/web-locale-bridge";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { useRouter } from "next/navigation";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import {
  loadStorefrontPackageById,
  loadStorefrontPackages,
  STORE_ORIGINS,
  storefrontOriginCity,
  storefrontStayForPackage,
  type StorefrontPackage,
} from "@/lib/storefront-packages";
import {
  fetchHotelDetail,
  fetchHotelsByCity,
  fetchRoomCategories,
  requestPackageQuote,
  resolveHotelRoom,
  savePackageDraft,
  type DirectJourneyOption,
  type HotelSummary,
  type MealSelection,
  type PackageQuote,
  type RoomCategory,
  type StorefrontLeg,
  type TravelerSelection,
} from "@/lib/web-package";
import styles from "./PackageDetailPage.module.css";

const DETAILS_A11Y: Record<SiteLocale, { share: string; close: string }> = {"ru": {"share": "Поделиться", "close": "Закрыть"}, "en": {"share": "Share", "close": "Close"}, "uz": {"share": "Ulashish", "close": "Yopish"}, "uz-Cyrl": {"share": "Улашиш", "close": "Ёпиш"}, "tr": {"share": "Paylaş", "close": "Kapat"}, "id": {"share": "Bagikan", "close": "Tutup"}, "ms": {"share": "Kongsi", "close": "Tutup"}};

type Direction = "outbound" | "inbound";
type InfoKind = "visa" | "guide" | "care" | "refund" | "trust";
type HotelCity = "Makkah" | "Madinah";
type TransferVehicle = "malibu" | "carnival" | "yukon";

type FlightChoice = {
  id: string;
  leg: StorefrontLeg;
  observedAt: string;
  isPrimary: boolean;
  isSelected: boolean;
};

type Copy = {
  back: string; kicker: string; pageTitleA: string; pageTitleB: string; pageSubtitle: string;
  packageTitle: string; configurator: string; flights: string; flightsSub: string; hotels: string; hotelsSub: string; included: string; includedSub: string;
  outbound: string; inbound: string; change: string; direct: string; days: string; nights: string; makkahOnly: string; makkahMadinah: string;
  packagePrice: string; perPerson: string; book: string; preparing: string; generated: string; flightPickerOut: string; flightPickerIn: string;
  matching: string; other: string; choose: string; selected: string; repricing: string; noFlights: string; flightError: string; departureAirport: string; airportHint: string;
  visa: string; transfer: string; meals: string; guide: string; care: string; refund: string; trust: string; details: string; done: string; refundSummary: string; trustSummary: string;
  departure: string; arrival: string; duration: string; cabin: string; flight: string; bookingError: string; includedLabel: string; travelers: string;
  makkahZiyarat: string; madinahZiyarat: string; rooms: string; adults: string; children: string; infants: string; childrenAge: string; infantsAge: string;
  hotelChange: string; chooseHotel: string; room: string; transferChange: string; transferSheetTitle: string; transferSheetBody: string; selectedVehicle: string;
  breakfast: string; lunch: string; dinner: string; includedNoExtra: string; optionalMeal: string; travelersBody: string; packageFor: string; people: string;
  quoteError: string; quoteUpdating: string; shareHint: string; packageSummary: string; packageSummarySub: string;
};

const COPY: Record<LegacySiteLocale, Copy> = {
  ru: {
    back: "Авиабилеты", kicker: "СНАЧАЛА РЕЙС · IUMRAH", pageTitleA: "Ваша Умра.", pageTitleB: "Собрана вокруг рейса.", pageSubtitle: "Рейс, отель, трансфер и iumrah Services остаются одним пакетом. Меняйте детали — итоговая цена пересчитывается сервером.",
    packageTitle: "Пакет Умры", configurator: "iumrah Configurator", flights: "Перелёты", flightsSub: "Туда и обратно — с возможностью заменить опубликованный прямой рейс.", hotels: "Отели", hotelsSub: "Отели и номер можно заменить внутри этого же пакета.", included: "Всё для поездки", includedSub: "Сервисы уже связаны с Вашим маршрутом и бронированием.",
    outbound: "Туда", inbound: "Обратно", change: "Изменить", direct: "прямой", days: "дней", nights: "ночей", makkahOnly: "Только Мекка", makkahMadinah: "Мекка + Медина",
    packagePrice: "Итоговая цена поездки", perPerson: "на 1 человека", book: "Забронировать поездку", preparing: "Создаём бронирование…", generated: "Сгенерировано iumrah Configurator", flightPickerOut: "Изменить перелёт туда", flightPickerIn: "Изменить обратный рейс",
    matching: "Подходящие рейсы", other: "Другие актуальные рейсы", choose: "Выбрать", selected: "Выбран", repricing: "Пересчитываем пакет", noFlights: "Подходящих рейсов сейчас нет.", flightError: "Не удалось пересчитать пакет для этого рейса.", departureAirport: "Аэропорт вылета", airportHint: "Выберите аэропорт — ниже показаны актуальные прямые рейсы. Цена отдельного билета скрыта: меняется только итоговая цена пакета.",
    visa: "Туристическая eVisa", transfer: "Приватный трансфер", meals: "Питание", guide: "iumrah Guide", care: "iumrah Care", refund: "Возврат по Umrah-пакету", trust: "Доверие и подтверждение бронирования", details: "Подробнее", done: "Готово", refundSummary: "Условия по каждому компоненту", trustSummary: "Прямой контакт с основателем · инвойс и чек · ответственность iumrah за отель и iumrah Services",
    departure: "Вылет", arrival: "Прилёт", duration: "В пути", cabin: "Класс", flight: "Рейс", bookingError: "Не удалось подготовить пакет к бронированию. Попробуйте ещё раз.", includedLabel: "Включено в пакет", travelers: "Паломники",
    makkahZiyarat: "Зияраты в Мекке", madinahZiyarat: "Зияраты в Медине", rooms: "Номера", adults: "Взрослые", children: "Дети", infants: "Младенцы", childrenAge: "2–11 лет", infantsAge: "до 2 лет",
    hotelChange: "Изменить отель или номер", chooseHotel: "Выберите отель", room: "Номер", transferChange: "Изменить автомобиль", transferSheetTitle: "iumrah Transfer", transferSheetBody: "Выберите автомобиль для встреч, трансферов и маршрута поездки.", selectedVehicle: "Выбрано",
    breakfast: "Завтрак", lunch: "Обед", dinner: "Ужин", includedNoExtra: "Включено · без доплаты", optionalMeal: "Добавить к пакету", travelersBody: "Добавьте тех, кто едет с вами. Итоговая цена пакета пересчитается автоматически.", packageFor: "Пакет на", people: "чел.",
    quoteError: "Не удалось обновить цену. Текущая конфигурация сохранена — попробуйте ещё раз.", quoteUpdating: "Обновляем итоговую цену…", shareHint: "Перед бронированием Вы увидите финальную проверку всей поездки.", packageSummary: "Финальная конфигурация", packageSummarySub: "Все изменения ниже войдут в следующий экран проверки.",
  },
  en: {
    back: "Flights", kicker: "FLIGHT FIRST · IUMRAH", pageTitleA: "Your Umrah.", pageTitleB: "Built around the flight.", pageSubtitle: "Flight, hotel, transfer and iumrah Services stay one package. Change the details and the server recalculates the final total.",
    packageTitle: "Umrah package", configurator: "iumrah Configurator", flights: "Flights", flightsSub: "Outbound and return, with published direct-flight replacement.", hotels: "Hotels", hotelsSub: "Change the hotel or room without leaving this package.", included: "Everything for the trip", includedSub: "Services stay connected to the same route and booking.",
    outbound: "Outbound", inbound: "Return", change: "Change", direct: "direct", days: "days", nights: "nights", makkahOnly: "Makkah only", makkahMadinah: "Makkah + Madinah",
    packagePrice: "Final trip price", perPerson: "per person", book: "Book this trip", preparing: "Creating booking…", generated: "Generated by iumrah Configurator", flightPickerOut: "Change outbound flight", flightPickerIn: "Change return flight",
    matching: "Matching flights", other: "Other current flights", choose: "Choose", selected: "Selected", repricing: "Recalculating package", noFlights: "No matching flights are available right now.", flightError: "This flight could not be applied to the package.", departureAirport: "Departure airport", airportHint: "Choose an airport to see current direct flights. Individual supplier fares stay hidden; only the complete package total is recalculated.",
    visa: "Tourist eVisa", transfer: "Private transfer", meals: "Meals", guide: "iumrah Guide", care: "iumrah Care", refund: "Umrah package refunds", trust: "Booking trust and confirmation", details: "Details", done: "Done", refundSummary: "Terms vary by component", trustSummary: "Direct founder contact · invoice and receipt · iumrah responsibility for the hotel and iumrah Services",
    departure: "Departure", arrival: "Arrival", duration: "Duration", cabin: "Cabin", flight: "Flight", bookingError: "The package could not be prepared for booking. Please try again.", includedLabel: "Included", travelers: "Pilgrims",
    makkahZiyarat: "Makkah ziyarat", madinahZiyarat: "Madinah ziyarat", rooms: "Rooms", adults: "Adults", children: "Children", infants: "Infants", childrenAge: "2–11 years", infantsAge: "under 2",
    hotelChange: "Change hotel or room", chooseHotel: "Choose a hotel", room: "Room", transferChange: "Change vehicle", transferSheetTitle: "iumrah Transfer", transferSheetBody: "Choose the vehicle for airport welcome, transfers and your route.", selectedVehicle: "Selected",
    breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", includedNoExtra: "Included · no extra charge", optionalMeal: "Add to package", travelersBody: "Add the people traveling with you. The package total recalculates automatically.", packageFor: "Package for", people: "people",
    quoteError: "The price could not be updated. Your current configuration is kept — try again.", quoteUpdating: "Updating final price…", shareHint: "Before booking you will see a final review of the complete trip.", packageSummary: "Final configuration", packageSummarySub: "Everything below carries into the booking review.",
  },
  uz: {
    back: "Aviachiptalar", kicker: "AVVAL REYS · IUMRAH", pageTitleA: "Umrangiz.", pageTitleB: "Reys atrofida yig‘ilgan.", pageSubtitle: "Parvoz, mehmonxona, transfer va iumrah Services bitta paket bo‘lib qoladi. Tafsilotlarni o‘zgartiring — yakuniy narx serverda qayta hisoblanadi.",
    packageTitle: "Umra paketi", configurator: "iumrah Configurator", flights: "Parvozlar", flightsSub: "Borish va qaytish reyslarini shu paket ichida almashtiring.", hotels: "Mehmonxonalar", hotelsSub: "Mehmonxona yoki xonani paketni tark etmasdan almashtiring.", included: "Safar uchun hammasi", includedSub: "Xizmatlar yo‘nalish va bron bilan birga qoladi.",
    outbound: "Borish", inbound: "Qaytish", change: "O‘zgartirish", direct: "to‘g‘ridan-to‘g‘ri", days: "kun", nights: "tun", makkahOnly: "Faqat Makka", makkahMadinah: "Makka + Madina",
    packagePrice: "Safarning yakuniy narxi", perPerson: "1 kishi uchun", book: "Safarni bron qilish", preparing: "Bron yaratilmoqda…", generated: "iumrah Configurator yaratdi", flightPickerOut: "Borish reysini o‘zgartirish", flightPickerIn: "Qaytish reysini o‘zgartirish",
    matching: "Mos reyslar", other: "Boshqa dolzarb reyslar", choose: "Tanlash", selected: "Tanlangan", repricing: "Paket qayta hisoblanmoqda", noFlights: "Hozir mos reyslar yo‘q.", flightError: "Bu reys bilan paketni qayta hisoblab bo‘lmadi.", departureAirport: "Jo‘nash aeroporti", airportHint: "Aeroportni tanlang — dolzarb to‘g‘ridan-to‘g‘ri reyslar ko‘rsatiladi. Alohida chipta narxi yashirin; faqat paketning yakuniy narxi yangilanadi.",
    visa: "Turistik eVisa", transfer: "Shaxsiy transfer", meals: "Ovqatlanish", guide: "iumrah Guide", care: "iumrah Care", refund: "Umra paketi qaytarilishi", trust: "Bron ishonchi va tasdig‘i", details: "Batafsil", done: "Tayyor", refundSummary: "Har bir komponent uchun alohida", trustSummary: "Asoschi bilan bevosita aloqa · invoice va chek · mehmonxona hamda iumrah Services uchun iumrah javobgarligi",
    departure: "Jo‘nash", arrival: "Yetib kelish", duration: "Yo‘lda", cabin: "Klass", flight: "Reys", bookingError: "Paketni bron qilishga tayyorlab bo‘lmadi. Qayta urinib ko‘ring.", includedLabel: "Paketga kiradi", travelers: "Ziyoratchilar",
    makkahZiyarat: "Makka ziyoratlari", madinahZiyarat: "Madina ziyoratlari", rooms: "Xonalar", adults: "Kattalar", children: "Bolalar", infants: "Chaqaloqlar", childrenAge: "2–11 yosh", infantsAge: "2 yoshgacha",
    hotelChange: "Mehmonxona yoki xonani almashtirish", chooseHotel: "Mehmonxonani tanlang", room: "Xona", transferChange: "Avtomobilni almashtirish", transferSheetTitle: "iumrah Transfer", transferSheetBody: "Kutib olish, transferlar va yo‘nalish uchun avtomobilni tanlang.", selectedVehicle: "Tanlangan",
    breakfast: "Nonushta", lunch: "Tushlik", dinner: "Kechki ovqat", includedNoExtra: "Kiritilgan · qo‘shimcha to‘lovsiz", optionalMeal: "Paketga qo‘shish", travelersBody: "Siz bilan safar qiladiganlarni qo‘shing. Paketning umumiy narxi avtomatik qayta hisoblanadi.", packageFor: "Paket", people: "kishi uchun",
    quoteError: "Narxni yangilab bo‘lmadi. Joriy konfiguratsiya saqlandi — qayta urinib ko‘ring.", quoteUpdating: "Yakuniy narx yangilanmoqda…", shareHint: "Bron oldidan butun safarning yakuniy tekshiruvini ko‘rasiz.", packageSummary: "Yakuniy konfiguratsiya", packageSummarySub: "Quyidagi barcha o‘zgarishlar bron tekshiruviga o‘tadi.",
  },
  "uz-Cyrl": {
    back: "Авиачипталар", kicker: "АВВАЛ РЕЙС · IUMRAH", pageTitleA: "Умрангиз.", pageTitleB: "Рейс атрофида йиғилган.", pageSubtitle: "Парвоз, меҳмонхона, трансфер ва iumrah Services битта пакет бўлиб қолади. Тафсилотларни ўзгартиринг — якуний нарх серверда қайта ҳисобланади.",
    packageTitle: "Умра пакети", configurator: "iumrah Configurator", flights: "Парвозлар", flightsSub: "Бориш ва қайтиш рейсларини шу пакет ичида алмаштиринг.", hotels: "Меҳмонхоналар", hotelsSub: "Меҳмонхона ёки хонани пакетни тарк этмасдан алмаштиринг.", included: "Сафар учун ҳаммаси", includedSub: "Хизматлар йўналиш ва брон билан бирга қолади.",
    outbound: "Бориш", inbound: "Қайтиш", change: "Ўзгартириш", direct: "тўғридан-тўғри", days: "кун", nights: "тун", makkahOnly: "Фақат Макка", makkahMadinah: "Макка + Мадина",
    packagePrice: "Сафарнинг якуний нархи", perPerson: "1 киши учун", book: "Сафарни брон қилиш", preparing: "Брон яратилмоқда…", generated: "iumrah Configurator яратди", flightPickerOut: "Бориш рейсини ўзгартириш", flightPickerIn: "Қайтиш рейсини ўзгартириш",
    matching: "Мос рейслар", other: "Бошқа долзарб рейслар", choose: "Танлаш", selected: "Танланган", repricing: "Пакет қайта ҳисобланмоқда", noFlights: "Ҳозир мос рейслар йўқ.", flightError: "Бу рейс билан пакетни қайта ҳисоблаб бўлмади.", departureAirport: "Жўнаш аэропорти", airportHint: "Аэропортни танланг — долзарб тўғридан-тўғри рейслар кўрсатилади. Алоҳида чипта нархи яширин; фақат пакетнинг якуний нархи янгиланади.",
    visa: "Туристик eVisa", transfer: "Шахсий трансфер", meals: "Овқатланиш", guide: "iumrah Guide", care: "iumrah Care", refund: "Умра пакети қайтарилиши", trust: "Брон ишончи ва тасдиғи", details: "Батафсил", done: "Тайёр", refundSummary: "Рейс, меҳмонхона, трансфер ва iumrah хизматлари учун алоҳида шартлар", trustSummary: "Асосчи билан бевосита алоқа · invoice ва чек · меҳмонхона ҳамда iumrah Services учун iumrah жавобгарлиги",
    departure: "Жўнаш", arrival: "Етиб келиш", duration: "Йўлда", cabin: "Тоифа", flight: "Парвоз", bookingError: "Пакетни брон қилишга тайёрлаб бўлмади. Қайта уриниб кўринг.", includedLabel: "Пакетга киради", travelers: "Зиёратчилар",
    makkahZiyarat: "Макка зиёратлари", madinahZiyarat: "Мадина зиёратлари", rooms: "Хоналар", adults: "Катталар", children: "Болалар", infants: "Чақалоқлар", childrenAge: "2–11 ёш", infantsAge: "2 ёшгача",
    hotelChange: "Меҳмонхона ёки хонани алмаштириш", chooseHotel: "Меҳмонхонани танланг", room: "Хона", transferChange: "Автомобилни алмаштириш", transferSheetTitle: "iumrah Transfer", transferSheetBody: "Кутиб олиш, трансферлар ва йўналиш учун автомобилни танланг.", selectedVehicle: "Танланган",
    breakfast: "Нонушта", lunch: "Тушлик", dinner: "Кечки овқат", includedNoExtra: "Киритилган · қўшимча тўловсиз", optionalMeal: "Пакетга қўшиш", travelersBody: "Сиз билан сафар қиладиганларни қўшинг. Пакетнинг умумий нархи автоматик қайта ҳисобланади.", packageFor: "Пакет", people: "киши учун",
    quoteError: "Нархни янгилаб бўлмади. Жорий конфигурация сақланди — қайта уриниб кўринг.", quoteUpdating: "Якуний нарх янгиланмоқда…", shareHint: "Брон олдидан бутун сафарнинг якуний текширувини кўрасиз.", packageSummary: "Якуний конфигурация", packageSummarySub: "Қуйидаги барча ўзгаришлар брон текширувига ўтади.",
  },
};

const TRANSFERS: Record<TransferVehicle, { title: string; subtitle: string; asset: string; people: number; luggage: number }> = {
  malibu: { title: "Chevrolet Malibu", subtitle: "iumrah Transfer", asset: "/iumrah/mobile-reference/transfer-malibu.png", people: 3, luggage: 2 },
  carnival: { title: "Kia Carnival", subtitle: "iumrah Transfer", asset: "/iumrah/mobile-reference/transfer-carnival.png", people: 7, luggage: 5 },
  yukon: { title: "GMC Yukon", subtitle: "VIP Transfer", asset: "/iumrah/mobile-reference/transfer-yukon.png", people: 6, luggage: 5 },
};


function packageParityCopy(locale: SiteLocale) {
  locale = locale === "tr" || locale === "id" || locale === "ms" ? "en" : locale;
  if (locale === "ru") return {
    visaSummary: "eVisa · 1 год · многократный въезд · до 90 дней",
    guideTitle: "iumrah Guide · сопровождение",
    guideSummary: "Команда iumrah в Саудовской Аравии · от встречи до обратного вылета",
    careSummary: "Абдулазиз · прямой контакт с основателем iumrah",
    invite: "Пригласить паломника",
    soloTitle: "Для одного человека пакет дороже",
    soloFallback: "Совместная поездка обычно снижает цену на человека, потому что номер, трансфер, сопровождение и часть сервисов распределяются на группу.",
    soloBody: (percent: number, savings: string) => `Если ехать вдвоём, цена на человека сейчас ниже примерно на ${percent}%. Вместе двое экономят ${savings} по сравнению с двумя отдельными такими поездками.`,
    comparison: "Сравнение с таким же пакетом для 1 паломника",
    groupSave: (value: string) => `Экономия группы ${value}`,
    perPersonSave: (value: string) => `${value} на человека`,
    roomCapacity: (minimum: number, capacity: number) => `Минимум ${minimum} · до ${capacity} гостей в выбранной комнате`,
    totalFor: (count: number) => `за ${count} чел.`,
  };
  if (locale === "en") return {
    visaSummary: "eVisa · 1 year · multiple entry · up to 90 days",
    guideTitle: "iumrah Guide · personal assistance",
    guideSummary: "iumrah team in Saudi Arabia · from arrival to departure",
    careSummary: "Abdulaziz · direct contact with the iumrah founder",
    invite: "Invite a pilgrim",
    soloTitle: "Solo travel costs more",
    soloFallback: "Travelling together usually lowers the per-person price because rooms, transfers, assistance and group services are shared.",
    soloBody: (percent: number, savings: string) => `For two pilgrims, the current per-person price is about ${percent}% lower. Together, two save ${savings} versus two separate solo packages.`,
    comparison: "Compared with the same package for 1 pilgrim",
    groupSave: (value: string) => `Group saves ${value}`,
    perPersonSave: (value: string) => `${value} per person`,
    roomCapacity: (minimum: number, capacity: number) => `Minimum ${minimum} · up to ${capacity} guests in the selected room`,
    totalFor: (count: number) => `for ${count} travelers`,
  };
  if (locale === "uz") return {
    visaSummary: "eVisa · 1 yil · ko‘p martalik kirish · 90 kungacha",
    guideTitle: "iumrah Guide · shaxsiy hamrohlik",
    guideSummary: "Saudiya Arabistonidagi iumrah jamoasi · kutib olishdan qaytishgacha",
    careSummary: "Abdulaziz · iumrah asoschisi bilan to‘g‘ridan-to‘g‘ri aloqa",
    invite: "Ziyoratchini taklif qilish",
    soloTitle: "Bir kishi uchun paket qimmatroq",
    soloFallback: "Birga safar qilish odatda kishi boshiga narxni pasaytiradi: xona, transfer, hamrohlik va guruh xizmatlari bo‘linadi.",
    soloBody: (percent: number, savings: string) => `Ikki kishi bo‘lib borsangiz, kishi boshiga narx hozir taxminan ${percent}% arzon. Ikki alohida yakka paketga nisbatan jami ${savings} tejaysiz.`,
    comparison: "Xuddi shu 1 kishilik paket bilan solishtirganda",
    groupSave: (value: string) => `Guruh tejaydi: ${value}`,
    perPersonSave: (value: string) => `kishi boshiga ${value}`,
    roomCapacity: (minimum: number, capacity: number) => `Kamida ${minimum} · tanlangan xonada ${capacity} kishigacha`,
    totalFor: (count: number) => `${count} kishi uchun`,
  };
  return {
    visaSummary: "eVisa · 1 йил · кўп марталик кириш · 90 кунгача",
    guideTitle: "iumrah Guide · шахсий ҳамроҳлик",
    guideSummary: "Саудия Арабистонидаги iumrah жамоаси · кутиб олишдан қайтишгача",
    careSummary: "Абдулазиз · iumrah асосчиси билан тўғридан-тўғри алоқа",
    invite: "Зиёратчини таклиф қилиш",
    soloTitle: "Бир киши учун пакет қимматроқ",
    soloFallback: "Бирга сафар қилиш одатда киши бошига нархни пасайтиради: хона, трансфер, ҳамроҳлик ва гуруҳ хизматлари бўлинади.",
    soloBody: (percent: number, savings: string) => `Икки киши бўлиб борсангиз, киши бошига нарх ҳозир тахминан ${percent}% арзон. Икки алоҳида якка пакетга нисбатан жами ${savings} тежайсиз.`,
    comparison: "Худди шу 1 кишилик пакет билан солиштирганда",
    groupSave: (value: string) => `Гуруҳ тежайди: ${value}`,
    perPersonSave: (value: string) => `киши бошига ${value}`,
    roomCapacity: (minimum: number, capacity: number) => `Камида ${minimum} · танланган хонада ${capacity} кишигача`,
    totalFor: (count: number) => `${count} киши учун`,
  };
}

function localeCode(locale: string) {
  if (locale === "uz-Cyrl") return "uz-Cyrl-UZ";
  if (locale === "uz") return "uz-UZ";
  if (locale === "en") return "en-US";
  if (locale === "tr") return "tr-TR";
  if (locale === "id") return "id-ID";
  if (locale === "ms") return "ms-MY";
  return "ru-RU";
}

function money(value: number | null | undefined, currency: string, locale: string) {
  const amount = value ?? 0;
  if (currency.toUpperCase() === "USD") return `${Math.round(amount)} $`;
  return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}

function dateTime(value: string, locale: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return localizedDate(date, locale, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
}

function shortDate(value: string, locale: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  return localizedDate(date, locale, { day: "numeric", month: "short" });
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

function hotelCover(hotel: HotelSummary | null) {
  if (!hotel) return "";
  return [...hotel.images].sort((a, b) => Number(b.isCover) - Number(a.isCover))[0]?.url || "/iumrah/hotels-showcase.jpeg";
}

function hotelStars(hotel: HotelSummary | null) {
  if (!hotel?.stars) return "";
  return "★".repeat(Math.max(1, Math.min(5, hotel.stars)));
}

function hotelFirstPageCopy(locale: SiteLocale) {
  locale = locale === "tr" || locale === "id" || locale === "ms" ? "en" : locale;
  if (locale === "ru") return { back: "Отели", kicker: "СНАЧАЛА ОТЕЛЬ · IUMRAH", a: "Ваша Умра.", b: "Собрана вокруг отеля.", sub: "Выберите длительность поездки. Отель остаётся основой пакета, а сервер подбирает подходящий обратный рейс и пересчитывает всю поездку.", title: "Варианты поездки", hint: "Один отель · разные даты возвращения · отдельный Package ID для каждого варианта", current: "Выбран", short: "Короткая", balanced: "Сбалансированная", extended: "Дольше" };
  if (locale === "en") return { back: "Hotels", kicker: "HOTEL FIRST · IUMRAH", a: "Your Umrah.", b: "Built around this hotel.", sub: "Choose the trip length. The hotel remains the package anchor while the server selects a matching return flight and recalculates the whole journey.", title: "Trip options", hint: "One hotel · different return dates · a separate Package ID for every option", current: "Selected", short: "Short", balanced: "Balanced", extended: "Extended" };
  if (locale === "uz") return { back: "Mehmonxonalar", kicker: "AVVAL MEHMONXONA · IUMRAH", a: "Umrangiz.", b: "Shu mehmonxona atrofida yig‘ilgan.", sub: "Safar davomiyligini tanlang. Mehmonxona paketning asosi bo‘lib qoladi, server esa mos qaytish reysini topib, butun safarni qayta hisoblaydi.", title: "Safar variantlari", hint: "Bitta mehmonxona · turli qaytish sanalari · har bir variant uchun alohida Package ID", current: "Tanlangan", short: "Qisqa", balanced: "Muvozanatli", extended: "Uzunroq" };
  return { back: "Меҳмонхоналар", kicker: "АВВАЛ МЕҲМОНХОНА · IUMRAH", a: "Умрангиз.", b: "Шу меҳмонхона атрофида йиғилган.", sub: "Сафар давомийлигини танланг. Меҳмонхона пакетнинг асоси бўлиб қолади, сервер эса мос қайтиш рейсини топиб, бутун сафарни қайта ҳисоблайди.", title: "Сафар вариантлари", hint: "Битта меҳмонхона · турли қайтиш саналари · ҳар бир вариант учун алоҳида Package ID", current: "Танланган", short: "Қисқа", balanced: "Мувозанатли", extended: "Узунроқ" };
}

function hotelVariantTitle(item: StorefrontPackage, locale: SiteLocale) {
  const copy = hotelFirstPageCopy(locale);
  if (item.hotelFirstVariant === "short") return copy.short;
  if (item.hotelFirstVariant === "extended") return copy.extended;
  return copy.balanced;
}

function cityMatches(hotel: HotelSummary, city: HotelCity) {
  const value = hotel.city.toLowerCase();
  return city === "Makkah" ? value.includes("makk") : (value.includes("mad") || value.includes("med"));
}

const hotelDetailClientCache = new Map<string, Promise<HotelSummary>>();
const hotelRoomClientCache = new Map<string, Promise<string | null>>();
const hotelFirstPackageListClientCache = new Map<string, Promise<StorefrontPackage[]>>();

function cachedHotelDetail(hotelId: string) {
  const existing = hotelDetailClientCache.get(hotelId);
  if (existing) return existing;
  const request = fetchHotelDetail(hotelId).catch((error) => {
    hotelDetailClientCache.delete(hotelId);
    throw error;
  });
  hotelDetailClientCache.set(hotelId, request);
  return request;
}

function cachedHotelRoom(hotelId: string, travelers: TravelerSelection) {
  const key = `${hotelId}:${travelers.adults}:${travelers.children}:${travelers.infants}:${travelers.rooms}`;
  const existing = hotelRoomClientCache.get(key);
  if (existing) return existing;
  const request = resolveHotelRoom(hotelId, travelers).catch((error) => {
    hotelRoomClientCache.delete(key);
    throw error;
  });
  hotelRoomClientCache.set(key, request);
  return request;
}

function cachedHotelFirstPackages(origin: string) {
  const key = origin.trim().toUpperCase();
  const existing = hotelFirstPackageListClientCache.get(key);
  if (existing) return existing;
  const request = loadStorefrontPackages({ mode: "hotel-first", maxPackages: 300, origins: [key] }).catch((error) => {
    hotelFirstPackageListClientCache.delete(key);
    throw error;
  });
  hotelFirstPackageListClientCache.set(key, request);
  return request;
}

function quoteFromPackage(packageItem: StorefrontPackage): PackageQuote | null {
  if (packageItem.totalPackagePrice === null || packageItem.pricePerPerson === null) return null;
  return {
    totalPackagePrice: packageItem.totalPackagePrice,
    pricePerPerson: packageItem.pricePerPerson,
    currency: packageItem.currency,
    isEstimated: packageItem.isEstimated,
    quoteId: `storefront:${packageItem.id}`,
    quoteProof: "",
  };
}

export function PackageDetailPage({ packageId }: { packageId: string }) {
  const router = useRouter();
  const { locale } = useSiteLocale();
  const t = localizeCopy(COPY, locale, "packageDetail");
  const intl = localeCode(locale);
  const [item, setItem] = useState<StorefrontPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Direction | null>(null);
  const [flightSheet, setFlightSheet] = useState<Direction | null>(null);
  const [choices, setChoices] = useState<FlightChoice[]>([]);
  const [choiceOrigins, setChoiceOrigins] = useState<string[]>([]);
  const [pickerOrigin, setPickerOrigin] = useState("");
  const [choicesLoading, setChoicesLoading] = useState(false);
  const [repricing, setRepricing] = useState(false);
  const [quoteUpdating, setQuoteUpdating] = useState(false);
  const [flightError, setFlightError] = useState<string | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [infoSheet, setInfoSheet] = useState<InfoKind | null>(null);
  const [hotelSheet, setHotelSheet] = useState<HotelCity | null>(null);
  const [transferSheet, setTransferSheet] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [heroImageIndex, setHeroImageIndex] = useState(0);
  const [travelers, setTravelers] = useState<TravelerSelection>({ adults: 2, children: 0, infants: 0, rooms: 1 });
  const [meals, setMeals] = useState<MealSelection>({ makkahLunch: false, makkahDinner: false, madinahDinner: false });
  const [mealsExpanded, setMealsExpanded] = useState(false);
  const [transferVehicle, setTransferVehicle] = useState<TransferVehicle>("carnival");
  const [makkahHotel, setMakkahHotel] = useState<HotelSummary | null>(null);
  const [madinahHotel, setMadinahHotel] = useState<HotelSummary | null>(null);
  const [makkahRoomId, setMakkahRoomId] = useState<string | null>(null);
  const [madinahRoomId, setMadinahRoomId] = useState<string | null>(null);
  const [currentQuote, setCurrentQuote] = useState<PackageQuote | null>(null);
  const [soloComparisonQuote, setSoloComparisonQuote] = useState<PackageQuote | null>(null);
  const [twoPersonComparisonQuote, setTwoPersonComparisonQuote] = useState<PackageQuote | null>(null);
  const [hotelVariants, setHotelVariants] = useState<StorefrontPackage[]>([]);
  const [preparedForId, setPreparedForId] = useState<string | null>(null);
  const [quoteRevision, setQuoteRevision] = useState(0);
  const quoteRunRef = useRef(0);
  const quoteDirtyRef = useRef(false);

  function markQuoteDirty() {
    quoteDirtyRef.current = true;
    setQuoteRevision((value) => value + 1);
  }

  const applySnapshotConfiguration = useCallback((packageItem: StorefrontPackage) => {
    quoteDirtyRef.current = false;
    const configuration = packageItem.configuration;
    if (!configuration) {
      setTravelers({ adults: 2, children: 0, infants: 0, rooms: 1 });
      setMeals({ makkahLunch: false, makkahDinner: false, madinahDinner: false });
      setTransferVehicle("carnival");
      setMakkahRoomId(null);
      setMadinahRoomId(null);
      return;
    }
    setTravelers({
      adults: configuration.adults,
      children: configuration.children,
      infants: configuration.infants,
      rooms: configuration.rooms,
    });
    setMeals({
      makkahLunch: configuration.makkahLunch,
      makkahDinner: configuration.makkahDinner,
      madinahDinner: configuration.madinahDinner,
    });
    setTransferVehicle(configuration.transferVehicle ?? "carnival");
    setMakkahRoomId(configuration.makkahRoomId);
    setMadinahRoomId(configuration.madinahRoomId);
  }, []);

  function selectHotelFirstVariant(variant: StorefrontPackage) {
    if (variant.id === item?.id) return;
    quoteRunRef.current += 1;
    setQuoteUpdating(false);
    setQuoteError(null);
    setPreparedForId(null);
    setHeroImageIndex(0);
    applySnapshotConfiguration(variant);
    setCurrentQuote(quoteFromPackage(variant));
    setItem(variant);
    if (typeof window !== "undefined") {
      window.history.replaceState(window.history.state, "", `/flights/package/${variant.id}`);
    }
  }

  useEffect(() => {
    let cancelled = false;
    loadStorefrontPackageById(packageId)
      .then((packageItem) => {
        if (cancelled) return;
        if (!packageItem) return;
        quoteRunRef.current += 1;
        setItem(packageItem);
        applySnapshotConfiguration(packageItem);
        setCurrentQuote(quoteFromPackage(packageItem));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [packageId, applySnapshotConfiguration]);

  useEffect(() => {
    if (!item || item.entryMode !== "hotel-first" || !item.hotelFirstAnchorHotelId) return;
    let cancelled = false;
    cachedHotelFirstPackages(item.originCode)
      .then((packages) => {
        if (cancelled) return;
        const siblings = packages
          .filter((candidate) => candidate.entryMode === "hotel-first")
          .filter((candidate) => candidate.originCode === item.originCode)
          .filter((candidate) => candidate.hotelFirstAnchorHotelId === item.hotelFirstAnchorHotelId)
          .filter((candidate) => candidate.tier === item.tier)
          .sort((a, b) => (a.hotelFirstVariantIndex ?? 99) - (b.hotelFirstVariantIndex ?? 99));
        const withCurrent = siblings.some((candidate) => candidate.id === item.id) ? siblings : [item, ...siblings];
        const unique = Array.from(new Map(withCurrent.map((candidate) => [candidate.id, candidate])).values())
          .sort((a, b) => (a.hotelFirstVariantIndex ?? 99) - (b.hotelFirstVariantIndex ?? 99));
        setHotelVariants(unique);
        for (const candidate of unique) {
          const snapshotTravelers: TravelerSelection = candidate.configuration
            ? { adults: candidate.configuration.adults, children: candidate.configuration.children, infants: candidate.configuration.infants, rooms: candidate.configuration.rooms }
            : { adults: 2, children: 0, infants: 0, rooms: 1 };
          if (candidate.makkahHotelId) {
            void cachedHotelDetail(candidate.makkahHotelId).catch(() => undefined);
            if (!candidate.configuration?.makkahRoomId) void cachedHotelRoom(candidate.makkahHotelId, snapshotTravelers).catch(() => undefined);
          }
          if (candidate.madinahHotelId) {
            void cachedHotelDetail(candidate.madinahHotelId).catch(() => undefined);
            if (!candidate.configuration?.madinahRoomId) void cachedHotelRoom(candidate.madinahHotelId, snapshotTravelers).catch(() => undefined);
          }
        }
      })
      .catch(() => { if (!cancelled) setHotelVariants([item]); });
    return () => { cancelled = true; };
  }, [item]);

  useEffect(() => {
    if (!item?.makkahHotelId) return;
    let cancelled = false;
    const snapshotTravelers: TravelerSelection = item.configuration
      ? { adults: item.configuration.adults, children: item.configuration.children, infants: item.configuration.infants, rooms: item.configuration.rooms }
      : { adults: 2, children: 0, infants: 0, rooms: 1 };
    Promise.all([
      cachedHotelDetail(item.makkahHotelId),
      item.kind === "makkah-madinah" && item.madinahHotelId ? cachedHotelDetail(item.madinahHotelId) : Promise.resolve(null),
    ]).then(async ([makkah, madinah]) => {
      if (cancelled) return;
      const [makkahRoom, madinahRoom] = await Promise.all([
        item.configuration?.makkahRoomId ? Promise.resolve(item.configuration.makkahRoomId) : cachedHotelRoom(makkah.id, snapshotTravelers),
        madinah ? (item.configuration?.madinahRoomId ? Promise.resolve(item.configuration.madinahRoomId) : cachedHotelRoom(madinah.id, snapshotTravelers)) : Promise.resolve(null),
      ]);
      if (cancelled) return;
      setMakkahHotel(makkah);
      setMadinahHotel(madinah);
      setMakkahRoomId(makkahRoom);
      setMadinahRoomId(madinahRoom);
      setPreparedForId(item.id);
    }).catch(() => {
      if (!cancelled) setPreparedForId(item.id);
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item?.id]);

  const prepared = preparedForId === item?.id;

  const journey = useMemo<DirectJourneyOption | null>(() => {
    if (!item) return null;
    return {
      id: item.providerItineraryId,
      providerItineraryId: item.providerItineraryId,
      outboundOfferId: item.outboundOfferId,
      inboundOfferId: item.inboundOfferId,
      outbound: publicLegToStorefront(item.outbound),
      inbound: publicLegToStorefront(item.inbound),
      currency: item.currency,
      observedAt: new Date().toISOString(),
    };
  }, [item]);

  const stay = useMemo(() => item ? storefrontStayForPackage(item.kind, item.startDate, item.endDate, {
    makkahNights: item.makkahNights,
    madinahNights: item.madinahNights,
    anchorCity: item.hotelFirstAnchorCity,
  }) : null, [item]);

  useEffect(() => {
    if (!quoteDirtyRef.current) return;
    if (!prepared || !item || !journey || !stay || !makkahHotel) return;
    if (item.kind === "makkah-madinah" && !madinahHotel) return;
    const run = ++quoteRunRef.current;
    const timer = window.setTimeout(() => {
      setQuoteUpdating(true);
      setQuoteError(null);
      void requestPackageQuote({
        tier: item.tier,
        travelers,
        journey,
        stay,
        meals,
        transferVehicle,
        haramainEnabled: false,
        haramainFareClass: "economy",
        haramainTicketCount: 0,
        makkahHotelId: makkahHotel.id,
        makkahRoomId,
        madinahHotelId: item.kind === "makkah-madinah" ? madinahHotel?.id ?? null : null,
        madinahRoomId: item.kind === "makkah-madinah" ? madinahRoomId : null,
      }).then((quote) => {
        if (run === quoteRunRef.current) {
          setCurrentQuote(quote);
          quoteDirtyRef.current = false;
        }
      }).catch(() => {
        if (run === quoteRunRef.current) setQuoteError(t.quoteError);
      }).finally(() => {
        if (run === quoteRunRef.current) setQuoteUpdating(false);
      });
    }, 320);
    return () => window.clearTimeout(timer);
  }, [prepared, item, journey, stay, travelers, meals, transferVehicle, makkahHotel, madinahHotel, makkahRoomId, madinahRoomId, quoteRevision, t.quoteError]);


  useEffect(() => {
    if (!prepared || !item || !journey || !stay || !makkahHotel) return;
    if (item.kind === "makkah-madinah" && !madinahHotel) return;
    let cancelled = false;
    const quoteFor = (travelerSelection: TravelerSelection) => requestPackageQuote({
      tier: item.tier,
      travelers: travelerSelection,
      journey,
      stay,
      meals,
      transferVehicle,
      haramainEnabled: false,
      haramainFareClass: "economy",
      haramainTicketCount: 0,
      makkahHotelId: makkahHotel.id,
      makkahRoomId,
      madinahHotelId: item.kind === "makkah-madinah" ? madinahHotel?.id ?? null : null,
      madinahRoomId: item.kind === "makkah-madinah" ? madinahRoomId : null,
    });
    void Promise.allSettled([
      quoteFor({ adults: 1, children: 0, infants: 0, rooms: 1 }),
      quoteFor({ adults: 2, children: 0, infants: 0, rooms: 1 }),
    ]).then(([solo, pair]) => {
      if (cancelled) return;
      if (solo.status === "fulfilled") setSoloComparisonQuote(solo.value);
      if (pair.status === "fulfilled") setTwoPersonComparisonQuote(pair.value);
    });
    return () => { cancelled = true; };
  }, [prepared, item, journey, stay, meals, transferVehicle, makkahHotel, madinahHotel, makkahRoomId, madinahRoomId]);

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
        setChoices(Array.isArray(body.choices) ? body.choices : []);
        setChoiceOrigins(Array.isArray(body.originOptions) ? body.originOptions : []);
        if (flightSheet === "outbound") setPickerOrigin((existing) => existing || body.currentOrigin || item.originCode);
      })
      .catch(() => { if (!cancelled) setChoices([]); })
      .finally(() => { if (!cancelled) setChoicesLoading(false); });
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
      quoteDirtyRef.current = false;
      setItem(body.package);
      setCurrentQuote(body.package.totalPackagePrice !== null && body.package.pricePerPerson !== null ? {
        totalPackagePrice: body.package.totalPackagePrice,
        pricePerPerson: body.package.pricePerPerson,
        currency: body.package.currency,
        isEstimated: body.package.isEstimated,
        quoteId: `storefront:${body.package.id}`,
        quoteProof: "",
      } : currentQuote);
      setFlightSheet(null);
    } catch {
      setFlightError(t.flightError);
    } finally {
      setRepricing(false);
    }
  }

  function selectedCapacity(hotel: HotelSummary | null, roomId: string | null) {
    const room = hotel?.rooms.find((candidate) => candidate.id === roomId);
    return Math.max(1, room?.maxGuests ?? 4);
  }

  function effectiveRoomCapacity() {
    const makkahCapacity = selectedCapacity(makkahHotel, makkahRoomId);
    if (item?.kind !== "makkah-madinah") return makkahCapacity;
    return Math.max(1, Math.min(makkahCapacity, selectedCapacity(madinahHotel, madinahRoomId)));
  }

  function recommendedRooms(travelerCount: number) {
    return Math.max(1, Math.ceil(Math.max(1, travelerCount) / effectiveRoomCapacity()));
  }

  function updateTraveler(key: keyof TravelerSelection, delta: number) {
    markQuoteDirty();
    setTravelers((current) => {
      const next = { ...current };
      if (key === "adults") next.adults = Math.min(9 - current.children - current.infants, Math.max(1, current.adults + delta));
      if (key === "children") next.children = Math.min(9 - current.adults - current.infants, Math.max(0, current.children + delta));
      if (key === "infants") next.infants = Math.min(Math.min(4, 9 - current.adults - current.children), Math.max(0, current.infants + delta));
      if (key === "rooms") next.rooms = Math.min(9, Math.max(1, current.rooms + delta));
      const minimumRooms = recommendedRooms(next.adults + next.children + next.infants);
      if (next.rooms < minimumRooms) next.rooms = minimumRooms;
      return next;
    });
  }

  async function chooseHotel(city: HotelCity, hotel: HotelSummary, roomId?: string | null) {
    try {
      const detail = hotel.rooms.length || hotel.images.length > 1 ? hotel : await cachedHotelDetail(hotel.id);
      const resolvedRoom = roomId ?? await cachedHotelRoom(detail.id, travelers);
      if (city === "Makkah") {
        setMakkahHotel(detail);
        setMakkahRoomId(resolvedRoom);
      } else {
        setMadinahHotel(detail);
        setMadinahRoomId(resolvedRoom);
      }
      markQuoteDirty();
      setHotelSheet(null);
    } catch {
      setQuoteError(t.quoteError);
    }
  }

  async function sharePackage(invitation = false) {
    if (!item || typeof window === "undefined" || !currentQuote) return;
    const [title, invite] = ({"ru": ["Пакет Умры iumrah", "Присоединяйтесь к моей поездке в iumrah"], "en": ["iumrah Umrah package", "Join my Umrah trip in iumrah"], "uz": ["iumrah Umra paketi", "iumrah safarimga qo‘shiling"], "uz-Cyrl": ["iumrah Умра пакети", "iumrah сафаримга қўшилинг"], "tr": ["iumrah Umre paketi", "iumrah ile Umre yolculuğuma katılın"], "id": ["Paket Umrah iumrah", "Bergabunglah dengan perjalanan Umrah saya di iumrah"], "ms": ["Pakej Umrah iumrah", "Sertai perjalanan Umrah saya melalui iumrah"]} as Record<SiteLocale, [string, string]>)[locale];

    const currentConfig: NonNullable<StorefrontPackage["configuration"]> = {
      adults: travelers.adults,
      children: travelers.children,
      infants: travelers.infants,
      rooms: travelers.rooms,
      makkahLunch: meals.makkahLunch,
      makkahDinner: meals.makkahDinner,
      madinahDinner: meals.madinahDinner,
      transferVehicle,
      haramainEnabled: false,
      haramainFareClass: "economy",
      haramainTicketCount: 0,
      makkahRoomId,
      madinahRoomId,
    };
    const baseConfigChanged = item.configuration
      ? JSON.stringify(currentConfig) !== JSON.stringify(item.configuration)
      : travelers.adults !== 2
        || travelers.children !== 0
        || travelers.infants !== 0
        || travelers.rooms !== 1
        || meals.makkahLunch
        || meals.makkahDinner
        || meals.madinahDinner
        || transferVehicle !== "carnival";
    const priceChanged = item.totalPackagePrice === null
      || item.pricePerPerson === null
      || Math.abs(currentQuote.totalPackagePrice - item.totalPackagePrice) > 0.005
      || Math.abs(currentQuote.pricePerPerson - item.pricePerPerson) > 0.005;
    const packageChanged = baseConfigChanged
      || (makkahHotel?.id ?? item.makkahHotelId) !== item.makkahHotelId
      || (item.kind === "makkah-madinah" ? (madinahHotel?.id ?? item.madinahHotelId) : null) !== item.madinahHotelId
      || priceChanged;

    let sharedItem = item;
    if (packageChanged) {
      try {
        const snapshotCandidate: StorefrontPackage = {
          ...item,
          id: "",
          hotelName: makkahHotel?.name ?? item.hotelName,
          hotelSecondaryName: item.kind === "makkah-madinah" ? (madinahHotel?.name ?? item.hotelSecondaryName) : null,
          makkahHotelId: makkahHotel?.id ?? item.makkahHotelId,
          madinahHotelId: item.kind === "makkah-madinah" ? (madinahHotel?.id ?? item.madinahHotelId) : null,
          hotelFirstAnchorHotelId: item.entryMode === "hotel-first"
            ? (item.hotelFirstAnchorCity === "Madinah" ? (madinahHotel?.id ?? item.madinahHotelId) : (makkahHotel?.id ?? item.makkahHotelId))
            : item.hotelFirstAnchorHotelId,
          imageUrl: (item.hotelFirstAnchorCity === "Madinah" ? madinahHotel : makkahHotel)?.images?.[0]?.url ?? item.imageUrl,
          hotelImages: (item.hotelFirstAnchorCity === "Madinah" ? madinahHotel : makkahHotel)?.images?.map((image) => image.url).filter(Boolean).slice(0, 6) ?? item.hotelImages,
          pricePerPerson: currentQuote.pricePerPerson,
          totalPackagePrice: currentQuote.totalPackagePrice,
          currency: currentQuote.currency,
          isEstimated: currentQuote.isEstimated,
          configuration: currentConfig,
        };
        const response = await fetch("/api/storefront/packages/snapshot", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ package: snapshotCandidate, parentPackageId: /^\d{10}$/.test(item.id) ? item.id : null }),
        });
        const body = await response.json() as { ok?: boolean; package?: StorefrontPackage };
        if (!response.ok || !body.ok || !body.package) throw new Error("PACKAGE_SNAPSHOT_UNAVAILABLE");
        sharedItem = body.package;
        setItem(body.package);
        router.replace(`/flights/package/${body.package.id}`, { scroll: false });
      } catch {
        // Do not share a mutable URL when the immutable server snapshot could not be persisted.
        setQuoteError(t.quoteError);
        return;
      }
    }

    const text = invitation ? `${invite} · ${sharedItem.originCode} · ${shortDate(sharedItem.outbound.departureAt, intl)}–${shortDate(sharedItem.inbound.departureAt, intl)}` : `${title} · ${sharedItem.originCode} · ${shortDate(sharedItem.outbound.departureAt, intl)}–${shortDate(sharedItem.inbound.departureAt, intl)}`;
    const url = `${window.location.origin}/flights/package/${encodeURIComponent(sharedItem.id)}`;
    const payload = { title, text, url };
    try {
      if (navigator.share) await navigator.share(payload);
      else await navigator.clipboard.writeText(`${text} ${url}`);
    } catch {
      // Native share cancellation does not change the package state.
    }
  }

  async function bookPackage() {
    if (!item || !journey || !stay || !makkahHotel || !currentQuote || quoteUpdating) return;
    if (item.kind === "makkah-madinah" && !madinahHotel) return;
    setBookingLoading(true);
    setBookingError(null);
    try {
      const quote = await requestPackageQuote({
        tier: item.tier,
        travelers,
        journey,
        stay,
        meals,
        transferVehicle,
        haramainEnabled: false,
        haramainFareClass: "economy",
        haramainTicketCount: 0,
        makkahHotelId: makkahHotel.id,
        makkahRoomId,
        madinahHotelId: item.kind === "makkah-madinah" ? madinahHotel?.id ?? null : null,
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
        meals,
        transferVehicle,
        haramainEnabled: false,
        haramainFareClass: "economy",
        haramainTicketCount: 0,
        makkahHotel,
        madinahHotel: madinahHotel ?? makkahHotel,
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

  if (loading) return <main className={styles.page}><div className={styles.loadingCard}><span className={styles.spinner} /><span>{t.repricing}</span></div></main>;
  if (!item) return <main className={styles.page}><div className={styles.notFound}><Symbol name="airplane" size={30} /><h1>{t.noFlights}</h1><Link href="/hotels?mode=flights" className={styles.neutralButton}>{t.back}</Link></div></main>;

  const scope = item.kind === "makkah-only" ? t.makkahOnly : t.makkahMadinah;
  const hotelFirstCopy = hotelFirstPageCopy(locale);
  const isHotelFirst = item.entryMode === "hotel-first";
  const displayQuote = currentQuote ?? (item.totalPackagePrice !== null && item.pricePerPerson !== null ? {
    totalPackagePrice: item.totalPackagePrice, pricePerPerson: item.pricePerPerson, currency: item.currency,
  } : null);
  const anchorHotel = isHotelFirst && item.hotelFirstAnchorCity === "Madinah" ? madinahHotel : makkahHotel;
  const heroImages = anchorHotel?.images.length ? anchorHotel.images.map((image) => image.url) : (item.hotelImages?.length ? item.hotelImages : [item.imageUrl]);
  const heroImage = heroImages[Math.min(heroImageIndex, Math.max(0, heroImages.length - 1))] ?? "/iumrah/mobile-reference/flights-showcase.jpeg";
  const visibleHotelVariants = isHotelFirst
    ? hotelVariants.filter((variant) =>
        variant.hotelFirstAnchorHotelId === item.hotelFirstAnchorHotelId
        && variant.originCode === item.originCode
        && variant.tier === item.tier
      )
    : [];
  const renderedHotelVariants = isHotelFirst && visibleHotelVariants.length === 0 ? [item] : visibleHotelVariants;
  const totalPeople = travelers.adults + travelers.children + travelers.infants;
  const parity = packageParityCopy(locale);
  const roomCapacity = effectiveRoomCapacity();
  const minimumRooms = recommendedRooms(totalPeople);
  const soloPrice = soloComparisonQuote?.pricePerPerson ?? null;
  const pairPrice = twoPersonComparisonQuote?.pricePerPerson ?? null;
  const pairSavings = soloPrice !== null && pairPrice !== null && soloPrice > pairPrice
    ? { percent: Math.max(1, Math.round(((soloPrice - pairPrice) / soloPrice) * 100)), total: Math.max(0, soloPrice * 2 - (twoPersonComparisonQuote?.totalPackagePrice ?? pairPrice * 2)), perPerson: soloPrice - pairPrice }
    : null;
  const partySavings = totalPeople > 1 && soloPrice !== null && displayQuote && soloPrice > displayQuote.pricePerPerson
    ? { percent: Math.max(1, Math.round(((soloPrice - displayQuote.pricePerPerson) / soloPrice) * 100)), total: Math.max(0, soloPrice * totalPeople - displayQuote.totalPackagePrice), perPerson: soloPrice - displayQuote.pricePerPerson }
    : null;
  const canBook = Boolean(makkahHotel && (item.kind === "makkah-only" || madinahHotel) && displayQuote && !quoteUpdating && !bookingLoading);

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <div className={styles.pageTop}>
          <Link href={isHotelFirst ? "/hotels" : "/flights"} className={styles.backButton}><Symbol name="chevron" size={18} /><span>{isHotelFirst ? hotelFirstCopy.back : t.back}</span></Link>
          <span className={styles.pageTitle}>{t.packageTitle}</span>
          <button type="button" className={styles.shareButton} onClick={() => void sharePackage(false)} aria-label={DETAILS_A11Y[locale].share}><Symbol name="share" size={17} /></button>
        </div>

        <header className={styles.editorialHeader}>
          <span>{isHotelFirst ? hotelFirstCopy.kicker : t.kicker}</span>
          <h1><em>{isHotelFirst ? hotelFirstCopy.a : t.pageTitleA}</em> <strong>{isHotelFirst ? hotelFirstCopy.b : t.pageTitleB}</strong></h1>
          <p>{isHotelFirst ? hotelFirstCopy.sub : t.pageSubtitle}</p>
        </header>

        <section className={styles.hero} style={{ backgroundImage: `linear-gradient(180deg, rgba(8,8,10,.04), rgba(8,8,10,.74)), url("${heroImage.replace(/"/g, "%22")}")` }}>
          {heroImages.length > 1 ? (
            <div className={styles.heroPager}>
              {heroImages.slice(0, 6).map((image, index) => (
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
            <h2>{item.outbound.origin} → {item.outbound.destination} · {item.inbound.origin} → {item.inbound.destination}</h2>
            <div className={styles.heroPrice}><strong>{money(displayQuote?.pricePerPerson, displayQuote?.currency ?? item.currency, intl)}</strong><span>{t.perPerson}</span></div>
          </div>
        </section>

        <section className={styles.overview}>
          <span className={styles.overviewIcon}><Symbol name="airplane" size={22} /></span>
          <div><strong>{item.totalDays} {daysWord(item.totalDays, locale)} · {scope}</strong><span>{item.tier.charAt(0).toUpperCase() + item.tier.slice(1)} · {item.totalNights} {nightsWord(item.totalNights, locale)}</span></div>
        </section>

        {isHotelFirst && renderedHotelVariants.length ? (
          <section className={styles.hotelVariantSection} aria-label={hotelFirstCopy.title}>
            <div className={styles.hotelVariantHeading}>
              <div><span>HOTEL FIRST</span><h2>{hotelFirstCopy.title}</h2></div>
              <p>{hotelFirstCopy.hint}</p>
            </div>
            <div className={styles.hotelVariantRail}>
              {renderedHotelVariants.map((variant) => {
                const active = variant.id === item.id;
                const variantScope = variant.kind === "makkah-only" ? t.makkahOnly : t.makkahMadinah;
                return (
                  <button type="button" className={styles.hotelVariantCard} data-active={active ? "true" : "false"} key={variant.id} onClick={() => selectHotelFirstVariant(variant)} aria-pressed={active}>
                    <span className={styles.hotelVariantTop}>
                      <small>{hotelVariantTitle(variant, locale)}</small>
                      {active ? <em><Symbol name="check" size={12} /> {hotelFirstCopy.current}</em> : <Symbol name="chevronRight" size={15} />}
                    </span>
                    <strong>{variant.totalDays} {daysWord(variant.totalDays, locale)}</strong>
                    <span className={styles.hotelVariantRoute}>{variantScope}</span>
                    <span className={styles.hotelVariantStay}>
                      <b><Symbol name="bed" size={13} /> Makkah · {variant.makkahNights ?? 0} {nightsWord(variant.makkahNights ?? 0, locale)}</b>
                      {(variant.madinahNights ?? 0) > 0 ? <b><Symbol name="location" size={13} /> Madinah · {variant.madinahNights ?? 0} {nightsWord(variant.madinahNights ?? 0, locale)}</b> : null}
                    </span>
                    <span className={styles.hotelVariantDates}><Symbol name="calendar" size={13} /> {shortDate(variant.outbound.departureAt, intl)} — {shortDate(variant.inbound.departureAt, intl)}</span>
                    <span className={styles.hotelVariantPrice}><strong>{money(variant.pricePerPerson, variant.currency, intl)}</strong><small>{t.perPerson}</small></span>
                    <span className={styles.hotelVariantPackageId}>Package ID {variant.id}</span>
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}

        <SectionTitle eyebrow="IUMRAH FLIGHTS SCANNER" title={t.flights} subtitle={t.flightsSub} tone="blue" />
        <FlightLegCard title={t.outbound} leg={item.outbound} expanded={expanded === "outbound"} onToggle={() => setExpanded(expanded === "outbound" ? null : "outbound")} onChange={() => openFlightSheet("outbound")} changeText={t.change} directText={t.direct} labels={t} locale={intl} />
        <FlightLegCard title={t.inbound} leg={item.inbound} expanded={expanded === "inbound"} onToggle={() => setExpanded(expanded === "inbound" ? null : "inbound")} onChange={() => openFlightSheet("inbound")} changeText={t.change} directText={t.direct} labels={t} locale={intl} />

        <SectionTitle eyebrow="IUMRAH HOTELS" title={t.hotels} subtitle={t.hotelsSub} tone="purple" />
        <HotelCard hotel={makkahHotel} fallbackName={item.hotelName} fallbackImage={item.imageUrl} nights={stay?.makkahNights ?? item.totalNights} roomId={makkahRoomId} city="Makkah" t={t} onClick={() => setHotelSheet("Makkah")} />
        {item.kind === "makkah-madinah" ? <HotelCard hotel={madinahHotel} fallbackName={item.hotelSecondaryName ?? "Madinah hotel"} fallbackImage={item.hotelImages?.[1] ?? item.imageUrl} nights={stay?.madinahNights ?? 0} roomId={madinahRoomId} city="Madinah" t={t} onClick={() => setHotelSheet("Madinah")} /> : null}

        <SectionTitle eyebrow="IUMRAH SERVICES" title={t.included} subtitle={t.includedSub} tone="orange" />
        <section className={styles.servicesCard}>
          <ServiceRow icon="shield" title={t.visa} subtitle={parity.visaSummary} onClick={() => setInfoSheet("visa")} />
          <ServiceRow icon="car" title={t.transfer} subtitle={TRANSFERS[transferVehicle].title} onClick={() => setTransferSheet(true)} />
          <ServiceRow icon="heart" title={t.meals} subtitle={t.includedNoExtra} onClick={() => setMealsExpanded((value) => !value)} expanded={mealsExpanded} />
          {mealsExpanded ? <MealConfigurator meals={meals} setMeals={(update) => { markQuoteDirty(); setMeals(update); }} supportsOptional={item.tier === "comfort" || item.tier === "luxury"} t={t} includeMadinah={item.kind === "makkah-madinah"} /> : null}
          <ServiceRow icon="person" title={parity.guideTitle} subtitle={parity.guideSummary} onClick={() => setInfoSheet("guide")} />
          <ServiceRow icon="location" title={t.makkahZiyarat} subtitle={undefined} checked />
          {item.kind === "makkah-madinah" ? <ServiceRow icon="map" title={t.madinahZiyarat} subtitle={undefined} checked /> : null}
          <ServiceRow icon="heart" title={t.care} subtitle={parity.careSummary} onClick={() => setInfoSheet("care")} />
        </section>

        <section className={styles.travelersCard}>
          {totalPeople === 1 ? <div className={`${styles.groupSavingsCard} ${styles.groupSavingsSolo}`}>
            <div className={styles.groupSavingsTitle}><Symbol name="people" size={16} /><strong>{parity.soloTitle}</strong></div>
            <p>{pairSavings ? parity.soloBody(pairSavings.percent, money(pairSavings.total, displayQuote?.currency ?? item.currency, intl)) : parity.soloFallback}</p>
          </div> : partySavings ? <div className={`${styles.groupSavingsCard} ${totalPeople === 2 ? styles.groupSavingsFamily : styles.groupSavingsFriends}`}>
            <div className={styles.groupSavingsHeadline}><div><strong>{totalPeople === 2 ? "iumrah Family Package" : "iumrah Friends Package"}</strong><small>{parity.comparison}</small></div><b>−{partySavings.percent}%</b></div>
            <div className={styles.groupSavingsBottom}><strong>{parity.groupSave(money(partySavings.total, displayQuote?.currency ?? item.currency, intl))}</strong><small>{parity.perPersonSave(money(partySavings.perPerson, displayQuote?.currency ?? item.currency, intl))}</small></div>
          </div> : null}
          <div className={styles.partyIntroNative}><Symbol name="people" size={18} /><strong>{t.travelers}</strong></div>
          <p className={styles.partyCaption}>{t.travelersBody}</p>
          <div className={styles.counterList}>
            <CounterRow title={t.adults} value={travelers.adults} minimum={1} maximum={Math.max(1, 9 - travelers.children - travelers.infants)} onChange={(delta) => updateTraveler("adults", delta)} />
            <CounterRow title={t.children} subtitle={t.childrenAge} value={travelers.children} minimum={0} maximum={Math.max(0, 9 - travelers.adults - travelers.infants)} onChange={(delta) => updateTraveler("children", delta)} />
            <CounterRow title={t.infants} subtitle={t.infantsAge} value={travelers.infants} minimum={0} maximum={Math.min(4, Math.max(0, 9 - travelers.adults - travelers.children))} onChange={(delta) => updateTraveler("infants", delta)} />
            <CounterRow title={t.rooms} subtitle={parity.roomCapacity(minimumRooms, roomCapacity)} value={travelers.rooms} minimum={minimumRooms} maximum={9} onChange={(delta) => updateTraveler("rooms", delta)} />
          </div>
          <button type="button" className={styles.inviteButton} onClick={() => void sharePackage(true)}><Symbol name="personAdd" size={17} /><span>{parity.invite}</span><Symbol name="share" size={16} /></button>
        </section>

        <div className={styles.assuranceStack}>
          <button type="button" className={styles.refundCard} onClick={() => setInfoSheet("refund")}><span className={`${styles.trustIcon} ${styles.refundIcon}`}><Symbol name="refund" size={18} /></span><span><strong>{t.refund}</strong><small>{t.refundSummary}</small></span><Symbol name="chevronRight" size={17} /></button>
          <button type="button" className={styles.trustCard} onClick={() => setInfoSheet("trust")}><span className={styles.trustIcon}><Symbol name="shieldCheck" size={18} /></span><span><strong>{t.trust}</strong><small>{t.trustSummary}</small></span><Symbol name="chevronRight" size={17} /></button>
        </div>

        <section className={styles.priceCard}>
          <span>{t.packagePrice}</span>
          <div className={styles.priceLine}><strong>{money(displayQuote?.totalPackagePrice, displayQuote?.currency ?? item.currency, intl)}</strong><small>{parity.totalFor(totalPeople)}</small></div>
          <p><Symbol name="person" size={14} /> {money(displayQuote?.pricePerPerson, displayQuote?.currency ?? item.currency, intl)} · {t.perPerson}</p>
          {quoteUpdating ? <div className={styles.quoteStatus}><span className={styles.spinner} /> {t.quoteUpdating}</div> : null}
          {quoteError ? <div className={styles.quoteError}>{quoteError}</div> : null}
        </section>

        {bookingError ? <p className={styles.errorText}>{bookingError}</p> : null}
        <button type="button" className={styles.bookButton} onClick={bookPackage} disabled={!canBook}><span><strong>{bookingLoading ? t.preparing : t.book}</strong>{!bookingLoading ? <small>{money(displayQuote?.totalPackagePrice, displayQuote?.currency ?? item.currency, intl)} · {parity.totalFor(totalPeople)}</small> : null}</span><Symbol name="arrowRight" size={19} /></button>
        <div className={styles.generatedStamp}><span><Symbol name="sparkles" size={15} /> {t.generated}</span><small>Package ID · {item.id}</small></div>
      </div>

      {flightSheet ? <FlightPickerSheet direction={flightSheet} title={flightSheet === "outbound" ? t.flightPickerOut : t.flightPickerIn} choices={choices} originOptions={choiceOrigins} pickerOrigin={pickerOrigin} currentOrigin={item.originCode} expectedSaudi={flightSheet === "outbound" ? item.outbound.destination : item.inbound.origin} loading={choicesLoading} repricing={repricing} error={flightError} t={t} locale={intl} onClose={() => setFlightSheet(null)} onOriginChange={setPickerOrigin} onSelect={selectFlight} /> : null}
      {hotelSheet ? <HotelPickerSheet city={hotelSheet} selectedHotel={hotelSheet === "Makkah" ? makkahHotel : madinahHotel} selectedRoomId={hotelSheet === "Makkah" ? makkahRoomId : madinahRoomId} travelers={travelers} t={t} onClose={() => setHotelSheet(null)} onSelect={(hotel, roomId) => void chooseHotel(hotelSheet, hotel, roomId)} /> : null}
      {transferSheet ? <TransferPickerSheet selected={transferVehicle} t={t} onClose={() => setTransferSheet(false)} onSelect={(vehicle) => { markQuoteDirty(); setTransferVehicle(vehicle); setTransferSheet(false); }} /> : null}
      {infoSheet ? <InfoSheet kind={infoSheet} locale={locale} done={t.done} onClose={() => setInfoSheet(null)} onNavigate={(next) => setInfoSheet(next)} /> : null}
    </main>
  );
}

function SectionTitle({ eyebrow, title, subtitle, tone }: { eyebrow: string; title: string; subtitle: string; tone: "blue" | "purple" | "orange" | "green" }) {
  return <div className={`${styles.sectionTitle} ${styles[`tone_${tone}`]}`}><span>{eyebrow}</span><h2>{title}</h2><p>{subtitle}</p></div>;
}

function FlightLegCard({ leg, title, expanded, onToggle, onChange, changeText, directText, labels, locale }: {
  leg: StorefrontPackage["outbound"];
  title: string;
  expanded: boolean;
  onToggle: () => void;
  onChange: () => void;
  changeText: string;
  directText: string;
  labels: Copy;
  locale: string;
}) {
  const logo = airlineLogoSource(leg.airlineCode);
  return <article className={styles.flightCard}>
    <div className={styles.flightMain}>
      <button type="button" className={styles.flightSummary} onClick={onToggle}>
        <span className={styles.airlineLogo}>{logo ? <span style={{ backgroundImage: `url("${logo}")` }} /> : <Symbol name="airplane" size={20} />}</span>
        <span className={styles.flightCopy}><small>{title}</small><strong>{leg.origin} → {leg.destination}</strong><span>{leg.airline} {leg.flightNumber}</span><b>{shortDate(leg.departureAt, locale)} · {new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(leg.departureAt))}</b></span>
        <span className={styles.flightDirect}><Symbol name="airplane" size={17} /><small>{leg.stops === 0 ? directText : `${leg.stops} ${flightStopLabel(locale)}`}</small><Symbol name="chevronDown" size={14} /></span>
      </button>
      <button type="button" className={styles.changeButton} onClick={onChange}>{changeText}</button>
    </div>
    {expanded ? <div className={styles.flightFacts}>
      <Fact label={flightAirportLabel(locale, true)} value={leg.origin.toUpperCase()} />
      <Fact label={flightAirportLabel(locale, false)} value={leg.destination.toUpperCase()} />
      <Fact label={labels.departure} value={dateTime(leg.departureAt, locale)} />
      <Fact label={labels.arrival} value={dateTime(leg.arrivalAt, locale)} />
      <Fact label={labels.duration} value={duration(leg.durationMinutes)} />
      <Fact label={labels.cabin} value={leg.cabinClass || "Economy"} />
      <Fact label={labels.flight} value={leg.flightNumber} />
    </div> : null}
  </article>;
}

function flightStopLabel(locale: string) {
  const lang = locale.toLowerCase();
  return lang.startsWith("ru") ? "перес." : lang.startsWith("uz") ? "tranzit" : lang.startsWith("tr") ? "aktarma" : lang.startsWith("id") || lang.startsWith("ms") ? "transit" : "stops";
}

function flightAirportLabel(locale: string, departure: boolean) {
  const lang = locale.toLowerCase();
  if (lang.startsWith("ru")) return departure ? "Аэропорт вылета" : "Аэропорт прилёта";
  if (lang.startsWith("uz")) return departure ? "Jo‘nash aeroporti" : "Yetib borish aeroporti";
  if (lang.startsWith("tr")) return departure ? "Kalkış havalimanı" : "Varış havalimanı";
  if (lang.startsWith("id")) return departure ? "Bandara keberangkatan" : "Bandara kedatangan";
  if (lang.startsWith("ms")) return departure ? "Lapangan terbang berlepas" : "Lapangan terbang ketibaan";
  return departure ? "Departure airport" : "Arrival airport";
}

function Fact({ label, value }: { label: string; value: string }) { return <div className={styles.factLine}><span>{label}</span><strong>{value}</strong></div>; }

function HotelCard({ hotel, fallbackName, fallbackImage, nights, roomId, city, t, onClick }: { hotel: HotelSummary | null; fallbackName: string; fallbackImage: string; nights: number; roomId: string | null; city: HotelCity; t: Copy; onClick: () => void }) {
  const { locale } = useSiteLocale();
  const room = hotel?.rooms.find((candidate) => candidate.id === roomId);
  const selectedRoom = roomId ? customerRoomName(room?.name, roomId, locale, room?.beds, room?.maxGuests) : null;
  return <button type="button" className={styles.hotelCard} onClick={onClick}>
    <span className={styles.hotelImage} style={{ backgroundImage: `url("${(hotelCover(hotel) || fallbackImage).replace(/"/g, "%22")}")` }} />
    <span className={styles.hotelCopy}>
      <strong>{hotel?.name || fallbackName}</strong>
      <span className={styles.hotelMeta}><span className={styles.hotelStars}>{hotelStars(hotel)}</span><small>{city}</small></span>
      <span className={styles.hotelNights}><Symbol name="calendar" size={13} /> {nights} {nightsWord(nights, locale)}</span>
      <b className={styles.hotelRoom}><Symbol name="bed" size={13} /> {selectedRoom ?? t.hotelChange}<Symbol name="chevronRight" size={13} /></b>
    </span>
  </button>;
}

function ServiceRow({ icon, title, subtitle, checked = false, expanded = false, onClick }: { icon: "shield" | "car" | "heart" | "person" | "location" | "map" | "message"; title: string; subtitle?: string; checked?: boolean; expanded?: boolean; onClick?: () => void }) {
  const content = <><span className={styles.serviceIcon}><Symbol name={icon} size={17} /></span><span className={styles.serviceCopy}><strong>{title}</strong>{subtitle ? <small>{subtitle}</small> : null}</span><span className={checked ? styles.serviceCheck : styles.serviceChevron}>{checked ? <Symbol name="check" size={13} /> : <Symbol name={expanded ? "chevronDown" : "chevronRight"} size={15} />}</span></>;
  if (!onClick) return <div className={styles.serviceRow} data-service={icon}>{content}</div>;
  return <button type="button" className={styles.serviceRow} data-service={icon} onClick={onClick}>{content}</button>;
}

function MealConfigurator({ meals, setMeals, supportsOptional, t, includeMadinah }: { meals: MealSelection; setMeals: Dispatch<SetStateAction<MealSelection>>; supportsOptional: boolean; t: Copy; includeMadinah: boolean }) {
  return <div className={styles.mealConfigurator}>
    <MealCity title="Makkah" t={t} supportsOptional={supportsOptional} lunch={meals.makkahLunch} dinner={meals.makkahDinner} onLunch={(value) => setMeals((current) => ({ ...current, makkahLunch: value }))} onDinner={(value) => setMeals((current) => ({ ...current, makkahDinner: value }))} />
    {includeMadinah ? <MealCity title="Madinah" t={t} supportsOptional={supportsOptional} dinner={meals.madinahDinner} onDinner={(value) => setMeals((current) => ({ ...current, madinahDinner: value }))} /> : null}
  </div>;
}

function MealCity({ title, t, supportsOptional, lunch, dinner, onLunch, onDinner }: { title: string; t: Copy; supportsOptional: boolean; lunch?: boolean; dinner: boolean; onLunch?: (value: boolean) => void; onDinner: (value: boolean) => void }) {
  return <div className={styles.mealCity}><b>{title}</b><div className={styles.mealLine}><span><Symbol name="check" size={12} /></span><p><strong>{t.breakfast}</strong><small>{t.includedNoExtra}</small></p></div>{onLunch ? <ToggleLine title={t.lunch} body={supportsOptional ? t.optionalMeal : t.includedNoExtra} value={supportsOptional ? Boolean(lunch) : true} disabled={!supportsOptional} onChange={onLunch} /> : null}<ToggleLine title={t.dinner} body={supportsOptional ? t.optionalMeal : t.includedNoExtra} value={supportsOptional ? dinner : true} disabled={!supportsOptional} onChange={onDinner} /></div>;
}

function ToggleLine({ title, body, value, disabled, onChange }: { title: string; body: string; value: boolean; disabled?: boolean; onChange: (value: boolean) => void }) {
  return <div className={styles.toggleLine}><p><strong>{title}</strong><small>{body}</small></p><button type="button" className={styles.toggle} data-on={value ? "true" : "false"} disabled={disabled} onClick={() => onChange(!value)} aria-pressed={value}><span /></button></div>;
}

function CounterRow({ title, subtitle, value, minimum, maximum, onChange }: { title: string; subtitle?: string; value: number; minimum: number; maximum: number; onChange: (delta: number) => void }) {
  return <div className={styles.counterRow}><span><strong>{title}</strong>{subtitle ? <small>{subtitle}</small> : null}</span><span className={styles.counterControls}><button type="button" disabled={value <= minimum} onClick={() => onChange(-1)}><Symbol name="minus" size={16} /></button><b>{value}</b><button type="button" disabled={value >= maximum} onClick={() => onChange(1)}><Symbol name="plus" size={16} /></button></span></div>;
}

function FlightPickerSheet({ direction, title, choices, originOptions, pickerOrigin, currentOrigin, expectedSaudi, loading, repricing, error, t, locale, onClose, onOriginChange, onSelect }: {
  direction: Direction; title: string; choices: FlightChoice[]; originOptions: string[]; pickerOrigin: string; currentOrigin: string; expectedSaudi: string; loading: boolean; repricing: boolean; error: string | null; t: Copy; locale: string; onClose: () => void; onOriginChange: (origin: string) => void; onSelect: (choice: FlightChoice) => void;
}) {
  const normalizedOrigin = (pickerOrigin || currentOrigin).toUpperCase();
  const availableOrigins = useMemo(() => [...new Set([currentOrigin.toUpperCase(), ...STORE_ORIGINS, ...originOptions])].filter((code) => code.length === 3), [currentOrigin, originOptions]);
  const visibleChoices = useMemo(() => direction !== "outbound" ? choices : choices.filter((choice) => choice.leg.origin.toUpperCase() === normalizedOrigin), [choices, direction, normalizedOrigin]);
  const primaryChoices = useMemo(() => visibleChoices.filter((choice) => direction === "outbound" ? choice.leg.origin.toUpperCase() === normalizedOrigin && choice.leg.destination.toUpperCase() === expectedSaudi.toUpperCase() : choice.isPrimary), [direction, expectedSaudi, normalizedOrigin, visibleChoices]);
  const primaryIds = useMemo(() => new Set(primaryChoices.map((choice) => choice.id)), [primaryChoices]);
  const otherChoices = useMemo(() => visibleChoices.filter((choice) => !primaryIds.has(choice.id)), [primaryIds, visibleChoices]);
  return <Sheet onClose={onClose} title={title}><div className={styles.sheetScroll}>
    {direction === "outbound" ? <div className={styles.airportPickerBlock}><label htmlFor="package-flight-origin">{t.departureAirport}</label><div className={styles.airportPickerControl}><Symbol name="airplane" size={19} /><select id="package-flight-origin" value={normalizedOrigin} onChange={(event) => onOriginChange(event.target.value)}>{availableOrigins.map((code) => <option value={code} key={code}>{code} · {storefrontOriginCity(code)}</option>)}</select><Symbol name="chevronDown" size={15} /></div><p>{t.airportHint}</p></div> : null}
    {loading ? <div className={styles.sheetLoading}><span className={styles.spinner} /> {t.repricing}</div> : null}
    {!loading && !primaryChoices.length && !otherChoices.length ? <p className={styles.noChoices}>{t.noFlights}</p> : null}
    {primaryChoices.length ? <ChoiceSection title={t.matching} choices={primaryChoices} t={t} locale={locale} disabled={repricing} onSelect={onSelect} /> : null}
    {otherChoices.length ? <ChoiceSection title={t.other} choices={otherChoices} t={t} locale={locale} disabled={repricing} onSelect={onSelect} /> : null}
    {error ? <p className={styles.errorText}>{error}</p> : null}
  </div>{repricing ? <div className={styles.repricingOverlay}><span className={styles.spinner} /><strong>{t.repricing}</strong></div> : null}</Sheet>;
}

function ChoiceSection({ title, choices, t, locale, disabled, onSelect }: { title: string; choices: FlightChoice[]; t: Copy; locale: string; disabled: boolean; onSelect: (choice: FlightChoice) => void }) {
  return <div className={styles.choiceSection}><h3>{title}</h3><div className={styles.choiceList}>{choices.map((choice) => { const logo = airlineLogoSource(choice.leg.airline_code); return <button type="button" className={styles.choiceCard} data-selected={choice.isSelected ? "true" : "false"} key={choice.id} disabled={disabled || choice.isSelected} onClick={() => onSelect(choice)}><span className={styles.choiceLogo}>{logo ? <span style={{ backgroundImage: `url("${logo}")` }} /> : <Symbol name="airplane" size={19} />}</span><span className={styles.choiceCopy}><strong>{choice.leg.origin} → {choice.leg.destination}</strong><span>{choice.leg.airline} {choice.leg.flight_number}</span><small>{dateTime(choice.leg.departure_at, locale)} · {t.direct}</small></span><span className={styles.choiceAction}>{choice.isSelected ? t.selected : t.choose}</span></button>; })}</div></div>;
}

function HotelPickerSheet({ city, selectedHotel, selectedRoomId, travelers, t, onClose, onSelect }: { city: HotelCity; selectedHotel: HotelSummary | null; selectedRoomId: string | null; travelers: TravelerSelection; t: Copy; onClose: () => void; onSelect: (hotel: HotelSummary, roomId: string | null) => void }) {
  const [hotels, setHotels] = useState<HotelSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(selectedHotel?.id ?? null);
  const [rooms, setRooms] = useState<Record<string, RoomCategory[]>>({});
  useEffect(() => { let cancelled = false; fetchHotelsByCity(city).then((values) => { if (!cancelled) setHotels(values.filter((hotel) => cityMatches(hotel, city))); }).finally(() => { if (!cancelled) setLoading(false); }); return () => { cancelled = true; }; }, [city]);
  async function toggleHotel(hotel: HotelSummary) { setExpanded((value) => value === hotel.id ? null : hotel.id); if (!rooms[hotel.id]) { try { const categories = await fetchRoomCategories(hotel.id); setRooms((current) => ({ ...current, [hotel.id]: categories })); } catch { setRooms((current) => ({ ...current, [hotel.id]: [] })); } } }
  const { locale } = useSiteLocale();
  const maxLabel = ({ tr: "en fazla", id: "maks.", ms: "maks.", ru: "макс.", en: "max", uz: "ko‘pi bilan", "uz-Cyrl": "кўпи билан" } as Record<SiteLocale, string>)[locale];
  const perRoom = Math.ceil((travelers.adults + travelers.children) / Math.max(1, travelers.rooms));
  return <Sheet onClose={onClose} title={`${t.chooseHotel} · ${city}`}><div className={styles.sheetScroll}>{loading ? <div className={styles.sheetLoading}><span className={styles.spinner} /> {t.repricing}</div> : null}<div className={styles.hotelPickerList}>{hotels.map((hotel) => { const active = selectedHotel?.id === hotel.id; const categories = rooms[hotel.id] ?? []; return <article className={styles.hotelPickerCard} key={hotel.id} data-active={active ? "true" : "false"}><button type="button" className={styles.hotelPickerMain} onClick={() => void toggleHotel(hotel)}><span className={styles.hotelPickerImage} style={{ backgroundImage: `url("${hotelCover(hotel).replace(/"/g, "%22")}")` }} /><span><small>{hotelStars(hotel)} · {hotel.city}</small><strong>{hotel.name}</strong><em>{hotel.rating ? `${hotel.rating.toFixed(1)} · ${hotel.reviewCount ?? 0}` : t.details}</em></span><Symbol name="chevronDown" size={15} /></button>{expanded === hotel.id ? <div className={styles.roomList}>{categories.length ? categories.map((room) => <button type="button" key={room.id} data-selected={active && selectedRoomId === room.id ? "true" : "false"} disabled={room.maxGuests < perRoom} onClick={() => onSelect(hotel, room.id)}><span><strong>{customerRoomName(room.displayName, room.id, locale, room.beds, room.maxGuests)}</strong><small>{t.room} · {maxLabel} {room.maxGuests}</small></span>{active && selectedRoomId === room.id ? <Symbol name="check" size={14} /> : <Symbol name="chevronRight" size={14} />}</button>) : <button type="button" onClick={() => onSelect(hotel, null)}><span><strong>{t.choose}</strong><small>{t.hotelChange}</small></span><Symbol name="chevronRight" size={14} /></button>}</div> : null}</article>; })}</div></div></Sheet>;
}

function TransferPickerSheet({ selected, t, onClose, onSelect }: { selected: TransferVehicle; t: Copy; onClose: () => void; onSelect: (vehicle: TransferVehicle) => void }) {
  const { locale } = useSiteLocale();
  const bagsLabel = ({ tr: "valiz", id: "bagasi", ms: "bagasi", ru: "чемодана", en: "bags", uz: "yuk", "uz-Cyrl": "юк" } as Record<SiteLocale, string>)[locale];
  return <Sheet onClose={onClose} title={t.transferSheetTitle}><div className={styles.transferSheetIntro}><p>{t.transferSheetBody}</p></div><div className={styles.transferGrid}>{(Object.keys(TRANSFERS) as TransferVehicle[]).map((id) => { const vehicle = TRANSFERS[id]; const active = id === selected; return <button type="button" key={id} className={styles.transferCard} data-active={active ? "true" : "false"} onClick={() => onSelect(id)}><span className={styles.transferVisual} style={{ backgroundImage: `url("${vehicle.asset}")` }} /><span className={styles.transferCopy}><small>{vehicle.subtitle}</small><strong>{vehicle.title}</strong><span><Symbol name="people" size={14} /> {vehicle.people} · {vehicle.luggage} {bagsLabel}</span></span><em>{active ? t.selectedVehicle : t.choose}</em></button>; })}</div></Sheet>;
}

type SheetLocale = SiteLocale;
type InfoPointItem = { icon: SymbolName; title: string; body: string; badge?: string };

const VISA_INFO: Record<LegacySiteLocale, { title: string; subtitle: string; official: string; chips: string[]; points: InfoPointItem[]; action: string }> = {
  ru: { title: "Saudi eVisa для Умры", subtitle: "Коротко о визе, которая используется для этой поездки.", official: "Официальная туристическая eVisa Саудовской Аравии", chips: ["1 год", "Многократная", "До 90 дней"], points: [
    { icon: "shield", title: "Для Умры", body: "Туристическая eVisa подходит для Умры. Для Хаджа она не используется." },
    { icon: "person", title: "Паспорт", body: "Паспорт должен соответствовать требованиям Saudi Visa и иметь не менее 6 месяцев действия на дату въезда." },
    { icon: "check", title: "Решение по визе", body: "Окончательное решение о выдаче визы и въезде принимает компетентный орган Саудовской Аравии." },
  ], action: "Открыть Saudi Visa" },
  en: { title: "Saudi eVisa for Umrah", subtitle: "A concise view of the visa used for this trip.", official: "Official Saudi tourist eVisa", chips: ["1 year", "Multiple entry", "Up to 90 days"], points: [
    { icon: "shield", title: "For Umrah", body: "The tourist eVisa can be used for Umrah. It is not a Hajj visa." },
    { icon: "person", title: "Passport", body: "The passport must meet Saudi Visa requirements and have at least 6 months validity on the date of entry." },
    { icon: "check", title: "Visa decision", body: "The competent Saudi authority makes the final visa and admission decision." },
  ], action: "Open Saudi Visa" },
  uz: { title: "Umra uchun Saudi eVisa", subtitle: "Ushbu safarda ishlatiladigan viza haqida qisqacha.", official: "Saudiya rasmiy turistik eVisa", chips: ["1 yil", "Ko‘p kirish", "90 kungacha"], points: [
    { icon: "shield", title: "Umra uchun", body: "Turistik eVisa Umra uchun ishlatiladi. Haj vizasi emas." },
    { icon: "person", title: "Pasport", body: "Pasport Saudi Visa talablariga mos bo‘lishi va kirish sanasida kamida 6 oy amal qilishi kerak." },
    { icon: "check", title: "Viza qarori", body: "Viza va kirish bo‘yicha yakuniy qarorni Saudiya vakolatli organi qabul qiladi." },
  ], action: "Saudi Visa’ni ochish" },
  "uz-Cyrl": { title: "Умра учун Saudi eVisa", subtitle: "Ушбу сафарда ишлатиладиган виза ҳақида қисқача.", official: "Саудия расмий туристик eVisa", chips: ["1 йил", "Кўп кириш", "90 кунгача"], points: [
    { icon: "shield", title: "Умра учун", body: "Туристик eVisa Умра учун ишлатилади. Ҳаж визаси эмас." },
    { icon: "person", title: "Паспорт", body: "Паспорт Saudi Visa талабларига мос бўлиши ва кириш санасида камида 6 ой амал қилиши керак." },
    { icon: "check", title: "Виза қарори", body: "Виза ва кириш бўйича якуний қарорни Саудия ваколатли органи қабул қилади." },
  ], action: "Saudi Visa’ни очиш" },
};

const GUIDE_INFO: Record<LegacySiteLocale, { title: string; subtitle: string; introTitle: string; introBody: string; points: InfoPointItem[] }> = {
  ru: { title: "iumrah Guide", subtitle: "Персональная команда сопровождения на месте в Саудовской Аравии — от прилёта до обратного вылета.", introTitle: "Команда iumrah в Саудовской Аравии", introBody: "К вашей семье или группе привязывается персональное сопровождение на месте. Это операционная команда поездки, а не общий чат поддержки.", points: [
    { icon: "airplane", title: "Встреча после прилёта", body: "Встречают в аэропорту и помогают пройти первые организационные шаги поездки." },
    { icon: "bed", title: "Заселение и язык", body: "Помогают с заселением, общением на арабском и вопросами к отелю." },
    { icon: "car", title: "Трансферы и маршрут", body: "Контролируют ключевые переезды, встречи транспорта и переход между городами, если Медина включена." },
    { icon: "location", title: "Умра и зияраты", body: "Сопровождают включённую программу и помогают по организационным вопросам в течение поездки." },
    { icon: "airplane", title: "До обратного вылета", body: "В конце поездки сопровождают организацию выезда и трансфер в аэропорт на обратный рейс." },
  ] },
  en: { title: "iumrah Guide", subtitle: "Personal on-the-ground assistance in Saudi Arabia from arrival through return departure.", introTitle: "iumrah team in Saudi Arabia", introBody: "Your family or group gets personal on-the-ground assistance. This is the trip operations team, not a general support chat.", points: [
    { icon: "airplane", title: "Arrival welcome", body: "They meet you at the airport and help with the first operational steps of the trip." },
    { icon: "bed", title: "Check-in and language", body: "They assist with hotel check-in, Arabic communication and hotel questions." },
    { icon: "car", title: "Transfers and route", body: "They coordinate key transfers, vehicle meetings and the intercity leg when Madinah is included." },
    { icon: "location", title: "Umrah and ziyarat", body: "They accompany the included program and help with operational questions throughout the trip." },
    { icon: "airplane", title: "Through return departure", body: "At the end of the trip they coordinate departure and the airport transfer for your return flight." },
  ] },
  uz: { title: "iumrah Guide", subtitle: "Saudiya Arabistonida kelishdan qaytishgacha shaxsiy hamrohlik jamoasi.", introTitle: "Saudiya Arabistonidagi iumrah jamoasi", introBody: "Oilangiz yoki guruhingizga joydagi shaxsiy hamrohlik biriktiriladi. Bu umumiy chat emas, safar operatsion jamoasi.", points: [
    { icon: "airplane", title: "Kelganda kutib olish", body: "Aeroportda kutib oladi va safarning dastlabki tashkiliy ishlarida yordam beradi." },
    { icon: "bed", title: "Joylashish va til", body: "Mehmonxonaga joylashish, arab tilida muloqot va hotel savollarida yordam beradi." },
    { icon: "car", title: "Transfer va yo‘nalish", body: "Asosiy transferlar, transport bilan uchrashuv va Madina bo‘lsa shaharlararo yo‘lni nazorat qiladi." },
    { icon: "location", title: "Umra va ziyoratlar", body: "Kiritilgan dasturda hamroh bo‘ladi va safar davomida tashkiliy savollarda yordam beradi." },
    { icon: "airplane", title: "Qaytishgacha", body: "Safar oxirida jo‘nash va qaytish reysi uchun aeroport transferini muvofiqlashtiradi." },
  ] },
  "uz-Cyrl": { title: "iumrah Guide", subtitle: "Саудия Арабистонида келишдан қайтишгача шахсий ҳамроҳлик жамоаси.", introTitle: "Саудия Арабистонидаги iumrah жамоаси", introBody: "Оилангиз ёки гуруҳингизга жойдаги шахсий ҳамроҳлик бириктирилади. Бу умумий чат эмас, сафар операцион жамоаси.", points: [
    { icon: "airplane", title: "Келганда кутиб олиш", body: "Аэропортда кутиб олади ва сафарнинг дастлабки ташкилий ишларида ёрдам беради." },
    { icon: "bed", title: "Жойлашиш ва тил", body: "Меҳмонхонага жойлашиш, араб тилида мулоқот ва меҳмонхона саволларида ёрдам беради." },
    { icon: "car", title: "Трансфер ва йўналиш", body: "Асосий трансферлар, транспорт билан учрашув ва Мадина бўлса шаҳарлараро йўлни назорат қилади." },
    { icon: "location", title: "Умра ва зиёратлар", body: "Киритилган дастурда ҳамроҳ бўлади ва сафар давомида ташкилий саволларда ёрдам беради." },
    { icon: "airplane", title: "Қайтишгача", body: "Сафар охирида жўнаш ва қайтиш рейси учун аэропорт трансферини мувофиқлаштиради." },
  ] },
};

const CARE_INFO: Record<LegacySiteLocale, { title: string; subtitle: string; body: string; founder: string; founderRole: string; telegram: string; call: string }> = {
  ru: { title: "iumrah Care", subtitle: "Прямой контакт с основателем iumrah по пакету, бронированию и вашей поездке.", founder: "Абдулазиз", founderRole: "Основатель iumrah · iumrah Care", body: "До бронирования и во время поездки вы можете напрямую обсудить со мной пакет, отель, сезон, оплату, изменения или любой вопрос по вашей Умре. Я контролирую поддержку поездки и остаюсь доверенным контактом со стороны iumrah.", telegram: "Написать Абдулазизу", call: "Позвонить" },
  en: { title: "iumrah Care", subtitle: "Direct contact with the iumrah founder about your package, booking and trip.", founder: "Abdulaziz", founderRole: "Founder of iumrah · iumrah Care", body: "Before booking and during the trip, you can contact me directly about the package, hotel, season, payment, changes or any question about your Umrah. I oversee trip support and remain your trusted iumrah contact.", telegram: "Message Abdulaziz", call: "Call" },
  uz: { title: "iumrah Care", subtitle: "Paket, bron va safaringiz bo‘yicha iumrah asoschisi bilan bevosita aloqa.", founder: "Abdulaziz", founderRole: "iumrah asoschisi · iumrah Care", body: "Bron qilishdan oldin va safar davomida paket, mehmonxona, mavsum, to‘lov, o‘zgarishlar yoki Umrangiz bo‘yicha istalgan savolni men bilan bevosita muhokama qilishingiz mumkin. Men safar yordamini nazorat qilaman va iumrah tomonidan ishonchli aloqangiz bo‘lib qolaman.", telegram: "Abdulazizga yozish", call: "Qo‘ng‘iroq qilish" },
  "uz-Cyrl": { title: "iumrah Care", subtitle: "Пакет, брон ва сафарингиз бўйича iumrah асосчиси билан бевосита алоқа.", founder: "Абдулазиз", founderRole: "iumrah асосчиси · iumrah Care", body: "Брон қилишдан олдин ва сафар давомида пакет, меҳмонхона, мавсум, тўлов, ўзгаришлар ёки Умрангиз бўйича исталган саволни мен билан бевосита муҳокама қилишингиз мумкин. Мен сафар ёрдамини назорат қиламан ва iumrah томонидан ишончли алоқангиз бўлиб қоламан.", telegram: "Абдулазизга ёзиш", call: "Қўнғироқ қилиш" },
};

const REFUND_INFO: Record<LegacySiteLocale, { title: string; subtitle: string; rules: InfoPointItem[]; termsTitle: string; termsBody: string }> = {
  ru: { title: "Политика возврата", subtitle: "Каждый компонент поездки имеет собственные условия. iumrah показывает их до оплаты и применяет к конкретному бронированию.", rules: [
    { icon: "airplane", title: "Авиабилет", badge: "По умолчанию без возврата", body: "В базовый пакет включаются наиболее доступные тарифы. Такие билеты считаются невозвратными, если на конкретном тарифе прямо не указано иное. Возврат или изменение возможны только по правилам выбранного тарифа и авиакомпании." },
    { icon: "bed", title: "Отель", badge: "По умолчанию без возврата", body: "Базовая цена пакета использует невозвратный тариф отеля, если в карточке конкретного варианта не указана бесплатная отмена. Если отмена разрешена, точный срок и удержание показываются до оплаты." },
    { icon: "car", title: "Трансфер", badge: "Бесплатно до 5 дней", body: "Отмена не позднее чем за 5 суток (120 часов) до подачи автомобиля — полный возврат стоимости трансфера. Позже удерживается $100, остальная сумма возвращается. После начала услуги или при неявке стоимость не возвращается." },
    { icon: "heart", title: "Сервисы iumrah", badge: "Возврат до начала услуги", body: "Неиспользованные сервисы iumrah возвращаются полностью до начала соответствующей услуги. Уже начатая услуга считается использованной и рассчитывается отдельно." },
  ], termsTitle: "Условия фиксируются при бронировании", termsBody: "Если конкретный авиатариф, отель или поставщик показывает другие условия, именно они имеют приоритет и отображаются перед оплатой. Условия конкретного бронирования не ухудшаются задним числом после подтверждения." },
  en: { title: "Refund Policy", subtitle: "Each travel component has its own terms. iumrah shows them before payment and applies them to your booking.", rules: [
    { icon: "airplane", title: "Flight", badge: "Non-refundable by default", body: "The base package uses the most affordable fares. These tickets are treated as non-refundable unless the selected fare explicitly says otherwise. Any refund or change follows the fare and airline rules." },
    { icon: "bed", title: "Hotel", badge: "Non-refundable by default", body: "The base package uses a non-refundable hotel rate unless a specific option shows free cancellation. If cancellation is permitted, the exact deadline and fee are shown before payment." },
    { icon: "car", title: "Transfer", badge: "Free until 5 days before", body: "Cancel at least 5 days (120 hours) before vehicle pickup for a full transfer refund. Later cancellations carry a $100 fee and the remainder is refunded. After service begins or no-show, the transfer is non-refundable." },
    { icon: "heart", title: "iumrah services", badge: "Refundable before service starts", body: "Unused iumrah services are refundable before the relevant service starts. A service that has already started is treated as used and calculated separately." },
  ], termsTitle: "Terms are fixed at booking", termsBody: "If a specific fare, hotel rate or supplier shows different terms, those terms take priority and are displayed before payment. Accepted booking terms are not made worse retroactively after confirmation." },
  uz: { title: "Qaytarish siyosati", subtitle: "Safarning har bir komponenti o‘z shartlariga ega. iumrah ularni to‘lovdan oldin ko‘rsatadi va broningizga qo‘llaydi.", rules: [
    { icon: "airplane", title: "Aviachipta", badge: "Odatda qaytarilmaydi", body: "Asosiy paketda eng qulay tariflar ishlatiladi. Tanlangan tarifda boshqacha ko‘rsatilmasa, bunday chiptalar qaytarilmaydi. Qaytarish yoki o‘zgartirish tarif va aviakompaniya qoidalariga muvofiq amalga oshiriladi." },
    { icon: "bed", title: "Mehmonxona", badge: "Odatda qaytarilmaydi", body: "Aniq variantda bepul bekor qilish ko‘rsatilmagan bo‘lsa, asosiy paket qaytarilmaydigan hotel tarifidan foydalanadi. Bekor qilish mumkin bo‘lsa, muddat va ushlab qolish to‘lovdan oldin ko‘rsatiladi." },
    { icon: "car", title: "Transfer", badge: "5 kun oldin bepul", body: "Avtomobil kelishidan kamida 5 kun (120 soat) oldin bekor qilinsa, transfer summasi to‘liq qaytariladi. Keyinroq $100 ushlab qolinadi, qolgan summa qaytariladi." },
    { icon: "heart", title: "iumrah xizmatlari", badge: "Xizmat boshlanguncha qaytariladi", body: "Boshlanmagan iumrah xizmatlari to‘liq qaytariladi. Boshlangan xizmat ishlatilgan hisoblanadi va alohida hisoblanadi." },
  ], termsTitle: "Shartlar bron paytida belgilanadi", termsBody: "Agar aniq tarif, mehmonxona yoki hamkor boshqa shartlarni ko‘rsatsa, ular ustuvor bo‘ladi va to‘lovdan oldin ko‘rsatiladi. Tasdiqlangan bron shartlari keyinchalik yomonlashtirilmaydi." },
  "uz-Cyrl": { title: "Қайтариш сиёсати", subtitle: "Сафарнинг ҳар бир компоненти ўз шартларига эга. iumrah уларни тўловдан олдин кўрсатади ва бронга қўллайди.", rules: [
    { icon: "airplane", title: "Авиачипта", badge: "Одатда қайтарилмайди", body: "Асосий пакетда энг қулай тарифлар ишлатилади. Танланган тарифда бошқача кўрсатилмаса, бундай чипталар қайтарилмайди. Қайтариш ёки ўзгартириш тариф ва авиакомпания қоидаларига мувофиқ амалга оширилади." },
    { icon: "bed", title: "Меҳмонхона", badge: "Одатда қайтарилмайди", body: "Аниқ вариантда бепул бекор қилиш кўрсатилмаган бўлса, асосий пакет қайтарилмайдиган меҳмонхона тарифидан фойдаланади. Бекор қилиш мумкин бўлса, муддат ва ушлаб қолиш тўловдан олдин кўрсатилади." },
    { icon: "car", title: "Трансфер", badge: "5 кун олдин бепул", body: "Автомобиль келишидан камида 5 кун (120 соат) олдин бекор қилинса, трансфер суммаси тўлиқ қайтарилади. Кейинроқ $100 ушлаб қолинади, қолган сумма қайтарилади." },
    { icon: "heart", title: "iumrah хизматлари", badge: "Хизмат бошлангунча қайтарилади", body: "Бошланмаган iumrah хизматлари тўлиқ қайтарилади. Бошланган хизмат ишлатилган ҳисобланади ва алоҳида ҳисобланади." },
  ], termsTitle: "Шартлар брон пайтида белгиланади", termsBody: "Агар аниқ тариф, меҳмонхона ёки ҳамкор бошқа шартларни кўрсатса, улар устувор бўлади ва тўловдан олдин кўрсатилади. Тасдиқланган брон шартлари кейинчалик ёмонлаштирилмайди." },
};

const TRUST_INFO: Record<LegacySiteLocale, { title: string; subtitle: string; points: InfoPointItem[]; refundTitle: string; refundBody: string; refundAction: string }> = {
  ru: { title: "Доверие перед бронированием", subtitle: "Кто отвечает за вашу поездку, какие документы вы получаете и где проходит граница ответственности авиакомпании.", points: [
    { icon: "person", title: "Живой контакт до оплаты", body: "Перед бронированием можно напрямую обсудить пакет и оплату с основателем iumrah — Абдулазизом." },
    { icon: "creditCard", title: "Инвойс и чек", body: "Сумма и состав заказа фиксируются в инвойсе; после подтверждения оплаты вы получаете подтверждение и чек оплаты." },
    { icon: "shield", title: "Ответственность iumrah", body: "iumrah контролирует подтверждение отеля и выполнение iumrah Services: трансферы, сопровождение, зияраты и поддержку по поездке." },
    { icon: "airplane", title: "Ответственность авиакомпании", body: "Выполнение рейса, задержка или отмена находятся в зоне ответственности авиакомпании. Изменение или возврат билета определяется правилами выбранного тарифа и авиакомпании." },
  ], refundTitle: "Возврат — отдельная политика", refundBody: "Правила возврата показываются отдельно по авиабилету, отелю, трансферу и сервисам iumrah — без смешивания с блоком доверия.", refundAction: "Открыть политику возврата" },
  en: { title: "Confidence before booking", subtitle: "Who is responsible for your trip, which documents you receive, and where airline responsibility begins.", points: [
    { icon: "person", title: "A real contact before payment", body: "Before booking, you can discuss the package and payment directly with iumrah founder Abdulaziz." },
    { icon: "creditCard", title: "Invoice and receipt", body: "The order amount and contents are recorded in the invoice; after payment confirmation you receive payment confirmation and a receipt." },
    { icon: "shield", title: "iumrah responsibility", body: "iumrah controls hotel confirmation and delivery of iumrah Services: transfers, assistance, ziyarat and trip support." },
    { icon: "airplane", title: "Airline responsibility", body: "Flight operation, delay or cancellation are the airline’s responsibility. Ticket changes and refunds follow the selected fare and airline rules." },
  ], refundTitle: "Refunds are a separate policy", refundBody: "Refund rules are shown separately for flights, hotels, transfers and iumrah services rather than being mixed into the trust section.", refundAction: "Open refund policy" },
  uz: { title: "Bron oldidan ishonch", subtitle: "Safaringiz uchun kim javob beradi, qaysi hujjatlarni olasiz va aviakompaniya javobgarligi qayerdan boshlanadi.", points: [
    { icon: "person", title: "To‘lovdan oldin jonli aloqa", body: "Bron qilishdan oldin paket va to‘lovni iumrah asoschisi Abdulaziz bilan bevosita muhokama qilishingiz mumkin." },
    { icon: "creditCard", title: "Invoice va chek", body: "Buyurtma summasi va tarkibi invoice’da qayd etiladi; to‘lov tasdiqlangach tasdiq va chek olasiz." },
    { icon: "shield", title: "iumrah javobgarligi", body: "iumrah mehmonxona tasdig‘i va iumrah Services bajarilishini nazorat qiladi: transfer, hamrohlik, ziyoratlar va safar yordami." },
    { icon: "airplane", title: "Aviakompaniya javobgarligi", body: "Reysni bajarish, kechikish yoki bekor qilish aviakompaniya javobgarligida. Chipta o‘zgarishi va qaytarilishi tanlangan tarif va aviakompaniya qoidalariga bog‘liq." },
  ], refundTitle: "Qaytarish — alohida siyosat", refundBody: "Qaytarish qoidalari aviachipta, mehmonxona, transfer va iumrah xizmatlari bo‘yicha alohida ko‘rsatiladi.", refundAction: "Qaytarish siyosatini ochish" },
  "uz-Cyrl": { title: "Брон олдидан ишонч", subtitle: "Сафарингиз учун ким жавоб беради, қайси ҳужжатларни оласиз ва авиакомпания жавобгарлиги қаердан бошланади.", points: [
    { icon: "person", title: "Тўловдан олдин жонли алоқа", body: "Брон қилишдан олдин пакет ва тўловни iumrah асосчиси Абдулазиз билан бевосита муҳокама қилишингиз мумкин." },
    { icon: "creditCard", title: "Invoice ва чек", body: "Буюртма суммаси ва таркиби invoice’да қайд этилади; тўлов тасдиқлангач тасдиқ ва чек оласиз." },
    { icon: "shield", title: "iumrah жавобгарлиги", body: "iumrah меҳмонхона тасдиғи ва iumrah Services бажарилишини назорат қилади: трансфер, ҳамроҳлик, зиёратлар ва сафар ёрдами." },
    { icon: "airplane", title: "Авиакомпания жавобгарлиги", body: "Рейсни бажариш, кечикиш ёки бекор қилиш авиакомпания жавобгарлигида. Чипта ўзгариши ва қайтарилиши танланган тариф ва авиакомпания қоидаларига боғлиқ." },
  ], refundTitle: "Қайтариш — алоҳида сиёсат", refundBody: "Қайтариш қоидалари авиачипта, меҳмонхона, трансфер ва iumrah хизматлари бўйича алоҳида кўрсатилади.", refundAction: "Қайтариш сиёсатини очиш" },
};

function InfoSheet({ kind, locale, done, onClose, onNavigate }: { kind: InfoKind; locale: SheetLocale; done: string; onClose: () => void; onNavigate?: (kind: InfoKind) => void }) {
  if (kind === "visa") {
    const content = localizeCopy(VISA_INFO, locale, "visaInfo");
    return <Sheet onClose={onClose} title={content.title} confirmationLabel={done}><div className={styles.infoBody}>
      <div className={styles.infoHero} style={{ backgroundImage: "linear-gradient(180deg,rgba(0,0,0,.01),rgba(0,0,0,.7)),url('/iumrah/mobile-reference/saudi-visa-riyadh-hero.jpeg')" }}><div><strong>{content.title}</strong><p>{content.subtitle}</p></div></div>
      <div className={styles.visaOfficial}><span style={{ backgroundImage: "url('/iumrah/mobile-reference/saudi-evisa-logo.png')" }} /><strong>{content.official}</strong></div>
      <div className={styles.infoChips}>{content.chips.map((chip) => <span key={chip}>{chip}</span>)}</div>
      <div className={styles.infoPointCard}>{content.points.map((point) => <InfoPointRow key={point.title} point={point} />)}</div>
      <a className={styles.sheetAction} href="https://visa.visitsaudi.com/" target="_blank" rel="noreferrer"><Symbol name="globe" size={17} /><span>{content.action}</span><Symbol name="arrowRight" size={16} /></a>
    </div></Sheet>;
  }

  if (kind === "guide") {
    const content = localizeCopy(GUIDE_INFO, locale);
    return <Sheet onClose={onClose} title={content.title} confirmationLabel={done}><div className={styles.infoBody}>
      <div className={styles.nativeSheetHero}><span className={styles.nativeSheetHeroIcon}><Symbol name="people" size={20} /></span><h3>{content.title}</h3><p>{content.subtitle}</p></div>
      <div className={styles.infoIntroCard}><div className={styles.guideIntroTitle}><Symbol name="people" size={17} /><strong>{content.introTitle}</strong></div><p>{content.introBody}</p></div>
      <div className={styles.infoPointCard}>{content.points.map((point) => <InfoPointRow key={point.title} point={point} tone="care" />)}</div>
    </div></Sheet>;
  }

  if (kind === "care") {
    const content = localizeCopy(CARE_INFO, locale);
    return <Sheet onClose={onClose} title={content.title} confirmationLabel={done}><div className={styles.infoBody}>
      <div className={styles.nativeSheetHero}><span className={`${styles.nativeSheetHeroIcon} ${styles.nativeCareHeroIcon}`}><Symbol name="heart" size={20} /></span><h3>{content.title}</h3><p>{content.subtitle}</p></div>
      <div className={styles.careIdentity}><span style={{ backgroundImage: "url('/iumrah/mobile-reference/care-chat-avatar.png')" }} /><div><strong>{content.founder}</strong><small>{content.founderRole}</small></div></div>
      <p>{content.body}</p>
      <a className={styles.sheetAction} href="https://t.me/saudiclub966" target="_blank" rel="noreferrer"><Symbol name="message" size={17} /><span>{content.telegram}</span><small>Telegram</small></a>
      <a className={styles.sheetAction} href="tel:+998508898845"><Symbol name="phone" size={17} /><span>{content.call}</span><small>+998 50 889 88 45</small></a>
    </div></Sheet>;
  }

  if (kind === "refund") {
    const content = localizeCopy(REFUND_INFO, locale, "refundInfo");
    return <Sheet onClose={onClose} title={content.title} confirmationLabel={done}><div className={styles.infoBody}>
      <div className={styles.policyHero}><span className={`${styles.infoLeadIcon} ${styles.refundLeadIcon}`}><Symbol name="refund" size={21} /></span><div><strong>{content.title}</strong><p>{content.subtitle}</p></div></div>
      <div className={styles.policyRuleGrid}>{content.rules.map((rule) => <PolicyRuleCard key={rule.title} rule={rule} />)}</div>
      <div className={styles.infoIntroCard}><strong>{content.termsTitle}</strong><p>{content.termsBody}</p></div>
    </div></Sheet>;
  }

  const content = localizeCopy(TRUST_INFO, locale);
  return <Sheet onClose={onClose} title={content.title} confirmationLabel={done}><div className={styles.infoBody}>
    <div className={styles.nativeSheetHero}><span className={styles.nativeSheetHeroIcon}><Symbol name="shieldCheck" size={20} /></span><h3>{content.title}</h3><p>{content.subtitle}</p></div>
    <div className={styles.infoPointCard}>{content.points.map((point) => <InfoPointRow key={point.title} point={point} />)}</div>
    <div className={styles.refundCallout}><strong>{content.refundTitle}</strong><p>{content.refundBody}</p><button type="button" onClick={() => onNavigate?.("refund")}><span>{content.refundAction}</span><Symbol name="chevronRight" size={15} /></button></div>
  </div></Sheet>;
}

function InfoPointRow({ point, tone = "security" }: { point: InfoPointItem; tone?: "security" | "care" }) {
  return <div className={styles.infoPointRow}><span className={`${styles.infoPointIcon} ${tone === "care" ? styles.carePointIcon : ""}`}><Symbol name={point.icon} size={15} /></span><div><strong>{point.title}</strong>{point.badge ? <small>{point.badge}</small> : null}<p>{point.body}</p></div></div>;
}

function PolicyRuleCard({ rule }: { rule: InfoPointItem }) {
  return <article className={styles.policyRuleCard}><div className={styles.policyRuleHead}><span className={styles.policyRuleIcon}><Symbol name={rule.icon} size={17} /></span><div><strong>{rule.title}</strong>{rule.badge ? <small>{rule.badge}</small> : null}</div></div><p>{rule.body}</p></article>;
}

function Sheet({ title, onClose, confirmationLabel, children }: { title: string; onClose: () => void; confirmationLabel?: string; children: ReactNode }) {
  const { locale } = useSiteLocale();
  return <div className={styles.sheetBackdrop} role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}><section className={styles.sheet} role="dialog" aria-modal="true" aria-label={title}><span className={styles.sheetHandle} />{confirmationLabel ? <div className={`${styles.sheetHeader} ${styles.sheetConfirmationBar}`}><span /><button type="button" className={styles.sheetDoneAction} onClick={onClose}>{confirmationLabel}</button></div> : <div className={styles.sheetHeader}><h2>{title}</h2><button type="button" onClick={onClose} aria-label={DETAILS_A11Y[locale].close}><Symbol name="close" size={18} /></button></div>}{children}</section></div>;
}
