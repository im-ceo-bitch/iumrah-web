"use client";

import Link from "next/link";
import type { Language } from "@/lib/domain";
import {
  ArrowRightIcon,
  BookingIcon,
  CheckIcon,
  GlobeIcon,
  HeadsetIcon,
  PlaneIcon,
  RouteIcon,
  ShieldCheckIcon,
} from "@/components/Icons";

const copy = {
  ru: {
    eyebrow: "IUMRAH CARE",
    title: "Мы рядом с вами.",
    subtitle: "Бронирование, дорога и сама Умра — поддержка собрана в одном спокойном месте.",
    careKicker: "CARE 24/7",
    careTitle: "Один центр поддержки на весь путь.",
    careText: "До поездки поможем с подтверждением пакета. Во время поездки — с маршрутом, трансфером и вопросами по сервисам. После возвращения — с завершением поездки.",
    careBadge: "Включено в пакет",
    bookingCta: "Открыть бронирование",
    bookingHint: "Статус, пакет и следующие действия — внутри бронирования.",
    helpEyebrow: "ЧЕМ ПОМОЖЕМ",
    helpTitle: "Не ищите, кому писать.",
    helpSubtitle: "iumrah Care знает контекст вашей поездки и помогает по ключевым частям пакета.",
    helpBooking: "Бронь и наличие",
    helpBookingText: "Подтверждение компонентов, статус и следующий шаг.",
    helpFlight: "Рейс и отель",
    helpFlightText: "Вопросы по выбранному перелёту и размещению.",
    helpTransfer: "Трансфер и маршрут",
    helpTransferText: "Встреча, перемещения между городами и план поездки.",
    helpUmrah: "Поездка и Умра",
    helpUmrahText: "Поддержка по сервисам и организации вашего маршрута.",
    journeyEyebrow: "ОДНА ЛИНИЯ ПОДДЕРЖКИ",
    journeyTitle: "До. Во время. После.",
    journeyText: "Вам не нужно заново объяснять поездку на каждом этапе — iumrah Care сопровождает один и тот же маршрут от оформления до возвращения домой.",
    before: "До поездки",
    beforeText: "Проверка наличия и подготовка пакета.",
    during: "В поездке",
    duringText: "Маршрут, трансфер и помощь по сервисам.",
    after: "После",
    afterText: "Закрытие поездки и вопросы после возвращения.",
    settings: "Настройки",
    language: "Язык",
    buildCta: "Собрать новую Умру",
  },
  uz: {
    eyebrow: "IUMRAH CARE",
    title: "Yoningizdamiz.",
    subtitle: "Bron, yo‘l va Umraning o‘zi — yordam bitta sokin markazda jamlangan.",
    careKicker: "CARE 24/7",
    careTitle: "Butun safar uchun bitta yordam markazi.",
    careText: "Safargacha paketni tasdiqlashda yordam beramiz. Safar davomida — yo‘nalish, transfer va xizmatlar bo‘yicha. Uyga qaytgach — safarni yakunlashda.",
    careBadge: "Paketga kiritilgan",
    bookingCta: "Bronni ochish",
    bookingHint: "Holat, paket va keyingi qadamlar bron ichida ko‘rinadi.",
    helpEyebrow: "NIMADA YORDAM BERAMIZ",
    helpTitle: "Kimga yozishni qidirmang.",
    helpSubtitle: "iumrah Care safaringiz kontekstini biladi va paketning asosiy qismlari bo‘yicha yordam beradi.",
    helpBooking: "Bron va mavjudlik",
    helpBookingText: "Komponentlarni tasdiqlash, holat va keyingi qadam.",
    helpFlight: "Parvoz va mehmonxona",
    helpFlightText: "Tanlangan reys va joylashuv bo‘yicha savollar.",
    helpTransfer: "Transfer va yo‘nalish",
    helpTransferText: "Kutib olish, shaharlar orasidagi harakat va safar rejasi.",
    helpUmrah: "Safar va Umra",
    helpUmrahText: "Xizmatlar va yo‘nalishingizni tashkil qilish bo‘yicha yordam.",
    journeyEyebrow: "BITTA YORDAM YO‘LI",
    journeyTitle: "Oldin. Safarda. Keyin.",
    journeyText: "Har bosqichda safaringizni qaytadan tushuntirish shart emas — iumrah Care rasmiylashtirishdan uyga qaytguningizgacha bir yo‘nalish bilan birga qoladi.",
    before: "Safargacha",
    beforeText: "Mavjudlikni tekshirish va paketni tayyorlash.",
    during: "Safarda",
    duringText: "Yo‘nalish, transfer va xizmatlar bo‘yicha yordam.",
    after: "Qaytgach",
    afterText: "Safarni yakunlash va qaytgandan keyingi savollar.",
    settings: "Sozlamalar",
    language: "Til",
    buildCta: "Yangi Umra yig‘ish",
  },
  "uz-cyrl": {
    eyebrow: "IUMRAH CARE",
    title: "Ёнингиздамиз.",
    subtitle: "Брон, йўл ва Умранинг ўзи — ёрдам битта сокин марказда жамланган.",
    careKicker: "CARE 24/7",
    careTitle: "Бутун сафар учун битта ёрдам маркази.",
    careText: "Сафаргача пакетни тасдиқлашда ёрдам берамиз. Сафар давомида — йўналиш, трансфер ва хизматлар бўйича. Уйга қайтгач — сафарни якунлашда.",
    careBadge: "Пакетга киритилган",
    bookingCta: "Бронни очиш",
    bookingHint: "Ҳолат, пакет ва кейинги қадамлар брон ичида кўринади.",
    helpEyebrow: "НИМАДА ЁРДАМ БЕРАМИЗ",
    helpTitle: "Кимга ёзишни қидирманг.",
    helpSubtitle: "iumrah Care сафарингиз контекстини билади ва пакетнинг асосий қисмлари бўйича ёрдам беради.",
    helpBooking: "Брон ва мавжудлик",
    helpBookingText: "Компонентларни тасдиқлаш, ҳолат ва кейинги қадам.",
    helpFlight: "Парвоз ва меҳмонхона",
    helpFlightText: "Танланган рейс ва жойлашув бўйича саволлар.",
    helpTransfer: "Трансфер ва йўналиш",
    helpTransferText: "Кутиб олиш, шаҳарлар орасидаги ҳаракат ва сафар режаси.",
    helpUmrah: "Сафар ва Умра",
    helpUmrahText: "Хизматлар ва йўналишингизни ташкил қилиш бўйича ёрдам.",
    journeyEyebrow: "БИТТА ЁРДАМ ЙЎЛИ",
    journeyTitle: "Олдин. Сафарда. Кейин.",
    journeyText: "Ҳар босқичда сафарингизни қайтадан тушунтириш шарт эмас — iumrah Care расмийлаштиришдан уйга қайтгунингизгача бир йўналиш билан бирга қолади.",
    before: "Сафаргача",
    beforeText: "Мавжудликни текшириш ва пакетни тайёрлаш.",
    during: "Сафарда",
    duringText: "Йўналиш, трансфер ва хизматлар бўйича ёрдам.",
    after: "Қайтгач",
    afterText: "Сафарни якунлаш ва қайтгандан кейинги саволлар.",
    settings: "Созламалар",
    language: "Тил",
    buildCta: "Янги Умра йиғиш",
  },
  en: {
    eyebrow: "IUMRAH CARE",
    title: "We stay with you.",
    subtitle: "Booking, travel and Umrah support — brought together in one calm place.",
    careKicker: "CARE 24/7",
    careTitle: "One support center for the whole journey.",
    careText: "Before the trip, we help with package confirmation. During the journey — with your route, transfers and services. After you return — with closing out the trip.",
    careBadge: "Included in your package",
    bookingCta: "Open booking",
    bookingHint: "Your status, package and next actions live inside your booking.",
    helpEyebrow: "HOW WE HELP",
    helpTitle: "No need to find who to contact.",
    helpSubtitle: "iumrah Care knows the context of your trip and supports the key parts of your package.",
    helpBooking: "Booking & availability",
    helpBookingText: "Component confirmation, status and the next step.",
    helpFlight: "Flight & hotel",
    helpFlightText: "Questions about your selected flight and stay.",
    helpTransfer: "Transfer & route",
    helpTransferText: "Meet-and-greet, city transfers and your travel plan.",
    helpUmrah: "Journey & Umrah",
    helpUmrahText: "Support with services and organization around your route.",
    journeyEyebrow: "ONE SUPPORT LINE",
    journeyTitle: "Before. During. After.",
    journeyText: "You do not need to explain your trip again at every stage — iumrah Care stays with the same journey from confirmation until you return home.",
    before: "Before",
    beforeText: "Availability checks and package preparation.",
    during: "During",
    duringText: "Route, transfers and service support.",
    after: "After",
    afterText: "Trip completion and questions after you return.",
    settings: "Settings",
    language: "Language",
    buildCta: "Build a new Umrah",
  },
} as const;

