"use client";

import { useState, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import type { Airport } from "@/lib/airports/types";
import type {
  GeneratedJourney,
  Language,
  PackageCustomization,
  PackageSelection,
  PackageServiceId,
  PlanId,
  RepricePlanInput,
  Travelers,
  TripInput,
} from "@/lib/domain";
import type { Copy } from "@/lib/i18n";
import { numberOfNights } from "@/lib/trip-utils";
import {
  ArrowRightIcon,
  BedIcon,
  CalendarIcon,
  CheckIcon,
  ChevronIcon,
  HeadsetIcon,
  PeopleIcon,
  PinIcon,
  PlaneIcon,
  PlusIcon,
  SparkIcon,
} from "@/components/Icons";
import { AirportPickerSheet } from "@/components/AirportPickerSheet";
import { DateSheet } from "@/components/DateSheet";
import { TravelerSheet } from "@/components/TravelerSheet";
import { PackageOptionSheet } from "@/components/PackageOptionSheet";
import { CustomizeTripSheet } from "@/components/CustomizeTripSheet";
import { GenerationScreen } from "@/components/GenerationScreen";
import { JourneyItinerary } from "@/components/JourneyItinerary";

const planIds: PlanId[] = ["economy", "standard", "comfort", "luxury"];
type OptionSheetKind = "flight" | "makkah" | "madinah";

const ui = {
  ru: {
    builderEyebrow: "СБОРКА ПОЕЗДКИ", journeyEyebrow: "ВАША УМРА", sharedEyebrow: "ОБЩИЕ РАСХОДЫ IUMRAH", title: "Соберите свою Умру",
    subtitle: "iumrah автоматически найдёт варианты и соберёт полноценную поездку.",
    basics: "Параметры поездки",
    services: "Сервисы",
    stay: "Размещение",
    review: "Проверка",
    departure: "Аэропорт вылета",
    route: "Маршрут",
    arrival: "Первый аэропорт",
    cabin: "Класс перелёта",
    economyCabin: "Эконом",
    businessCabin: "Бизнес",
    makkahOnly: "Только Мекка",
    makkahMadinah: "Мекка + Медина",
    jeddahFirst: "Джидда · JED",
    madinahFirst: "Медина · MED",
    guide: "Сопровождение",
    guideSub: "Встреча, помощь при прибытии и сопровождение по Умре.",
    meeting: "Встреча гида",
    airport: "В аэропорту",
    hotel: "В отеле",
    ziyarat: "Программа Зиярат",
    ziyaratSub: "Мекка и Медина по вашему маршруту.",
    transfer: "Полный трансфер",
    transferSub: "Аэропорт, города и переезды по маршруту.",
    care: "iumrah Care 24/7",
    careSub: "Сотрудники iumrah сопровождают вас на каждом этапе поездки удалённо.",
    meals: "Питание",
    mealsSub: "Включено по уровню выбранного пакета.",
    esim: "eSIM по запросу",
    esimSub: "Не включена по умолчанию в этой версии.",
    packageLevel: "Предпочтительный уровень",
    stayStyle: "Приоритет размещения",
    value: "Оптимально по цене",
    near: "Ближе к Хараму",
    walkable: "Пешком",
    nightsMakkah: "Ночей в Мекке",
    nightsMadinah: "Ночей в Медине",
    next: "Далее",
    back: "Назад",
    generate: "Сгенерировать поездку",
    summary: "Проверьте поездку",
    allIncluded: "По умолчанию всё необходимое уже включено.",
    invalidAirport: "Выберите аэропорт из списка, чтобы продолжить.",
    sameAirport: "Аэропорт вылета и прилёта должны отличаться.",
    resultTitle: "Ваши варианты",
    continueBooking: "Продолжить к бронированию",
  },
  uz: {
    builderEyebrow: "SAFARNI YIG‘ISH", journeyEyebrow: "SIZNING UMRANGIZ", sharedEyebrow: "IUMRAH UMUMIY XARAJATLARI", title: "Umrangizni yig‘ing",
    subtitle: "iumrah variantlarni topadi va to‘liq safarni avtomatik yig‘adi.",
    basics: "Safar parametrlari", services: "Xizmatlar", stay: "Joylashuv", review: "Tekshirish",
    departure: "Uchish aeroporti", route: "Yo‘nalish", arrival: "Birinchi aeroport", cabin: "Parvoz klassi", economyCabin: "Ekonom", businessCabin: "Biznes",
    makkahOnly: "Faqat Makka", makkahMadinah: "Makka + Madina", jeddahFirst: "Jidda · JED", madinahFirst: "Madina · MED",
    guide: "Hamrohlik", guideSub: "Kutib olish, yetib kelishda yordam va Umra davomida hamrohlik.", meeting: "Gid bilan uchrashuv", airport: "Aeroportda", hotel: "Mehmonxonada",
    ziyarat: "Ziyorat dasturi", ziyaratSub: "Yo‘nalishingiz bo‘yicha Makka va Madinada.", transfer: "To‘liq transfer", transferSub: "Aeroport, shaharlar va yo‘nalish bo‘yicha transferlar.",
    care: "iumrah Care 24/7", careSub: "iumrah xodimlari safarning har bir bosqichida sizni masofadan qo‘llab-quvvatlaydi.", meals: "Ovqatlanish", mealsSub: "Tanlangan paket darajasiga mos ravishda kiritilgan.", esim: "eSIM so‘rov bo‘yicha", esimSub: "Bu versiyada standart holatda o‘chiq.",
    packageLevel: "Afzal paket darajasi", stayStyle: "Joylashuv ustuvorligi", value: "Eng yaxshi qiymat", near: "Haramga yaqin", walkable: "Piyoda",
    nightsMakkah: "Makkadagi tunlar", nightsMadinah: "Madinadagi tunlar", next: "Keyingi", back: "Orqaga", generate: "Safarni yaratish", summary: "Safarni tekshiring", allIncluded: "Standart holatda barcha zarur xizmatlar kiritilgan.", invalidAirport: "Davom etish uchun ro‘yxatdan haqiqiy aeroportni tanlang.", sameAirport: "Uchish va kelish aeroportlari har xil bo‘lishi kerak.", resultTitle: "Sizning variantlaringiz", continueBooking: "Bron qilishga o‘tish",
  },
  "uz-cyrl": {
    builderEyebrow: "САФАРНИ ЙИҒИШ", journeyEyebrow: "СИЗНИНГ УМРАНГИЗ", sharedEyebrow: "IUMRAH УМУМИЙ ХАРАЖАТЛАРИ", title: "Умрангизни йиғинг",
    subtitle: "iumrah вариантларни топади ва тўлиқ сафарни автоматик йиғади.",
    basics: "Сафар параметрлари", services: "Хизматлар", stay: "Жойлашув", review: "Текшириш",
    departure: "Учиш аэропорти", route: "Йўналиш", arrival: "Биринчи аэропорт", cabin: "Парвоз класси", economyCabin: "Эконом", businessCabin: "Бизнес",
    makkahOnly: "Фақат Макка", makkahMadinah: "Макка + Мадина", jeddahFirst: "Жидда · JED", madinahFirst: "Мадина · MED",
    guide: "Ҳамроҳлик", guideSub: "Кутиб олиш, етиб келишда ёрдам ва Умра давомида ҳамроҳлик.", meeting: "Гид билан учрашув", airport: "Аэропортда", hotel: "Меҳмонхонада",
    ziyarat: "Зиёрат дастури", ziyaratSub: "Йўналишингиз бўйича Макка ва Мадинада.", transfer: "Тўлиқ трансфер", transferSub: "Аэропорт, шаҳарлар ва йўналиш бўйича трансферлар.",
    care: "iumrah Care 24/7", careSub: "iumrah ходимлари сафарнинг ҳар бир босқичида сизни масофадан қўллаб-қувватлайди.", meals: "Овқатланиш", mealsSub: "Танланган пакет даражасига мос равишда киритилган.", esim: "eSIM сўров бўйича", esimSub: "Бу версияда стандарт ҳолатда ўчиқ.",
    packageLevel: "Афзал пакет даражаси", stayStyle: "Жойлашув устуворлиги", value: "Энг яхши қиймат", near: "Ҳарамга яқин", walkable: "Пиёда",
    nightsMakkah: "Маккадаги тунлар", nightsMadinah: "Мадинадаги тунлар", next: "Кейинги", back: "Орқага", generate: "Сафарни яратиш", summary: "Сафарни текширинг", allIncluded: "Стандарт ҳолатда барча зарур хизматлар киритилган.", invalidAirport: "Давом этиш учун рўйхатдан ҳақиқий аэропортни танланг.", sameAirport: "Учиш ва келиш аэропортлари ҳар хил бўлиши керак.", resultTitle: "Сизнинг вариантларингиз", continueBooking: "Брон қилишга ўтиш",
  },
  en: {
    builderEyebrow: "BUILD YOUR JOURNEY", journeyEyebrow: "YOUR UMRAH", sharedEyebrow: "IUMRAH SHARED COST", title: "Build your Umrah",
    subtitle: "iumrah finds the options and builds a complete journey automatically.",
    basics: "Trip basics", services: "Services", stay: "Stay", review: "Review",
    departure: "Departure airport", route: "Route", arrival: "First airport", cabin: "Cabin class", economyCabin: "Economy", businessCabin: "Business",
    makkahOnly: "Makkah only", makkahMadinah: "Makkah + Madinah", jeddahFirst: "Jeddah · JED", madinahFirst: "Madinah · MED",
    guide: "Accompaniment", guideSub: "Arrival meeting, assistance and Umrah accompaniment.", meeting: "Guide meeting", airport: "At airport", hotel: "At hotel",
    ziyarat: "Ziyarat programme", ziyaratSub: "Makkah and Madinah according to your route.", transfer: "Full transfer", transferSub: "Airport, cities and route transfers.",
    care: "iumrah Care 24/7", careSub: "iumrah staff support you remotely at every stage of the journey.", meals: "Meals", mealsSub: "Included according to your package level.", esim: "eSIM on request", esimSub: "Off by default in this version.",
    packageLevel: "Preferred package level", stayStyle: "Stay priority", value: "Best value", near: "Near Haram", walkable: "Walkable",
    nightsMakkah: "Nights in Makkah", nightsMadinah: "Nights in Madinah", next: "Next", back: "Back", generate: "Generate journey", summary: "Review your journey", allIncluded: "Everything essential is included by default.", invalidAirport: "Choose a real airport from the list to continue.", sameAirport: "Departure and arrival airports must be different.", resultTitle: "Your options", continueBooking: "Continue to booking",
  },
} as const;

type Ui = { [K in keyof typeof ui.ru]: string };
function t(lang: Language): Ui { return ui[lang]; }

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}
function localeFor(lang: Language) { return lang === "uz-cyrl" ? "uz-Cyrl-UZ" : lang === "uz" ? "uz-Latn-UZ" : lang; }
function humanDate(iso: string, lang: Language) {
  try { return new Intl.DateTimeFormat(localeFor(lang), { day: "numeric", month: "short" }).format(new Date(`${iso}T00:00:00Z`)); } catch { return iso; }
}
function planLabel(id: PlanId, text: Copy) { return id === "economy" ? text.economy : id === "standard" ? text.standard : id === "comfort" ? text.comfort : text.luxury; }
function serviceLabel(id: PackageServiceId, text: Copy) {
  const labels: Record<PackageServiceId, string> = {
    flight: text.flight, makkahHotel: `${text.hotel} · ${text.makkah}`, madinahHotel: `${text.hotel} · ${text.madinah}`,
    visa: text.visa, meals: text.meals, transfer: text.transfer, accompaniment: text.accompaniment,
    ziyaratMakkah: `${text.ziyarat} · ${text.makkah}`, ziyaratMadinah: `${text.ziyarat} · ${text.madinah}`,
    care: text.care, esim: text.esim,
  };
  return labels[id];
}

