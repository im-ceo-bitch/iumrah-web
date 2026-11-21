"use client";

import { localizeCopy } from "@/lib/web-locale-bridge";
import Link from "next/link";
import { Symbol } from "@/components/design/Symbol";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { LegacySiteLocale, SiteLocale } from "@/lib/site-i18n";
import styles from "./ChatGPTIntegrationPage.module.css";

type Copy = {
  eyebrow: string;
  titleA: string;
  titleB: string;
  lead: string;
  cta: string;
  demoLabel: string;
  demoPrompt: string;
  demoAnswer: string;
  demoMeta: string;
  capabilityEyebrow: string;
  capabilityTitle: string;
  searchTitle: string;
  searchBody: string;
  detailsTitle: string;
  detailsBody: string;
  airportsTitle: string;
  airportsBody: string;
  trustEyebrow: string;
  trustTitle: string;
  trustBody: string;
  trust1: string;
  trust2: string;
  trust3: string;
  trust4: string;
  examplesEyebrow: string;
  examplesTitle: string;
  prompt1: string;
  prompt2: string;
  prompt3: string;
  openFlights: string;
  buildUmrah: string;
};

const COPY: Record<LegacySiteLocale, Copy> = {
  ru: {
    eyebrow: "ИНТЕГРАЦИЯ · CHATGPT",
    titleA: "Спросите ChatGPT.",
    titleB: "Iumrah найдёт пакет.",
    lead: "Интеграция читает публичный каталог iumrah и помогает искать готовые пакеты по городу вылета, бюджету, уровню поездки, датам и отелю.",
    cta: "Посмотреть пакеты",
    demoLabel: "ПРИМЕР ЗАПРОСА",
    demoPrompt: "Найди пакеты «Комфорт» из Ташкента до $1800.",
    demoAnswer: "ChatGPT запрашивает актуальный каталог iumrah и возвращает подходящие варианты с датами, маршрутом, отелем и итоговой стоимостью пакета.",
    demoMeta: "Данные и цены приходят с сервера iumrah",
    capabilityEyebrow: "ЧТО УМЕЕТ ИНТЕГРАЦИЯ",
    capabilityTitle: "Поиск без отдельной формы.",
    searchTitle: "Искать готовые пакеты",
    searchBody: "Фильтруйте по аэропорту вылета, бюджету, категории поездки, датам и названию отеля прямо в диалоге.",
    detailsTitle: "Открывать детали пакета",
    detailsBody: "Получайте публичные сведения о перелёте, отелях, маршруте и ссылку для продолжения на iumrah.",
    airportsTitle: "Проверять города вылета",
    airportsBody: "ChatGPT может запросить список аэропортов Узбекистана, которые доступны в текущем каталоге iumrah.",
    trustEyebrow: "ТОЛЬКО ПУБЛИЧНЫЙ КАТАЛОГ",
    trustTitle: "Личные данные остаются вне интеграции.",
    trustBody: "Текущая версия работает только в режиме чтения. Она не создаёт бронирования и не получает доступ к вашему аккаунту.",
    trust1: "Не принимает оплату",
    trust2: "Не получает паспортные данные",
    trust3: "Не читает приватные бронирования",
    trust4: "Не придумывает цены — использует серверные данные iumrah",
    examplesEyebrow: "МОЖНО СПРОСИТЬ ТАК",
    examplesTitle: "Обычным человеческим языком.",
    prompt1: "Покажи пакеты из Ташкента на следующую неделю.",
    prompt2: "Найди «Комфорт» до $2000 с отелем рядом с Харам.",
    prompt3: "Какие города вылета сейчас поддерживает iumrah?",
    openFlights: "Открыть авиабилеты",
    buildUmrah: "Собрать Умру",
  },
  en: {
    eyebrow: "INTEGRATION · CHATGPT",
    titleA: "Ask ChatGPT.",
    titleB: "Iumrah finds the package.",
    lead: "The integration reads Iumrah's public catalog and helps search ready packages by departure city, budget, travel tier, dates and hotel.",
    cta: "View packages",
    demoLabel: "EXAMPLE REQUEST",
    demoPrompt: "Find Comfort packages from Tashkent under $1,800.",
    demoAnswer: "ChatGPT queries the current Iumrah catalog and returns matching options with dates, route, hotel and final package price.",
    demoMeta: "Data and prices come from the Iumrah server",
    capabilityEyebrow: "WHAT THE INTEGRATION CAN DO",
    capabilityTitle: "Search without another form.",
    searchTitle: "Search ready packages",
    searchBody: "Filter by departure airport, budget, travel tier, dates and hotel name directly in the conversation.",
    detailsTitle: "Open package details",
    detailsBody: "See public flight, hotel and route details plus a continue link back to Iumrah.",
    airportsTitle: "Check departure cities",
    airportsBody: "ChatGPT can request the Uzbekistan airports currently supported by the Iumrah catalog.",
    trustEyebrow: "PUBLIC CATALOG ONLY",
    trustTitle: "Private data stays outside the integration.",
    trustBody: "The current version is read-only. It does not create bookings and does not access your private Iumrah account.",
    trust1: "Does not take payments",
    trust2: "Does not receive passport data",
    trust3: "Does not read private bookings",
    trust4: "Does not invent prices — it uses server data from Iumrah",
    examplesEyebrow: "TRY ASKING",
    examplesTitle: "Use normal language.",
    prompt1: "Show packages from Tashkent for next week.",
    prompt2: "Find Comfort under $2,000 with a hotel near Haram.",
    prompt3: "Which departure cities does Iumrah support right now?",
    openFlights: "Open flights",
    buildUmrah: "Build Umrah",
  },
  uz: {
    eyebrow: "INTEGRATSIYA · CHATGPT",
    titleA: "ChatGPT’dan so‘rang.",
    titleB: "Iumrah paketni topadi.",
    lead: "Integratsiya iumrahning ochiq katalogini o‘qiydi va jo‘nash shahri, budjet, safar darajasi, sanalar hamda mehmonxona bo‘yicha tayyor paketlarni topishga yordam beradi.",
    cta: "Paketlarni ko‘rish",
    demoLabel: "SO‘ROV NAMUNASI",
    demoPrompt: "Toshkentdan $1800 gacha «Komfort» paketlarni top.",
    demoAnswer: "ChatGPT iumrahning dolzarb katalogini so‘raydi va sana, yo‘nalish, mehmonxona hamda yakuniy paket narxi bilan mos variantlarni qaytaradi.",
    demoMeta: "Ma’lumot va narxlar iumrah serveridan olinadi",
    capabilityEyebrow: "INTEGRATSIYA NIMALARNI QILA OLADI",
    capabilityTitle: "Alohida forma kerak emas.",
    searchTitle: "Tayyor paketlarni qidirish",
    searchBody: "Jo‘nash aeroporti, budjet, safar darajasi, sanalar va mehmonxona nomi bo‘yicha suhbatning o‘zida filtrlash mumkin.",
    detailsTitle: "Paket tafsilotlarini ochish",
    detailsBody: "Parvoz, mehmonxona va yo‘nalish bo‘yicha ochiq ma’lumotlarni hamda iumrahda davom etish havolasini oling.",
    airportsTitle: "Jo‘nash shaharlarini tekshirish",
    airportsBody: "ChatGPT iumrah katalogida hozir mavjud bo‘lgan O‘zbekiston aeroportlari ro‘yxatini so‘rashi mumkin.",
    trustEyebrow: "FAQAT OCHIQ KATALOG",
    trustTitle: "Shaxsiy ma’lumotlar integratsiyadan tashqarida qoladi.",
    trustBody: "Hozirgi versiya faqat o‘qish rejimida ishlaydi. U bron yaratmaydi va shaxsiy iumrah akkauntingizga kirmaydi.",
    trust1: "To‘lov qabul qilmaydi",
    trust2: "Pasport ma’lumotlarini olmaydi",
    trust3: "Yopiq bronlarni o‘qimaydi",
    trust4: "Narx o‘ylab topmaydi — iumrah serveridagi ma’lumotdan foydalanadi",
    examplesEyebrow: "SHUNDAY SO‘RASH MUMKIN",
    examplesTitle: "Oddiy tilda yozing.",
    prompt1: "Keyingi haftaga Toshkentdan paketlarni ko‘rsat.",
    prompt2: "Haram yaqinidagi mehmonxona bilan $2000 gacha «Komfort» top.",
    prompt3: "Hozir iumrah qaysi jo‘nash shaharlarini qo‘llab-quvvatlaydi?",
    openFlights: "Aviabiletlarni ochish",
    buildUmrah: "Umra yaratish",
  },
  "uz-Cyrl": {
    eyebrow: "УЛАШ · CHATGPT",
    titleA: "ChatGPTдан сўранг.",
    titleB: "Iumrah пакетни топади.",
    lead: "Интеграция iumrahнинг очиқ каталогини ўқийди ва жўнаш шаҳри, бюджет, сафар даражаси, саналар ҳамда меҳмонхона бўйича тайёр пакетларни топишга ёрдам беради.",
    cta: "Пакетларни кўриш",
    demoLabel: "СЎРОВ НАМУНАСИ",
    demoPrompt: "Тошкентдан $1800 гача «Комфорт» пакетларни топ.",
    demoAnswer: "ChatGPT iumrahнинг долзарб каталогини сўрайди ва сана, йўналиш, меҳмонхона ҳамда якуний пакет нархи билан мос вариантларни қайтаради.",
    demoMeta: "Маълумот ва нархлар iumrah серверидан олинади",
    capabilityEyebrow: "ИНТЕГРАЦИЯ НИМАЛАРНИ ҚИЛА ОЛАДИ",
    capabilityTitle: "Алоҳида форма керак эмас.",
    searchTitle: "Тайёр пакетларни қидириш",
    searchBody: "Жўнаш аэропорти, бюджет, сафар даражаси, саналар ва меҳмонхона номи бўйича суҳбатнинг ўзида фильтрлаш мумкин.",
    detailsTitle: "Пакет тафсилотларини очиш",
    detailsBody: "Парвоз, меҳмонхона ва йўналиш бўйича очиқ маълумотларни ҳамда iumrahда давом этиш ҳаволасини олинг.",
    airportsTitle: "Жўнаш шаҳарларини текшириш",
    airportsBody: "ChatGPT iumrah каталогида ҳозир мавжуд бўлган Ўзбекистон аэропортлари рўйхатини сўраши мумкин.",
    trustEyebrow: "ФАҚАТ ОЧИҚ КАТАЛОГ",
    trustTitle: "Шахсий маълумотлар интеграциядан ташқарида қолади.",
    trustBody: "Ҳозирги версия фақат ўқиш режимида ишлайди. У брон яратмайди ва шахсий iumrah аккаунтингизга кирмайди.",
    trust1: "Тўлов қабул қилмайди",
    trust2: "Паспорт маълумотларини олмайди",
    trust3: "Ёпиқ бронларни ўқимайди",
    trust4: "Нарх ўйлаб топмайди — iumrah серверидаги маълумотдан фойдаланади",
    examplesEyebrow: "ШУНДАЙ СЎРАШ МУМКИН",
    examplesTitle: "Оддий тилда ёзинг.",
    prompt1: "Кейинги ҳафтага Тошкентдан пакетларни кўрсат.",
    prompt2: "Ҳарам яқинидаги меҳмонхона билан $2000 гача «Комфорт» топ.",
    prompt3: "Ҳозир iumrah қайси жўнаш шаҳарларини қўллаб-қувватлайди?",
    openFlights: "Авиачипталарни очиш",
    buildUmrah: "Умра яратиш",
  },
};

