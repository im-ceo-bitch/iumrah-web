export const supportedLanguages = ["ru", "uz", "uz-cyrl", "en"] as const;

export type Language = (typeof supportedLanguages)[number];

export const defaultLanguage: Language = "ru";

export const languageNames: Record<Language, string> = {
  ru: "RU",
  uz: "UZ",
  "uz-cyrl": "ЎЗ",
  en: "EN",
};

export function isLanguage(value: string): value is Language {
  return supportedLanguages.includes(value as Language);
}

export type Dictionary = {
  nav: {
    build: string;
    how: string;
    packages: string;
    care: string;
    language: string;
    appearance: string;
    light: string;
    dark: string;
    system: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    note: string;
  };
  form: {
    title: string;
    from: string;
    fromPlaceholder: string;
    dates: string;
    pilgrims: string;
    rooms: string;
    hotel: string;
    hotelAny: string;
    hotel4: string;
    hotel5: string;
    build: string;
    searching: string;
    error: string;
    errorBilling: string;
    errorAuth: string;
    errorRate: string;
    errorTimeout: string;
    errorEvidence: string;
  };
  picker: {
    datesTitle: string;
    datesHint: string;
    exactDates: string;
    flexible: string;
    plusMinusOne: string;
    plusMinusTwo: string;
    applyDates: string;
    travelersTitle: string;
    adults: string;
    adultsHint: string;
    children: string;
    childrenHint: string;
    infants: string;
    infantsHint: string;
    rooms: string;
    roomsHint: string;
    done: string;
    reset: string;
    selectedDates: string;
    selectDates: string;
    travelers: string;
    room: string;
  };
  result: {
    eyebrow: string;
    title: string;
    subtitle: string;
    perPilgrim: string;
    total: string;
    recommended: string;
    select: string;
    selected: string;
    flight: string;
    makkah: string;
    madinah: string;
    transfer: string;
    guide: string;
    voice: string;
    esim: string;
    care: string;
    change: string;
    direct: string;
    oneStop: string;
    nights: string;
    fromHaram: string;
    fromNabawi: string;
    currentFound: string;
    sources: string;
  };
  plans: {
    economy: string;
    economyText: string;
    comfort: string;
    comfortText: string;
    signature: string;
    signatureText: string;
  };
  customize: {
    flightTitle: string;
    makkahTitle: string;
    madinahTitle: string;
    included: string;
    save: string;
    add: string;
    close: string;
  };
  story: {
    eyebrow: string;
    title: string;
    text: string;
    chip1: string;
    chip2: string;
    chip3: string;
  };
  care: {
    eyebrow: string;
    title: string;
    text: string;
    badge: string;
  };
  trust: {
    eyebrow: string;
    title: string;
    text: string;
  };
  footer: {
    line: string;
  };
};

