"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { PublicButtonLink } from "@/components/public-ui";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { SiteLocale } from "@/lib/site-i18n";
import { HomeVideoCarousel } from "./HomeVideoCarousel";
import styles from "./HomePage.module.css";

type AudienceItem = {
  id: string;
  icon: SymbolName;
  title: string;
  body: string;
  tone: "blue" | "green" | "warm";
};

type ServiceItem = {
  id: string;
  icon: SymbolName;
  badge: string;
  title: string;
  body: string;
  images: string[];
  href?: string;
};

type ProductCopy = {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
};

type HomeCopy = {
  platformTab: string;
  flightsTab: string;
  audienceTitle: string;
  audience: AudienceItem[];
  servicesTitle: string;
  servicesSubtitle: string;
  services: ServiceItem[];
  buildTitle: string;
  buildSubtitle: string;
  configuratorBadge: string;
  configuratorTime: string;
  configuratorTitle: string;
  configuratorBody: string;
  configuratorCta: string;
  careBadge: string;
  careTime: string;
  careTitle: string;
  careBody: string;
  careCta: string;
  productsTitle: string;
  systemProduct: ProductCopy;
  advisorProduct: ProductCopy;
};

const SERVICE_IMAGES = {
  transfer: [
    "/iumrah/home/transfer-carnival.png",
    "/iumrah/home/transfer-malibu.png",
    "/iumrah/home/transfer-yukon.png",
  ],
  ziyarat: [
    "/iumrah/home/ziyarat-1.jpg",
    "/iumrah/home/ziyarat-2.jpg",
    "/iumrah/home/ziyarat-3.jpg",
    "/iumrah/home/ziyarat-4.jpg",
    "/iumrah/home/ziyarat-5.jpg",
  ],
  esim: ["/iumrah/home/esim.png"],
  flights: ["/iumrah/home/flights.jpg"],
  care: ["/iumrah/home/care-showcase.jpeg"],
} as const;

