/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Airport } from "@/lib/airports/types";
import type {
  GeneratedJourney,
  HotelPreference,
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
const hotelStarOptions: HotelPreference[] = ["1", "2", "3", "4", "5"];
type OptionSheetKind = "flight" | "makkah" | "madinah";

function localBookingToken(seed: string) {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36).toUpperCase().padStart(7, "0").slice(-7);
}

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
    hotelStars: "Звёздность отеля",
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
    packageLevel: "Afzal paket darajasi", hotelStars: "Mehmonxona yulduzlari", stayStyle: "Joylashuv ustuvorligi", value: "Eng yaxshi qiymat", near: "Haramga yaqin", walkable: "Piyoda",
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
    packageLevel: "Афзал пакет даражаси", hotelStars: "Меҳмонхона юлдузлари", stayStyle: "Жойлашув устуворлиги", value: "Энг яхши қиймат", near: "Ҳарамга яқин", walkable: "Пиёда",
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
    packageLevel: "Preferred package level", hotelStars: "Hotel stars", stayStyle: "Stay priority", value: "Best value", near: "Near Haram", walkable: "Walkable",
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

const resultExperience: Record<Language, {
  title: string;
  subtitle: string;
  chooseLevel: string;
  chooseLevelText: string;
  balanced: string;
  selected: string;
  perPerson: string;
  tripTotal: string;
  priceNote: string;
  assureEdit: string;
  assureIncluded: string;
  assureNoPayment: string;
  routeTitle: string;
  routeText: string;
  roomLabel: string;
  transferLabel: string;
  includedTitle: string;
  includedText: string;
  careTitle: string;
  careText: string;
  nextKicker: string;
  nextTitle: string;
  nextText: string;
  continue: string;
  noPayment: string;
  totalLabel: string;
}> = {
  ru: {
    title: "Ваш маршрут готов.",
    subtitle: "Сравните четыре уровня, замените рейс или отель и продолжайте только с тем вариантом, который действительно вам подходит.",
    chooseLevel: "Выберите уровень",
    chooseLevelText: "Цена ниже указана на одного путешественника.",
    balanced: "Баланс",
    selected: "Выбран",
    perPerson: "на человека",
    tripTotal: "за всю поездку",
    priceNote: "Одна собранная стоимость поездки",
    assureEdit: "Можно изменить",
    assureIncluded: "Основное уже внутри",
    assureNoPayment: "Без оплаты сейчас",
    routeTitle: "Ваш пакет",
    routeText: "Рейс и отели можно заменить — стоимость пересчитается автоматически.",
    roomLabel: "Размещение",
    transferLabel: "Трансфер",
    includedTitle: "Всё необходимое уже внутри",
    includedText: "Ключевые части поездки собраны в одном пакете, чтобы вам не пришлось бронировать их по отдельности.",
    careTitle: "iumrah Care остаётся с вами",
    careText: "Поддержка не заканчивается после выбора пакета. Команда iumrah остаётся рядом на ключевых этапах поездки.",
    nextKicker: "СЛЕДУЮЩИЙ ШАГ",
    nextTitle: "Продолжите с этим вариантом.",
    nextText: "На следующем шаге вы проверите данные бронирования. На этой странице оплата не списывается.",
    continue: "Перейти к бронированию",
    noPayment: "Сейчас без оплаты",
    totalLabel: "Итого",
  },
  uz: {
    title: "Safaringiz tayyor.",
    subtitle: "To‘rtta darajani solishtiring, reys yoki mehmonxonani almashtiring va faqat sizga mos variant bilan davom eting.",
    chooseLevel: "Darajani tanlang",
    chooseLevelText: "Quyidagi narx bir sayohatchi uchun ko‘rsatilgan.",
    balanced: "Muvozanat",
    selected: "Tanlangan",
    perPerson: "bir kishiga",
    tripTotal: "butun safar uchun",
    priceNote: "Safar uchun bitta yig‘ilgan narx",
    assureEdit: "O‘zgartirish mumkin",
    assureIncluded: "Asosiy xizmatlar ichida",
    assureNoPayment: "Hozir to‘lov yo‘q",
    routeTitle: "Sizning paketingiz",
    routeText: "Reys va mehmonxonani almashtirishingiz mumkin — narx avtomatik qayta hisoblanadi.",
    roomLabel: "Joylashuv",
    transferLabel: "Transfer",
    includedTitle: "Kerakli xizmatlar allaqachon ichida",
    includedText: "Safarning asosiy qismlari bitta paketga yig‘ilgan — ularni alohida bron qilishingiz shart emas.",
    careTitle: "iumrah Care siz bilan qoladi",
    careText: "Yordam paket tanlangandan keyin tugamaydi. iumrah jamoasi safarning muhim bosqichlarida siz bilan qoladi.",
    nextKicker: "KEYINGI QADAM",
    nextTitle: "Shu variant bilan davom eting.",
    nextText: "Keyingi bosqichda bron ma’lumotlarini tekshirasiz. Bu sahifada to‘lov olinmaydi.",
    continue: "Bron qilishga o‘tish",
    noPayment: "Hozir to‘lov yo‘q",
    totalLabel: "Jami",
  },
  "uz-cyrl": {
    title: "Сафарингиз тайёр.",
    subtitle: "Тўртта даражани солиштиринг, рейс ёки меҳмонхонани алмаштиринг ва фақат сизга мос вариант билан давом этинг.",
    chooseLevel: "Даражани танланг",
    chooseLevelText: "Қуйидаги нарх бир саёҳатчи учун кўрсатилган.",
    balanced: "Мувозанат",
    selected: "Танланган",
    perPerson: "бир киши учун",
    tripTotal: "бутун сафар учун",
    priceNote: "Сафар учун битта йиғилган нарх",
    assureEdit: "Ўзгартириш мумкин",
    assureIncluded: "Асосий хизматлар ичида",
    assureNoPayment: "Ҳозир тўлов йўқ",
    routeTitle: "Сизнинг пакетингиз",
    routeText: "Рейс ва меҳмонхонани алмаштиришингиз мумкин — нарх автоматик қайта ҳисобланади.",
    roomLabel: "Жойлашув",
    transferLabel: "Трансфер",
    includedTitle: "Керакли хизматлар аллақачон ичида",
    includedText: "Сафарнинг асосий қисмлари битта пакетга йиғилган — уларни алоҳида брон қилишингиз шарт эмас.",
    careTitle: "iumrah Care сиз билан қолади",
    careText: "Ёрдам пакет танлангандан кейин тугамайди. iumrah жамоаси сафарнинг муҳим босқичларида сиз билан қолади.",
    nextKicker: "КЕЙИНГИ ҚАДАМ",
    nextTitle: "Шу вариант билан давом этинг.",
    nextText: "Кейинги босқичда брон маълумотларини текширасиз. Бу саҳифада тўлов олинмайди.",
    continue: "Брон қилишга ўтиш",
    noPayment: "Ҳозир тўлов йўқ",
    totalLabel: "Жами",
  },
  en: {
    title: "Your journey is ready.",
    subtitle: "Compare all four levels, swap the flight or hotel, and continue only with the option that genuinely fits you.",
    chooseLevel: "Choose your level",
    chooseLevelText: "Prices below are shown per traveller.",
    balanced: "Balanced",
    selected: "Selected",
    perPerson: "per traveller",
    tripTotal: "for the whole journey",
    priceNote: "One assembled journey price",
    assureEdit: "Fully editable",
    assureIncluded: "Essentials included",
    assureNoPayment: "No payment now",
    routeTitle: "Your package",
    routeText: "Swap the flight or hotel at any time — the package price recalculates automatically.",
    roomLabel: "Stay",
    transferLabel: "Transfer",
    includedTitle: "Everything essential is already inside",
    includedText: "The key parts of your journey are assembled into one package, so you do not have to book them separately.",
    careTitle: "iumrah Care stays with you",
    careText: "Support does not end when you choose a package. The iumrah team stays with you through the key stages of the journey.",
    nextKicker: "NEXT STEP",
    nextTitle: "Continue with this option.",
    nextText: "You will review the booking details on the next step. No payment is taken on this page.",
    continue: "Continue to booking",
    noPayment: "No payment now",
    totalLabel: "Total",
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

export function PackageBuilder({ lang, text, initialInput }: { lang: Language; text: Copy; initialInput?: Partial<TripInput> }) {
  const copy = t(lang);
  const marketing = builderMarketing[lang];
  const router = useRouter();
  const defaultInput: TripInput = {
    from: "Tashkent", originCode: "TAS", arrivalAirportCode: "JED", cabinClass: "economy", preferredPlan: "comfort", stayPreference: "near",
    startDate: initialStart, endDate: initialEnd, flexibleDays: 0, hotelPreference: "3", includeMadinah: true,
    travelers: { adults: 2, children: 0, infants: 0, rooms: 1 },
  };
  const seededInput: TripInput = {
    ...defaultInput,
    ...initialInput,
    travelers: { ...defaultInput.travelers, ...(initialInput?.travelers ?? {}) },
  };
  const seedCode = seededInput.originCode?.trim().toUpperCase();
  const seededOrigin: Airport = seedCode && seedCode !== "TAS"
    ? { ...TAS, iata: seedCode, name: seededInput.from || seedCode, city: seededInput.from || seedCode, aliases: [] }
    : { ...TAS, city: seededInput.from || TAS.city, name: seededInput.from || TAS.name };
  const [step, setStep] = useState(1);
  const [origin, setOrigin] = useState<Airport | null>(seededOrigin);
  const [airportOpen, setAirportOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [travelerOpen, setTravelerOpen] = useState(false);
  const [input, setInput] = useState<TripInput>(seededInput);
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
  const [bookingPending, setBookingPending] = useState(false);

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

  async function createBooking() {
    if (!journey || !selectedPlan || bookingPending) return;
    const fallbackToken = localBookingToken([
      journey.input.startDate,
      journey.input.endDate,
      journey.route.originCode,
      journey.route.outboundDestination,
      journey.route.returnOrigin,
      activePlan,
      selectedPlan.selection.flightId,
      selectedPlan.selection.makkahHotelId,
      selectedPlan.selection.madinahHotelId ?? "",
      String(journey.input.travelers.adults),
      String(journey.input.travelers.children),
      String(journey.input.travelers.infants),
      String(journey.input.travelers.rooms),
    ].join("|"));
    const draft = {
      id: `IUM-${journey.input.startDate.slice(0, 4)}-${fallbackToken}`,
      status: "PACKAGE_GENERATED",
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
      selectionDetails: {
        generatedAt: journey.generatedAt,
        pricingMode: journey.catalog.pricingMode,
        pricingNote: journey.catalog.pricingNote,
        flight: selectedFlight,
        makkahHotel: selectedMakkah,
        madinahHotel: selectedMadinah,
      },
    };

    setBookingPending(true);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, booking: draft }),
      });
      const data = await response.json() as { booking?: typeof draft; accessToken?: string };
      if (!response.ok || !data.booking || !data.accessToken) throw new Error("BOOKING_CREATE_FAILED");
      localStorage.setItem("iumrah.booking.v2", JSON.stringify({ id: data.booking.id, accessToken: data.accessToken, booking: data.booking }));
      localStorage.setItem("iumrah.booking.v1", JSON.stringify(data.booking));
    } catch {
      // Keep the booking journey usable if the database is temporarily unavailable.
      // The admin will only see server-persisted bookings.
      localStorage.removeItem("iumrah.booking.v2");
      localStorage.setItem("iumrah.booking.v1", JSON.stringify(draft));
    } finally {
      setBookingPending(false);
      router.push(`/${lang}/booking`);
    }
  }

  const previewLabels = [text.previewSolo, text.previewTwo, text.previewThree, text.previewFour];
  const currentSources = [...(selectedFlight?.evidence ?? []), ...(selectedMakkah?.evidence ?? []), ...(selectedMadinah?.evidence ?? [])];

  if (loading) return <GenerationScreen lang={lang} ready={ready} />;

  if (journey && selectedPlan && selection) {
    const resultCopy = resultExperience[lang];
    const activePrice = journey.plans[activePlan].perPilgrimUsd;
    const activeTotal = selectedPlan.totalUsd;
    const routeSummary = `${journey.route.originCode} → ${journey.route.outboundDestination} · ${journey.route.returnOrigin} → ${journey.route.originCode}`;

    return <main className="app-page builder-results-page result-v3-page">
      <header className="result-v3-header">
        <p className="eyebrow">{marketing.resultKicker}</p>
        <h1>{resultCopy.title}</h1>
        <p>{resultCopy.subtitle}</p>
      </header>

      <section className="result-v3-tripbar" aria-label={resultCopy.routeTitle}>
        <div className="result-v3-tripbar-route"><RouteIcon /><span><small>{copy.route}</small><strong>{routeSummary}</strong></span></div>
        <div><CalendarIcon /><span><small>{text.dates}</small><strong>{dateLabel}</strong></span></div>
        <div><PeopleIcon /><span><small>{text.pilgrims}</small><strong>{totalTravellers}</strong></span></div>
      </section>

      <section className="result-v3-level-section">
        <div className="result-v3-section-heading">
          <div><small>IUMRAH PACKAGES</small><h2>{resultCopy.chooseLevel}</h2></div>
          <p>{resultCopy.chooseLevelText}</p>
        </div>
        <div className="result-v3-plan-grid">
          {planIds.map((id) => <button key={id} type="button" className={activePlan === id ? "active" : ""} onClick={() => setActivePlan(id)}>
            <span className="result-v3-plan-top"><span>{planLabel(id, text)}</span>{id === "standard" ? <small>{resultCopy.balanced}</small> : null}</span>
            <strong>{money(journey.plans[id].perPilgrimUsd)}</strong>
            <em>{activePlan === id ? resultCopy.selected : resultCopy.perPerson}</em>
          </button>)}
        </div>
      </section>

      <div className="result-v3-layout">
        <div className="result-v3-main-column">
          <article className={`result-v3-product${recalculating ? " repricing" : ""}`}>
            <div className="result-v3-price-card">
              <div className="result-v3-price-copy">
                <p>{planLabel(activePlan, text)} · {resultCopy.priceNote}</p>
                <strong>{money(activePrice)}</strong>
                <span>{resultCopy.perPerson}</span>
              </div>
              <div className="result-v3-total-card">
                <small>{resultCopy.totalLabel}</small>
                <strong>{money(activeTotal)}</strong>
                <span>{resultCopy.tripTotal}</span>
              </div>
              <div className="result-v3-assurance-row">
                <span><SparkIcon />{resultCopy.assureEdit}</span>
                <span><CheckIcon />{resultCopy.assureIncluded}</span>
                <span><ShieldCheckIcon />{resultCopy.assureNoPayment}</span>
              </div>
              <button className="result-v3-price-cta" type="button" onClick={createBooking} disabled={bookingPending}>{resultCopy.continue}<ArrowRightIcon /></button>
            </div>

            <section className="result-v3-package-section">
              <div className="result-v3-section-heading compact">
                <div><small>YOUR JOURNEY</small><h2>{resultCopy.routeTitle}</h2></div>
                <p>{resultCopy.routeText}</p>
              </div>

              <div className="result-v3-choice-grid">
                <article className="result-v3-choice-card flight-card">
                  <div className="result-v3-choice-media flight-media">
                    {selectedFlight?.logoUrl ? <img src={selectedFlight.logoUrl} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <PlaneIcon />}
                  </div>
                  <div className="result-v3-choice-body"><small>{text.flight}</small><h3>{selectedFlight?.airline ?? "—"}</h3><p>{selectedFlight?.outboundOrigin} → {selectedFlight?.outboundDestination} · {selectedFlight?.returnOrigin} → {selectedFlight?.returnDestination}</p></div>
                  <button type="button" onClick={() => setOptionSheet("flight")}>{text.change}<ChevronIcon /></button>
                </article>

                <article className="result-v3-choice-card hotel-card">
                  <div className={`result-v3-choice-media hotel-media${selectedMakkah?.imageUrl ? " has-image" : ""}`}>
                    {selectedMakkah?.imageUrl ? <img src={selectedMakkah.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <BedIcon />}
                  </div>
                  <div className="result-v3-choice-body"><small>{text.makkah}</small><h3>{selectedMakkah?.name ?? "—"}</h3><p>{selectedMakkah?.stars}★{selectedMakkah?.distanceMeters ? ` · ${selectedMakkah.distanceMeters} m` : ""}</p></div>
                  <button type="button" onClick={() => setOptionSheet("makkah")}>{text.change}<ChevronIcon /></button>
                </article>

                {input.includeMadinah ? <article className="result-v3-choice-card hotel-card">
                  <div className={`result-v3-choice-media hotel-media madinah${selectedMadinah?.imageUrl ? " has-image" : ""}`}>
                    {selectedMadinah?.imageUrl ? <img src={selectedMadinah.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <BedIcon />}
                  </div>
                  <div className="result-v3-choice-body"><small>{text.madinah}</small><h3>{selectedMadinah?.name ?? "—"}</h3><p>{selectedMadinah?.stars}★{selectedMadinah?.distanceMeters ? ` · ${selectedMadinah.distanceMeters} m` : ""}</p></div>
                  <button type="button" onClick={() => setOptionSheet("madinah")}>{text.change}<ChevronIcon /></button>
                </article> : null}
              </div>

              <div className="result-v3-meta-grid">
                <div><span className="result-v3-meta-icon"><BedIcon /></span><small>{resultCopy.roomLabel}</small><strong>{selectedPlan.roomConfiguration.label}</strong></div>
                <div><span className="result-v3-meta-icon"><RouteIcon /></span><small>{resultCopy.transferLabel}</small><strong>{selectedPlan.vehicleConfiguration.vehicles} × {selectedPlan.vehicleConfiguration.type}</strong></div>
              </div>
            </section>

            <section className="result-v3-included">
              <div className="result-v3-section-heading compact">
                <div><small>INCLUDED</small><h2>{resultCopy.includedTitle}</h2></div>
                <p>{resultCopy.includedText}</p>
              </div>
              <ul>{selectedPlan.includedServices.map((service) => <li key={service}><span><CheckIcon /></span><strong>{serviceLabel(service, text)}</strong></li>)}</ul>
              <button className="result-v3-customize" type="button" onClick={() => setCustomizeOpen(true)}><SparkIcon /><span>{text.customize}</span><ChevronIcon /></button>
            </section>

            {recalculating ? <div className="reprice-mask"><span className="spinner" /><strong>{text.recalculating}</strong></div> : null}
          </article>

          {selectedPlan.partyPreviews.length ? <section className="result-v3-shared-card">
            <div className="result-v3-shared-copy"><small>IUMRAH SHARED COST</small><h2>{text.togetherTitle}</h2><p>{text.togetherText}</p></div>
            <div className="result-v3-party-grid">{selectedPlan.partyPreviews.map((preview, index) => <div key={preview.travellers} className={preview.travellers === totalTravellers ? "current" : ""}><small>{previewLabels[index]}</small><strong>{money(preview.perPilgrimUsd)}</strong><span>{text.perPilgrim}</span></div>)}</div>
            {selectedPlan.groupSavingsUsd > 0 ? <div className="result-v3-savings"><SparkIcon /><span><strong>{text.savingsPrefix} {money(selectedPlan.groupSavingsUsd)}</strong><small>{text.savingsSuffix}</small></span></div> : null}
            <button className="result-v3-add-person" type="button" disabled={recalculating} onClick={addPilgrim}><PeopleIcon />{text.addPilgrim}<ArrowRightIcon /></button>
          </section> : null}

          <section className="result-v3-care-card">
            <span className="result-v3-care-icon"><HeadsetIcon /></span>
            <div><small>IUMRAH CARE 24/7</small><h2>{resultCopy.careTitle}</h2><p>{resultCopy.careText}</p></div>
            <span className="result-v3-care-status"><i />{marketing.included}</span>
          </section>

          {currentSources.length ? <details className="result-v3-sources"><summary>{text.sources}</summary><div>{currentSources.slice(0, 8).map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer"><span>{source.title}</span><small>{text.verified}</small></a>)}</div></details> : null}
        </div>

        <aside className="result-v3-booking-column">
          <section className="result-v3-booking-card">
            <p className="eyebrow">{resultCopy.nextKicker}</p>
            <h2>{resultCopy.nextTitle}</h2>
            <p>{resultCopy.nextText}</p>
            <div className="result-v3-booking-price"><span><small>{resultCopy.totalLabel}</small><strong>{money(activeTotal)}</strong></span><em>{totalTravellers} · {text.pilgrims.toLowerCase()}</em></div>
            <button type="button" onClick={createBooking} disabled={bookingPending}>{resultCopy.continue}<ArrowRightIcon /></button>
            <small className="result-v3-no-payment"><ShieldCheckIcon />{resultCopy.noPayment}</small>
          </section>
        </aside>
      </div>

      <div className="result-v3-mobile-cta">
        <span><small>{resultCopy.totalLabel}</small><strong>{money(activeTotal)}</strong></span>
        <button type="button" onClick={createBooking} disabled={bookingPending}>{resultCopy.continue}<ArrowRightIcon /></button>
      </div>

      {optionSheet ? <PackageOptionSheet kind={optionSheet} journey={journey} selection={selection} quotes={optionSheet === "flight" ? selectedPlan.alternativeQuotes.flights : optionSheet === "makkah" ? selectedPlan.alternativeQuotes.makkahHotels : selectedPlan.alternativeQuotes.madinahHotels} text={text} busy={recalculating} onChoose={chooseOption} onClose={() => setOptionSheet(null)} /> : null}
      {customizeOpen ? <CustomizeTripSheet value={selectedPlan.customization} includeMadinah={input.includeMadinah} text={text} busy={recalculating} onApply={applyCustomization} onClose={() => setCustomizeOpen(false)} /> : null}
    </main>;
  }

  const originCode = input.originCode ?? origin?.iata ?? "TAS";
  const routeCode = input.includeMadinah ? (input.arrivalAirportCode === "MED" ? `${originCode} → MED → JED` : `${originCode} → JED → MED`) : `${originCode} → JED`;
  const valueTitle = totalTravellers <= 1 ? marketing.valueTitleOne : totalTravellers === 2 ? marketing.valueTitlePair : marketing.valueTitleGroup;
  const valueText = totalTravellers <= 1 ? marketing.valueTextOne : totalTravellers === 2 ? marketing.valueTextPair : marketing.valueTextGroup;

  return <main className="app-page package-builder-page">
    <header className="builder-focus-intro"><p className="eyebrow">{marketing.kicker}</p><h1>{copy.title}</h1><p>{copy.subtitle}</p></header>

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
        <div className="builder-control-block hotel-stars-control">
          <label>{copy.hotelStars}</label>
          <div className="hotel-star-picker" role="radiogroup" aria-label={copy.hotelStars}>
            {hotelStarOptions.map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={input.hotelPreference === value}
                className={input.hotelPreference === value ? "selected" : ""}
                onClick={() => setInput({ ...input, hotelPreference: value })}
              >
                {value}<span aria-hidden="true">★</span>
              </button>
            ))}
          </div>
        </div>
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
          <ReviewRow label={copy.hotelStars} value={`${input.hotelPreference}★`} />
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
            <span><BedIcon /><small>{planLabel(input.preferredPlan ?? "comfort", text)} · {input.hotelPreference}★</small></span>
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
