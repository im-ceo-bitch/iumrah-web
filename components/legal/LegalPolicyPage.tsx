"use client";

import { localizeCopy } from "@/lib/web-locale-bridge";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { LegacySiteLocale, SiteLocale } from "@/lib/site-i18n";
import { PublicSegmentedNav } from "@/components/platform/PublicSegmentedNav";
import styles from "./LegalPolicyPage.module.css";

type PolicyKind = "privacy" | "refund" | "terms";
type Language = LegacySiteLocale;

type Section = {
  title: string;
  body: string;
  badge?: string;
  icon: SymbolName;
  tone?: "critical" | "default";
};

type PolicyCopy = {
  title: string;
  subtitle: string;
  sections: Section[];
};

type PolicyNavigationCopy = {
  ariaLabel: string;
  privacy: string;
  refund: string;
  terms: string;
};

const POLICY_NAV_COPY: Record<LegacySiteLocale, PolicyNavigationCopy> = {
  ru: { ariaLabel: "Навигация по политикам iumrah", privacy: "Конфиденциальность", refund: "Возвраты", terms: "Условия" },
  en: { ariaLabel: "Iumrah policy navigation", privacy: "Privacy", refund: "Refunds", terms: "Terms" },
  uz: { ariaLabel: "iumrah siyosatlari bo‘yicha navigatsiya", privacy: "Maxfiylik", refund: "Qaytarish", terms: "Shartlar" },
  "uz-Cyrl": { ariaLabel: "iumrah сиёсатлари бўйича навигация", privacy: "Махфийлик", refund: "Қайтариш", terms: "Шартлар" },
};

const POLICY_NAV_ITEMS: Array<{ kind: PolicyKind; href: string; icon: SymbolName }> = [
  { kind: "privacy", href: "/privacy", icon: "lock" },
  { kind: "refund", href: "/refund", icon: "refund" },
  { kind: "terms", href: "/terms", icon: "shield" },
];


