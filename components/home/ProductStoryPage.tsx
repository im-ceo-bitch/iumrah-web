"use client";

import { localizeCopy } from "@/lib/web-locale-bridge";
import Image from "next/image";
import Link from "next/link";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { PublicButtonLink } from "@/components/public-ui";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { LegacySiteLocale, SiteLocale } from "@/lib/site-i18n";
import styles from "./ProductStoryPage.module.css";

type ProductKind = "configurator" | "advisor";
type ModuleItem = { icon: SymbolName; title: string };
type ProductCopy = {
  eyebrow: string;
  title: string;
  body: string;
  metrics?: Array<{ icon: SymbolName; value: string; body: string }>;
  sectionTitle: string;
  sectionBody: string;
  modules: ModuleItem[];
  finalTitle: string;
  finalBody: string;
  cta: string;
  secondary: string;
};

const APP_STORE_URL = "https://apps.apple.com/uz/app/iumrah-%D0%BF%D1%80%D0%B8%D0%B2%D0%B0%D1%82%D0%BD%D0%B0%D1%8F-%D1%83%D0%BC%D1%80%D0%B0/id6759577859?l=ru";

const CONFIGURATOR_COPY: Record<LegacySiteLocale, ProductCopy> = {
  ru: {
    eyebrow: "ЕДИНАЯ ИНФРАСТРУКТУРА ПОЕЗДКИ",
    title: "Одно бронирование. Одна оплата. Одна поездка.",
    body: "Вместо множества вкладок, заказов и подтверждений Iumrah связывает компоненты поездки в единый Booking ID и единый поток.",
    metrics: [
      { icon: "check", value: "1 бронирование", body: "Компоненты связаны одним Booking ID." },
      { icon: "heart", value: "1 оплата", body: "Пользователь оплачивает поездку как единый пакет." },
      { icon: "location", value: "1 поездка", body: "Статусы и сервисы живут в одном маршруте." },
    ],
    sectionTitle: "Что происходит под капотом",
    sectionBody: "Iumrah Configurator связывает поставщиков и внутренние сервисы, нормализует заказы, собирает стоимость и возвращает клиенту один понятный результат.",
    modules: [
      { icon: "airplane", title: "Авиабилеты" }, { icon: "bed", title: "Отели" }, { icon: "car", title: "Трансфер" }, { icon: "person", title: "Гид" },
      { icon: "globe", title: "eSIM" }, { icon: "message", title: "Заказы" }, { icon: "heart", title: "Оплата" }, { icon: "sparkles", title: "Расчёт" },
    ],
    finalTitle: "Не восемь отдельных заказов. Один Iumrah Booking.",
    finalBody: "Система скрывает сложность инфраструктуры и оставляет паломнику только то, что ему действительно нужно для поездки.",
    cta: "Открыть конфигуратор",
    secondary: "Вернуться на главную",
  },
  en: {
    eyebrow: "ONE JOURNEY INFRASTRUCTURE",
    title: "One booking. One payment. One journey.",
    body: "Instead of separate tabs, orders and confirmations, Iumrah connects every trip component to one Booking ID and one flow.",
    metrics: [
      { icon: "check", value: "1 booking", body: "Every component is tied to one Booking ID." },
      { icon: "heart", value: "1 payment", body: "The pilgrim pays for the trip as one package." },
      { icon: "location", value: "1 journey", body: "Statuses and services live in one itinerary." },
    ],
    sectionTitle: "What happens under the hood",
    sectionBody: "Iumrah Configurator connects providers and internal services, normalizes orders, calculates the package and returns one clear result to the client.",
    modules: [
      { icon: "airplane", title: "Flights" }, { icon: "bed", title: "Hotels" }, { icon: "car", title: "Transfer" }, { icon: "person", title: "Guide" },
      { icon: "globe", title: "eSIM" }, { icon: "message", title: "Orders" }, { icon: "heart", title: "Payment" }, { icon: "sparkles", title: "Pricing" },
    ],
    finalTitle: "Not eight separate orders. One Iumrah Booking.",
    finalBody: "The system hides infrastructure complexity and leaves the pilgrim with only what matters for the journey.",
    cta: "Open configurator",
    secondary: "Back home",
  },
  uz: {
    eyebrow: "YAGONA SAFAR INFRASTRUKTURASI",
    title: "Bitta booking. Bitta to‘lov. Bitta safar.",
    body: "Alohida sahifalar, buyurtmalar va tasdiqlar o‘rniga Iumrah safarning barcha qismlarini bitta Booking ID va bitta oqimga birlashtiradi.",
    metrics: [
      { icon: "check", value: "1 booking", body: "Har bir komponent bitta Booking ID bilan bog‘langan." },
      { icon: "heart", value: "1 to‘lov", body: "Ziyoratchi safarni yagona paket sifatida to‘laydi." },
      { icon: "location", value: "1 safar", body: "Statuslar va xizmatlar bitta marshrutda yashaydi." },
    ],
    sectionTitle: "Tizim ichida nima sodir bo‘ladi",
    sectionBody: "Iumrah Configurator provayderlar va ichki servislarni bog‘laydi, buyurtmalarni bir formatga keltiradi, narxni hisoblaydi va bitta aniq natija qaytaradi.",
    modules: [
      { icon: "airplane", title: "Aviachiptalar" }, { icon: "bed", title: "Mehmonxonalar" }, { icon: "car", title: "Transfer" }, { icon: "person", title: "Gid" },
      { icon: "globe", title: "eSIM" }, { icon: "message", title: "Buyurtmalar" }, { icon: "heart", title: "To‘lov" }, { icon: "sparkles", title: "Hisob-kitob" },
    ],
    finalTitle: "Sakkizta alohida buyurtma emas. Bitta Iumrah Booking.",
    finalBody: "Tizim murakkab infratuzilmani yashiradi va ziyoratchiga safar uchun kerak bo‘lgan narsalarnigina qoldiradi.",
    cta: "Konfiguratorni ochish",
    secondary: "Bosh sahifaga qaytish",
  },
  "uz-Cyrl": {
    eyebrow: "ЯГОНА САФАР ИНФРАТУЗИЛМАСИ",
    title: "Битта booking. Битта тўлов. Битта сафар.",
    body: "Алоҳида саҳифалар, буюртмалар ва тасдиқлар ўрнига Iumrah сафарнинг барча қисмларини битта Booking ID ва битта оқимга бирлаштиради.",
    metrics: [
      { icon: "check", value: "1 booking", body: "Ҳар бир компонент битта Booking ID билан боғланган." },
      { icon: "heart", value: "1 тўлов", body: "Зиёратчи сафарни ягона пакет сифатида тўлайди." },
      { icon: "location", value: "1 сафар", body: "Статуслар ва хизматлар битта маршрутда яшайди." },
    ],
    sectionTitle: "Тизим ичида нима содир бўлади",
    sectionBody: "Iumrah Configurator провайдерлар ва ички сервисларни боғлайди, буюртмаларни бир форматга келтиради, нархни ҳисоблайди ва битта аниқ натижа қайтаради.",
    modules: [
      { icon: "airplane", title: "Авиачипталар" }, { icon: "bed", title: "Меҳмонхоналар" }, { icon: "car", title: "Трансфер" }, { icon: "person", title: "Гид" },
      { icon: "globe", title: "eSIM" }, { icon: "message", title: "Буюртмалар" }, { icon: "heart", title: "Тўлов" }, { icon: "sparkles", title: "Ҳисоб-китоб" },
    ],
    finalTitle: "Саккизта алоҳида буюртма эмас. Битта Iumrah Booking.",
    finalBody: "Тизим мураккаб инфратузилмани яширади ва зиёратчига сафар учун керак бўлган нарсаларнигина қолдиради.",
    cta: "Конфигураторни очиш",
    secondary: "Бош саҳифага қайтиш",
  },
};

