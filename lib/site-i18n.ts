import { localizeCopy } from "./web-locale-bridge";

export type LegacySiteLocale = "ru" | "en" | "uz" | "uz-Cyrl";
export type SiteLocale = LegacySiteLocale | "tr" | "id" | "ms";

export const SITE_LOCALES: Array<{ code: SiteLocale; short: string; label: string }> = [
  { code: "ru", short: "RU", label: "Русский" },
  { code: "en", short: "EN", label: "English" },
  { code: "uz", short: "UZ", label: "O‘zbekcha" },
  { code: "uz-Cyrl", short: "ЎЗ", label: "Ўзбекча" },
  { code: "tr", short: "TR", label: "Türkçe" },
  { code: "id", short: "ID", label: "Bahasa Indonesia" },
  { code: "ms", short: "MS", label: "Bahasa Melayu" },
];

type Translations = {
  nav: {
    home: string;
    flights: string;
    hotels: string;
    configurator: string;
    care: string;
    account: string;
    menuTitle: string;
    menuBody: string;
    localeTitle: string;
  };
  home: {
    heroEyebrow: string;
    heroTitle: string;
    heroTitleAccent: string;
    heroLead: string;
    primaryCta: string;
    secondaryCta: string;
    readyEyebrow: string;
    readyTitle: string;
    readyTitleBreak: string;
    readyBody: string;
    readyEmptyTitle: string;
    readyEmptyBody: string;
    openConfigurator: string;
    viewAllPackages: string;
    publishedCount: string;
    footnoteIndividual: string;
    footnoteDirect: string;
    footnoteHidden: string;
    directFlightsEyebrow: string;
    directFlightsTitle: string;
    directFlightsBody: string;
    closingEyebrow: string;
    closingTitle: string;
    closingTitleBreak: string;
    closingBody: string;
    closingCta: string;
    storyEyebrow: string;
    storyTitle: string;
    storyTitleBreak: string;
    storyBody: string;
    howEyebrow: string;
    howTitle: string;
    howTitleBreak: string;
    howBody: string;
    experienceEyebrow: string;
    experienceTitle: string;
    experienceTitleBreak: string;
    experienceBody: string;
    careEyebrow: string;
    careTitle: string;
    careTitleBreak: string;
    careBody: string;
    footerMissionA: string;
    footerMissionB: string;
    footerSince: string;
    footerBorn: string;
  };
  flights: {
    eyebrow: string;
    title: string;
    subtitle: string;
    autoOriginLabel: string;
    autoOriginHint: string;
    from: string;
    to: string;
    all: string;
    allOrigins: string;
    allDestinations: string;
    allPackages: string;
    openConfigurator: string;
    packageCount: string;
    publishedPackages: string;
    emptyTitle: string;
    emptyBody: string;
  };
  cards: {
    perPerson: string;
    forTwo: string;
    preCalculated: string;
    generated: string;
    generatedBy: string;
    makkahOnly: string;
    makkahMadinah: string;
    nights: string;
    days: string;
    packageLabel: string;
    personLabel: string;
    openPackage: string;
    calculatingPackage: string;
    hotelLineTitle: string;
  };
};