const privacy: Record<LegacySiteLocale, PolicyCopy> = {
  ru: {
    title: "Политика конфиденциальности",
    subtitle: "Понятно о том, какие данные нужны iumrah для аккаунта, бронирования, поездки и поддержки.",
    sections: [
      {
        icon: "person",
        title: "Какие данные используются",
        body: "Данные профиля и iumrah ID; сведения о паломниках и поездке; паспортные и иные документы, которые Вы сами загружаете для оформления; контакты; данные бронирования; загруженные чеки; технические и защитные данные, необходимые для работы аккаунта и предотвращения злоупотреблений.",
      },
      {
        icon: "shield",
        title: "Зачем это нужно",
        body: "Чтобы создать и защитить аккаунт, собрать Umrah-пакет, оформить выбранные услуги, связаться с Вами по поездке, предоставить поддержку, подтвердить оплату, подготовить документы и выполнять обязательства по бронированию.",
      },
      {
        icon: "map",
        title: "Передача поставщикам",
        body: "Только необходимые для исполнения поездки данные могут передаваться соответствующему поставщику: авиакомпании или билетному поставщику, отелю, перевозчику, визовому или иному сервисному партнёру. iumrah не передаёт больше данных, чем требуется для соответствующей услуги.",
      },
      {
        icon: "lock",
        title: "Как защищаются данные",
        body: "Приложение обращается к iumrah через HTTPS. Доступ к аккаунту и бронированиям ограничивается механизмами авторизации iumrah ID, сеансами и токенами конкретного бронирования. Пароль не хранится в открытом виде. Документы и чеки доступны только в защищённом контексте соответствующего аккаунта или бронирования.",
      },
      {
        icon: "calendar",
        title: "Хранение и удаление",
        body: "Данные хранятся столько, сколько необходимо для поездки, поддержки, безопасности и обязательного учёта. Запрос на доступ, исправление или удаление можно направить через iumrah Care. Часть данных может сохраняться дольше, если этого требуют расчёты, споры, безопасность или применимые правила.",
      },
      {
        icon: "sparkles",
        title: "ChatGPT и внешние AI-интеграции",
        body: "Публичная интеграция iumrah с ChatGPT получает только необязательные настройки маршрута (аэропорт вылета, продолжительность, количество путешественников, тип поездки) и показывает иллюстративные варианты Умры и ссылки на сайт. Она не проверяет цены, наличие мест или актуальность предложений. Текущая версия работает только в режиме чтения и не передаёт в ChatGPT паспортные данные, платежные реквизиты, приватные данные аккаунта или записи бронирований. Обработка Вашего диалога самим ChatGPT регулируется условиями и политикой конфиденциальности OpenAI.",
      },
      {
        icon: "message",
        title: "Контакт по конфиденциальности",
        body: "По вопросам конфиденциальности, доступа к данным, исправления или удаления используйте iumrah Care внутри приложения. Запрос будет привязан к Вашему аккаунту или бронированию для безопасной проверки.",
      },
    ],
  },
  en: {
    title: "Privacy Policy",
    subtitle: "A clear explanation of the data iumrah needs for your account, booking, journey and support.",
    sections: [
      {
        icon: "person",
        title: "Data we use",
        body: "Profile and iumrah ID data; pilgrim and trip details; passport and other documents you submit for travel processing; contact details; booking data; uploaded payment receipts; and technical/security data needed to operate the account and prevent abuse.",
      },
      {
        icon: "shield",
        title: "Why we use it",
        body: "To create and protect your account, build the Umrah package, arrange selected services, contact you about the journey, provide support, verify payment, prepare documents and fulfil the booking.",
      },
      {
        icon: "map",
        title: "Sharing with providers",
        body: "Only data needed to deliver the journey may be shared with the relevant provider: airline or ticket supplier, hotel, transfer provider, visa or other service partner. iumrah does not share more data than is needed for that service.",
      },
      {
        icon: "lock",
        title: "How data is protected",
        body: "The app connects to iumrah over HTTPS. Access to accounts and bookings is restricted through iumrah ID authentication, sessions and booking-specific tokens. Passwords are not stored in plain text. Documents and receipts are available only within the protected account or booking context.",
      },
      {
        icon: "calendar",
        title: "Retention and deletion",
        body: "Data is retained for as long as needed for the trip, support, security and required records. You can request access, correction or deletion through iumrah Care. Some records may need to be retained longer for accounting, disputes, security or applicable requirements.",
      },
      {
        icon: "sparkles",
        title: "ChatGPT and external AI integrations",
        body: "The public iumrah integration with ChatGPT receives optional trip preferences (departure airport, duration, traveler count and route type) and returns illustrative Umrah itineraries and official site links. It does not check live prices, inventory or availability. The current read-only version does not expose passport data, payment details, private account data or booking records to ChatGPT. Processing of your conversation by ChatGPT itself is governed by OpenAI's terms and privacy policy.",
      },
      {
        icon: "message",
        title: "Privacy contact",
        body: "For privacy questions, data access, correction or deletion requests, use iumrah Care inside the app. The request is linked to your account or booking for secure verification.",
      },
    ],
  },
  uz: {
    title: "Maxfiylik siyosati",
    subtitle: "iumrah akkaunt, bron, safar va yordam uchun qaysi ma’lumotlardan foydalanishini aniq tushuntiradi.",
    sections: [
      {
        icon: "person",
        title: "Qaysi ma’lumotlar ishlatiladi",
        body: "Profil va iumrah ID ma’lumotlari; ziyoratchi va safar ma’lumotlari; rasmiylashtirish uchun o‘zingiz yuklagan pasport va boshqa hujjatlar; aloqa ma’lumotlari; bron ma’lumotlari; yuklangan to‘lov cheklari; akkaunt ishlashi va suiiste’molning oldini olish uchun zarur texnik va xavfsizlik ma’lumotlari.",
      },
      {
        icon: "shield",
        title: "Nima uchun kerak",
        body: "Akkaunt yaratish va himoyalash, Umra paketini tuzish, tanlangan xizmatlarni rasmiylashtirish, safar bo‘yicha aloqa qilish, yordam ko‘rsatish, to‘lovni tasdiqlash, hujjatlarni tayyorlash va bron majburiyatlarini bajarish uchun.",
      },
      {
        icon: "map",
        title: "Hamkorlarga uzatish",
        body: "Safarni bajarish uchun zarur ma’lumotlargina tegishli hamkorga — aviakompaniya yoki chipta yetkazib beruvchiga, mehmonxonaga, transfer xizmatiga, viza yoki boshqa xizmat hamkoriga uzatilishi mumkin. iumrah tegishli xizmat uchun zarur bo‘lganidan ortiq ma’lumot uzatmaydi.",
      },
      {
        icon: "lock",
        title: "Ma’lumotlar qanday himoyalanadi",
        body: "Ilova iumrah bilan HTTPS orqali ishlaydi. Akkaunt va bronlarga kirish iumrah ID autentifikatsiyasi, sessiyalar va aniq bron tokenlari bilan cheklanadi. Parol ochiq ko‘rinishda saqlanmaydi. Hujjatlar va cheklar faqat tegishli himoyalangan akkaunt yoki bron ichida mavjud.",
      },
      {
        icon: "calendar",
        title: "Saqlash va o‘chirish",
        body: "Ma’lumotlar safar, yordam, xavfsizlik va zarur hisob uchun kerak bo‘lgan muddatgacha saqlanadi. Kirish, tuzatish yoki o‘chirish so‘rovini iumrah Care orqali yuborishingiz mumkin. Hisob-kitob, nizolar, xavfsizlik yoki amaldagi talablar sabab ayrim ma’lumotlar uzoqroq saqlanishi mumkin.",
      },
      {
        icon: "sparkles",
        title: "ChatGPT va tashqi AI integratsiyalari",
        body: "iumrahning ChatGPT bilan ochiq integratsiyasi ixtiyoriy safar parametrlarini (jo‘nash aeroporti, muddat, sayohatchilar soni va marshrut turi) qabul qiladi va faqat namunaviy Umra marshrutlari hamda rasmiy havolalarni qaytaradi. Jonli narxlar va mavjudlik tekshirilmaydi. Hozirgi versiya faqat o‘qish rejimida ishlaydi va ChatGPTga pasport ma’lumotlari, to‘lov rekvizitlari, yopiq akkaunt ma’lumotlari yoki bron yozuvlarini bermaydi. ChatGPTning o‘zi suhbatni qayta ishlashi OpenAI shartlari va maxfiylik siyosati bilan tartibga solinadi.",
      },
      {
        icon: "message",
        title: "Maxfiylik bo‘yicha aloqa",
        body: "Maxfiylik, ma’lumotlarga kirish, tuzatish yoki o‘chirish bo‘yicha savollar uchun ilova ichidagi iumrah Care’dan foydalaning. Xavfsiz tekshiruv uchun so‘rov akkauntingiz yoki broningiz bilan bog‘lanadi.",
      },
    ],
  },
  "uz-Cyrl": {
    title: "Махфийлик сиёсати",
    subtitle: "iumrah аккаунт, брон, сафар ва ёрдам учун қайси маълумотлардан фойдаланишини аниқ тушунтиради.",
    sections: [
      {
        icon: "person",
        title: "Қайси маълумотлар ишлатилади",
        body: "Профил ва iumrah ID маълумотлари; зиёратчи ва сафар маълумотлари; расмийлаштириш учун ўзингиз юклаган паспорт ва бошқа ҳужжатлар; алоқа маълумотлари; брон маълумотлари; юкланган тўлов чеклари; аккаунт ишлаши ва суиистеъмолнинг олдини олиш учун зарур техник ва хавфсизлик маълумотлари.",
      },
      {
        icon: "shield",
        title: "Нима учун керак",
        body: "Аккаунт яратиш ва ҳимоялаш, Умра пакетини тузиш, танланган хизматларни расмийлаштириш, сафар бўйича алоқа қилиш, ёрдам кўрсатиш, тўловни тасдиқлаш, ҳужжатларни тайёрлаш ва брон мажбуриятларини бажариш учун.",
      },
      {
        icon: "map",
        title: "Ҳамкорларга узатиш",
        body: "Сафарни бажариш учун зарур маълумотларгина тегишли ҳамкорга — авиакомпания ёки чипта етказиб берувчига, меҳмонхонага, трансфер хизматига, виза ёки бошқа хизмат ҳамкорига узатилиши мумкин. iumrah тегишли хизмат учун зарур бўлганидан ортиқ маълумот узатмайди.",
      },
      {
        icon: "lock",
        title: "Маълумотлар қандай ҳимояланади",
        body: "Илова iumrah билан HTTPS орқали ишлайди. Аккаунт ва бронларга кириш iumrah ID аутентификацияси, сессиялар ва аниқ брон токенлари билан чекланади. Парол очиқ кўринишда сақланмайди. Ҳужжатлар ва чеклар фақат тегишли ҳимояланган аккаунт ёки брон ичида мавжуд.",
      },
      {
        icon: "calendar",
        title: "Сақлаш ва ўчириш",
        body: "Маълумотлар сафар, ёрдам, хавфсизлик ва зарур ҳисоб учун керак бўлган муддатгача сақланади. Кириш, тузатиш ёки ўчириш сўровини iumrah Care орқали юборишингиз мумкин. Ҳисоб-китоб, низолар, хавфсизлик ёки амалдаги талаблар сабаб айрим маълумотлар узоқроқ сақланиши мумкин.",
      },
      {
        icon: "sparkles",
        title: "ChatGPT ва ташқи AI интеграциялари",
        body: "iumrahнинг ChatGPT билан очиқ интеграцияси ихтиёрий сафар параметрларини (жўнаш аэропорти, муддат, саёҳатчилар сони ва маршрут тури) қабул қилади ва фақат намунавий Умра маршрутлари ҳамда расмий ҳаволаларни қайтаради. Жорий нархлар ва мавжудлик текширилмайди. Ҳозирги версия фақат ўқиш режимида ишлайди ва ChatGPTга паспорт маълумотлари, тўлов реквизитлари, ёпиқ аккаунт маълумотлари ёки брон ёзувларини бермайди. ChatGPTнинг ўзи суҳбатни қайта ишлаши OpenAI шартлари ва махфийлик сиёсати билан тартибга солинади.",
      },
      {
        icon: "message",
        title: "Махфийлик бўйича алоқа",
        body: "Махфийлик, маълумотларга кириш, тузатиш ёки ўчириш бўйича саволлар учун илова ичидаги iumrah Care’дан фойдаланинг. Хавфсиз текширув учун сўров аккаунтингиз ёки брон билан боғланади.",
      },
    ],
  },
};