const ADVISOR_COPY: Record<LegacySiteLocale, ProductCopy> = {
  ru: {
    eyebrow: "IUMRAH ADVISOR · ГОЛОСОВОЙ ГИД",
    title: "Advisor ведёт через Умру голосом.",
    body: "Пошаговое сопровождение через Таваф, Сафа и Марва и завершение Умры — чтобы паломник не оставался один во время ритуалов.",
    sectionTitle: "Спокойный голос в нужный момент",
    sectionBody: "Advisor построен вокруг последовательности самой Умры: короткие инструкции, правильный следующий шаг и доступ на нескольких языках.",
    modules: [
      { icon: "globe", title: "10 языков" }, { icon: "location", title: "Таваф" }, { icon: "person", title: "Сафа и Марва" }, { icon: "check", title: "Завершение Умры" },
      { icon: "message", title: "Голосовые подсказки" }, { icon: "heart", title: "Без лишнего шума" },
    ],
    finalTitle: "Технология не должна отвлекать от поклонения.",
    finalBody: "Iumrah Advisor остаётся простым: один шаг, одна подсказка, один спокойный маршрут через ритуалы.",
    cta: "Открыть в App Store",
    secondary: "Вернуться на главную",
  },
  en: {
    eyebrow: "IUMRAH ADVISOR · VOICE GUIDE",
    title: "Advisor guides your Umrah by voice.",
    body: "Step-by-step guidance through Tawaf, Safa & Marwa and the completion of Umrah, so the pilgrim is not left alone during the rituals.",
    sectionTitle: "A calm voice at the right moment",
    sectionBody: "Advisor follows the sequence of Umrah itself: short instructions, the right next step and access in multiple languages.",
    modules: [
      { icon: "globe", title: "10 languages" }, { icon: "location", title: "Tawaf" }, { icon: "person", title: "Safa & Marwa" }, { icon: "check", title: "Complete Umrah" },
      { icon: "message", title: "Voice guidance" }, { icon: "heart", title: "No extra noise" },
    ],
    finalTitle: "Technology should not distract from worship.",
    finalBody: "Iumrah Advisor stays simple: one step, one prompt, one calm path through the rituals.",
    cta: "Open in App Store",
    secondary: "Back home",
  },
  uz: {
    eyebrow: "IUMRAH ADVISOR · OVOZLI GID",
    title: "Advisor Umra davomida ovoz bilan yo‘l ko‘rsatadi.",
    body: "Tavof, Safo va Marva hamda Umrani yakunlashgacha bosqichma-bosqich ovozli yordam — ziyoratchi marosimlar davomida yolg‘iz qolmasligi uchun.",
    sectionTitle: "Kerakli paytda sokin ovoz",
    sectionBody: "Advisor Umraning o‘z ketma-ketligi asosida ishlaydi: qisqa ko‘rsatmalar, keyingi to‘g‘ri qadam va bir nechta tilda yordam.",
    modules: [
      { icon: "globe", title: "10 til" }, { icon: "location", title: "Tavof" }, { icon: "person", title: "Safo va Marva" }, { icon: "check", title: "Umrani yakunlash" },
      { icon: "message", title: "Ovozli ko‘rsatmalar" }, { icon: "heart", title: "Ortiqcha shovqinsiz" },
    ],
    finalTitle: "Texnologiya ibodatdan chalg‘itmasligi kerak.",
    finalBody: "Iumrah Advisor sodda qoladi: bitta qadam, bitta ko‘rsatma, marosimlar bo‘ylab bitta sokin yo‘l.",
    cta: "App Store’da ochish",
    secondary: "Bosh sahifaga qaytish",
  },
  "uz-Cyrl": {
    eyebrow: "IUMRAH ADVISOR · ОВОЗЛИ ГИД",
    title: "Advisor Умра давомида овоз билан йўл кўрсатади.",
    body: "Тавоф, Сафо ва Марва ҳамда Умрани якунлашгача босқичма-босқич овозли ёрдам — зиёратчи маросимлар давомида ёлғиз қолмаслиги учун.",
    sectionTitle: "Керакли пайтда сокин овоз",
    sectionBody: "Advisor Умранинг ўз кетма-кетлиги асосида ишлайди: қисқа кўрсатмалар, кейинги тўғри қадам ва бир нечта тилда ёрдам.",
    modules: [
      { icon: "globe", title: "10 тил" }, { icon: "location", title: "Тавоф" }, { icon: "person", title: "Сафо ва Марва" }, { icon: "check", title: "Умрани якунлаш" },
      { icon: "message", title: "Овозли кўрсатмалар" }, { icon: "heart", title: "Ортиқча шовқинсиз" },
    ],
    finalTitle: "Технология ибодатдан чалғитмаслиги керак.",
    finalBody: "Iumrah Advisor содда қолади: битта қадам, битта кўрсатма, маросимлар бўйлаб битта сокин йўл.",
    cta: "App Store’да очиш",
    secondary: "Бош саҳифага қайтиш",
  },
};