const COPY: Record<SiteLocale, HomeCopy> = {
  ru: {
    platformTab: "Iumrah Platform",
    flightsTab: "Flights",
    audienceTitle: "Для кого создан Iumrah",
    audience: [
      { id: "self", icon: "ellipsis", title: "Соберите поездку сами", body: "Перелёт, отели, трансфер и сервисы — один персональный пакет Умры, который Вы собираете под себя.", tone: "blue" },
      { id: "family", icon: "person", title: "Семья и близкие", body: "Организуйте Умру для семьи или друзей вместе, сохраняя приватность и удобный темп поездки.", tone: "green" },
      { id: "vip", icon: "sparkles", title: "Индивидуальный и VIP", body: "Премиальные отели, приватный транспорт, индивидуальный сервис и максимум личного пространства.", tone: "warm" },
    ],
    servicesTitle: "Что входит в Iumrah Services",
    servicesSubtitle: "Основные сервисы уже встроены в пакеты Iumrah и сопровождают поездку от вылета до возвращения.",
    services: [
      { id: "transfer", icon: "car", badge: "В пакете", title: "Iumrah Transfer", body: "Встреча в аэропорту и приватные поездки между ключевыми точками маршрута. Комфортный автомобиль под Ваш формат поездки.", images: [...SERVICE_IMAGES.transfer] },
      { id: "ziyarat", icon: "map", badge: "Маршруты", title: "Iumrah Ziyarat", body: "Места Мекки и Медины в одном маршруте. История, навигация и понятный порядок посещения без лишней суеты.", images: [...SERVICE_IMAGES.ziyarat] },
      { id: "esim", icon: "globe", badge: "Связь", title: "Iumrah eSIM", body: "Интернет в Саудовской Аравии готов к подключению сразу после приземления — без поиска SIM-карты в аэропорту.", images: [...SERVICE_IMAGES.esim] },
      { id: "flights", icon: "airplane", badge: "Live status", title: "Iumrah Flights", body: "Статус Вашего рейса в реальном времени: изменения времени, задержки и важные обновления поездки в одном месте.", images: [...SERVICE_IMAGES.flights], href: "/flights" },
      { id: "care", icon: "heart", badge: "Поддержка", title: "Iumrah Care", body: "Человеческая поддержка, когда она действительно нужна: до поездки, в Саудовской Аравии и во время возвращения домой.", images: [...SERVICE_IMAGES.care], href: "/support" },
    ],
    buildTitle: "Собрать свою Умру",
    buildSubtitle: "Соберите пакет сами за несколько минут или передайте подбор Iumrah Care.",
    configuratorBadge: "Iumrah Configurator",
    configuratorTime: "≈ 5 минут",
    configuratorTitle: "Соберите свою Умру за 5 минут",
    configuratorBody: "Персональный пакет для вас, вашей семьи или друзей — без обязательной туристической группы из 30–50 человек. Перелёт, отель, трансфер и Iumrah Services собираются в одну поездку.",
    configuratorCta: "Создать мою Умру",
    careBadge: "Iumrah Care",
    careTime: "ответ ≤ 2 ч",
    careTitle: "Собрать Умру за меня",
    careBody: "Укажите месяц или точные даты, бюджет, уровень отеля и главный приоритет. Iumrah Care соберёт персональный вариант.",
    careCta: "Рассказать о поездке",
    productsTitle: "Наши продукты",
    systemProduct: { eyebrow: "Iumrah Configurator", title: "Вся поездка — в одной системе", body: "Авиабилеты, отели, трансфер, гид, eSIM, расчёты и оплата работают как одно бронирование.", cta: "Скоро" },
    advisorProduct: { eyebrow: "Iumrah Advisor", title: "Голосовой Iumrah Advisor", body: "Пошаговый голосовой гид по Умре с поддержкой нескольких языков, чтобы паломник не оставался один во время ритуалов.", cta: "Скоро" },
  },
  en: {
    platformTab: "Iumrah Platform",
    flightsTab: "Flights",
    audienceTitle: "Who Iumrah is for",
    audience: [
      { id: "self", icon: "ellipsis", title: "Build it your way", body: "Flights, hotels, transfer and services in one personal Umrah package you configure for yourself.", tone: "blue" },
      { id: "family", icon: "person", title: "Family & friends", body: "Organize Umrah together while keeping the journey private, comfortable and paced around your group.", tone: "green" },
      { id: "vip", icon: "sparkles", title: "Private & VIP", body: "Premium hotels, private transport, individual service and more personal space throughout the journey.", tone: "warm" },
    ],
    servicesTitle: "What’s inside Iumrah Services",
    servicesSubtitle: "Core services are built into Iumrah packages and stay with the journey from departure to return.",
    services: [
      { id: "transfer", icon: "car", badge: "Included", title: "Iumrah Transfer", body: "Airport pickup and private rides between key stops, with the right vehicle for your journey.", images: [...SERVICE_IMAGES.transfer] },
      { id: "ziyarat", icon: "map", badge: "Routes", title: "Iumrah Ziyarat", body: "Makkah and Madinah places in one route, with context, navigation and a clear visit sequence.", images: [...SERVICE_IMAGES.ziyarat] },
      { id: "esim", icon: "globe", badge: "Connectivity", title: "Iumrah eSIM", body: "Saudi internet ready from arrival, without having to search for a local SIM card at the airport.", images: [...SERVICE_IMAGES.esim] },
      { id: "flights", icon: "airplane", badge: "Live status", title: "Iumrah Flights", body: "Real-time flight status with schedule changes, delays and important journey updates in one place.", images: [...SERVICE_IMAGES.flights], href: "/flights" },
      { id: "care", icon: "heart", badge: "Support", title: "Iumrah Care", body: "Human support when it matters — before the trip, in Saudi Arabia and on the way home.", images: [...SERVICE_IMAGES.care], href: "/support" },
    ],
    buildTitle: "Build your Umrah",
    buildSubtitle: "Build the package yourself in minutes or let Iumrah Care prepare it for you.",
    configuratorBadge: "Iumrah Configurator",
    configuratorTime: "≈ 5 min",
    configuratorTitle: "Build your Umrah in 5 minutes",
    configuratorBody: "A personal package for you, your family or friends — without having to join a 30–50 person tour group. Flights, hotel, transfer and Iumrah Services come together as one journey.",
    configuratorCta: "Create my Umrah",
    careBadge: "Iumrah Care",
    careTime: "reply ≤ 2h",
    careTitle: "Build my Umrah for me",
    careBody: "Choose a month or exact dates, budget, hotel level and your main priority. Iumrah Care will prepare a personal option.",
    careCta: "Tell us about the trip",
    productsTitle: "Our products",
    systemProduct: { eyebrow: "Iumrah Configurator", title: "Your whole trip, one system", body: "Flights, hotels, transfer, guide, eSIM, pricing and payment work as one booking.", cta: "Coming soon" },
    advisorProduct: { eyebrow: "Iumrah Advisor", title: "Voice Iumrah Advisor", body: "A step-by-step voice guide for Umrah in multiple languages, so the pilgrim is not left alone during the rituals.", cta: "Coming soon" },
  },
  uz: {
    platformTab: "Iumrah Platform",
    flightsTab: "Flights",
    audienceTitle: "Iumrah kimlar uchun",
    audience: [
      { id: "self", icon: "ellipsis", title: "Safarni o‘zingiz tuzing", body: "Parvoz, mehmonxona, transfer va servislar — o‘zingizga mos bitta shaxsiy Umra paketi.", tone: "blue" },
      { id: "family", icon: "person", title: "Oila va yaqinlar", body: "Oila yoki do‘stlar bilan guruhingizga mos, qulay va xususiy tempda Umra safarini tashkil qiling.", tone: "green" },
      { id: "vip", icon: "sparkles", title: "Individual va VIP", body: "Premium mehmonxonalar, xususiy transport, individual servis va safar davomida maksimal maxfiylik.", tone: "warm" },
    ],
    servicesTitle: "Iumrah Services nimalarni o‘z ichiga oladi",
    servicesSubtitle: "Asosiy servislar Iumrah paketlariga kiritilgan va safarni uchishdan qaytishgacha kuzatadi.",
    services: [
      { id: "transfer", icon: "car", badge: "Paketda", title: "Iumrah Transfer", body: "Aeroportdan kutib olish va yo‘nalishning muhim nuqtalari orasida safaringizga mos xususiy transport.", images: [...SERVICE_IMAGES.transfer] },
      { id: "ziyarat", icon: "map", badge: "Yo‘nalishlar", title: "Iumrah Ziyarat", body: "Makka va Madina ziyorat joylari bitta yo‘nalishda: ma’lumot, navigatsiya va tushunarli tashrif tartibi.", images: [...SERVICE_IMAGES.ziyarat] },
      { id: "esim", icon: "globe", badge: "Internet", title: "Iumrah eSIM", body: "Saudiya Arabistonida internet qo‘nganingizdan boshlab tayyor — aeroportda SIM-karta izlash shart emas.", images: [...SERVICE_IMAGES.esim] },
      { id: "flights", icon: "airplane", badge: "Live status", title: "Iumrah Flights", body: "Parvoz holati real vaqtda: vaqt o‘zgarishi, kechikish va safar uchun muhim yangilanishlar bir joyda.", images: [...SERVICE_IMAGES.flights], href: "/flights" },
      { id: "care", icon: "heart", badge: "Yordam", title: "Iumrah Care", body: "Kerak bo‘lgan paytda insoniy yordam — safardan oldin, Saudiya Arabistonida va uyga qaytishda.", images: [...SERVICE_IMAGES.care], href: "/support" },
    ],
    buildTitle: "Umrangizni tuzing",
    buildSubtitle: "Paketni bir necha daqiqada o‘zingiz tuzing yoki tanlovni Iumrah Care’ga topshiring.",
    configuratorBadge: "Iumrah Configurator",
    configuratorTime: "≈ 5 daqiqa",
    configuratorTitle: "Umrangizni 5 daqiqada tuzing",
    configuratorBody: "Siz, oilangiz yoki do‘stlaringiz uchun shaxsiy paket — 30–50 kishilik majburiy tur guruhisiz. Parvoz, mehmonxona, transfer va Iumrah Services bitta safarga birlashadi.",
    configuratorCta: "Umramni yaratish",
    careBadge: "Iumrah Care",
    careTime: "javob ≤ 2 soat",
    careTitle: "Umramni men uchun tuzing",
    careBody: "Oy yoki aniq sanalar, budjet, mehmonxona darajasi va asosiy ustuvorlikni belgilang. Iumrah Care shaxsiy variant tayyorlaydi.",
    careCta: "Safar haqida aytish",
    productsTitle: "Mahsulotlarimiz",
    systemProduct: { eyebrow: "Iumrah Configurator", title: "Butun safar — bitta tizimda", body: "Aviachiptalar, mehmonxonalar, transfer, gid, eSIM, hisob-kitob va to‘lov bitta booking sifatida ishlaydi.", cta: "Tez orada" },
    advisorProduct: { eyebrow: "Iumrah Advisor", title: "Ovozli Iumrah Advisor", body: "Umra marosimlari davomida ziyoratchi yolg‘iz qolmasligi uchun bir nechta tillarda bosqichma-bosqich ovozli gid.", cta: "Tez orada" },
  },
  "uz-Cyrl": {
    platformTab: "Iumrah Platform",
    flightsTab: "Flights",
    audienceTitle: "Iumrah кимлар учун",
    audience: [
      { id: "self", icon: "ellipsis", title: "Сафарни ўзингиз тузинг", body: "Парвоз, меҳмонхона, трансфер ва сервислар — ўзингизга мос битта шахсий Умра пакети.", tone: "blue" },
      { id: "family", icon: "person", title: "Оила ва яқинлар", body: "Оила ёки дўстлар билан гуруҳингизга мос, қулай ва хусусий темпда Умра сафарини ташкил қилинг.", tone: "green" },
      { id: "vip", icon: "sparkles", title: "Индивидуал ва VIP", body: "Премиум меҳмонхоналар, хусусий транспорт, индивидуал сервис ва сафар давомида максимал махфийлик.", tone: "warm" },
    ],
    servicesTitle: "Iumrah Services нималарни ўз ичига олади",
    servicesSubtitle: "Асосий сервислар Iumrah пакетларига киритилган ва сафарни учишдан қайтишгача кузатади.",
    services: [
      { id: "transfer", icon: "car", badge: "Пакетда", title: "Iumrah Transfer", body: "Аэропортдан кутиб олиш ва йўналишнинг муҳим нуқталари орасида сафарингизга мос хусусий транспорт.", images: [...SERVICE_IMAGES.transfer] },
      { id: "ziyarat", icon: "map", badge: "Йўналишлар", title: "Iumrah Ziyarat", body: "Макка ва Мадина зиёрат жойлари битта йўналишда: маълумот, навигация ва тушунарли ташриф тартиби.", images: [...SERVICE_IMAGES.ziyarat] },
      { id: "esim", icon: "globe", badge: "Интернет", title: "Iumrah eSIM", body: "Саудия Арабистонида интернет қўнганингиздан бошлаб тайёр — аэропортда SIM-карта излаш шарт эмас.", images: [...SERVICE_IMAGES.esim] },
      { id: "flights", icon: "airplane", badge: "Live status", title: "Iumrah Flights", body: "Парвоз ҳолати реал вақтда: вақт ўзгариши, кечикиш ва сафар учун муҳим янгиланишлар бир жойда.", images: [...SERVICE_IMAGES.flights], href: "/flights" },
      { id: "care", icon: "heart", badge: "Ёрдам", title: "Iumrah Care", body: "Керак бўлган пайтда инсоний ёрдам — сафардан олдин, Саудия Арабистонида ва уйга қайтишда.", images: [...SERVICE_IMAGES.care], href: "/support" },
    ],
    buildTitle: "Умрангизни тузинг",
    buildSubtitle: "Пакетни бир неча дақиқада ўзингиз тузинг ёки танловни Iumrah Care’га топширинг.",
    configuratorBadge: "Iumrah Configurator",
    configuratorTime: "≈ 5 дақиқа",
    configuratorTitle: "Умрангизни 5 дақиқада тузинг",
    configuratorBody: "Сиз, оилангиз ёки дўстларингиз учун шахсий пакет — 30–50 кишилик мажбурий тур гуруҳисиз. Парвоз, меҳмонхона, трансфер ва Iumrah Services битта сафарга бирлашади.",
    configuratorCta: "Умрамни яратиш",
    careBadge: "Iumrah Care",
    careTime: "жавоб ≤ 2 соат",
    careTitle: "Умрамни мен учун тузинг",
    careBody: "Ой ёки аниқ саналар, бюджет, меҳмонхона даражаси ва асосий устуворликни белгиланг. Iumrah Care шахсий вариант тайёрлайди.",
    careCta: "Сафар ҳақида айтиш",
    productsTitle: "Маҳсулотларимиз",
    systemProduct: { eyebrow: "Iumrah Configurator", title: "Бутун сафар — битта тизимда", body: "Авиачипталар, меҳмонхоналар, трансфер, гид, eSIM, ҳисоб-китоб ва тўлов битта booking сифатида ишлайди.", cta: "Тез орада" },
    advisorProduct: { eyebrow: "Iumrah Advisor", title: "Овозли Iumrah Advisor", body: "Умра маросимлари давомида зиёратчи ёлғиз қолмаслиги учун бир нечта тилларда босқичма-босқич овозли гид.", cta: "Тез орада" },
  },
};

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className={styles.sectionHeader}>
      <h2>{title}</h2>
      {subtitle ? <p>{subtitle}</p> : null}
    </div>
  );
}

