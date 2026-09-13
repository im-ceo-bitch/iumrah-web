"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import styles from "./LegalPolicyPage.module.css";

type PolicyKind = "privacy" | "refund";
type Language = "ru" | "en" | "uz" | "uzCy";

type Section = {
  title: string;
  body: string;
  badge?: string;
  icon: string;
};

type PolicyCopy = {
  title: string;
  subtitle: string;
  sections: Section[];
};

const languages: Array<{ id: Language; label: string }> = [
  { id: "ru", label: "RU" },
  { id: "en", label: "EN" },
  { id: "uz", label: "UZ" },
  { id: "uzCy", label: "ЎЗ" },
];

const privacy: Record<Language, PolicyCopy> = {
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
        icon: "branch",
        title: "Передача поставщикам",
        body: "Только необходимые для исполнения поездки данные могут передаваться соответствующему поставщику: авиакомпании или билетному поставщику, отелю, перевозчику, визовому или иному сервисному партнёру. iumrah не передаёт больше данных, чем требуется для соответствующей услуги.",
      },
      {
        icon: "lock",
        title: "Как защищаются данные",
        body: "Приложение обращается к iumrah через HTTPS. Доступ к аккаунту и бронированиям ограничивается механизмами авторизации iumrah ID, сеансами и токенами конкретного бронирования. Пароль не хранится в открытом виде. Документы и чеки доступны только в защищённом контексте соответствующего аккаунта или бронирования.",
      },
      {
        icon: "archive",
        title: "Хранение и удаление",
        body: "Данные хранятся столько, сколько необходимо для поездки, поддержки, безопасности и обязательного учёта. Запрос на доступ, исправление или удаление можно направить через iumrah Care. Часть данных может сохраняться дольше, если этого требуют расчёты, споры, безопасность или применимые правила.",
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
        icon: "branch",
        title: "Sharing with providers",
        body: "Only data needed to deliver the journey may be shared with the relevant provider: airline or ticket supplier, hotel, transfer provider, visa or other service partner. iumrah does not share more data than is needed for that service.",
      },
      {
        icon: "lock",
        title: "How data is protected",
        body: "The app connects to iumrah over HTTPS. Access to accounts and bookings is restricted through iumrah ID authentication, sessions and booking-specific tokens. Passwords are not stored in plain text. Documents and receipts are available only within the protected account or booking context.",
      },
      {
        icon: "archive",
        title: "Retention and deletion",
        body: "Data is retained for as long as needed for the trip, support, security and required records. You can request access, correction or deletion through iumrah Care. Some records may need to be retained longer for accounting, disputes, security or applicable requirements.",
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
        icon: "branch",
        title: "Hamkorlarga uzatish",
        body: "Safarni bajarish uchun zarur ma’lumotlargina tegishli hamkorga — aviakompaniya yoki chipta yetkazib beruvchiga, mehmonxonaga, transfer xizmatiga, viza yoki boshqa xizmat hamkoriga uzatilishi mumkin. iumrah tegishli xizmat uchun zarur bo‘lganidan ortiq ma’lumot uzatmaydi.",
      },
      {
        icon: "lock",
        title: "Ma’lumotlar qanday himoyalanadi",
        body: "Ilova iumrah bilan HTTPS orqali ishlaydi. Akkaunt va bronlarga kirish iumrah ID autentifikatsiyasi, sessiyalar va aniq bron tokenlari bilan cheklanadi. Parol ochiq ko‘rinishda saqlanmaydi. Hujjatlar va cheklar faqat tegishli himoyalangan akkaunt yoki bron ichida mavjud.",
      },
      {
        icon: "archive",
        title: "Saqlash va o‘chirish",
        body: "Ma’lumotlar safar, yordam, xavfsizlik va zarur hisob uchun kerak bo‘lgan muddatgacha saqlanadi. Kirish, tuzatish yoki o‘chirish so‘rovini iumrah Care orqali yuborishingiz mumkin. Hisob-kitob, nizolar, xavfsizlik yoki amaldagi talablar sabab ayrim ma’lumotlar uzoqroq saqlanishi mumkin.",
      },
      {
        icon: "message",
        title: "Maxfiylik bo‘yicha aloqa",
        body: "Maxfiylik, ma’lumotlarga kirish, tuzatish yoki o‘chirish bo‘yicha savollar uchun ilova ichidagi iumrah Care’dan foydalaning. Xavfsiz tekshiruv uchun so‘rov akkauntingiz yoki broningiz bilan bog‘lanadi.",
      },
    ],
  },
  uzCy: {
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
        icon: "branch",
        title: "Ҳамкорларга узатиш",
        body: "Сафарни бажариш учун зарур маълумотларгина тегишли ҳамкорга — авиакомпания ёки чипта етказиб берувчига, меҳмонхонага, трансфер хизматига, виза ёки бошқа хизмат ҳамкорига узатилиши мумкин. iumrah тегишли хизмат учун зарур бўлганидан ортиқ маълумот узатмайди.",
      },
      {
        icon: "lock",
        title: "Маълумотлар қандай ҳимояланади",
        body: "Илова iumrah билан HTTPS орқали ишлайди. Аккаунт ва бронларга кириш iumrah ID аутентификацияси, сессиялар ва аниқ брон токенлари билан чекланади. Парол очиқ кўринишда сақланмайди. Ҳужжатлар ва чеклар фақат тегишли ҳимояланган аккаунт ёки брон ичида мавжуд.",
      },
      {
        icon: "archive",
        title: "Сақлаш ва ўчириш",
        body: "Маълумотлар сафар, ёрдам, хавфсизлик ва зарур ҳисоб учун керак бўлган муддатгача сақланади. Кириш, тузатиш ёки ўчириш сўровини iumrah Care орқали юборишингиз мумкин. Ҳисоб-китоб, низолар, хавфсизлик ёки амалдаги талаблар сабаб айрим маълумотлар узоқроқ сақланиши мумкин.",
      },
      {
        icon: "message",
        title: "Махфийлик бўйича алоқа",
        body: "Махфийлик, маълумотларга кириш, тузатиш ёки ўчириш бўйича саволлар учун илова ичидаги iumrah Care’дан фойдаланинг. Хавфсиз текширув учун сўров аккаунтингиз ёки брон билан боғланади.",
      },
    ],
  },
};