function SystemNetwork({ full = false }: { full?: boolean }) {
  const nodes: Array<{ icon: SymbolName; pos: string }> = [
    { icon: "airplane", pos: "n1" }, { icon: "bed", pos: "n2" }, { icon: "car", pos: "n3" },
    { icon: "person", pos: "n4" }, { icon: "globe", pos: "n5" }, { icon: "heart", pos: "n6" },
    ...(full ? [{ icon: "message" as SymbolName, pos: "n7" }, { icon: "check" as SymbolName, pos: "n8" }] : []),
  ];
  return (
    <div className={styles.systemNetwork} data-full={full ? "true" : "false"} aria-hidden="true">
      <span className={styles.networkGlow} />
      <span className={styles.networkRing} data-ring="one" />
      <span className={styles.networkRing} data-ring="two" />
      {nodes.map((node) => <span key={node.pos} className={styles.networkNode} data-pos={node.pos}><Symbol name={node.icon} size={18} /></span>)}
      <span className={styles.networkHub}><Image src="/iumrah-logo-wide.png" alt="" width={430} height={128} className={styles.networkWordmark} /><i /></span>
      <span className={styles.networkPulse} data-pulse="one" />
      <span className={styles.networkPulse} data-pulse="two" />
      <span className={styles.networkPulse} data-pulse="three" />
    </div>
  );
}