function ServiceCard({ item }: { item: ServiceItem }) {
  const [mediaIndex, setMediaIndex] = useState(0);
  const image = item.images[mediaIndex] ?? item.images[0];

  function nextMedia() {
    if (item.images.length < 2) return;
    setMediaIndex((current) => (current + 1) % item.images.length);
  }

  return (
    <article className={styles.serviceCard}>
      <button type="button" className={styles.serviceMedia} onClick={nextMedia} aria-label={item.images.length > 1 ? `Next ${item.title} photo` : item.title}>
        <Image src={image} alt={item.title} fill sizes="306px" className={styles.coverImage} />
        {item.images.length > 1 ? (
          <span className={styles.mediaDots} aria-hidden="true">
            {item.images.map((source, index) => <i key={source} data-active={index === mediaIndex ? "true" : "false"} />)}
          </span>
        ) : null}
      </button>

      <div className={styles.serviceBody}>
        <div className={styles.cardMetaRow}>
          <span className={styles.serviceBadge}><Symbol name={item.icon} size={16} />{item.badge}</span>
          {item.href ? <Symbol name="chevronRight" size={16} className={styles.cardChevron} /> : null}
        </div>
        <h3>{item.title}</h3>
        <p>{item.body}</p>
        {item.href ? <Link href={item.href} className={styles.cardHitArea} aria-label={item.title} /> : null}
      </div>
    </article>
  );
}