export function ChatGPTIntegrationPage() {
  const { locale } = useSiteLocale();
  const t = localizeCopy(COPY, locale, "chatgpt");

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>{t.eyebrow}</span>
          <h1><span>{t.titleA}</span><strong>{t.titleB}</strong></h1>
          <p>{t.lead}</p>
          <Link href="/hotels?mode=flights" className={styles.primaryCta}>{t.cta}<Symbol name="arrowRight" size={18} /></Link>
        </div>

        <div className={styles.demoShell}>
          <div className={styles.demoTop}>
            <span className={styles.demoIcon}><Symbol name="sparkles" size={21} /></span>
            <div><strong>ChatGPT × iumrah</strong><small>{t.demoLabel}</small></div>
          </div>
          <div className={styles.promptBubble}>{t.demoPrompt}</div>
          <div className={styles.answerBubble}>
            <span><Symbol name="check" size={16} />iumrah</span>
            <p>{t.demoAnswer}</p>
          </div>
          <div className={styles.demoMeta}><Symbol name="shield" size={16} />{t.demoMeta}</div>
        </div>
      </section>

      <section className={styles.section}>
        <span className={styles.eyebrow}>{t.capabilityEyebrow}</span>
        <h2>{t.capabilityTitle}</h2>
        <div className={styles.capabilityGrid}>
          <article><span><Symbol name="sparkles" size={22} /></span><h3>{t.searchTitle}</h3><p>{t.searchBody}</p></article>
          <article><span><Symbol name="airplane" size={22} /></span><h3>{t.detailsTitle}</h3><p>{t.detailsBody}</p></article>
          <article><span><Symbol name="globe" size={22} /></span><h3>{t.airportsTitle}</h3><p>{t.airportsBody}</p></article>
        </div>
      </section>

      <section className={`${styles.section} ${styles.trustSection}`}>
        <div className={styles.trustCopy}>
          <span className={styles.eyebrow}>{t.trustEyebrow}</span>
          <h2>{t.trustTitle}</h2>
          <p>{t.trustBody}</p>
        </div>
        <div className={styles.trustList}>
          {[t.trust1, t.trust2, t.trust3, t.trust4].map((item) => (
            <span key={item}><Symbol name="lock" size={16} />{item}</span>
          ))}
        </div>
      </section>

      <section className={`${styles.section} ${styles.examplesSection}`}>
        <span className={styles.eyebrow}>{t.examplesEyebrow}</span>
        <h2>{t.examplesTitle}</h2>
        <div className={styles.promptGrid}>
          {[t.prompt1, t.prompt2, t.prompt3].map((prompt) => (
            <article key={prompt}><Symbol name="message" size={20} /><p>{prompt}</p></article>
          ))}
        </div>
        <div className={styles.actionRow}>
          <Link href="/hotels?mode=flights">{t.openFlights}<Symbol name="arrowRight" size={17} /></Link>
          <Link href="/generator">{t.buildUmrah}<Symbol name="sparkles" size={17} /></Link>
        </div>
      </section>
    </main>
  );
}