export function SupportPage({ lang }: { lang: Language }) {
  const text = copy[lang];

  const helpItems = [
    { icon: BookingIcon, title: text.helpBooking, body: text.helpBookingText },
    { icon: PlaneIcon, title: text.helpFlight, body: text.helpFlightText },
    { icon: RouteIcon, title: text.helpTransfer, body: text.helpTransferText },
    { icon: ShieldCheckIcon, title: text.helpUmrah, body: text.helpUmrahText },
  ];

  const journey = [
    { n: "01", title: text.before, body: text.beforeText },
    { n: "02", title: text.during, body: text.duringText },
    { n: "03", title: text.after, body: text.afterText },
  ];

  return <main className="app-page support-page support-v2-page">
    <header className="support-v2-hero">
      <p className="eyebrow">{text.eyebrow}</p>
      <h1>{text.title}</h1>
      <p>{text.subtitle}</p>
    </header>

    <section className="support-v2-care-card">
      <div className="support-v2-care-head">
        <span className="support-v2-care-icon"><HeadsetIcon /></span>
        <span className="support-v2-care-badge"><i />{text.careBadge}</span>
      </div>
      <p className="support-v2-kicker">{text.careKicker}</p>
      <h2>{text.careTitle}</h2>
      <p className="support-v2-care-copy">{text.careText}</p>
      <Link className="support-v2-primary" href={`/${lang}/booking`}>
        <span><BookingIcon />{text.bookingCta}</span><ArrowRightIcon />
      </Link>
      <p className="support-v2-booking-hint">{text.bookingHint}</p>
    </section>

    <section className="support-v2-help-section">
      <div className="support-v2-section-head">
        <p className="eyebrow">{text.helpEyebrow}</p>
        <h2>{text.helpTitle}</h2>
        <p>{text.helpSubtitle}</p>
      </div>
      <div className="support-v2-help-grid">
        {helpItems.map(({ icon: Icon, title, body }) => <article key={title} className="support-v2-help-card">
          <span><Icon /></span>
          <h3>{title}</h3>
          <p>{body}</p>
        </article>)}
      </div>
    </section>

    <section className="support-v2-journey-card">
      <div className="support-v2-journey-copy">
        <p className="eyebrow">{text.journeyEyebrow}</p>
        <h2>{text.journeyTitle}</h2>
        <p>{text.journeyText}</p>
      </div>
      <div className="support-v2-journey-chain">
        {journey.map((item, index) => <div className="support-v2-journey-step" key={item.n}>
          <div className="support-v2-journey-node">
            <span>{index === 2 ? <CheckIcon /> : item.n}</span>
            {index < journey.length - 1 && <i />}
          </div>
          <div><strong>{item.title}</strong><small>{item.body}</small></div>
        </div>)}
      </div>
    </section>

    <section className="support-v2-settings-card">
      <div className="support-v2-settings-head">
        <span><GlobeIcon /></span>
        <div><small>{text.settings}</small><h2>{text.language}</h2></div>
      </div>
      <div className="support-v2-language-switch" aria-label={text.language}>
        <Link className={lang === "ru" ? "active" : ""} href="/ru/support">RU</Link>
        <Link className={lang === "uz" ? "active" : ""} href="/uz/support">UZ</Link>
        <Link className={lang === "uz-cyrl" ? "active" : ""} href="/uz-cyrl/support">ЎЗ</Link>
        <Link className={lang === "en" ? "active" : ""} href="/en/support">EN</Link>
      </div>
    </section>

    <Link className="support-v2-build-link" href={`/${lang}/build`}>
      <ShieldCheckIcon /><span>{text.buildCta}</span><ArrowRightIcon />
    </Link>
  </main>;
}