const dictionaries: Record<Language, Dictionary> = {
  ru: {
    nav: {
      build: "Собрать Умру",
      how: "Как это работает",
      packages: "Пакеты",
      care: "iumrah Care",
      language: "Язык",
      appearance: "Тема",
      light: "Светлая",
      dark: "Тёмная",
      system: "Система",
    },
    hero: {
      eyebrow: "ПЕРСОНАЛЬНАЯ УМРА",
      title: "Умра, собранная под вас.",
      subtitle:
        "Укажите маршрут, даты и количество паломников. iumrah собирает перелёт, гостиницы и сервисы в один понятный пакет.",
      note: "Без группового шаблона. Вы выбираете свой маршрут и уровень комфорта.",
    },
    form: {
      title: "Собрать мою Умру",
      from: "Откуда",
      fromPlaceholder: "Ташкент",
      dates: "Даты",
      pilgrims: "Паломники",
      rooms: "Комнаты",
      hotel: "Отель",
      hotelAny: "Любой",
      hotel4: "4★ и выше",
      hotel5: "5★",
      build: "Собрать мою Умру",
      searching: "Ищем актуальные рейсы и отели…",
      error: "Не удалось выполнить поиск. Попробуйте ещё раз.",
      errorBilling: "Для поиска актуальных цен нужно включить billing для Gemini API.",
      errorAuth: "Gemini API key не принят. Проверьте ключ в Cloudflare.",
      errorRate: "Поиск временно перегружен. Попробуйте через минуту.",
      errorTimeout: "Поиск занял слишком много времени. Попробуйте ещё раз.",
      errorEvidence: "Не нашли достаточно подтверждённых цен на эти даты. Попробуйте другие даты.",
    },
    picker: {
      datesTitle: "Когда?",
      datesHint: "Выберите даты поездки",
      exactDates: "Точные даты",
      flexible: "Гибко",
      plusMinusOne: "± 1 день",
      plusMinusTwo: "± 2 дня",
      applyDates: "Готово",
      travelersTitle: "Кто едет?",
      adults: "Взрослые",
      adultsHint: "От 13 лет",
      children: "Дети",
      childrenHint: "Возраст от 2 до 12",
      infants: "Младенцы",
      infantsHint: "Младше 2 лет",
      rooms: "Комнаты",
      roomsHint: "Для размещения в отелях",
      done: "Готово",
      reset: "Сбросить",
      selectedDates: "Выбранные даты",
      selectDates: "Указать даты",
      travelers: "паломников",
      room: "комн.",
    },
    result: {
      eyebrow: "ВАША УМРА",
      title: "Три варианта. Один маршрут.",
      subtitle: "Меняйте рейс или отель — стоимость пакета пересчитается сразу.",
      perPilgrim: "/ паломник",
      total: "Итого за поездку",
      recommended: "Рекомендуем",
      select: "Выбрать пакет",
      selected: "Выбран",
      flight: "Перелёт",
      makkah: "Мекка",
      madinah: "Медина",
      transfer: "Трансферы",
      guide: "Гид",
      voice: "Voice Guide",
      esim: "eSIM",
      care: "iumrah Care",
      change: "Изменить",
      direct: "Прямой",
      oneStop: "1 пересадка",
      nights: "ночей",
      fromHaram: "от Харама",
      fromNabawi: "от Набави",
      currentFound: "Актуальная цена найдена iumrah",
      sources: "источников",
    },
    plans: {
      economy: "Economy",
      economyText: "Минимальная цена без потери базового качества.",
      comfort: "Comfort",
      comfortText: "Лучший баланс рейса, расположения и стоимости.",
      signature: "Signature",
      signatureText: "Ближе, спокойнее и с лучшим travel experience.",
    },
    customize: {
      flightTitle: "Выберите рейс",
      makkahTitle: "Отель в Мекке",
      madinahTitle: "Отель в Медине",
      included: "Включено",
      save: "Экономия",
      add: "Доплата",
      close: "Готово",
    },
    story: {
      eyebrow: "ОДИН ПАКЕТ · ОДНА ЛОГИКА",
      title: "Не собирайте поездку по десяти вкладкам.",
      text:
        "iumrah объединяет перелёт, Мекку, Медину, трансферы и поддержку в одну поездку — с одной итоговой ценой.",
      chip1: "Перелёт",
      chip2: "Мекка + Медина",
      chip3: "Care до возвращения",
    },
    care: {
      eyebrow: "IUMRAH CARE",
      title: "Поддержка остаётся с вами в поездке.",
      text:
        "Документы, трансферы, вопросы по маршруту и помощь команды — в одном Journey, когда мы подключим operational layer.",
      badge: "24/7 experience",
    },
    trust: {
      eyebrow: "СОЗДАНО ДЛЯ САМОСТОЯТЕЛЬНОЙ УМРЫ",
      title: "Вы контролируете поездку. iumrah собирает сложное.",
      text:
        "Итоговая доступность и стоимость выбранных компонентов проверяются перед подтверждением.",
    },
    footer: { line: "Personal Umrah package platform" },
  },
  uz: {
    nav: {
      build: "Umrani tuzish",
      how: "Qanday ishlaydi",
      packages: "Paketlar",
      care: "iumrah Care",
      language: "Til",
      appearance: "Mavzu",
      light: "Yorug‘",
      dark: "Qorong‘i",
      system: "Tizim",
    },
    hero: {
      eyebrow: "SHAXSIY UMRA",
      title: "Siz uchun tuzilgan Umra.",
      subtitle:
        "Yo‘nalish, sanalar va ziyoratchilar sonini kiriting. iumrah parvoz, mehmonxona va xizmatlarni bitta tushunarli paketga jamlaydi.",
      note: "Guruh shablonisiz. Yo‘nalish va qulaylik darajasini o‘zingiz tanlaysiz.",
    },
    form: {
      title: "Umramni tuzish",
      from: "Qayerdan",
      fromPlaceholder: "Toshkent",
      dates: "Sanalar",
      pilgrims: "Ziyoratchilar",
      rooms: "Xonalar",
      hotel: "Mehmonxona",
      hotelAny: "Istalgan",
      hotel4: "4★ va yuqori",
      hotel5: "5★",
      build: "Umramni tuzish",
      searching: "Joriy parvozlar va mehmonxonalar izlanmoqda…",
      error: "Qidiruvni bajarib bo‘lmadi. Qayta urinib ko‘ring.",
      errorBilling: "Joriy narxlarni qidirish uchun Gemini API billing-ni yoqing.",
      errorAuth: "Gemini API kaliti qabul qilinmadi. Cloudflare’dagi kalitni tekshiring.",
      errorRate: "Qidiruv vaqtincha band. Bir daqiqadan so‘ng urinib ko‘ring.",
      errorTimeout: "Qidiruv juda uzoq davom etdi. Qayta urinib ko‘ring.",
      errorEvidence: "Bu sanalar uchun yetarli tasdiqlangan narx topilmadi. Boshqa sanalarni sinab ko‘ring.",
    },
    picker: {
      datesTitle: "Qachon?",
      datesHint: "Safar sanalarini tanlang",
      exactDates: "Aniq sanalar",
      flexible: "Moslashuvchan",
      plusMinusOne: "± 1 kun",
      plusMinusTwo: "± 2 kun",
      applyDates: "Tayyor",
      travelersTitle: "Kim boradi?",
      adults: "Kattalar",
      adultsHint: "13 yoshdan",
      children: "Bolalar",
      childrenHint: "2 yoshdan 12 yoshgacha",
      infants: "Chaqaloqlar",
      infantsHint: "2 yoshgacha",
      rooms: "Xonalar",
      roomsHint: "Mehmonxonada joylashish uchun",
      done: "Tayyor",
      reset: "Tozalash",
      selectedDates: "Tanlangan sanalar",
      selectDates: "Sanalarni tanlash",
      travelers: "ziyoratchi",
      room: "xona",
    },
    result: {
      eyebrow: "SIZNING UMRANGIZ",
      title: "Uch variant. Bitta yo‘nalish.",
      subtitle: "Parvoz yoki mehmonxonani almashtiring — paket narxi darhol o‘zgaradi.",
      perPilgrim: "/ ziyoratchi",
      total: "Safar jami",
      recommended: "Tavsiya",
      select: "Paketni tanlash",
      selected: "Tanlangan",
      flight: "Parvoz",
      makkah: "Makka",
      madinah: "Madina",
      transfer: "Transferlar",
      guide: "Gid",
      voice: "Voice Guide",
      esim: "eSIM",
      care: "iumrah Care",
      change: "Almashtirish",
      direct: "To‘g‘ridan-to‘g‘ri",
      oneStop: "1 ta to‘xtash",
      nights: "kecha",
      fromHaram: "Haramdan",
      fromNabawi: "Nabaviydan",
      currentFound: "Joriy narx iumrah tomonidan topildi",
      sources: "manba",
    },
    plans: {
      economy: "Economy",
      economyText: "Asosiy sifatni saqlagan holda eng past narx.",
      comfort: "Comfort",
      comfortText: "Parvoz, joylashuv va narxning eng yaxshi muvozanati.",
      signature: "Signature",
      signatureText: "Yaqinroq, tinchroq va yaxshiroq travel experience.",
    },
    customize: {
      flightTitle: "Parvozni tanlang",
      makkahTitle: "Makkadagi mehmonxona",
      madinahTitle: "Madinadagi mehmonxona",
      included: "Kiritilgan",
      save: "Tejash",
      add: "Qo‘shimcha",
      close: "Tayyor",
    },
    story: {
      eyebrow: "BITTA PAKET · BITTA MANTIQ",
      title: "Safarni o‘nta oynada yig‘mang.",
      text:
        "iumrah parvoz, Makka, Madina, transfer va yordamni bitta safarga — bitta yakuniy narx bilan birlashtiradi.",
      chip1: "Parvoz",
      chip2: "Makka + Madina",
      chip3: "Qaytgunga qadar Care",
    },
    care: {
      eyebrow: "IUMRAH CARE",
      title: "Safarda ham yordam siz bilan qoladi.",
      text:
        "Hujjatlar, transferlar, yo‘nalish savollari va jamoa yordami — operational layer qo‘shilganda bitta Journey ichida.",
      badge: "24/7 experience",
    },
    trust: {
      eyebrow: "MUSTAQIL UMRA UCHUN YARATILGAN",
      title: "Safarni siz boshqarasiz. Murakkab qismini iumrah yig‘adi.",
      text:
        "Tanlangan komponentlarning yakuniy mavjudligi va narxi tasdiqlashdan oldin tekshiriladi.",
    },
    footer: { line: "Personal Umrah package platform" },
  },
  "uz-cyrl": {
    nav: {
      build: "Умрани тузиш",
      how: "Қандай ишлайди",
      packages: "Пакетлар",
      care: "iumrah Care",
      language: "Тил",
      appearance: "Мавзу",
      light: "Ёруғ",
      dark: "Қоронғи",
      system: "Тизим",
    },
    hero: {
      eyebrow: "ШАХСИЙ УМРА",
      title: "Сиз учун тузилган Умра.",
      subtitle:
        "Йўналиш, саналар ва зиёратчилар сонини киритинг. iumrah парвоз, меҳмонхона ва хизматларни битта тушунарли пакетга жамлайди.",
      note: "Гуруҳ шаблонисиз. Йўналиш ва қулайлик даражасини ўзингиз танлайсиз.",
    },
    form: {
      title: "Умрамни тузиш",
      from: "Қаердан",
      fromPlaceholder: "Тошкент",
      dates: "Саналар",
      pilgrims: "Зиёратчилар",
      rooms: "Хоналар",
      hotel: "Меҳмонхона",
      hotelAny: "Исталган",
      hotel4: "4★ ва юқори",
      hotel5: "5★",
      build: "Умрамни тузиш",
      searching: "Жорий парвозлар ва меҳмонхоналар изланмоқда…",
      error: "Қидирувни бажариб бўлмади. Қайта уриниб кўринг.",
      errorBilling: "Жорий нархларни қидириш учун Gemini API billing-ни ёқинг.",
      errorAuth: "Gemini API калити қабул қилинмади. Cloudflare’даги калитни текширинг.",
      errorRate: "Қидирув вақтинча банд. Бир дақиқадан сўнг уриниб кўринг.",
      errorTimeout: "Қидирув жуда узоқ давом этди. Қайта уриниб кўринг.",
      errorEvidence: "Бу саналар учун етарли тасдиқланган нарх топилмади. Бошқа саналарни синаб кўринг.",
    },
    picker: {
      datesTitle: "Қачон?",
      datesHint: "Сафар саналарини танланг",
      exactDates: "Аниқ саналар",
      flexible: "Мослашувчан",
      plusMinusOne: "± 1 кун",
      plusMinusTwo: "± 2 кун",
      applyDates: "Тайёр",
      travelersTitle: "Ким боради?",
      adults: "Катталар",
      adultsHint: "13 ёшдан",
      children: "Болалар",
      childrenHint: "2 ёшдан 12 ёшгача",
      infants: "Чақалоқлар",
      infantsHint: "2 ёшгача",
      rooms: "Хоналар",
      roomsHint: "Меҳмонхонада жойлашиш учун",
      done: "Тайёр",
      reset: "Тозалаш",
      selectedDates: "Танланган саналар",
      selectDates: "Саналарни танлаш",
      travelers: "зиёратчи",
      room: "хона",
    },
    result: {
      eyebrow: "СИЗНИНГ УМРАНГИЗ",
      title: "Уч вариант. Битта йўналиш.",
      subtitle: "Парвоз ёки меҳмонхонани алмаштиринг — пакет нархи дарҳол ўзгаради.",
      perPilgrim: "/ зиёратчи",
      total: "Сафар жами",
      recommended: "Тавсия",
      select: "Пакетни танлаш",
      selected: "Танланган",
      flight: "Парвоз",
      makkah: "Макка",
      madinah: "Мадина",
      transfer: "Трансферлар",
      guide: "Гид",
      voice: "Voice Guide",
      esim: "eSIM",
      care: "iumrah Care",
      change: "Алмаштириш",
      direct: "Тўғридан-тўғри",
      oneStop: "1 та тўхташ",
      nights: "кеча",
      fromHaram: "Ҳарамдан",
      fromNabawi: "Набавийдан",
      currentFound: "Жорий нарх iumrah томонидан топилди",
      sources: "манба",
    },
    plans: {
      economy: "Economy",
      economyText: "Асосий сифатни сақлаган ҳолда энг паст нарх.",
      comfort: "Comfort",
      comfortText: "Парвоз, жойлашув ва нархнинг энг яхши мувозанати.",
      signature: "Signature",
      signatureText: "Яқинроқ, тинчроқ ва яхшироқ travel experience.",
    },
    customize: {
      flightTitle: "Парвозни танланг",
      makkahTitle: "Маккадаги меҳмонхона",
      madinahTitle: "Мадинадаги меҳмонхона",
      included: "Киритилган",
      save: "Тежаш",
      add: "Қўшимча",
      close: "Тайёр",
    },
    story: {
      eyebrow: "БИТТА ПАКЕТ · БИТТА МАНТИҚ",
      title: "Сафарни ўнта ойнада йиғманг.",
      text:
        "iumrah парвоз, Макка, Мадина, трансфер ва ёрдамни битта сафарга — битта якуний нарх билан бирлаштиради.",
      chip1: "Парвоз",
      chip2: "Макка + Мадина",
      chip3: "Қайтгунга қадар Care",
    },
    care: {
      eyebrow: "IUMRAH CARE",
      title: "Сафарда ҳам ёрдам сиз билан қолади.",
      text:
        "Ҳужжатлар, трансферлар, йўналиш саволлари ва жамоа ёрдами — operational layer қўшилганда битта Journey ичида.",
      badge: "24/7 experience",
    },
    trust: {
      eyebrow: "МУСТАҚИЛ УМРА УЧУН ЯРАТИЛГАН",
      title: "Сафарни сиз бошқарасиз. Мураккаб қисмини iumrah йиғади.",
      text:
        "Танланган компонентларнинг якуний мавжудлиги ва нархи тасдиқлашдан олдин текширилади.",
    },
    footer: { line: "Personal Umrah package platform" },
  },
  en: {
    nav: {
      build: "Build your Umrah",
      how: "How it works",
      packages: "Packages",
      care: "iumrah Care",
      language: "Language",
      appearance: "Appearance",
      light: "Light",
      dark: "Dark",
      system: "System",
    },
    hero: {
      eyebrow: "PERSONAL UMRAH",
      title: "Umrah, built around you.",
      subtitle:
        "Choose your origin, dates and pilgrims. iumrah brings flights, hotels and services into one clear package.",
      note: "No group template. You choose the route and comfort level.",
    },
    form: {
      title: "Build my Umrah",
      from: "From",
      fromPlaceholder: "Tashkent",
      dates: "Dates",
      pilgrims: "Pilgrims",
      rooms: "Rooms",
      hotel: "Hotel",
      hotelAny: "Any",
      hotel4: "4★ and above",
      hotel5: "5★",
      build: "Build my Umrah",
      searching: "Searching current flights and hotels…",
      error: "We couldn’t complete the search. Please try again.",
      errorBilling: "Enable billing for the Gemini API to search current public prices.",
      errorAuth: "The Gemini API key was not accepted. Check the Cloudflare secret.",
      errorRate: "Search is temporarily busy. Try again in a minute.",
      errorTimeout: "The search took too long. Please try again.",
      errorEvidence: "We couldn’t find enough verified prices for these dates. Try different dates.",
    },
    picker: {
      datesTitle: "When?",
      datesHint: "Choose your travel dates",
      exactDates: "Exact dates",
      flexible: "Flexible",
      plusMinusOne: "± 1 day",
      plusMinusTwo: "± 2 days",
      applyDates: "Done",
      travelersTitle: "Who is going?",
      adults: "Adults",
      adultsHint: "Age 13+",
      children: "Children",
      childrenHint: "Ages 2 to 12",
      infants: "Infants",
      infantsHint: "Under 2",
      rooms: "Rooms",
      roomsHint: "For hotel accommodation",
      done: "Done",
      reset: "Reset",
      selectedDates: "Selected dates",
      selectDates: "Choose dates",
      travelers: "pilgrims",
      room: "rooms",
    },
    result: {
      eyebrow: "YOUR UMRAH",
      title: "Three options. One journey.",
      subtitle: "Change a flight or hotel and the package price updates instantly.",
      perPilgrim: "/ pilgrim",
      total: "Trip total",
      recommended: "Recommended",
      select: "Choose package",
      selected: "Selected",
      flight: "Flight",
      makkah: "Makkah",
      madinah: "Madinah",
      transfer: "Transfers",
      guide: "Guide",
      voice: "Voice Guide",
      esim: "eSIM",
      care: "iumrah Care",
      change: "Change",
      direct: "Direct",
      oneStop: "1 stop",
      nights: "nights",
      fromHaram: "from Haram",
      fromNabawi: "from Nabawi",
      currentFound: "Current price found by iumrah",
      sources: "sources",
    },
    plans: {
      economy: "Economy",
      economyText: "The lowest price without losing essential quality.",
      comfort: "Comfort",
      comfortText: "The best balance of flight, location and price.",
      signature: "Signature",
      signatureText: "Closer, calmer and a more refined travel experience.",
    },
    customize: {
      flightTitle: "Choose a flight",
      makkahTitle: "Makkah hotel",
      madinahTitle: "Madinah hotel",
      included: "Included",
      save: "Save",
      add: "Add",
      close: "Done",
    },
    story: {
      eyebrow: "ONE PACKAGE · ONE LOGIC",
      title: "Stop building one journey across ten tabs.",
      text:
        "iumrah combines the flight, Makkah, Madinah, transfers and support into one journey with one final price.",
      chip1: "Flight",
      chip2: "Makkah + Madinah",
      chip3: "Care until return",
    },
    care: {
      eyebrow: "IUMRAH CARE",
      title: "Support stays with you through the journey.",
      text:
        "Documents, transfers, route questions and team support will live inside one Journey when the operational layer is connected.",
      badge: "24/7 experience",
    },
    trust: {
      eyebrow: "BUILT FOR INDEPENDENT UMRAH",
      title: "You control the journey. iumrah assembles the complexity.",
      text:
        "Final availability and price for selected components are verified before confirmation.",
    },
    footer: { line: "Personal Umrah package platform" },
  },
};

export function getDictionary(lang: Language): Dictionary {
  return dictionaries[lang];
}