function ProductCard({ type, copy }: { type: "system" | "advisor"; copy: ProductCopy }) {
  return (
    <article className={styles.productCard} data-product={type} aria-label={copy.title}>
      <div className={styles.productTopline}>
        <span>{copy.eyebrow}</span>
        <span className={styles.placeholderBadge}>{copy.cta}</span>
      </div>

      <div className={styles.productVisual} aria-hidden="true">
        {type === "system" ? (
          <div className={styles.networkVisual}>
            <span className={styles.networkOrbit} />
            <span className={styles.networkNode} data-node="a"><Symbol name="airplane" size={18} /></span>
            <span className={styles.networkNode} data-node="b"><Symbol name="bed" size={18} /></span>
            <span className={styles.networkNode} data-node="c"><Symbol name="car" size={18} /></span>
            <span className={styles.networkNode} data-node="d"><Symbol name="heart" size={18} /></span>
            <span className={styles.networkCore}><Symbol name="sparkles" size={28} /></span>
          </div>
        ) : (
          <div className={styles.advisorVisual}>
            <span /><span /><span />
            <b><Symbol name="message" size={34} /></b>
          </div>
        )}
      </div>

      <div className={styles.productCopy}>
        <h3>{copy.title}</h3>
        <p>{copy.body}</p>
      </div>
    </article>
  );
}

