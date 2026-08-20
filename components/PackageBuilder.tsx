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
  RouteIcon,
  ShieldCheckIcon,
  LayersIcon,
} from "@/components/Icons";
import { AirportPickerSheet } from "@/components/AirportPickerSheet";
import { DateSheet } from "@/components/DateSheet";
import { TravelerSheet } from "@/components/TravelerSheet";
import { PackageOptionSheet } from "@/components/PackageOptionSheet";
import { CustomizeTripSheet } from "@/components/CustomizeTripSheet";
import { GenerationScreen } from "@/components/GenerationScreen";

const planIds: PlanId[] = ["economy", "standard", "comfort", "luxury"];
type OptionSheetKind = "flight" | "makkah" | "madinah";

const ui = {
  ru: {
    title: "Соберите свою Умру",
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
    jeddahFirst: "Jeddah · JED",
    madinahFirst: "Madinah · MED",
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
    value: "Best value",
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
    title: "Umrangizni yig‘ing",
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
    title: "Умрангизни йиғинг",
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
    title: "Build your Umrah",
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

const builderMarketing: Record<Language, {
  kicker: string;
  badgeOptions: string;
  badgePrice: string;
  snapshot: string;
  valueKicker: string;
  valueTitleOne: string;
  valueTitlePair: string;
  valueTitleGroup: string;
  valueTextOne: string;
  valueTextPair: string;
  valueTextGroup: string;
  optimal: string;
  careKicker: string;
  careTitle: string;
  careText: string;
  included: string;
  howKicker: string;
  howTitle: string;
  howText: string;
  how1Title: string;
  how1Text: string;
  how2Title: string;
  how2Text: string;
  how3Title: string;
  how3Text: string;
  stepHints: [string, string, string, string];
  resultKicker: string;
  resultTrustTitle: string;
  resultTrustText: string;
}> = {
  ru: {
    kicker: "ПЕРСОНАЛЬНАЯ УМРА",
    badgeOptions: "4 варианта поездки",
    badgePrice: "Одна итоговая цена",
    snapshot: "ВАША ПОЕЗДКА",
    valueKicker: "УМНАЯ СТОИМОСТЬ",
    valueTitleOne: "Вдвоём обычно выгоднее.",
    valueTitlePair: "Двое — оптимальный баланс.",
    valueTitleGroup: "Общие расходы распределяются.",
    valueTextOne: "Добавьте супругу, родственника или друга: трансфер, номер и часть сервисов распределяются между путешественниками.",
    valueTextPair: "Вы уже используете наиболее выгодную механику поездки: общие расходы распределяются между двумя путешественниками.",
    valueTextGroup: "Чем больше путешественников делят общие расходы, тем ниже может быть стоимость на человека.",
    optimal: "Оптимально для двоих",
    careKicker: "IUMRAH CARE",
    careTitle: "Поддержка остаётся с вами.",
    careText: "Мы не исчезаем после генерации пакета. Команда iumrah сопровождает поездку удалённо на каждом этапе.",
    included: "Включено в пакет",
    howKicker: "КАК ЭТО РАБОТАЕТ",
    howTitle: "Вы выбираете. iumrah собирает.",
    howText: "Четыре коротких шага вместо десятков вкладок, переписок и отдельных расчётов.",
    how1Title: "Задайте маршрут",
    how1Text: "Даты, города и путешественники.",
    how2Title: "Настройте поездку",
    how2Text: "Сервисы и уровень проживания.",
    how3Title: "Получите 4 варианта",
    how3Text: "Эконом, Стандарт, Комфорт и Люкс.",
    stepHints: [
      "Сначала маршрут — остальное iumrah соберёт вокруг него.",
      "Оставьте только те сервисы, которые действительно нужны.",
      "Выберите уровень — конкретные варианты система подберёт после расчёта.",
      "Проверьте параметры. До бронирования никаких обязательств.",
    ],
    resultKicker: "ВАША УМРА ГОТОВА",
    resultTrustTitle: "Вы решаете, когда продолжать.",
    resultTrustText: "Сравните четыре уровня, замените рейс или отель и переходите к бронированию только когда вариант вам подходит.",
  },
  uz: {
    kicker: "SHAXSIY UMRA",
    badgeOptions: "4 ta safar varianti",
    badgePrice: "Bitta yakuniy narx",
    snapshot: "SIZNING SAFARINGIZ",
    valueKicker: "AQILLI NARX",
    valueTitleOne: "Ikki kishi bilan odatda foydaliroq.",
    valueTitlePair: "Ikki kishi — optimal muvozanat.",
    valueTitleGroup: "Umumiy xarajatlar bo‘linadi.",
    valueTextOne: "Turmush o‘rtog‘ingiz, qarindoshingiz yoki do‘stingizni qo‘shing: transfer, xona va ayrim xizmatlar xarajati sayohatchilar o‘rtasida bo‘linadi.",
    valueTextPair: "Siz safarning eng foydali mexanikasidan foydalanayapsiz: umumiy xarajatlar ikki sayohatchi o‘rtasida bo‘linadi.",
    valueTextGroup: "Umumiy xarajatlarni ko‘proq sayohatchi bo‘lsa, bir kishiga tushadigan narx pasayishi mumkin.",
    optimal: "Ikki kishi uchun optimal",
    careKicker: "IUMRAH CARE",
    careTitle: "Yordam safar davomida siz bilan.",
    careText: "Paket yaratilgandan keyin ham yo‘qolib qolmaymiz. iumrah jamoasi safarning har bir bosqichida masofadan yordam beradi.",
    included: "Paketga kiritilgan",
    howKicker: "QANDAY ISHLAYDI",
    howTitle: "Siz tanlaysiz. iumrah yig‘adi.",
    howText: "O‘nlab sahifalar, yozishmalar va alohida hisob-kitoblar o‘rniga to‘rtta qisqa qadam.",
    how1Title: "Yo‘nalishni belgilang",
    how1Text: "Sanalar, shaharlar va sayohatchilar.",
    how2Title: "Safarni sozlang",
    how2Text: "Xizmatlar va yashash darajasi.",
    how3Title: "4 variantni oling",
    how3Text: "Ekonom, Standart, Komfort va Lyuks.",
    stepHints: [
      "Avval yo‘nalish — qolganini iumrah uning atrofida yig‘adi.",
      "Faqat sizga haqiqatan kerak bo‘lgan xizmatlarni qoldiring.",
      "Darajani tanlang — aniq variantlarni tizim hisobdan keyin topadi.",
      "Parametrlarni tekshiring. Bron qilmaguningizcha majburiyat yo‘q.",
    ],
    resultKicker: "UMRANGIZ TAYYOR",
    resultTrustTitle: "Qachon davom etishni siz hal qilasiz.",
    resultTrustText: "To‘rtta darajani solishtiring, reys yoki mehmonxonani almashtiring va faqat mos variant topilganda bron qilishga o‘ting.",
  },
  "uz-cyrl": {
    kicker: "ШАХСИЙ УМРА",
    badgeOptions: "4 та сафар варианти",
    badgePrice: "Битта якуний нарх",
    snapshot: "СИЗНИНГ САФАРИНГИЗ",
    valueKicker: "АҚЛЛИ НАРХ",
    valueTitleOne: "Икки киши билан одатда фойдалироқ.",
    valueTitlePair: "Икки киши — оптимал мувозанат.",
    valueTitleGroup: "Умумий харажатлар бўлинади.",
    valueTextOne: "Турмуш ўртоғингиз, қариндошингиз ёки дўстингизни қўшинг: трансфер, хона ва айрим хизматлар харажати саёҳатчилар ўртасида бўлинади.",
    valueTextPair: "Сиз сафарнинг энг фойдали механикасидан фойдаланяпсиз: умумий харажатлар икки саёҳатчи ўртасида бўлинади.",
    valueTextGroup: "Умумий харажатларни кўпроқ саёҳатчи бўлса, бир киши учун нарх пасайиши мумкин.",
    optimal: "Икки киши учун оптимал",
    careKicker: "IUMRAH CARE",
    careTitle: "Ёрдам сафар давомида сиз билан.",
    careText: "Пакет яратилгандан кейин ҳам йўқолиб қолмаймиз. iumrah жамоаси сафарнинг ҳар бир босқичида масофадан ёрдам беради.",
    included: "Пакетга киритилган",
    howKicker: "ҚАНДАЙ ИШЛАЙДИ",
    howTitle: "Сиз танлайсиз. iumrah йиғади.",
    howText: "Ўнлаб саҳифалар, ёзишмалар ва алоҳида ҳисоб-китоблар ўрнига тўртта қисқа қадам.",
    how1Title: "Йўналишни белгиланг",
    how1Text: "Саналар, шаҳарлар ва саёҳатчилар.",
    how2Title: "Сафарни созланг",
    how2Text: "Хизматлар ва яшаш даражаси.",
    how3Title: "4 вариантни олинг",
    how3Text: "Эконом, Стандарт, Комфорт ва Люкс.",
    stepHints: [
      "Аввал йўналиш — қолганини iumrah унинг атрофида йиғади.",
      "Фақат сизга ҳақиқатан керак бўлган хизматларни қолдиринг.",
      "Даражани танланг — аниқ вариантларни тизим ҳисобдан кейин топади.",
      "Параметрларни текширинг. Брон қилмагунча мажбурият йўқ.",
    ],
    resultKicker: "УМРАНГИЗ ТАЙЁР",
    resultTrustTitle: "Қачон давом этишни сиз ҳал қиласиз.",
    resultTrustText: "Тўртта даражани солиштиринг, рейс ёки меҳмонхонани алмаштиринг ва фақат мос вариант топилганда брон қилишга ўтинг.",
  },
  en: {
    kicker: "PERSONAL UMRAH",
    badgeOptions: "4 journey options",
    badgePrice: "One final price",
    snapshot: "YOUR JOURNEY",
    valueKicker: "SMARTER VALUE",
    valueTitleOne: "Two travellers usually work better.",
    valueTitlePair: "Two is the sweet spot.",
    valueTitleGroup: "Shared costs go further.",
    valueTextOne: "Add your spouse, relative or friend: transfer, room and some shared services can be split between travellers.",
    valueTextPair: "You are already using the journey’s strongest value mechanic: shared costs are split between two travellers.",
    valueTextGroup: "When more travellers share common costs, the price per person can become lower.",
    optimal: "Optimal for two",
    careKicker: "IUMRAH CARE",
    careTitle: "Support stays with you.",
    careText: "We do not disappear after the package is generated. The iumrah team supports your journey remotely at every stage.",
    included: "Included in your package",
    howKicker: "HOW IT WORKS",
    howTitle: "You choose. iumrah assembles.",
    howText: "Four short steps instead of dozens of tabs, messages and separate calculations.",
    how1Title: "Set your route",
    how1Text: "Dates, cities and travellers.",
    how2Title: "Shape the journey",
    how2Text: "Services and stay level.",
    how3Title: "Get 4 options",
    how3Text: "Economy, Standard, Comfort and Luxury.",
    stepHints: [
      "Start with the route — iumrah will assemble everything around it.",
      "Keep only the services that genuinely matter to your journey.",
      "Choose the level — the system finds concrete options after calculation.",
      "Review the details. There is no commitment until you book.",
    ],
    resultKicker: "YOUR UMRAH IS READY",
    resultTrustTitle: "You decide when to continue.",
    resultTrustText: "Compare all four levels, swap the flight or hotel, and move to booking only when the journey feels right.",
  },
};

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

const addDays = (date: string, days: number) => {
  const d = new Date(`${date}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10);
};
const initial = new Date(); initial.setUTCDate(initial.getUTCDate() + 10);
const initialStart = initial.toISOString().slice(0, 10);
const initialEnd = addDays(initialStart, 7);
const TAS: Airport = { iata: "TAS", icao: "UTTT", name: "Tashkent International Airport", city: "Tashkent", country: "Uzbekistan", countryCode: "UZ", region: "Tashkent", lat: 41.2579, lon: 69.2812, type: "large", score: 0, aliases: ["Toshkent", "Ташкент"] };

export function PackageBuilder({ lang, text }: { lang: Language; text: Copy }) {
  const copy = t(lang);
  const marketing = builderMarketing[lang];
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [origin, setOrigin] = useState<Airport | null>(TAS);
  const [airportOpen, setAirportOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [travelerOpen, setTravelerOpen] = useState(false);
  const [input, setInput] = useState<TripInput>({
    from: "Tashkent", originCode: "TAS", arrivalAirportCode: "JED", cabinClass: "economy", preferredPlan: "comfort", stayPreference: "near",
    startDate: initialStart, endDate: initialEnd, flexibleDays: 0, hotelPreference: "4+", includeMadinah: true,
    travelers: { adults: 2, children: 0, infants: 0, rooms: 1 },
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
  const totalNights = numberOfNights(input.startDate, input.endDate);
  const defaultMakkah = Math.max(1, Math.min(totalNights - 1, input.makkahNights ?? Math.ceil(totalNights * 0.6)));
  const makkahNights = input.includeMadinah ? defaultMakkah : totalNights;
  const madinahNights = input.includeMadinah ? Math.max(1, totalNights - makkahNights) : 0;
  const dateLabel = `${humanDate(input.startDate, lang)} — ${humanDate(input.endDate, lang)}${input.flexibleDays ? ` · ±${input.flexibleDays}` : ""}`;
  const stepNames = [copy.basics, copy.services, copy.stay, copy.review];

  function setMakkahNights(next: number) {
    if (!input.includeMadinah || totalNights < 2) return;
    const value = Math.max(1, Math.min(totalNights - 1, next));
    setInput({ ...input, makkahNights: value, madinahNights: totalNights - value });
  }

  function nextStep() {
    if (step === 1 && !origin) { setError(copy.invalidAirport); return; }
    const arrival = input.includeMadinah ? (input.arrivalAirportCode ?? "JED") : "JED";
    if (step === 1 && origin?.iata === arrival) { setError(copy.sameAirport); return; }
    setError(null);
    setStep((current) => Math.min(4, current + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function generate() {
    if (!origin) { setError(copy.invalidAirport); return; }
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
      status: "PACKAGE_GENERATED",
      createdAt: new Date().toISOString(),
      planId: activePlan,
      totalUsd: selectedPlan.totalUsd,
      perPilgrimUsd: selectedPlan.perPilgrimUsd,
      input: journey.input,
      route: journey.route,
      stay: journey.stay,
      selection: selectedPlan.selection,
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
    <header className="app-page-header builder-result-hero"><p className="eyebrow">{marketing.resultKicker}</p><h1>{copy.resultTitle}</h1><p>{journey.route.originCode} → {journey.route.outboundDestination} · {journey.route.returnOrigin} → {journey.route.originCode}</p></header>
    <div className="result-glance-strip">
      <span><CalendarIcon /><small>{text.dates}</small><strong>{dateLabel}</strong></span>
      <span><PeopleIcon /><small>{text.pilgrims}</small><strong>{totalTravellers}</strong></span>
      <span><RouteIcon /><small>{copy.route}</small><strong>{input.includeMadinah ? copy.makkahMadinah : copy.makkahOnly}</strong></span>
    </div>
    <div className="plan-tabs four">{planIds.map((id) => <button key={id} type="button" className={activePlan === id ? "active" : ""} onClick={() => setActivePlan(id)}><span>{planLabel(id, text)}</span><strong>{money(journey.plans[id].perPilgrimUsd)}</strong></button>)}</div>
    <article className={`journey-card${recalculating ? " repricing" : ""}`}>
      <div className="price-hero"><div><p>{planLabel(activePlan, text)}</p><strong>{money(selectedPlan.perPilgrimUsd)}</strong><span>{text.perPilgrim}</span></div><div className="total-pill">{money(selectedPlan.totalUsd)} · {text.total}</div></div>
      <div className="journey-list package-summary-list">
        <div className="journey-row"><span className="color-icon blue"><PlaneIcon /></span><div><small>{text.flight}</small><strong>{selectedFlight?.airline ?? "—"}</strong><span>{selectedFlight?.outboundOrigin} → {selectedFlight?.outboundDestination} · {selectedFlight?.returnOrigin} → {selectedFlight?.returnDestination}</span></div><button type="button" className="change-link" onClick={() => setOptionSheet("flight")}>{text.change}</button></div>
        <div className="journey-row"><span className="color-icon purple"><BedIcon /></span><div><small>{text.makkah}</small><strong>{selectedMakkah?.name ?? "—"}</strong><span>{selectedMakkah?.stars}★{selectedMakkah?.distanceMeters ? ` · ${selectedMakkah.distanceMeters} m` : ""}</span></div><button type="button" className="change-link" onClick={() => setOptionSheet("makkah")}>{text.change}</button></div>
        {input.includeMadinah ? <div className="journey-row"><span className="color-icon orange"><BedIcon /></span><div><small>{text.madinah}</small><strong>{selectedMadinah?.name ?? "—"}</strong><span>{selectedMadinah?.stars}★{selectedMadinah?.distanceMeters ? ` · ${selectedMadinah.distanceMeters} m` : ""}</span></div><button type="button" className="change-link" onClick={() => setOptionSheet("madinah")}>{text.change}</button></div> : null}
      </div>
      <div className="package-meta-grid"><div><small>{text.room}</small><strong>{selectedPlan.roomConfiguration.label}</strong></div><div><small>{text.vehicle}</small><strong>{selectedPlan.vehicleConfiguration.vehicles} × {selectedPlan.vehicleConfiguration.type}</strong></div></div>
      <section className="included-block"><h3>{text.included}</h3><ul className="included-services included-services-list">{selectedPlan.includedServices.map((service) => <li key={service}><span className="included-check"><CheckIcon /></span><strong>{serviceLabel(service, text)}</strong></li>)}</ul><p className="care-copy"><strong>{text.care}</strong>{text.careText}</p></section>
      {selectedPlan.partyPreviews.length ? <section className="together-card"><div className="together-heading"><div><small>IUMRAH SHARED COST</small><h3>{text.togetherTitle}</h3></div><PeopleIcon /></div><p>{text.togetherText}</p><div className="party-preview-grid">{selectedPlan.partyPreviews.map((preview, index) => <div key={preview.travellers} className={preview.travellers === totalTravellers ? "current" : ""}><small>{previewLabels[index]}</small><strong>{money(preview.perPilgrimUsd)}</strong><span>{text.perPilgrim}</span></div>)}</div>{selectedPlan.groupSavingsUsd > 0 ? <div className="savings-line"><strong>{text.savingsPrefix} {money(selectedPlan.groupSavingsUsd)}</strong><span>{text.savingsSuffix}</span></div> : null}<button className="secondary-cta" type="button" disabled={recalculating} onClick={addPilgrim}>{text.addPilgrim}</button></section> : null}
      <button className="customize-cta" type="button" onClick={() => setCustomizeOpen(true)}><SparkIcon />{text.customize}<ChevronIcon /></button>
      <section className="result-trust-card"><span className="result-trust-icon"><ShieldCheckIcon /></span><div><small>IUMRAH CONTROL</small><h3>{marketing.resultTrustTitle}</h3><p>{marketing.resultTrustText}</p></div></section>
      {currentSources.length ? <details className="sources"><summary>{text.sources}</summary><div>{currentSources.slice(0, 8).map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer"><span>{source.title}</span><small>{text.verified}</small></a>)}</div></details> : null}
      <button className="primary-button booking-continue" type="button" onClick={createBooking}>{copy.continueBooking}<ArrowRightIcon /></button>
      {recalculating ? <div className="reprice-mask"><span className="spinner" /><strong>{text.recalculating}</strong></div> : null}
    </article>
    {optionSheet ? <PackageOptionSheet kind={optionSheet} journey={journey} selection={selection} quotes={optionSheet === "flight" ? selectedPlan.alternativeQuotes.flights : optionSheet === "makkah" ? selectedPlan.alternativeQuotes.makkahHotels : selectedPlan.alternativeQuotes.madinahHotels} text={text} busy={recalculating} onChoose={chooseOption} onClose={() => setOptionSheet(null)} /> : null}
    {customizeOpen ? <CustomizeTripSheet value={selectedPlan.customization} includeMadinah={input.includeMadinah} text={text} busy={recalculating} onApply={applyCustomization} onClose={() => setCustomizeOpen(false)} /> : null}
  </main>;

  const originCode = input.originCode ?? origin?.iata ?? "TAS";
  const routeCode = input.includeMadinah ? (input.arrivalAirportCode === "MED" ? `${originCode} → MED → JED` : `${originCode} → JED → MED`) : `${originCode} → JED`;
  const valueTitle = totalTravellers <= 1 ? marketing.valueTitleOne : totalTravellers === 2 ? marketing.valueTitlePair : marketing.valueTitleGroup;
  const valueText = totalTravellers <= 1 ? marketing.valueTextOne : totalTravellers === 2 ? marketing.valueTextPair : marketing.valueTextGroup;

  return <main className="app-page package-builder-page">
    <header className="app-page-header builder-page-hero"><p className="eyebrow">{marketing.kicker}</p><h1>{copy.title}</h1><p>{copy.subtitle}</p><div className="builder-hero-badges"><span><SparkIcon />{marketing.badgeOptions}</span><span><ShieldCheckIcon />{marketing.badgePrice}</span></div></header>

    <div className="builder-workspace-grid">
      <div className="builder-primary-column">
        <div className="builder-progress">{stepNames.map((name, index) => <div key={name} className={step === index + 1 ? "active" : step > index + 1 ? "done" : ""}><span>{step > index + 1 ? <CheckIcon /> : index + 1}</span><small>{name}</small></div>)}</div>

        <section className="builder-step-card">
      {step === 1 ? <>
        <h2>{copy.basics}</h2>
        <button className={`builder-field${!origin && error ? " invalid" : ""}`} type="button" onClick={() => setAirportOpen(true)}><span className="builder-field-icon blue"><PlaneIcon /></span><span><small>{copy.departure}</small><strong>{origin ? `${origin.city || origin.name} (${origin.iata})` : copy.invalidAirport}</strong></span><ChevronIcon /></button>
        <button className="builder-field" type="button" onClick={() => setDateOpen(true)}><span className="builder-field-icon blue"><CalendarIcon /></span><span><small>{text.dates}</small><strong>{dateLabel}</strong></span><ChevronIcon /></button>
        <button className="builder-field" type="button" onClick={() => setTravelerOpen(true)}><span className="builder-field-icon purple"><PeopleIcon /></span><span><small>{text.pilgrims}</small><strong>{totalTravellers} · {input.travelers.rooms} {text.rooms.toLowerCase()}</strong></span><ChevronIcon /></button>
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
      <div className="builder-step-hint"><SparkIcon /><span>{marketing.stepHints[step - 1]}</span></div>
      <div className="builder-step-actions">{step > 1 ? <button className="builder-back" type="button" onClick={() => setStep((current) => Math.max(1, current - 1))}>{copy.back}</button> : <span />}{step < 4 ? <button className="builder-next" type="button" onClick={nextStep}>{copy.next}<ArrowRightIcon /></button> : <span />}</div>
        </section>
      </div>

      <aside className="builder-side-column">
        <section className="builder-live-route-card">
          <div className="builder-side-kicker"><span className="builder-side-icon"><RouteIcon /></span><small>{marketing.snapshot}</small></div>
          <h2>{routeCode}</h2>
          <div className="builder-route-line" aria-hidden="true"><span /><i /><span /></div>
          <div className="builder-trip-facts">
            <span><CalendarIcon /><small>{dateLabel}</small></span>
            <span><PeopleIcon /><small>{totalTravellers} · {input.travelers.rooms} {text.rooms.toLowerCase()}</small></span>
            <span><BedIcon /><small>{planLabel(input.preferredPlan ?? "comfort", text)}</small></span>
          </div>
          <div className="builder-night-split"><div><small>{text.makkah}</small><strong>{makkahNights}</strong><span>{copy.nightsMakkah.toLowerCase()}</span></div>{input.includeMadinah ? <div><small>{text.madinah}</small><strong>{madinahNights}</strong><span>{copy.nightsMadinah.toLowerCase()}</span></div> : null}</div>
        </section>

        <section className="builder-editorial-card builder-value-editorial">
          <div className="builder-value-orbit" aria-hidden="true"><span><PeopleIcon /></span><i /><span><PeopleIcon /></span></div>
          <p className="builder-side-label">{marketing.valueKicker}</p>
          <h3>{valueTitle}</h3>
          <p>{valueText}</p>
          <span className={`builder-optimal-pill${totalTravellers === 2 ? " active" : ""}`}><CheckIcon />{marketing.optimal}</span>
        </section>

        <section className="builder-editorial-card builder-care-editorial">
          <div className="builder-care-top"><span className="builder-care-dot" /><small>{marketing.careKicker}</small><em>{marketing.included}</em></div>
          <span className="builder-care-icon"><HeadsetIcon /></span>
          <h3>{marketing.careTitle}</h3>
          <p>{marketing.careText}</p>
          <div className="builder-care-glass"><ShieldCheckIcon /><span>24/7</span><small>{copy.care}</small></div>
        </section>
      </aside>
    </div>

    <section className="builder-how-card">
      <div className="builder-how-copy"><p className="builder-side-label">{marketing.howKicker}</p><h2>{marketing.howTitle}</h2><p>{marketing.howText}</p></div>
      <div className="builder-how-steps"><div><span><RouteIcon /></span><strong>{marketing.how1Title}</strong><small>{marketing.how1Text}</small></div><div><span><LayersIcon /></span><strong>{marketing.how2Title}</strong><small>{marketing.how2Text}</small></div><div><span><SparkIcon /></span><strong>{marketing.how3Title}</strong><small>{marketing.how3Text}</small></div></div>
    </section>

    {airportOpen ? <AirportPickerSheet open title={copy.departure} initialText={origin?.city ?? ""} onClose={() => setAirportOpen(false)} onSelect={(airport) => { setOrigin(airport); setInput({ ...input, from: airport.city || airport.name, originCode: airport.iata }); setAirportOpen(false); }} /> : null}
    {dateOpen ? <DateSheet lang={lang} from={origin?.city ?? input.from} startDate={input.startDate} endDate={input.endDate} flexibleDays={input.flexibleDays} onChange={(value) => setInput({ ...input, ...value, makkahNights: undefined, madinahNights: undefined })} onClose={() => setDateOpen(false)} /> : null}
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
