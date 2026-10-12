"use client";

import { localizeCopy } from "@/lib/web-locale-bridge";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { LegacySiteLocale, SiteLocale } from "@/lib/site-i18n";
import { ConfiguratorNetwork } from "./ConfiguratorNetwork";
import styles from "./ConfiguratorSystemPage.module.css";

type Copy = {
  eyebrow: string;
  title: string;
  body: string;
  metrics: Array<{ icon: SymbolName; value: string; body: string }>;
  sectionTitle: string;
  sectionBody: string;
  modules: Array<{ icon: SymbolName; title: string }>;
  finalTitle: string;
  finalBody: string;
};

const COPY: Record<LegacySiteLocale, Copy> = {
  ru: {
    eyebrow: "ЕДИНАЯ ИНФРАСТРУКТУРА ПОЕЗДКИ",
    title: "Одно бронирование. Одна оплата. Одна поездка.",
    body: "Вместо множества вкладок, заказов и подтверждений Iumrah связывает компоненты поездки в единый Booking ID и единый поток.",
    metrics: [
      { icon: "numberCircle", value: "1 бронирование", body: "Компоненты связаны одним Booking ID." },
      { icon: "creditCard", value: "1 оплата", body: "Пользователь оплачивает поездку как единый пакет." },
      { icon: "location", value: "1 поездка", body: "Статусы и сервисы живут в одном маршруте." },
    ],
    sectionTitle: "Что происходит под капотом",
    sectionBody: "Iumrah Configurator связывает поставщиков и внутренние сервисы, нормализует заказы, собирает стоимость и возвращает клиентскому приложению один понятный результат.",
    modules: [
      { icon: "airplane", title: "Авиабилеты" },
      { icon: "bed", title: "Отели" },
      { icon: "car", title: "Трансфер" },
      { icon: "people", title: "Гид" },
      { icon: "antenna", title: "eSIM" },
      { icon: "box", title: "Заказы" },
      { icon: "creditCard", title: "Оплата" },
      { icon: "function", title: "Расчёт" },
    ],
    finalTitle: "Не восемь отдельных заказов. Один Iumrah Booking.",
    finalBody: "Система скрывает сложность инфраструктуры и оставляет паломнику только то, что ему действительно нужно для поездки.",
  },
  en: {
    eyebrow: "ONE JOURNEY INFRASTRUCTURE",
    title: "One booking. One payment. One journey.",
    body: "Instead of separate tabs, orders and confirmations, Iumrah connects every trip component to one Booking ID and one flow.",
    metrics: [
      { icon: "numberCircle", value: "1 booking", body: "Every component is tied to one Booking ID." },
      { icon: "creditCard", value: "1 payment", body: "The pilgrim pays for the trip as one package." },
      { icon: "location", value: "1 journey", body: "Statuses and services live in one itinerary." },
    ],
    sectionTitle: "What happens under the hood",
    sectionBody: "Iumrah Configurator connects providers and internal services, normalizes orders, calculates the package and returns one clear result to the client app.",
    modules: [
      { icon: "airplane", title: "Flights" }, { icon: "bed", title: "Hotels" }, { icon: "car", title: "Transfer" }, { icon: "people", title: "Guide" },
      { icon: "antenna", title: "eSIM" }, { icon: "box", title: "Orders" }, { icon: "creditCard", title: "Payment" }, { icon: "function", title: "Pricing" },
    ],
    finalTitle: "Not eight separate orders. One Iumrah Booking.",
    finalBody: "The system hides infrastructure complexity and leaves the pilgrim with only what matters for the journey.",
  },
  uz: {
    eyebrow: "YAGONA SAFAR INFRASTRUKTURASI",
    title: "Bitta booking. Bitta to‘lov. Bitta safar.",
    body: "Alohida sahifalar, buyurtmalar va tasdiqlar o‘rniga Iumrah safarning barcha qismlarini bitta Booking ID va bitta oqimga birlashtiradi.",
    metrics: [
      { icon: "numberCircle", value: "1 booking", body: "Har bir komponent bitta Booking ID bilan bog‘langan." },
      { icon: "creditCard", value: "1 to‘lov", body: "Ziyoratchi safarni yagona paket sifatida to‘laydi." },
      { icon: "location", value: "1 safar", body: "Statuslar va xizmatlar bitta marshrutda yashaydi." },
    ],
    sectionTitle: "Tizim ichida nima sodir bo‘ladi",
    sectionBody: "Iumrah Configurator provayderlar va ichki servislarni bog‘laydi, buyurtmalarni bir formatga keltiradi, narxni hisoblaydi va ilovaga bitta aniq natija qaytaradi.",
    modules: [
      { icon: "airplane", title: "Aviachiptalar" }, { icon: "bed", title: "Mehmonxonalar" }, { icon: "car", title: "Transfer" }, { icon: "people", title: "Gid" },
      { icon: "antenna", title: "eSIM" }, { icon: "box", title: "Buyurtmalar" }, { icon: "creditCard", title: "To‘lov" }, { icon: "function", title: "Hisob-kitob" },
    ],
    finalTitle: "Sakkizta alohida buyurtma emas. Bitta Iumrah Booking.",
    finalBody: "Tizim murakkab infratuzilmani yashiradi va ziyoratchiga safar uchun kerak bo‘lgan narsalarnigina qoldiradi.",
  },
  "uz-Cyrl": {
    eyebrow: "ЯГОНА САФАР ИНФРАТУЗИЛМАСИ",
    title: "Битта booking. Битта тўлов. Битта сафар.",
    body: "Алоҳида саҳифалар, буюртмалар ва тасдиқлар ўрнига Iumrah сафарнинг барча қисмларини битта Booking ID ва битта оқимга бирлаштиради.",
    metrics: [
      { icon: "numberCircle", value: "1 booking", body: "Ҳар бир компонент битта Booking ID билан боғланган." },
      { icon: "creditCard", value: "1 тўлов", body: "Зиёратчи сафарни ягона пакет сифатида тўлайди." },
      { icon: "location", value: "1 сафар", body: "Статуслар ва хизматлар битта маршрутда яшайди." },
    ],
    sectionTitle: "Тизим ичида нима содир бўлади",
    sectionBody: "Iumrah Configurator провайдерлар ва ички сервисларни боғлайди, буюртмаларни бир форматга келтиради, нархни ҳисоблайди ва иловага битта аниқ натижа қайтаради.",
    modules: [
      { icon: "airplane", title: "Авиачипталар" }, { icon: "bed", title: "Меҳмонхоналар" }, { icon: "car", title: "Трансфер" }, { icon: "people", title: "Гид" },
      { icon: "antenna", title: "eSIM" }, { icon: "box", title: "Буюртмалар" }, { icon: "creditCard", title: "Тўлов" }, { icon: "function", title: "Ҳисоб-китоб" },
    ],
    finalTitle: "Саккизта алоҳида буюртма эмас. Битта Iumrah Booking.",
    finalBody: "Тизим мураккаб инфратузилмани яширади ва зиёратчига сафар учун керак бўлган нарсаларнигина қолдиради.",
  },
};

export function ConfiguratorSystemPage() {
  const { locale } = useSiteLocale();
  const copy = localizeCopy(COPY, locale, "configuratorSystem");

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <section className={styles.intro}>
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p className={styles.lead}>{copy.body}</p>
        </section>

        <ConfiguratorNetwork nodes={copy.modules} />

        <section className={styles.metrics} aria-label="Iumrah infrastructure summary">
          {copy.metrics.map((metric) => (
            <article className={styles.metricCard} key={metric.value}>
              <span className={styles.metricIcon}><Symbol name={metric.icon} size={14} /></span>
              <strong>{metric.value}</strong>
              <p>{metric.body}</p>
            </article>
          ))}
        </section>

        <section className={styles.moduleSection}>
          <h2>{copy.sectionTitle}</h2>
          <p className={styles.sectionBody}>{copy.sectionBody}</p>
          <div className={styles.moduleGrid}>
            {copy.modules.map((module) => (
              <div className={styles.moduleRow} key={module.title}>
                <span className={styles.moduleIcon}><Symbol name={module.icon} size={14} /></span>
                <strong>{module.title}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.finalCard}>
          <h2>{copy.finalTitle}</h2>
          <p>{copy.finalBody}</p>
        </section>
      </div>
    </main>
  );
}