export const translations: Record<LegacySiteLocale, Translations> = {
  ru: {
    nav: {
      home: "Для паломников",
      flights: "Авиабилеты",
      hotels: "Отели",
      configurator: "Конфигуратор",
      care: "Iumrah Care",
      account: "Iumrah ID",
      menuTitle: "Навигация",
      menuBody: "Откройте разделы сайта и быстро перейдите к готовым пакетам или к конфигуратору.",
      localeTitle: "Локализация",
    },
    home: {
      heroEyebrow: "ИНДИВИДУАЛЬНАЯ УМРА · IUMRAH PROJECT",
      heroTitle: "Соберите свою Умру.",
      heroTitleAccent: "За 5 минут.",
      heroLead: "Индивидуальная поездка без группы и чужого расписания. Перелёт, отели, трансфер и поддержка — в одном понятном пакете.",
      primaryCta: "Собрать свою Умру",
      secondaryCta: "Посмотреть готовые даты",
      readyEyebrow: "ГОТОВЫЕ ДАТЫ · ПРЯМЫЕ РЕЙСЫ",
      readyTitle: "Выберите даты.",
      readyTitleBreak: "Пакет уже собран.",
      readyBody: "Прямые рейсы сразу собираются в готовые индивидуальные пакеты с отелями, сервисом и итоговой стоимостью поездки — без показа компонентных цен.",
      readyEmptyTitle: "Пакеты пересчитываются.",
      readyEmptyBody: "Можно сразу открыть конфигуратор — итоговая стоимость также рассчитывается сервером как единый пакет.",
      openConfigurator: "Открыть конфигуратор",
      viewAllPackages: "Посмотреть все авиабилеты",
      publishedCount: "рейсов",
      footnoteIndividual: "Индивидуальный пакет",
      footnoteDirect: "Только прямые рейсы",
      footnoteHidden: "Компонентные цены скрыты",
      directFlightsEyebrow: "ВАШ ПРИВАТНЫЙ МАРШРУТ",
      directFlightsTitle: "Мекка и Медина.",
      directFlightsBody: "Без группового графика. Без десятков отдельных бронирований.",
      closingEyebrow: "ВАША УМРА НАЧИНАЕТСЯ ЗДЕСЬ",
      closingTitle: "Соберите поездку",
      closingTitleBreak: "по-своему.",
      closingBody: "Приватно. Понятно. С поддержкой на каждом этапе.",
      closingCta: "Начать сборку",
      storyEyebrow: "ОДНА ПОЕЗДКА · ОДНА ПЛАТФОРМА",
      storyTitle: "Всё путешествие.",
      storyTitleBreak: "В одном месте.",
      storyBody: "Iumrah соединяет основные части поездки в один цифровой маршрут, чтобы вам не приходилось собирать Умру по десяткам сайтов и переписок.",
      howEyebrow: "КАК ЭТО РАБОТАЕТ",
      howTitle: "От идеи до маршрута.",
      howTitleBreak: "Без лишних шагов.",
      howBody: "Вместо заявки менеджеру — прозрачный процесс, который сразу показывает структуру вашей поездки.",
      experienceEyebrow: "ПРИВАТНАЯ УМРА",
      experienceTitle: "Не тур по чужому сценарию.",
      experienceTitleBreak: "Ваша поездка.",
      experienceBody: "Вы выбираете уровень проживания, темп, даты и дополнительные услуги. Iumrah собирает их в одну понятную систему.",
      careEyebrow: "IUMRAH CARE",
      careTitle: "Платформа заканчивает расчёт.",
      careTitleBreak: "Забота — нет.",
      careBody: "Когда поездка уже началась, Iumrah Care помогает с контекстом вашего маршрута и остаётся рядом на важных этапах.",
      footerMissionA: "Независимая платформа для Умры.",
      footerMissionB: "Создана для паломников.",
      footerSince: "С 2026 года",
      footerBorn: "Iumrah Project · Основан в Мекке",
    },
    flights: {
      eyebrow: "АВИАБИЛЕТЫ · ПРЯМЫЕ РЕЙСЫ",
      title: "Прямые рейсы для вашей Умры.",
      subtitle: "Выберите город вылета и направление. Iumrah соединяет доступные прямые рейсы с отелями и сервисом и показывает итоговую стоимость готового пакета.",
      autoOriginLabel: "Аэропорт вылета",
      autoOriginHint: "Определено автоматически",
      from: "Откуда",
      to: "Куда",
      all: "Все",
      allOrigins: "Все города",
      allDestinations: "Все направления",
      allPackages: "Все пакеты",
      openConfigurator: "Открыть конфигуратор",
      packageCount: "Пакетов",
      publishedPackages: "Подобранные прямые рейсы",
      emptyTitle: "Пакеты пока недоступны.",
      emptyBody: "Попробуйте изменить фильтр или откройте конфигуратор, чтобы собрать поездку вручную.",
    },
    cards: {
      perPerson: "пакет · 1 человек",
      forTwo: "пакет на двоих",
      preCalculated: "Предварительно рассчитано",
      generated: "Автоматически собрано в",
      generatedBy: "Iumrah Configurator",
      makkahOnly: "Только Мекка",
      makkahMadinah: "Мекка + Медина",
      nights: "ночей",
      days: "дней",
      packageLabel: "пакет",
      personLabel: "человек",
      openPackage: "Открыть пакет",
      calculatingPackage: "Считаем пакет",
      hotelLineTitle: "Отели",
    },
  },
  en: {
    nav: {
      home: "For pilgrims",
      flights: "Flights",
      hotels: "Hotels",
      configurator: "Configurator",
      care: "Iumrah Care",
      account: "Iumrah ID",
      menuTitle: "Navigation",
      menuBody: "Open the key areas of the website and jump straight to ready packages or the configurator.",
      localeTitle: "Language",
    },
    home: {
      heroEyebrow: "PRIVATE UMRAH · IUMRAH PROJECT",
      heroTitle: "Build your Umrah.",
      heroTitleAccent: "In 5 minutes.",
      heroLead: "A private Umrah journey without group schedules. Flights, hotels, transfers and support — inside one clear package.",
      primaryCta: "Build your Umrah",
      secondaryCta: "View ready dates",
      readyEyebrow: "READY DATES · DIRECT FLIGHTS",
      readyTitle: "Choose the dates.",
      readyTitleBreak: "The package is already built.",
      readyBody: "Direct flights are composed into ready private Umrah packages with hotels, service and one final trip price, without exposing component prices.",
      readyEmptyTitle: "Packages are being recalculated.",
      readyEmptyBody: "You can open the configurator right now — the final price is also calculated server-side as one package.",
      openConfigurator: "Open configurator",
      viewAllPackages: "View all flights",
      publishedCount: "flights",
      footnoteIndividual: "Private package",
      footnoteDirect: "Direct flights only",
      footnoteHidden: "Component prices are hidden",
      directFlightsEyebrow: "YOUR PRIVATE ROUTE",
      directFlightsTitle: "Makkah and Madinah.",
      directFlightsBody: "No group timetable. No dozens of separate bookings.",
      closingEyebrow: "YOUR UMRAH STARTS HERE",
      closingTitle: "Build the trip",
      closingTitleBreak: "your way.",
      closingBody: "Private. Clear. Supported at every step.",
      closingCta: "Start building",
      storyEyebrow: "ONE JOURNEY · ONE PLATFORM",
      storyTitle: "The whole journey.",
      storyTitleBreak: "In one place.",
      storyBody: "Iumrah connects the main parts of the journey into one digital flow so you do not have to build Umrah across dozens of sites and messages.",
      howEyebrow: "HOW IT WORKS",
      howTitle: "From idea to journey.",
      howTitleBreak: "Without extra steps.",
      howBody: "Instead of sending a request to a manager, you get a transparent process that shows your journey structure immediately.",
      experienceEyebrow: "PRIVATE UMRAH",
      experienceTitle: "Not a tour by someone else’s scenario.",
      experienceTitleBreak: "Your journey.",
      experienceBody: "You choose the stay level, pace, dates and extra services. Iumrah brings them together into one clear system.",
      careEyebrow: "IUMRAH CARE",
      careTitle: "The platform finishes the quote.",
      careTitleBreak: "The care does not.",
      careBody: "Once the journey starts, Iumrah Care stays close and helps with the context of your route.",
      footerMissionA: "Independent Umrah platform.",
      footerMissionB: "Built around the pilgrim.",
      footerSince: "Since 2026",
      footerBorn: "Iumrah Project · Born in Makkah",
    },
    flights: {
      eyebrow: "FLIGHTS · DIRECT ROUTES",
      title: "Direct flights for your Umrah.",
      subtitle: "Choose your departure city and destination. Iumrah combines available direct flights with hotels and service and shows one final package price.",
      autoOriginLabel: "Departure airport",
      autoOriginHint: "Auto-detected",
      from: "From",
      to: "To",
      all: "All",
      allOrigins: "All cities",
      allDestinations: "All destinations",
      allPackages: "All packages",
      openConfigurator: "Open configurator",
      packageCount: "Packages",
      publishedPackages: "Selected direct flights",
      emptyTitle: "No packages are available yet.",
      emptyBody: "Try another filter or open the configurator to build the journey manually.",
    },
    cards: {
      perPerson: "package · 1 pilgrim",
      forTwo: "package for two",
      preCalculated: "Pre-calculated",
      generated: "Automatically built in",
      generatedBy: "Iumrah Configurator",
      makkahOnly: "Makkah only",
      makkahMadinah: "Makkah + Madinah",
      nights: "nights",
      days: "days",
      packageLabel: "package",
      personLabel: "pilgrim",
      openPackage: "Open package",
      calculatingPackage: "Calculating package",
      hotelLineTitle: "Hotels",
    },
  },
  uz: {
    nav: {
      home: "Ziyoratchilar uchun",
      flights: "Aviachiptalar",
      hotels: "Mehmonxonalar",
      configurator: "Konfigurator",
      care: "Iumrah Care",
      account: "Iumrah ID",
      menuTitle: "Navigatsiya",
      menuBody: "Sayt bo‘limlarini oching va e’lon qilingan paketlar yoki konfiguratorga tez o‘ting.",
      localeTitle: "Til",
    },
    home: {
      heroEyebrow: "INDIVIDUAL UMRA · IUMRAH PROJECT",
      heroTitle: "Umrangizni yig‘ing.",
      heroTitleAccent: "5 daqiqada.",
      heroLead: "Guruhsiz va begona jadvalsiz individual safar. Parvoz, mehmonxona, transfer va yordam — barchasi bitta tushunarli paketda.",
      primaryCta: "Umrani yig‘ish",
      secondaryCta: "Tayyor sanalarni ko‘rish",
      readyEyebrow: "TAYYOR SANALAR · TO‘G‘RIDAN TO‘G‘RI REYSLAR",
      readyTitle: "Sanani tanlang.",
      readyTitleBreak: "Paket allaqachon tayyor.",
      readyBody: "To‘g‘ridan to‘g‘ri reyslar mehmonxona va xizmatlar bilan tayyor individual Umra paketlariga birlashtiriladi va faqat yakuniy safar narxi ko‘rsatiladi.",
      readyEmptyTitle: "Paketlar qayta hisoblanmoqda.",
      readyEmptyBody: "Hozirning o‘zida konfiguratorni ochishingiz mumkin — yakuniy narx ham serverda bitta paket sifatida hisoblanadi.",
      openConfigurator: "Konfiguratorni ochish",
      viewAllPackages: "Barcha aviachiptalarni ko‘rish",
      publishedCount: "reys",
      footnoteIndividual: "Individual paket",
      footnoteDirect: "Faqat to‘g‘ridan to‘g‘ri reyslar",
      footnoteHidden: "Komponent narxlari yashirilgan",
      directFlightsEyebrow: "SIZNING SHAXSIY YO‘NALISHINGIZ",
      directFlightsTitle: "Makka va Madina.",
      directFlightsBody: "Guruh jadvalisiz. O‘nlab alohida bronlarsiz.",
      closingEyebrow: "UMRANGIZ SHU YERDA BOSHLANADI",
      closingTitle: "Safarni yig‘ing",
      closingTitleBreak: "o‘zingizcha.",
      closingBody: "Shaxsiy. Tushunarli. Har bosqichda yordam bilan.",
      closingCta: "Boshlash",
      storyEyebrow: "BITTA SAFAR · BITTA PLATFORMA",
      storyTitle: "Butun safar.",
      storyTitleBreak: "Bir joyda.",
      storyBody: "Iumrah safarning asosiy qismlarini bitta raqamli marshrutga birlashtiradi, shunda Umrani o‘nlab saytlar va yozishmalarda yig‘ishga to‘g‘ri kelmaydi.",
      howEyebrow: "QANDAY ISHLAYDI",
      howTitle: "G‘oyadan marshrutgacha.",
      howTitleBreak: "Ortiqcha qadamlarsiz.",
      howBody: "Menejerga so‘rov o‘rniga safaringiz tuzilmasini darhol ko‘rsatadigan shaffof jarayon.",
      experienceEyebrow: "SHAXSIY UMRA",
      experienceTitle: "Boshqaning ssenariysi bo‘yicha tur emas.",
      experienceTitleBreak: "Sizning safaringiz.",
      experienceBody: "Yashash darajasi, sur’at, sanalar va qo‘shimcha xizmatlarni siz tanlaysiz. Iumrah bularni yagona tizimga birlashtiradi.",
      careEyebrow: "IUMRAH CARE",
      careTitle: "Platforma hisob-kitobni tugatadi.",
      careTitleBreak: "G‘amxo‘rlik esa yo‘q.",
      careBody: "Safar boshlanganidan keyin Iumrah Care marshrutingiz kontekstini bilgan holda yordam beradi.",
      footerMissionA: "Mustaqil Umra platformasi.",
      footerMissionB: "Ziyoratchi uchun yaratilgan.",
      footerSince: "2026-yildan",
      footerBorn: "Iumrah Project · Makkada asos solingan",
    },
    flights: {
      eyebrow: "AVIACHIPTALAR · TO‘G‘RIDAN TO‘G‘RI REYSLAR",
      title: "Umrangiz uchun to‘g‘ridan to‘g‘ri reyslar.",
      subtitle: "Jo‘nash shahri va yo‘nalishni tanlang. Iumrah mavjud to‘g‘ridan to‘g‘ri reyslarni mehmonxona va xizmatlar bilan birlashtirib, paketning yakuniy narxini ko‘rsatadi.",
      autoOriginLabel: "Jo‘nash aeroporti",
      autoOriginHint: "Avtomatik aniqlandi",
      from: "Qayerdan",
      to: "Qayerga",
      all: "Barchasi",
      allOrigins: "Barcha shaharlar",
      allDestinations: "Barcha yo‘nalishlar",
      allPackages: "Barcha paketlar",
      openConfigurator: "Konfiguratorni ochish",
      packageCount: "Paketlar",
      publishedPackages: "Tanlangan to‘g‘ridan to‘g‘ri reyslar",
      emptyTitle: "Hozircha paketlar yo‘q.",
      emptyBody: "Filtrni o‘zgartirib ko‘ring yoki safarni qo‘lda yig‘ish uchun konfiguratorni oching.",
    },
    cards: {
      perPerson: "paket · 1 ziyoratchi",
      forTwo: "ikki kishi uchun paket",
      preCalculated: "Oldindan hisoblangan",
      generated: "Avtomatik yig‘ildi —",
      generatedBy: "Iumrah Configurator",
      makkahOnly: "Faqat Makka",
      makkahMadinah: "Makka + Madina",
      nights: "kecha",
      days: "kun",
      packageLabel: "paket",
      personLabel: "ziyoratchi",
      openPackage: "Paketni ochish",
      calculatingPackage: "Paket hisoblanmoqda",
      hotelLineTitle: "Mehmonxonalar",
    },
  },
  "uz-Cyrl": {
    nav: {
      home: "Зиёратчилар учун",
      flights: "Авиачипталар",
      hotels: "Меҳмонхоналар",
      configurator: "Сафарни тузиш",
      care: "Iumrah Care",
      account: "Iumrah ID",
      menuTitle: "Сайт бўлимлари",
      menuBody: "Сайт бўлимларини очинг ва эълон қилинган пакетлар ёки конфигураторга тез ўтинг.",
      localeTitle: "Тил",
    },
    home: {
      heroEyebrow: "ИНДИВИДУАЛ УМРА · IUMRAH PROJECT",
      heroTitle: "Умрангизни йиғинг.",
      heroTitleAccent: "5 дақиқада.",
      heroLead: "Гуруҳсиз ва бегона жадвалсиз индивидуал сафар. Парвоз, меҳмонхона, трансфер ва ёрдам — барчаси битта тушунарли пакетда.",
      primaryCta: "Умрани йиғиш",
      secondaryCta: "Тайёр саналари кўриш",
      readyEyebrow: "ТАЙЁР САНАЛАР · ТЎҒРИДАН ТЎҒРИ РЕЙСЛАР",
      readyTitle: "Санани танланг.",
      readyTitleBreak: "Пакет аллақачон тайёр.",
      readyBody: "Тўғридан тўғри рейслар меҳмонхона ва хизматлар билан тайёр индивидуал Умра пакетларига бирлаштирилади ва фақат якуний сафар нархи кўрсатилади.",
      readyEmptyTitle: "Пакетлар қайта ҳисобланмоқда.",
      readyEmptyBody: "Ҳозирнинг ўзида конфигураторни очишингиз мумкин — якуний нарх ҳам серверда битта пакет сифатида ҳисобланади.",
      openConfigurator: "Конфигураторни очиш",
      viewAllPackages: "Барча авиачипталарни кўриш",
      publishedCount: "рейс",
      footnoteIndividual: "Индивидуал пакет",
      footnoteDirect: "Фақат тўғридан тўғри рейслар",
      footnoteHidden: "Компонент нархлари яширилган",
      directFlightsEyebrow: "СИЗНИНГ ШАХСИЙ ЙЎНАЛИШИНГИЗ",
      directFlightsTitle: "Макка ва Мадина.",
      directFlightsBody: "Гуруҳ жадвалисиз. Ўнлаб алоҳида бронларсиз.",
      closingEyebrow: "УМРАНГИЗ ШУ ЕРДА БОШЛАНАДИ",
      closingTitle: "Сафарни йиғинг",
      closingTitleBreak: "ўзингизча.",
      closingBody: "Шахсий. Тушунарли. Ҳар босқичда ёрдам билан.",
      closingCta: "Бошлаш",
      storyEyebrow: "БИТТА САФАР · БИТТА ПЛАТФОРМА",
      storyTitle: "Бутун сафар.",
      storyTitleBreak: "Бир жойда.",
      storyBody: "Iumrah сафарнинг асосий қисмларини битта рақамли маршрутга бирлаштиради, шунда Умрани ўнлаб сайтлар ва ёзишмаларда йиғишга тўғри келмайди.",
      howEyebrow: "ҚАНДАЙ ИШЛАЙДИ",
      howTitle: "Ғоядан маршрутгача.",
      howTitleBreak: "Ортиқча қадамларсиз.",
      howBody: "Менежерга сўров ўрнига сафариңиз тузилмасини дарҳол кўрсатадиган шаффоф жараён.",
      experienceEyebrow: "ШАХСИЙ УМРА",
      experienceTitle: "Бошқанинг сценарийси бўйича тур эмас.",
      experienceTitleBreak: "Сизнинг сафариңиз.",
      experienceBody: "Яшаш даражаси, суръат, саналар ва қўшимча хизматларни сиз танлайсиз. Iumrah буларни ягона тизимга бирлаштиради.",
      careEyebrow: "IUMRAH CARE",
      careTitle: "Платформа ҳисоб-китобни тугатади.",
      careTitleBreak: "Ғамхўрлик эса йўқ.",
      careBody: "Сафар бошланганидан кейин Iumrah Care маршрутиңиз контекстини билган ҳолда ёрдам беради.",
      footerMissionA: "Мустақил Умра платформаси.",
      footerMissionB: "Зиёратчи учун яратилган.",
      footerSince: "2026 йилдан",
      footerBorn: "Iumrah Project · Маккада асос солинган",
    },
    flights: {
      eyebrow: "АВИАЧИПТАЛАР · ТЎҒРИДАН ТЎҒРИ РЕЙСЛАР",
      title: "Умрангиз учун тўғридан тўғри рейслар.",
      subtitle: "Жўнаш шаҳри ва йўналишни танланг. Iumrah мавжуд тўғридан тўғри рейсларни меҳмонхона ва хизматлар билан бирлаштириб, пакетнинг якуний нархини кўрсатади.",
      autoOriginLabel: "Жўнаш аэропорти",
      autoOriginHint: "Автоматик аниқланди",
      from: "Қаердан",
      to: "Қаерга",
      all: "Барчаси",
      allOrigins: "Барча шаҳарлар",
      allDestinations: "Барча йўналишлар",
      allPackages: "Барча пакетлар",
      openConfigurator: "Конфигураторни очиш",
      packageCount: "Пакетлар",
      publishedPackages: "Танланган тўғридан тўғри рейслар",
      emptyTitle: "Ҳозирча пакетлар йўқ.",
      emptyBody: "Фильтрни ўзгартириб кўринг ёки сафарни қўлда йиғиш учун конфигураторни очинг.",
    },
    cards: {
      perPerson: "пакет · 1 зиёратчи",
      forTwo: "икки киши учун пакет",
      preCalculated: "Олдиндан ҳисобланган",
      generated: "Автоматик йиғилди —",
      generatedBy: "Iumrah Configurator",
      makkahOnly: "Фақат Макка",
      makkahMadinah: "Макка + Мадина",
      nights: "кеча",
      days: "кун",
      packageLabel: "пакет",
      personLabel: "зиёратчи",
      openPackage: "Пакетни очиш",
      calculatingPackage: "Пакет ҳисобланмоқда",
      hotelLineTitle: "Меҳмонхоналар",
    },
  },
};

export function getDictionary(locale: SiteLocale) {
  return localizeCopy(translations, locale, "site");
}