function roomConfigurationLabel(value: { rooms: number; label: string }, lang: Language) {
  if (lang === "en") return value.label;
  if (lang === "ru") {
    if (value.rooms > 1) return `${value.rooms} номера`;
    if (value.label.includes("Single")) return "1 одноместный номер";
    if (value.label.includes("Double")) return "1 двухместный номер";
    if (value.label.includes("Triple")) return "1 трёхместный номер";
    return "1 четырёхместный номер";
  }
  if (lang === "uz-cyrl") return value.rooms > 1 ? `${value.rooms} хона` : "1 хона";
  return value.rooms > 1 ? `${value.rooms} xona` : "1 xona";
}

function vehicleConfigurationLabel(value: { vehicles: number; type: string }, lang: Language) {
  const type = lang === "ru" ? "седан" : lang === "uz-cyrl" ? "седан" : lang === "uz" ? "sedan" : value.type;
  return `${value.vehicles} × ${type}`;
}

const TAS: Airport = { iata: "TAS", icao: "UTTT", name: "Tashkent International Airport", city: "Tashkent", country: "Uzbekistan", countryCode: "UZ", region: "Tashkent", lat: 41.2579, lon: 69.2812, type: "large", score: 0, aliases: ["Toshkent", "Ташкент"] };

export type PackageBuilderInitial = {
  origin?: Airport;
  startDate?: string;
  endDate?: string;
  flexibleDays?: 0 | 1 | 2;
  travelers?: Travelers;
};