const refund: Record<LegacySiteLocale, PolicyCopy> = {
  ru: {
    title: "Политика возврата",
    subtitle: "Каждый компонент поездки имеет собственные условия. iumrah показывает их до оплаты и применяет к конкретному бронированию.",
    sections: [
      {
        icon: "airplane",
        tone: "critical",
        title: "Авиабилет",
        badge: "По умолчанию без возврата",
        body: "В базовый пакет включаются наиболее доступные тарифы. Такие билеты по умолчанию считаются невозвратными, если на конкретном тарифе прямо не указано иное. Возврат или изменение возможны только по правилам выбранного тарифа и авиакомпании.",
      },
      {
        icon: "bed",
        tone: "critical",
        title: "Отель",
        badge: "По умолчанию без возврата",
        body: "Базовая цена пакета использует невозвратный тариф отеля, если в карточке конкретного варианта не указана бесплатная отмена. Если отель или поставщик разрешает отмену, точный срок и удержание показываются до оплаты.",
      },
      {
        icon: "car",
        title: "Трансфер",
        badge: "Бесплатно до 5 дней",
        body: "Отмена не позднее чем за 5 суток (120 часов) до подачи автомобиля — полный возврат стоимости трансфера. Позже удерживается $100, остальная сумма возвращается. После начала услуги или при неявке стоимость трансфера не возвращается.",
      },
      {
        icon: "heart",
        title: "Сервисы iumrah",
        badge: "Возврат до начала услуги",
        body: "Неиспользованные сервисы iumrah возвращаются полностью до начала соответствующей услуги. Уже оказанная или начатая услуга считается использованной и рассчитывается отдельно.",
      },
      {
        icon: "calendar",
        title: "Условия фиксируются при бронировании",
        body: "Если конкретный авиатариф, отель или поставщик показывает другие условия, именно они имеют приоритет и отображаются перед оплатой. Условия конкретного бронирования не должны ухудшаться задним числом после его подтверждения.",
      },
    ],
  },
  en: {
    title: "Refund Policy",
    subtitle: "Each travel component has its own terms. iumrah shows them before payment and applies them to your booking.",
    sections: [
      {
        icon: "airplane",
        tone: "critical",
        title: "Flight",
        badge: "Non-refundable by default",
        body: "The base package uses the most affordable fares. These tickets are treated as non-refundable unless the selected fare explicitly says otherwise. Any refund or change follows the fare and airline rules.",
      },
      {
        icon: "bed",
        tone: "critical",
        title: "Hotel",
        badge: "Non-refundable by default",
        body: "The base package uses a non-refundable hotel rate unless a specific option shows free cancellation. If the hotel or supplier permits cancellation, the exact deadline and fee are shown before payment.",
      },
      {
        icon: "car",
        title: "Transfer",
        badge: "Free until 5 days before",
        body: "Cancel at least 5 days (120 hours) before vehicle pickup for a full transfer refund. Later cancellations carry a $100 fee and the remainder is refunded. After service begins or in case of no-show, the transfer is non-refundable.",
      },
      {
        icon: "heart",
        title: "iumrah services",
        badge: "Refundable before service starts",
        body: "Unused iumrah services are fully refundable before that service begins. A service that has already started or been delivered is treated as used and is settled separately.",
      },
      {
        icon: "calendar",
        title: "Terms are fixed at booking",
        body: "If a specific fare, hotel rate or supplier shows different terms, those terms take priority and are displayed before payment. The accepted terms for a booking should not be made worse retroactively after confirmation.",
      },
    ],
  },
  uz: {
    title: "Qaytarish siyosati",
    subtitle: "Safarning har bir komponenti o‘z shartlariga ega. iumrah ularni to‘lovdan oldin ko‘rsatadi va broningizga qo‘llaydi.",
    sections: [
      {
        icon: "airplane",
        tone: "critical",
        title: "Aviachipta",
        badge: "Odatda qaytarilmaydi",
        body: "Asosiy paketda eng qulay tariflar ishlatiladi. Tanlangan tarifda boshqacha ko‘rsatilmasa, bunday chiptalar qaytarilmaydi. Qaytarish yoki o‘zgartirish faqat tarif va aviakompaniya qoidalariga muvofiq amalga oshiriladi.",
      },
      {
        icon: "bed",
        tone: "critical",
        title: "Mehmonxona",
        badge: "Odatda qaytarilmaydi",
        body: "Asosiy paket narxi, agar aniq variantda bepul bekor qilish ko‘rsatilmagan bo‘lsa, qaytarilmaydigan mehmonxona tarifidan foydalanadi. Bekor qilish mumkin bo‘lsa, aniq muddat va ushlab qolish to‘lovdan oldin ko‘rsatiladi.",
      },
      {
        icon: "car",
        title: "Transfer",
        badge: "5 kun oldin bepul",
        body: "Avtomobil kelishidan kamida 5 kun (120 soat) oldin bekor qilinsa, transfer summasi to‘liq qaytariladi. Keyinroq bekor qilinsa $100 ushlab qolinadi, qolgan summa qaytariladi. Xizmat boshlanganidan keyin yoki kelinmasa, transfer qaytarilmaydi.",
      },
      {
        icon: "heart",
        title: "iumrah xizmatlari",
        badge: "Xizmat boshlanguncha qaytariladi",
        body: "Foydalanilmagan iumrah xizmatlari tegishli xizmat boshlanishidan oldin to‘liq qaytariladi. Boshlangan yoki ko‘rsatilgan xizmat foydalanilgan hisoblanadi va alohida hisob-kitob qilinadi.",
      },
      {
        icon: "calendar",
        title: "Shartlar bron paytida belgilanadi",
        body: "Agar aniq avia tarif, mehmonxona tarifi yoki hamkor boshqa shartlarni ko‘rsatsa, o‘sha shartlar ustuvor bo‘ladi va to‘lovdan oldin ko‘rsatiladi. Tasdiqlangan bron shartlari keyinchalik orqaga qarab yomonlashtirilmaydi.",
      },
    ],
  },
  "uz-Cyrl": {
    title: "Қайтариш сиёсати",
    subtitle: "Сафарнинг ҳар бир компоненти ўз шартларига эга. iumrah уларни тўловдан олдин кўрсатади ва бронга қўллайди.",
    sections: [
      {
        icon: "airplane",
        tone: "critical",
        title: "Авиачипта",
        badge: "Одатда қайтарилмайди",
        body: "Асосий пакетда энг қулай тарифлар ишлатилади. Танланган тарифда бошқача кўрсатилмаса, бундай чипталар қайтарилмайди. Қайтариш ёки ўзгартириш фақат тариф ва авиакомпания қоидаларига мувофиқ амалга оширилади.",
      },
      {
        icon: "bed",
        tone: "critical",
        title: "Меҳмонхона",
        badge: "Одатда қайтарилмайди",
        body: "Асосий пакет нархи, агар аниқ вариантда бепул бекор қилиш кўрсатилмаган бўлса, қайтарилмайдиган меҳмонхона тарифидан фойдаланади. Бекор қилиш мумкин бўлса, аниқ муддат ва ушлаб қолиш тўловдан олдин кўрсатилади.",
      },
      {
        icon: "car",
        title: "Трансфер",
        badge: "5 кун олдин бепул",
        body: "Автомобиль келишидан камида 5 кун (120 соат) олдин бекор қилинса, трансфер суммаси тўлиқ қайтарилади. Кейинроқ бекор қилинса $100 ушлаб қолинади, қолган сумма қайтарилади. Хизмат бошланганидан кейин ёки келинмаса, трансфер қайтарилмайди.",
      },
      {
        icon: "heart",
        title: "iumrah хизматлари",
        badge: "Хизмат бошлангунча қайтарилади",
        body: "Фойдаланилмаган iumrah хизматлари тегишли хизмат бошланишидан олдин тўлиқ қайтарилади. Бошланган ёки кўрсатилган хизмат фойдаланилган ҳисобланади ва алоҳида ҳисоб-китоб қилинади.",
      },
      {
        icon: "calendar",
        title: "Шартлар брон пайтида белгиланади",
        body: "Агар аниқ авиа тариф, меҳмонхона тарифи ёки ҳамкор бошқа шартларни кўрсатса, ўша шартлар устувор бўлади ва тўловдан олдин кўрсатилади. Тасдиқланган брон шартлари кейинчалик орқага қараб ёмонлаштирилмайди.",
      },
    ],
  },
};