export function HomePage() {
  const { locale } = useSiteLocale();
  const copy = COPY[locale];

  return (
    <div className={styles.page}>
      <main>
        <HomeVideoCarousel />

        <nav className={styles.platformTabs} aria-label="Iumrah platform sections">
          <Link href="/" className={styles.platformTab} data-active="true" aria-current="page">
            <Symbol name="sparkles" size={18} />
            <span>{copy.platformTab}</span>
          </Link>
          <Link href="/flights" className={styles.platformTab}>
            <Symbol name="airplane" size={18} />
            <span>{copy.flightsTab}</span>
          </Link>
        </nav>

        <section className={styles.contentSection}>
          <SectionHeader title={copy.audienceTitle} />
          <div className={styles.horizontalRail} data-rail="audience">
            {copy.audience.map((item) => (
              <article className={styles.audienceCard} data-tone={item.tone} key={item.id}>
                <span className={styles.audienceIcon}><Symbol name={item.icon} size={23} /></span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.contentSection}>
          <SectionHeader title={copy.servicesTitle} subtitle={copy.servicesSubtitle} />
          <div className={styles.horizontalRail} data-rail="services">
            {copy.services.map((item) => <ServiceCard item={item} key={item.id} />)}
          </div>
        </section>

        <section className={styles.contentSection}>
          <SectionHeader title={copy.buildTitle} subtitle={copy.buildSubtitle} />
          <div className={styles.horizontalRail} data-rail="build">
            <article className={styles.buildCard} data-tone="dark">
              <div className={styles.buildMedia}>
                <Image src="/iumrah/home/configurator-hero.jpeg" alt="Iumrah Configurator" fill sizes="352px" className={styles.coverImage} />
              </div>
              <div className={styles.buildBody}>
                <div className={styles.buildMeta}><span><Symbol name="sparkles" size={16} />{copy.configuratorBadge}</span><b>{copy.configuratorTime}</b></div>
                <h3>{copy.configuratorTitle}</h3>
                <p>{copy.configuratorBody}</p>
                <PublicButtonLink href="/generator" tone="light" trailingIcon="arrowRight">{copy.configuratorCta}</PublicButtonLink>
              </div>
            </article>

            <article className={styles.buildCard} data-tone="light">
              <div className={styles.buildMedia}>
                <Image src="/iumrah/home/care-showcase.jpeg" alt="Iumrah Care" fill sizes="352px" className={styles.coverImage} />
              </div>
              <div className={styles.buildBody}>
                <div className={styles.buildMeta}><span><Symbol name="heart" size={16} />{copy.careBadge}</span><b>{copy.careTime}</b></div>
                <h3>{copy.careTitle}</h3>
                <p>{copy.careBody}</p>
                <PublicButtonLink href="/support" trailingIcon="arrowRight">{copy.careCta}</PublicButtonLink>
              </div>
            </article>
          </div>
        </section>

        <section className={styles.contentSection}>
          <SectionHeader title={copy.productsTitle} />
          <div className={styles.horizontalRail} data-rail="products">
            <ProductCard type="system" copy={copy.systemProduct} />
            <ProductCard type="advisor" copy={copy.advisorProduct} />
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <Image src="/iumrah-logo-brand-black.png" alt="Iumrah Project" width={856} height={334} />
        <span>Iumrah Project · Born in Makkah</span>
      </footer>
    </div>
  );
}