const refund: Record<Language, PolicyCopy> = {
  ru: {
    title: "Политика возврата",
    subtitle: "Каждый компонент поездки имеет собственные условия. iumrah показывает их до оплаты и применяет к конкретному бронированию.",
    sections: [
      {
        icon: "plane",
        title: "Авиабилет",
        badge: "По умолчанию без возврата",
        body: "В базовый пакет включаются наиболее доступные тарифы. Такие билеты по умолчанию считаются невозвратными, если на конкретном тарифе прямо не указано иное. Возврат или изменение возможны только по правилам выбранного тарифа и авиакомпании.",
      },
      {
        icon: "hotel",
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
        icon: "plane",
        title: "Flight",
        badge: "Non-refundable by default",
        body: "The base package uses the most affordable fares. These tickets are treated as non-refundable unless the selected fare explicitly says otherwise. Any refund or change follows the fare and airline rules.",
      },
      {
        icon: "hotel",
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
        icon: "plane",
        title: "Aviachipta",
        badge: "Odatda qaytarilmaydi",
        body: "Asosiy paketda eng qulay tariflar ishlatiladi. Tanlangan tarifda boshqacha ko‘rsatilmasa, bunday chiptalar qaytarilmaydi. Qaytarish yoki o‘zgartirish faqat tarif va aviakompaniya qoidalariga muvofiq amalga oshiriladi.",
      },
      {
        icon: "hotel",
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
  uzCy: {
    title: "Қайтариш сиёсати",
    subtitle: "Сафарнинг ҳар бир компоненти ўз шартларига эга. iumrah уларни тўловдан олдин кўрсатади ва бронга қўллайди.",
    sections: [
      {
        icon: "plane",
        title: "Авиачипта",
        badge: "Одатда қайтарилмайди",
        body: "Асосий пакетда энг қулай тарифлар ишлатилади. Танланган тарифда бошқача кўрсатилмаса, бундай чипталар қайтарилмайди. Қайтариш ёки ўзгартириш фақат тариф ва авиакомпания қоидаларига мувофиқ амалга оширилади.",
      },
      {
        icon: "hotel",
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

const iconGlyph: Record<string, string> = {
  person: "◉",
  shield: "✓",
  branch: "↗",
  lock: "⌾",
  archive: "−",
  message: "•••",
  plane: "✈",
  hotel: "▦",
  car: "◆",
  heart: "♥",
  calendar: "◫",
};

export function LegalPolicyPage({ kind }: { kind: PolicyKind }) {
  const [language, setLanguage] = useState<Language>("en");
  const copy = (kind === "privacy" ? privacy : refund)[language];

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link className={styles.brand} href="/" aria-label="iumrah home">
          <Image src="/iumrah-logo-brand-black.png" alt="iumrah" width={112} height={32} priority />
        </Link>
        <nav className={styles.languageSwitch} aria-label="Policy language">
          {languages.map((item) => (
            <button
              key={item.id}
              type="button"
              className={language === item.id ? styles.languageActive : ""}
              onClick={() => setLanguage(item.id)}
              aria-pressed={language === item.id}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroIcon} aria-hidden="true">
          {kind === "privacy" ? "⌾" : "↶"}
        </div>
        <div>
          <p className={styles.kicker}>iumrah</p>
          <h1>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
      </section>

      <section className={styles.grid}>
        {copy.sections.map((section) => (
          <article className={styles.card} key={section.title}>
            <div className={styles.cardHeader}>
              <span className={styles.icon} aria-hidden="true">{iconGlyph[section.icon]}</span>
              <div>
                <h2>{section.title}</h2>
                {section.badge ? <p className={styles.badge}>{section.badge}</p> : null}
              </div>
            </div>
            <p className={styles.body}>{section.body}</p>
          </article>
        ))}
      </section>

      <footer className={styles.footer}>
        <Link href="/privacy">Privacy Policy</Link>
        <span aria-hidden="true">·</span>
        <Link href="/refund">Refund Policy</Link>
        <span aria-hidden="true">·</span>
        <Link href="/">iumrah.app</Link>
      </footer>
    </main>
  );
}