const terms: Record<LegacySiteLocale, PolicyCopy> = {
  ru: {
    title: "Условия использования",
    subtitle: "Правила использования iumrah для поиска, конфигурации и оформления индивидуальной Умры.",
    sections: [
      {
        icon: "globe",
        title: "Что предоставляет iumrah",
        body: "iumrah помогает находить и собирать компоненты поездки на Умру — перелёты, отели, трансферы и дополнительные сервисы. Наличие, цена и конкретные условия фиксируются только в момент подтверждения соответствующего предложения или бронирования.",
      },
      {
        icon: "check",
        title: "Цены и оплата",
        body: "Показываемая пакетная цена рассчитывается системой iumrah на основании доступных данных и выбранной конфигурации. До оплаты пользователь должен проверить итоговую сумму, состав пакета, валюту и условия. Цена может измениться до подтверждения, если изменились тарифы или доступность поставщика.",
      },
      {
        icon: "person",
        tone: "critical",
        title: "Данные путешественников",
        badge: "Проверьте перед подтверждением",
        body: "Для оформления бронирования пользователь обязан предоставить точные данные путешественников и проверить их перед отправкой. Ошибки в имени, документе, датах или иных обязательных данных могут привести к дополнительным расходам, отказу поставщика или невозможности оказать услугу.",
      },
      {
        icon: "map",
        title: "Сторонние поставщики",
        body: "Авиакомпании, отели, перевозчики и другие партнёры оказывают соответствующие услуги по своим тарифам и правилам. Если конкретный тариф или поставщик устанавливает отдельные условия, они имеют приоритет для этой части бронирования и показываются до оплаты, когда доступны iumrah.",
      },
      {
        icon: "sparkles",
        title: "ChatGPT и AI-интеграции",
        body: "Интеграция iumrah с ChatGPT предназначена для ознакомления с примерами маршрутов Умры и перехода на официальный сайт. Примеры не являются подтверждёнными предложениями: стоимость, даты и наличие необходимо проверять на сайте iumrah. Текущая версия работает только в режиме чтения и не создаёт бронирования, не принимает платежи и не передаёт в ChatGPT паспортные, платёжные или приватные данные аккаунта. Ответ AI может сокращать или переформулировать данные; перед покупкой ориентируйтесь на итоговые сведения внутри iumrah.",
      },
      {
        icon: "arrowLeft",
        title: "Отмена и возврат",
        body: "Условия отмены и возврата зависят от каждого компонента и конкретного тарифа. Применяются условия, показанные до оплаты и подтверждённые для бронирования. Сводные правила доступны на странице Политики возврата iumrah.",
      },
      {
        icon: "shield",
        title: "Допустимое использование",
        body: "Нельзя использовать iumrah для мошенничества, обхода ограничений поставщиков, вмешательства в работу сервиса, автоматизированного извлечения закрытых данных или действий, нарушающих применимые правила и права других лиц. iumrah может ограничить доступ при злоупотреблении или угрозе безопасности.",
      },
      {
        icon: "message",
        title: "Изменения и поддержка",
        body: "iumrah может обновлять эти условия вместе с развитием продукта. Для уже подтверждённого бронирования применяются условия, принятые при его оформлении, если обязательные правила не требуют иного. По вопросам использования сервиса обращайтесь через iumrah Care.",
      },
    ],
  },
  en: {
    title: "Terms of Use",
    subtitle: "Rules for using iumrah to discover, configure and arrange an independent Umrah journey.",
    sections: [
      {
        icon: "globe",
        title: "What iumrah provides",
        body: "iumrah helps users discover and assemble Umrah travel components, including flights, hotels, transfers and additional services. Availability, price and specific terms are final only when the relevant offer or booking is confirmed.",
      },
      {
        icon: "check",
        title: "Prices and payment",
        body: "Displayed package prices are calculated by iumrah using available data and the selected configuration. Before payment, the user must review the final total, package contents, currency and applicable terms. A price may change before confirmation if supplier fares or availability change.",
      },
      {
        icon: "person",
        tone: "critical",
        title: "Traveler information",
        badge: "Check before confirmation",
        body: "To complete a booking, users must provide accurate traveler details and verify them before submission. Errors in names, documents, dates or other required information may cause additional charges, supplier rejection or inability to deliver a service.",
      },
      {
        icon: "map",
        title: "Third-party providers",
        body: "Airlines, hotels, transport providers and other partners deliver their respective services under their own fares and rules. Where a specific fare or supplier has separate terms, those terms govern that booking component and are shown before payment when available to iumrah.",
      },
      {
        icon: "sparkles",
        title: "ChatGPT and AI integrations",
        body: "The iumrah integration with ChatGPT shows example Umrah routes and official website links, not verified or bookable package offers. Prices, dates and availability must be checked on the iumrah website. The current read-only version does not create bookings, accept payments, or expose passport, payment or private account data to ChatGPT. AI responses may summarize or rephrase information; users should rely on the final details shown in iumrah before purchase.",
      },
      {
        icon: "arrowLeft",
        title: "Cancellation and refunds",
        body: "Cancellation and refund terms depend on each component and the selected fare. The terms shown before payment and confirmed for the booking apply. A summary is available in the iumrah Refund Policy.",
      },
      {
        icon: "shield",
        title: "Acceptable use",
        body: "iumrah may not be used for fraud, bypassing supplier restrictions, interfering with the service, automated extraction of restricted data, or activity that violates applicable rules or the rights of others. Access may be limited where abuse or a security risk is detected.",
      },
      {
        icon: "message",
        title: "Changes and support",
        body: "iumrah may update these terms as the product evolves. A confirmed booking remains subject to the terms accepted when it was made unless mandatory rules require otherwise. For service questions, contact iumrah Care.",
      },
    ],
  },
  uz: {
    title: "Foydalanish shartlari",
    subtitle: "iumrah orqali mustaqil Umra safarini izlash, sozlash va rasmiylashtirish qoidalari.",
    sections: [
      {
        icon: "globe",
        title: "iumrah nimani taqdim etadi",
        body: "iumrah Umra safari komponentlarini — parvozlar, mehmonxonalar, transferlar va qo‘shimcha xizmatlarni topish va birlashtirishga yordam beradi. Mavjudlik, narx va aniq shartlar faqat tegishli taklif yoki bron tasdiqlanganda yakuniy hisoblanadi.",
      },
      {
        icon: "check",
        title: "Narx va to‘lov",
        body: "Ko‘rsatilgan paket narxi iumrah tomonidan mavjud ma’lumotlar va tanlangan konfiguratsiya asosida hisoblanadi. To‘lovdan oldin foydalanuvchi yakuniy summa, paket tarkibi, valyuta va shartlarni tekshirishi kerak. Hamkor tarifi yoki mavjudligi o‘zgarsa, tasdiqlashgacha narx ham o‘zgarishi mumkin.",
      },
      {
        icon: "person",
        tone: "critical",
        title: "Sayohatchi ma’lumotlari",
        badge: "Tasdiqlashdan oldin tekshiring",
        body: "Bronni rasmiylashtirish uchun foydalanuvchi sayohatchilarning aniq ma’lumotlarini kiritishi va yuborishdan oldin tekshirishi shart. Ism, hujjat, sana yoki boshqa majburiy ma’lumotlardagi xato qo‘shimcha xarajat, hamkor rad etishi yoki xizmatni ko‘rsatib bo‘lmasligiga olib kelishi mumkin.",
      },
      {
        icon: "map",
        title: "Uchinchi tomon hamkorlari",
        body: "Aviakompaniyalar, mehmonxonalar, transport va boshqa hamkorlar o‘z xizmatlarini o‘z tarif va qoidalari bo‘yicha taqdim etadi. Aniq tarif yoki hamkor alohida shartlar belgilasa, ular bronning shu qismi uchun ustuvor bo‘ladi va iumrahga mavjud bo‘lsa to‘lovdan oldin ko‘rsatiladi.",
      },
      {
        icon: "sparkles",
        title: "ChatGPT va AI integratsiyalari",
        body: "iumrahning ChatGPT bilan integratsiyasi namunaviy Umra marshrutlari va rasmiy sayt havolalarini ko‘rsatadi. Bular tasdiqlangan bron takliflari emas; narx, sana va mavjudlikni iumrah saytida tekshiring. Hozirgi versiya faqat o‘qish rejimida ishlaydi va bron yaratmaydi, to‘lov qabul qilmaydi va ChatGPTga pasport, to‘lov yoki yopiq akkaunt ma’lumotlarini bermaydi. AI javobi ma’lumotni qisqartirishi yoki qayta ifodalashi mumkin; xarid oldidan iumrah ichidagi yakuniy ma’lumotlarga tayaning.",
      },
      {
        icon: "arrowLeft",
        title: "Bekor qilish va qaytarish",
        body: "Bekor qilish va qaytarish shartlari har bir komponent va tanlangan tarifga bog‘liq. To‘lovdan oldin ko‘rsatilgan va bron uchun tasdiqlangan shartlar qo‘llanadi. Umumiy qoidalar iumrah Qaytarish siyosatida berilgan.",
      },
      {
        icon: "shield",
        title: "Ruxsat etilgan foydalanish",
        body: "iumrahdan firibgarlik, hamkor cheklovlarini chetlab o‘tish, servis ishiga xalaqit berish, yopiq ma’lumotlarni avtomatik olish yoki amaldagi qoidalar va boshqalarning huquqlarini buzuvchi faoliyat uchun foydalanish mumkin emas. Suiiste’mol yoki xavfsizlik xavfi aniqlansa, kirish cheklanishi mumkin.",
      },
      {
        icon: "message",
        title: "O‘zgarishlar va yordam",
        body: "Mahsulot rivojlanishi bilan iumrah ushbu shartlarni yangilashi mumkin. Tasdiqlangan bron, majburiy qoidalar boshqacha talab qilmasa, rasmiylashtirish vaqtida qabul qilingan shartlarga bo‘ysunadi. Savollar uchun iumrah Care’dan foydalaning.",
      },
    ],
  },
  "uz-Cyrl": {
    title: "Фойдаланиш шартлари",
    subtitle: "iumrah орқали мустақил Умра сафарини излаш, созлаш ва расмийлаштириш қоидалари.",
    sections: [
      {
        icon: "globe",
        title: "iumrah нимани тақдим этади",
        body: "iumrah Умра сафари компонентларини — парвозлар, меҳмонхоналар, трансферлар ва қўшимча хизматларни топиш ва бирлаштиришга ёрдам беради. Мавжудлик, нарх ва аниқ шартлар фақат тегишли таклиф ёки брон тасдиқланганда якуний ҳисобланади.",
      },
      {
        icon: "check",
        title: "Нарх ва тўлов",
        body: "Кўрсатилган пакет нархи iumrah томонидан мавжуд маълумотлар ва танланган конфигурация асосида ҳисобланади. Тўловдан олдин фойдаланувчи якуний сумма, пакет таркиби, валюта ва шартларни текшириши керак. Ҳамкор тарифи ёки мавжудлиги ўзгарса, тасдиқлашгача нарх ҳам ўзгариши мумкин.",
      },
      {
        icon: "person",
        tone: "critical",
        title: "Саёҳатчи маълумотлари",
        badge: "Тасдиқлашдан олдин текширинг",
        body: "Бронни расмийлаштириш учун фойдаланувчи саёҳатчиларнинг аниқ маълумотларини киритиши ва юборишдан олдин текшириши шарт. Исм, ҳужжат, сана ёки бошқа мажбурий маълумотлардаги хато қўшимча харажат, ҳамкор рад этиши ёки хизматни кўрсатиб бўлмаслигига олиб келиши мумкин.",
      },
      {
        icon: "map",
        title: "Учинчи томон ҳамкорлари",
        body: "Авиакомпаниялар, меҳмонхоналар, транспорт ва бошқа ҳамкорлар ўз хизматларини ўз тариф ва қоидалари бўйича тақдим этади. Аниқ тариф ёки ҳамкор алоҳида шартлар белгиласа, улар броннинг шу қисми учун устувор бўлади ва iumrahга мавжуд бўлса тўловдан олдин кўрсатилади.",
      },
      {
        icon: "sparkles",
        title: "ChatGPT ва AI интеграциялари",
        body: "iumrahнинг ChatGPT билан интеграцияси намунавий Умра маршрутлари ва расмий сайт ҳаволаларини кўрсатади. Булар тасдиқланган брон таклифлари эмас; нарх, сана ва мавжудликни iumrah сайтида текширинг. Ҳозирги версия фақат ўқиш режимида ишлайди ва брон яратмайди, тўлов қабул қилмайди ва ChatGPTга паспорт, тўлов ёки ёпиқ аккаунт маълумотларини бермайди. AI жавоби маълумотни қисқартириши ёки қайта ифодалаши мумкин; харид олдидан iumrah ичидаги якуний маълумотларга таянинг.",
      },
      {
        icon: "arrowLeft",
        title: "Бекор қилиш ва қайтариш",
        body: "Бекор қилиш ва қайтариш шартлари ҳар бир компонент ва танланган тарифга боғлиқ. Тўловдан олдин кўрсатилган ва брон учун тасдиқланган шартлар қўлланади. Умумий қоидалар iumrah Қайтариш сиёсатида берилган.",
      },
      {
        icon: "shield",
        title: "Рухсат этилган фойдаланиш",
        body: "iumrahдан фирибгарлик, ҳамкор чекловларини четлаб ўтиш, сервис ишига халақит бериш, ёпиқ маълумотларни автоматик олиш ёки амалдаги қоидалар ва бошқаларнинг ҳуқуқларини бузувчи фаолият учун фойдаланиш мумкин эмас. Суиистеъмол ёки хавфсизлик хавфи аниқланса, кириш чекланиши мумкин.",
      },
      {
        icon: "message",
        title: "Ўзгаришлар ва ёрдам",
        body: "Маҳсулот ривожланиши билан iumrah ушбу шартларни янгилаши мумкин. Тасдиқланган брон, мажбурий қоидалар бошқача талаб қилмаса, расмийлаштириш вақтида қабул қилинган шартларга бўйсунади. Саволлар учун iumrah Care’дан фойдаланинг.",
      },
    ],
  },
};