export function PackageBuilder({ lang, text, initial }: { lang: Language; text: Copy; initial?: PackageBuilderInitial }) {
  const copy = t(lang);
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [origin, setOrigin] = useState<Airport | null>(initial?.origin ?? TAS);
  const [airportOpen, setAirportOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [travelerOpen, setTravelerOpen] = useState(false);
  const [input, setInput] = useState<TripInput>({
    from: (initial?.origin ?? TAS).city || (initial?.origin ?? TAS).name,
    originCode: (initial?.origin ?? TAS).iata,
    arrivalAirportCode: "JED",
    cabinClass: "economy",
    preferredPlan: "comfort",
    stayPreference: "near",
    startDate: initial?.startDate ?? "",
    endDate: initial?.endDate ?? "",
    flexibleDays: initial?.flexibleDays ?? 0,
    hotelPreference: "4+",
    includeMadinah: true,
    travelers: initial?.travelers ?? { adults: 2, children: 0, infants: 0, rooms: 1 },
  });
  const [customization, setCustomization] = useState<PackageCustomization>({
    accompaniment: true, guideMeetingPoint: "airport", ziyaratMakkah: true, ziyaratMadinah: true, meals: true, esim: false,
  });
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [journey, setJourney] = useState<GeneratedJourney | null>(null);
  const [activePlan, setActivePlan] = useState<PlanId>(input.preferredPlan ?? "comfort");
  const [recalculating, setRecalculating] = useState(false);
  const [optionSheet, setOptionSheet] = useState<OptionSheetKind | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalTravellers = input.travelers.adults + input.travelers.children + input.travelers.infants;
  const hasDates = Boolean(input.startDate && input.endDate && input.endDate > input.startDate);
  const totalNights = hasDates ? numberOfNights(input.startDate, input.endDate) : 0;
  const defaultMakkah = totalNights >= 2 ? Math.max(1, Math.min(totalNights - 1, input.makkahNights ?? Math.ceil(totalNights * 0.6))) : 1;
  const makkahNights = input.includeMadinah ? defaultMakkah : totalNights;
  const madinahNights = input.includeMadinah ? Math.max(1, totalNights - makkahNights) : 0;
  const dateLabel = hasDates
    ? `${humanDate(input.startDate, lang)} — ${humanDate(input.endDate, lang)}${input.flexibleDays ? ` · ±${input.flexibleDays}` : ""}`
    : text.chooseDates;
  const stepNames = [copy.basics, copy.services, copy.stay, copy.review];
  const initialBasicsReady = Boolean(initial?.origin && initial?.startDate && initial?.endDate);

  function setMakkahNights(next: number) {
    if (!input.includeMadinah || totalNights < 2) return;
    const value = Math.max(1, Math.min(totalNights - 1, next));
    setInput({ ...input, makkahNights: value, madinahNights: totalNights - value });
  }

  function nextStep() {
    if (step === 1 && !origin) { setError(copy.invalidAirport); return; }
    if (step === 1 && !hasDates) { setError(text.datesRequired); setDateOpen(true); return; }
    const arrival = input.includeMadinah ? (input.arrivalAirportCode ?? "JED") : "JED";
    if (step === 1 && origin?.iata === arrival) { setError(copy.sameAirport); return; }
    setError(null);
    setStep((current) => Math.min(4, current + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function generate() {
    if (!origin) { setError(copy.invalidAirport); return; }
    if (!hasDates) { setError(text.datesRequired); setDateOpen(true); return; }
    const arrival = input.includeMadinah ? (input.arrivalAirportCode ?? "JED") : "JED";
    if (origin.iata === arrival) { setError(copy.sameAirport); return; }
    setError(null); setLoading(true); setReady(false); setJourney(null);
    const normalized: TripInput = { ...input, from: origin.city || origin.name, originCode: origin.iata, makkahNights, madinahNights };
    try {
      const response = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ input: normalized, customization }) });
      const data = await response.json() as { journey?: GeneratedJourney; error?: string };
      if (!response.ok || !data.journey) throw new Error(data.error || "GENERATION_FAILED");
      setJourney(data.journey); setActivePlan(input.preferredPlan ?? "comfort"); setReady(true);
      await new Promise((resolve) => window.setTimeout(resolve, 9000));
      setLoading(false);
    } catch {
      setLoading(false); setError(text.errorGeneric);
    }
  }

  async function reprice(nextInput: TripInput, override?: Partial<Record<PlanId, RepricePlanInput>>) {
    if (!journey) return false;
    setRecalculating(true); setError(null);
    try {
      const plans = Object.fromEntries(planIds.map((id) => [id, override?.[id] ?? { selection: journey.plans[id].selection, customization: journey.plans[id].customization }])) as Record<PlanId, RepricePlanInput>;
      const response = await fetch("/api/reprice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ input: nextInput, catalog: journey.catalog, plans }) });
      const data = await response.json() as { plans?: GeneratedJourney["plans"] };
      if (!response.ok || !data.plans) throw new Error("REPRICE_FAILED");
      setInput(nextInput); setJourney({ ...journey, input: nextInput, plans: data.plans }); return true;
    } catch { setError(text.errorGeneric); return false; } finally { setRecalculating(false); }
  }

  const selectedPlan = journey?.plans[activePlan] ?? null;
  const selection = selectedPlan?.selection ?? null;
  const selectedFlight = selection ? journey?.catalog.flights.find((item) => item.id === selection.flightId) ?? null : null;
  const selectedMakkah = selection ? journey?.catalog.makkahHotels.find((item) => item.id === selection.makkahHotelId) ?? null : null;
  const selectedMadinah = selection?.madinahHotelId ? journey?.catalog.madinahHotels.find((item) => item.id === selection.madinahHotelId) ?? null : null;

  async function chooseOption(id: string) {
    if (!selectedPlan || !selection || !optionSheet) return;
    const nextSelection: PackageSelection = optionSheet === "flight" ? { ...selection, flightId: id } : optionSheet === "makkah" ? { ...selection, makkahHotelId: id } : { ...selection, madinahHotelId: id };
    const ok = await reprice(input, { [activePlan]: { selection: nextSelection, customization: selectedPlan.customization } });
    if (ok) setOptionSheet(null);
  }
  async function applyCustomization(next: PackageCustomization) {
    if (!selectedPlan) return;
    const ok = await reprice(input, { [activePlan]: { selection: selectedPlan.selection, customization: next } });
    if (ok) setCustomizeOpen(false);
  }
  async function addPilgrim() {
    if (input.travelers.adults >= 10) return;
    const adults = input.travelers.adults + 1;
    const rooms = Math.max(input.travelers.rooms, Math.ceil((adults + input.travelers.children) / 4));
    await reprice({ ...input, travelers: { ...input.travelers, adults, rooms } });
  }

  function createBooking(event: MouseEvent<HTMLButtonElement>) {
    if (!journey || !selectedPlan) return;
    const eventToken = Math.round(event.timeStamp).toString(36).toUpperCase().padStart(6, "0").slice(-6);
    const booking = {
      id: `IUM-${journey.input.startDate.slice(0, 4)}-${eventToken}`,
      status: "AVAILABILITY_CHECK",
      createdAt: new Date().toISOString(),
      planId: activePlan,
      totalUsd: selectedPlan.totalUsd,
      perPilgrimUsd: selectedPlan.perPilgrimUsd,
      input: journey.input,
      route: journey.route,
      stay: journey.stay,
      selection: selectedPlan.selection,
      customization: selectedPlan.customization,
      includedServices: selectedPlan.includedServices,
      hotelNames: { makkah: selectedMakkah?.name ?? "", madinah: selectedMadinah?.name ?? "" },
      flight: selectedFlight?.airline ?? "",
    };
    localStorage.setItem("iumrah.booking.v1", JSON.stringify(booking));
    router.push(`/${lang}/booking`);
  }

  const previewLabels = [text.previewSolo, text.previewTwo, text.previewThree, text.previewFour];
  const currentSources = [...(selectedFlight?.evidence ?? []), ...(selectedMakkah?.evidence ?? []), ...(selectedMadinah?.evidence ?? [])];

  if (loading) return <GenerationScreen lang={lang} ready={ready} />;

  if (journey && selectedPlan && selection) return <main className="app-page builder-results-page">
    <header className="app-page-header"><p className="eyebrow">{copy.journeyEyebrow}</p><h1>{copy.resultTitle}</h1><p>{journey.route.originCode} → {journey.route.outboundDestination} · {journey.route.returnOrigin} → {journey.route.originCode}</p></header>
    <div className="plan-tabs four">{planIds.map((id) => <button key={id} type="button" className={activePlan === id ? "active" : ""} onClick={() => setActivePlan(id)}><span>{planLabel(id, text)}</span><strong>{money(journey.plans[id].perPilgrimUsd)}</strong></button>)}</div>
    <article className={`journey-card${recalculating ? " repricing" : ""}`}>
      <div className="price-hero"><div><p>{planLabel(activePlan, text)}</p><strong>{money(selectedPlan.perPilgrimUsd)}</strong><span>{text.perPilgrim}</span></div><div className="total-pill">{money(selectedPlan.totalUsd)} · {text.total}</div></div>
      <div className="journey-list package-summary-list">
        <div className="journey-row"><span className="color-icon blue"><PlaneIcon /></span><div><small>{text.flight}</small><strong>{selectedFlight ? (selectedFlight.evidence.length ? selectedFlight.airline : text.estimatedFlight) : "—"}</strong><span>{selectedFlight?.outboundOrigin} → {selectedFlight?.outboundDestination} · {selectedFlight?.returnOrigin} → {selectedFlight?.returnDestination}</span></div><button type="button" className="change-link" onClick={() => setOptionSheet("flight")}>{text.change}</button></div>
        <div className="journey-row"><span className="color-icon purple"><BedIcon /></span><div><small>{text.makkah}</small><strong>{selectedMakkah ? (selectedMakkah.evidence.length ? selectedMakkah.name : `${text.estimatedHotel} · ${selectedMakkah.stars}★`) : "—"}</strong><span>{selectedMakkah?.stars}★{selectedMakkah?.distanceMeters ? ` · ${selectedMakkah.distanceMeters} m` : ""}</span></div><button type="button" className="change-link" onClick={() => setOptionSheet("makkah")}>{text.change}</button></div>
        {input.includeMadinah ? <div className="journey-row"><span className="color-icon orange"><BedIcon /></span><div><small>{text.madinah}</small><strong>{selectedMadinah ? (selectedMadinah.evidence.length ? selectedMadinah.name : `${text.estimatedHotel} · ${selectedMadinah.stars}★`) : "—"}</strong><span>{selectedMadinah?.stars}★{selectedMadinah?.distanceMeters ? ` · ${selectedMadinah.distanceMeters} m` : ""}</span></div><button type="button" className="change-link" onClick={() => setOptionSheet("madinah")}>{text.change}</button></div> : null}
      </div>
      <div className="package-meta-grid"><div><small>{text.room}</small><strong>{roomConfigurationLabel(selectedPlan.roomConfiguration, lang)}</strong></div><div><small>{text.vehicle}</small><strong>{vehicleConfigurationLabel(selectedPlan.vehicleConfiguration, lang)}</strong></div></div>
      <JourneyItinerary lang={lang} compact input={{ startDate: journey.input.startDate, endDate: journey.input.endDate, route: journey.route, stay: journey.stay, customization: selectedPlan.customization }} />
      <section className="included-block"><h3>{text.included}</h3><div className="included-services">{selectedPlan.includedServices.map((service) => <span key={service}><CheckIcon />{serviceLabel(service, text)}</span>)}</div><p className="care-copy"><strong>{text.care}</strong>{text.careText}</p></section>
      {selectedPlan.partyPreviews.length ? <section className="together-card"><div className="together-heading"><div><small>{copy.sharedEyebrow}</small><h3>{text.togetherTitle}</h3></div><PeopleIcon /></div><p>{text.togetherText}</p><div className="party-preview-grid">{selectedPlan.partyPreviews.map((preview, index) => <div key={preview.travellers} className={preview.travellers === totalTravellers ? "current" : ""}><small>{previewLabels[index]}</small><strong>{money(preview.perPilgrimUsd)}</strong><span>{text.perPilgrim}</span></div>)}</div>{selectedPlan.groupSavingsUsd > 0 ? <div className="savings-line"><strong>{text.savingsPrefix} {money(selectedPlan.groupSavingsUsd)}</strong><span>{text.savingsSuffix}</span></div> : null}<button className="secondary-cta" type="button" disabled={recalculating} onClick={addPilgrim}>{text.addPilgrim}</button></section> : null}
      <button className="customize-cta" type="button" onClick={() => setCustomizeOpen(true)}><SparkIcon />{text.customize}<ChevronIcon /></button>
      {currentSources.length ? <details className="sources"><summary>{text.sources}</summary><div>{currentSources.slice(0, 8).map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer"><span>{source.title}</span><small>{text.verified}</small></a>)}</div></details> : null}
      <button className="primary-button booking-continue" type="button" onClick={createBooking}>{copy.continueBooking}<ArrowRightIcon /></button>
      {recalculating ? <div className="reprice-mask"><span className="spinner" /><strong>{text.recalculating}</strong></div> : null}
    </article>
    {optionSheet ? <PackageOptionSheet kind={optionSheet} journey={journey} selection={selection} quotes={optionSheet === "flight" ? selectedPlan.alternativeQuotes.flights : optionSheet === "makkah" ? selectedPlan.alternativeQuotes.makkahHotels : selectedPlan.alternativeQuotes.madinahHotels} text={text} busy={recalculating} onChoose={chooseOption} onClose={() => setOptionSheet(null)} /> : null}
    {customizeOpen ? <CustomizeTripSheet value={selectedPlan.customization} includeMadinah={input.includeMadinah} text={text} busy={recalculating} onApply={applyCustomization} onClose={() => setCustomizeOpen(false)} /> : null}
  </main>;

  return <main className="app-page package-builder-page">
    <header className="app-page-header"><p className="eyebrow">{copy.builderEyebrow}</p><h1>{copy.title}</h1><p>{copy.subtitle}</p></header>
    <div className="builder-progress">{stepNames.map((name, index) => <div key={name} className={step === index + 1 ? "active" : step > index + 1 ? "done" : ""}><span>{step > index + 1 ? <CheckIcon /> : index + 1}</span><small>{name}</small></div>)}</div>

    <section className="builder-step-card">
      {step === 1 ? <>
        <h2>{copy.basics}</h2>
        {initialBasicsReady ? <div className="builder-prefill-strip">
          <button type="button" onClick={() => setAirportOpen(true)}><PlaneIcon /><span><small>{text.from}</small><strong>{origin?.iata ?? "—"}</strong></span></button>
          <button type="button" onClick={() => setDateOpen(true)}><CalendarIcon /><span><small>{text.dates}</small><strong>{dateLabel}</strong></span></button>
          <button type="button" onClick={() => setTravelerOpen(true)}><PeopleIcon /><span><small>{text.pilgrims}</small><strong>{totalTravellers}</strong></span></button>
        </div> : <>
          <button className={`builder-field${!origin && error ? " invalid" : ""}`} type="button" onClick={() => setAirportOpen(true)}><span className="builder-field-icon blue"><PlaneIcon /></span><span><small>{copy.departure}</small><strong>{origin ? `${origin.city || origin.name} (${origin.iata})` : copy.invalidAirport}</strong></span><ChevronIcon /></button>
          <button className="builder-field" type="button" onClick={() => setDateOpen(true)}><span className="builder-field-icon blue"><CalendarIcon /></span><span><small>{text.dates}</small><strong>{dateLabel}</strong></span><ChevronIcon /></button>
          <button className="builder-field" type="button" onClick={() => setTravelerOpen(true)}><span className="builder-field-icon purple"><PeopleIcon /></span><span><small>{text.pilgrims}</small><strong>{totalTravellers} · {input.travelers.rooms} {text.rooms.toLowerCase()}</strong></span><ChevronIcon /></button>
        </>}
        <div className="builder-control-block"><label>{copy.route}</label><div className="segment-control two"><button className={!input.includeMadinah ? "selected" : ""} type="button" onClick={() => setInput({ ...input, includeMadinah: false, arrivalAirportCode: "JED" })}>{copy.makkahOnly}</button><button className={input.includeMadinah ? "selected" : ""} type="button" onClick={() => setInput({ ...input, includeMadinah: true })}>{copy.makkahMadinah}</button></div></div>
        {input.includeMadinah ? <div className="builder-control-block"><label>{copy.arrival}</label><div className="segment-control two"><button className={(input.arrivalAirportCode ?? "JED") === "JED" ? "selected" : ""} type="button" onClick={() => setInput({ ...input, arrivalAirportCode: "JED" })}>{copy.jeddahFirst}</button><button className={input.arrivalAirportCode === "MED" ? "selected" : ""} type="button" onClick={() => setInput({ ...input, arrivalAirportCode: "MED" })}>{copy.madinahFirst}</button></div></div> : null}
        <div className="builder-control-block"><label>{copy.cabin}</label><div className="segment-control two"><button className={(input.cabinClass ?? "economy") === "economy" ? "selected" : ""} type="button" onClick={() => setInput({ ...input, cabinClass: "economy" })}>{copy.economyCabin}</button><button className={input.cabinClass === "business" ? "selected" : ""} type="button" onClick={() => setInput({ ...input, cabinClass: "business" })}>{copy.businessCabin}</button></div></div>
      </> : null}

      {step === 2 ? <>
        <h2>{copy.services}</h2><p className="builder-step-note">{copy.allIncluded}</p>
        <ToggleCard title={copy.guide} subtitle={copy.guideSub} icon={<PeopleIcon />} value={customization.accompaniment} onChange={(value) => setCustomization({ ...customization, accompaniment: value })} />
        {customization.accompaniment ? <div className="nested-choice"><small>{copy.meeting}</small><div className="segment-control two"><button className={customization.guideMeetingPoint === "airport" ? "selected" : ""} type="button" onClick={() => setCustomization({ ...customization, guideMeetingPoint: "airport" })}>{copy.airport}</button><button className={customization.guideMeetingPoint === "hotel" ? "selected" : ""} type="button" onClick={() => setCustomization({ ...customization, guideMeetingPoint: "hotel" })}>{copy.hotel}</button></div></div> : null}
        <ToggleCard title={copy.ziyarat} subtitle={copy.ziyaratSub} icon={<PinIcon />} value={customization.ziyaratMakkah && (!input.includeMadinah || customization.ziyaratMadinah)} onChange={(value) => setCustomization({ ...customization, ziyaratMakkah: value, ziyaratMadinah: input.includeMadinah ? value : false })} />
        <ToggleCard title={copy.meals} subtitle={copy.mealsSub} icon={<BedIcon />} value={customization.meals} onChange={(value) => setCustomization({ ...customization, meals: value })} />
        <LockedCard title={copy.transfer} subtitle={copy.transferSub} icon={<PlaneIcon />} />
        <LockedCard title={copy.care} subtitle={copy.careSub} icon={<HeadsetIcon />} />
        <ToggleCard title={copy.esim} subtitle={copy.esimSub} icon={<SparkIcon />} value={customization.esim} onChange={(value) => setCustomization({ ...customization, esim: value })} />
      </> : null}

      {step === 3 ? <>
        <h2>{copy.stay}</h2>
        <div className="builder-control-block"><label>{copy.packageLevel}</label><div className="plan-choice-grid">{planIds.map((id) => <button key={id} type="button" className={(input.preferredPlan ?? "comfort") === id ? "selected" : ""} onClick={() => setInput({ ...input, preferredPlan: id })}>{planLabel(id, text)}</button>)}</div></div>
        <div className="builder-control-block"><label>{copy.stayStyle}</label><div className="segment-control three"><button className={(input.stayPreference ?? "near") === "value" ? "selected" : ""} type="button" onClick={() => setInput({ ...input, stayPreference: "value" })}>{copy.value}</button><button className={input.stayPreference === "near" || !input.stayPreference ? "selected" : ""} type="button" onClick={() => setInput({ ...input, stayPreference: "near" })}>{copy.near}</button><button className={input.stayPreference === "walkable" ? "selected" : ""} type="button" onClick={() => setInput({ ...input, stayPreference: "walkable" })}>{copy.walkable}</button></div></div>
        {input.includeMadinah ? <div className="night-grid"><CounterCard label={copy.nightsMakkah} value={makkahNights} min={1} max={totalNights - 1} onChange={setMakkahNights}/><CounterCard label={copy.nightsMadinah} value={madinahNights} min={1} max={totalNights - 1} onChange={(value) => setMakkahNights(totalNights - value)}/></div> : <CounterCard label={copy.nightsMakkah} value={totalNights} min={totalNights} max={totalNights} onChange={() => undefined}/>}
        <div className="stay-preview-card"><BedIcon /><div><small>{text.room}</small><strong>{input.travelers.rooms} {text.rooms.toLowerCase()} · {totalTravellers} {text.pilgrims.toLowerCase()}</strong></div></div>
      </> : null}

      {step === 4 ? <>
        <h2>{copy.summary}</h2><p className="builder-step-note">{copy.allIncluded}</p>
        <div className="review-list">
          <ReviewRow label={copy.departure} value={`${origin?.city ?? ""} (${origin?.iata ?? ""})`} />
          <ReviewRow label={text.dates} value={dateLabel} />
          <ReviewRow label={text.pilgrims} value={`${totalTravellers} · ${input.travelers.rooms} ${text.rooms.toLowerCase()}`} />
          <ReviewRow label={copy.route} value={input.includeMadinah ? `${copy.makkahMadinah} · ${input.arrivalAirportCode ?? "JED"}` : copy.makkahOnly} />
          <ReviewRow label={copy.cabin} value={input.cabinClass === "business" ? copy.businessCabin : copy.economyCabin} />
          <ReviewRow label={copy.packageLevel} value={planLabel(input.preferredPlan ?? "comfort", text)} />
          <ReviewRow label={copy.guide} value={customization.accompaniment ? `${text.included} · ${customization.guideMeetingPoint === "airport" ? copy.airport : copy.hotel}` : "—"} />
          <ReviewRow label={copy.care} value={text.included} />
        </div>
        <button className="primary-button builder-generate" type="button" onClick={generate}><SparkIcon />{copy.generate}</button>
      </> : null}

      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <div className="builder-step-actions">{step > 1 ? <button className="builder-back" type="button" onClick={() => setStep((current) => Math.max(1, current - 1))}>{copy.back}</button> : <span />}{step < 4 ? <button className="builder-next" type="button" onClick={nextStep}>{copy.next}<ArrowRightIcon /></button> : <span />}</div>
    </section>

    {airportOpen ? <AirportPickerSheet open lang={lang} title={copy.departure} initialText={origin?.city ?? ""} onClose={() => setAirportOpen(false)} onSelect={(airport) => { setOrigin(airport); setInput({ ...input, from: airport.city || airport.name, originCode: airport.iata }); setAirportOpen(false); }} /> : null}
    {dateOpen ? <DateSheet lang={lang} startDate={input.startDate} endDate={input.endDate} flexibleDays={input.flexibleDays} onChange={(value) => setInput({ ...input, ...value, makkahNights: undefined, madinahNights: undefined })} onClose={() => setDateOpen(false)} /> : null}
    {travelerOpen ? <TravelerSheet lang={lang} from={origin?.city ?? input.from} dateLabel={dateLabel} value={input.travelers} onChange={(travelers: Travelers) => setInput({ ...input, travelers })} onClose={() => setTravelerOpen(false)} /> : null}
  </main>;
}

function ToggleCard({ title, subtitle, icon, value, onChange }: { title: string; subtitle: string; icon: React.ReactNode; value: boolean; onChange: (value: boolean) => void }) {
  return <div className="service-toggle-card"><span className="service-card-icon">{icon}</span><div><strong>{title}</strong><small>{subtitle}</small></div><button type="button" className={`package-toggle${value ? " on" : ""}`} aria-pressed={value} onClick={() => onChange(!value)}><span /></button></div>;
}
function LockedCard({ title, subtitle, icon }: { title: string; subtitle: string; icon: React.ReactNode }) {
  return <div className="service-toggle-card locked"><span className="service-card-icon">{icon}</span><div><strong>{title}</strong><small>{subtitle}</small></div><span className="locked-check"><CheckIcon /></span></div>;
}
function CounterCard({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  return <div className="counter-card"><span>{label}</span><div><button type="button" disabled={value <= min} onClick={() => onChange(value - 1)}>−</button><strong>{value}</strong><button type="button" disabled={value >= max} onClick={() => onChange(value + 1)}><PlusIcon /></button></div></div>;
}
function ReviewRow({ label, value }: { label: string; value: string }) { return <div className="review-row"><small>{label}</small><strong>{value}</strong></div>; }