function AdvisorAura({ large = false }: { large?: boolean }) {
  return (
    <div className={styles.advisorAura} data-large={large ? "true" : "false"} aria-hidden="true">
      <span data-blob="violet" /><span data-blob="pink" /><span data-blob="orange" /><span data-blob="black" />
      <div className={styles.advisorCore}>
        <span data-ring="one" /><span data-ring="two" /><span data-ring="three" />
        <b><Symbol name="waveform" size={large ? 42 : 32} /></b>
      </div>
    </div>
  );
}

export function ProductStoryPage({ kind }: { kind: ProductKind }) {
  const { locale } = useSiteLocale();
  const copy = kind === "configurator" ? localizeCopy(CONFIGURATOR_COPY, locale, "productConfigurator") : localizeCopy(ADVISOR_COPY, locale, "productAdvisor");

  return (
    <div className={styles.page} data-product={kind}>
      <main className={styles.darkMain}>
        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>{copy.eyebrow}</span>
            <h1>{copy.title}</h1>
            <p>{copy.body}</p>
          </div>
          <div className={styles.heroVisual}>
            {kind === "configurator" ? <SystemNetwork full /> : <AdvisorAura large />}
          </div>
        </section>

        {copy.metrics ? (
          <section className={styles.metricGrid}>
            {copy.metrics.map((item) => (
              <article className={styles.metricCard} key={item.value}>
                <span><Symbol name={item.icon} size={18} /></span>
                <h2>{item.value}</h2>
                <p>{item.body}</p>
              </article>
            ))}
          </section>
        ) : null}

        <section className={styles.moduleSection}>
          <div className={styles.moduleCopy}>
            <h2>{copy.sectionTitle}</h2>
            <p>{copy.sectionBody}</p>
          </div>
          <div className={styles.moduleGrid}>
            {copy.modules.map((item) => (
              <article key={item.title} className={styles.moduleCard}>
                <span><Symbol name={item.icon} size={18} /></span>
                <strong>{item.title}</strong>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.finalCard}>
          <h2>{copy.finalTitle}</h2>
          <p>{copy.finalBody}</p>
          <div className={styles.finalActions}>
            {kind === "configurator" ? (
              <PublicButtonLink href="/generator" tone="light" trailingIcon="arrowRight">{copy.cta}</PublicButtonLink>
            ) : (
              <a href={APP_STORE_URL} className={styles.storeAction} target="_blank" rel="noreferrer"><span aria-hidden="true"><Symbol name="apple" size={18} /></span>{copy.cta}</a>
            )}
            <Link href="/" className={styles.secondaryLink}>{copy.secondary}</Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export { AdvisorAura, SystemNetwork };