export function LegalPolicyPage({ kind }: { kind: PolicyKind }) {
  const { locale } = useSiteLocale();
  const copy = localizeCopy(({ privacy, refund, terms } as const)[kind], locale, `policy-${kind}`);
  const navigation = localizeCopy(POLICY_NAV_COPY, locale, "policyNav");

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroIcon} aria-hidden="true">
          <Symbol name={kind === "privacy" ? "lock" : kind === "refund" ? "refund" : "shield"} size={25} />
        </div>
        <div>
          <p className={styles.kicker}>iumrah</p>
          <h1>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
      </section>

      <section className={styles.grid}>
        {copy.sections.map((section) => {
          return (
            <article className={styles.card} data-tone={section.tone ?? "default"} key={section.title}>
              <div className={styles.cardHeader}>
                <span className={styles.icon} aria-hidden="true"><Symbol name={section.icon} size={19} /></span>
                <div>
                  <h2>{section.title}</h2>
                  {section.badge ? <p className={styles.badge}>{section.badge}</p> : null}
                </div>
              </div>
              <p className={styles.body}>{section.body}</p>
            </article>
          );
        })}
      </section>

      <div className={styles.policyNavBleed}>
        <PublicSegmentedNav
          ariaLabel={navigation.ariaLabel}
          activeHref={POLICY_NAV_ITEMS.find((item) => item.kind === kind)?.href ?? null}
          items={POLICY_NAV_ITEMS.map((item) => ({ href: item.href, icon: item.icon, label: navigation[item.kind] }))}
        />
      </div>
    </main>
  );
}
