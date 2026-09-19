"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { PlatformMediaNav } from "@/components/platform/PlatformMediaNav";
import { PublicButtonLink } from "@/components/public-ui";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { SiteLocale } from "@/lib/site-i18n";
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
  hotelsTab: string;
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
    platformTab: "Iumrah",
    flightsTab: "Flights",
    hotelsTab: "Отели",
    audienceTitle: "Для кого создан Iumrah",
    audience: [
      { id: "self", icon: "plus", title: "Соберите поездку сами", body: "Перелёт, отели, трансфер и сервисы — один персональный пакет Умры, который Вы собираете под себя.", tone: "blue" },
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
    systemProduct: { eyebrow: "iumrah Configurator", title: "Вся поездка — в одной системе", body: "Авиабилеты, отели, трансфер, гид, eSIM, расчёты и оплата работают как одно бронирование.", cta: "Как работает Iumrah" },
    advisorProduct: { eyebrow: "iumrah Advisor", title: "Голосовой Iumrah Advisor", body: "Пошаговый голосовой гид по Умре с поддержкой нескольких языков, чтобы паломник не оставался один во время ритуалов.", cta: "Открыть Advisor" },
  },
  en: {
    platformTab: "Iumrah",
    flightsTab: "Flights",
    hotelsTab: "Hotels",
    audienceTitle: "Who Iumrah is for",
    audience: [
      { id: "self", icon: "plus", title: "Build it your way", body: "Flights, hotels, transfer and services in one personal Umrah package you configure for yourself.", tone: "blue" },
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
    systemProduct: { eyebrow: "iumrah Configurator", title: "Your whole trip, one system", body: "Flights, hotels, transfer, guide, eSIM, pricing and payment work as one booking.", cta: "See how Iumrah works" },
    advisorProduct: { eyebrow: "iumrah Advisor", title: "Voice Iumrah Advisor", body: "A step-by-step voice guide for Umrah in multiple languages, so the pilgrim is not left alone during the rituals.", cta: "Open Advisor" },
  },
  uz: {
    platformTab: "Iumrah",
    flightsTab: "Flights",
    hotelsTab: "Mehmonxonalar",
    audienceTitle: "Iumrah kimlar uchun",
    audience: [
      { id: "self", icon: "plus", title: "Safarni o‘zingiz tuzing", body: "Parvoz, mehmonxona, transfer va servislar — o‘zingizga mos bitta shaxsiy Umra paketi.", tone: "blue" },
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
    systemProduct: { eyebrow: "iumrah Configurator", title: "Butun safar — bitta tizimda", body: "Aviachiptalar, mehmonxonalar, transfer, gid, eSIM, hisob-kitob va to‘lov bitta booking sifatida ishlaydi.", cta: "Iumrah qanday ishlaydi" },
    advisorProduct: { eyebrow: "iumrah Advisor", title: "Ovozli Iumrah Advisor", body: "Umra marosimlari davomida ziyoratchi yolg‘iz qolmasligi uchun bir nechta tillarda bosqichma-bosqich ovozli gid.", cta: "Advisorni ochish" },
  },
  "uz-Cyrl": {
    platformTab: "Iumrah",
    flightsTab: "Flights",
    hotelsTab: "Меҳмонхоналар",
    audienceTitle: "Iumrah кимлар учун",
    audience: [
      { id: "self", icon: "plus", title: "Сафарни ўзингиз тузинг", body: "Парвоз, меҳмонхона, трансфер ва сервислар — ўзингизга мос битта шахсий Умра пакети.", tone: "blue" },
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
    systemProduct: { eyebrow: "iumrah Configurator", title: "Бутун сафар — битта тизимда", body: "Авиачипталар, меҳмонхоналар, трансфер, гид, eSIM, ҳисоб-китоб ва тўлов битта booking сифатида ишлайди.", cta: "Iumrah қандай ишлайди" },
    advisorProduct: { eyebrow: "iumrah Advisor", title: "Овозли Iumrah Advisor", body: "Умра маросимлари давомида зиёратчи ёлғиз қолмаслиги учун бир нечта тилларда босқичма-босқич овозли гид.", cta: "Advisorни очиш" },
  },
};


type HomeExtraCopy = {
  confidence: [string, string, string];
  philosophyTitle: string;
  philosophyBody: string;
  connectedTitle: string;
  connectedBody: string;
  faqEyebrow: string;
  faqTitle: string;
  faqSubtitle: string;
  faq: Array<{ id: string; question: string; answer: string }>;
  aboutEyebrow: string;
  aboutBody: string;
  aboutCta: string;
};


type NarrativeSlideCopy = {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  quote: string;
  labels: [string, string, string, string, string, string];
  route: string;
  journeyMeta: string;
  journeyTitle: string;
  journeySubtitle: string;
  connectedLine: string;
  footer: string;
};

type NarrativeBlockCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  slides: NarrativeSlideCopy[];
};

type HomeNarrativeCopy = {
  category: NarrativeBlockCopy;
  worship: NarrativeBlockCopy;
};

const EXTRA_COPY: Record<SiteLocale, HomeExtraCopy> = {
  ru: {
    confidence: ["Отели", "Авиабилеты", "Iumrah Care"],
    philosophyTitle: "Не тур. Ваша собственная Умра.",
    philosophyBody: "Iumrah помогает организовать Умру для себя, семьи или друзей — без большой группы, а Care остаётся связан с той же поездкой.",
    connectedTitle: "Одна поездка. Всё связано.",
    connectedBody: "Перелёт → отель → трансфер → Умра → Care. Одна спокойная поездка вместо разрозненных сервисов.",
    faqEyebrow: "IUMRAH",
    faqTitle: "Персональная Умра — для вас и ваших близких",
    faqSubtitle: "Iumrah не привязывает вас к стандартной группе. Соберите поездку для себя, семьи или друзей и управляйте ею как одной персональной Umrah.",
    faq: [
      { id: "what", question: "Что такое Iumrah?", answer: "Iumrah — платформа для самостоятельной и персональной Умры. Она помогает собрать перелёт, отель, трансфер и сервисы в один понятный пакет и затем вести поездку в одном приложении." },
      { id: "why", question: "Почему был создан Iumrah?", answer: "Чтобы паломнику не приходилось зависеть от большой туристической группы или разбираться в десятках разрозненных бронирований. Идея Iumrah — дать больше контроля, прозрачности и заботы на каждом этапе поездки." },
      { id: "personal", question: "Что значит «персональная Умра»?", answer: "Поездка собирается вокруг вас: ваших дат, бюджета, уровня отеля и выбранных услуг. Это не обязательная группа из 30–50 незнакомых людей — вы сами выбираете, с кем совершать Умру." },
      { id: "family", question: "Можно поехать только с семьёй или друзьями?", answer: "Да. Пакет можно собрать для одного человека, пары, семьи или друзей. В поездке остаются только те люди, которых вы сами добавили." },
      { id: "care", question: "А если я не хочу собирать всё самостоятельно?", answer: "Обратитесь в Iumrah Care. Мы поможем подобрать вариант, проверить детали и оформить поездку, сохранив персональный формат без обязательной большой группы." },
    ],
    aboutEyebrow: "SINCE 2026 · BORN IN MAKKAH",
    aboutBody: "Iumrah — проект персональной и независимой Умры: собрать маршрут, отель, трансфер и сопровождение в одной спокойной платформе.",
    aboutCta: "О проекте Iumrah",
  },
  en: {
    confidence: ["Hotels", "Flights", "Iumrah Care"],
    philosophyTitle: "Not a tour. Your own Umrah.",
    philosophyBody: "Iumrah helps you organize Umrah for yourself, your family or friends — without a large group, while Care stays connected to the same trip.",
    connectedTitle: "One trip. Everything connected.",
    connectedBody: "Flight → hotel → transfer → Umrah → Care. One calm journey instead of scattered services.",
    faqEyebrow: "IUMRAH",
    faqTitle: "A personal Umrah — for you and the people you choose",
    faqSubtitle: "Iumrah does not tie you to a standard tour group. Build one personal Umrah for yourself, your family or friends and manage the journey in one place.",
    faq: [
      { id: "what", question: "What is Iumrah?", answer: "Iumrah is a platform for independent, personal Umrah. It brings flights, hotel, transfer and services into one clear package and then keeps the journey in one app." },
      { id: "why", question: "Why was Iumrah created?", answer: "So a pilgrim does not have to depend on a large tour group or manage many disconnected bookings. Iumrah is built around more control, transparency and care throughout the journey." },
      { id: "personal", question: "What does ‘personal Umrah’ mean?", answer: "The journey is built around your dates, budget, hotel level and chosen services. There is no required group of 30–50 strangers — you decide who travels with you." },
      { id: "family", question: "Can I travel only with family or friends?", answer: "Yes. Build a package for one person, a couple, family or friends. Your journey contains only the people you choose to add." },
      { id: "care", question: "What if I do not want to build everything myself?", answer: "Contact Iumrah Care. We can help select, verify and arrange the trip while keeping the personal format without a required large group." },
    ],
    aboutEyebrow: "SINCE 2026 · BORN IN MAKKAH",
    aboutBody: "Iumrah is a personal independent Umrah project: route, hotel, transfer and care in one calm platform.",
    aboutCta: "About Iumrah Project",
  },
  uz: {
    confidence: ["Mehmonxonalar", "Aviachiptalar", "Iumrah Care"],
    philosophyTitle: "Tur emas. O‘zingizning Umrangiz.",
    philosophyBody: "Iumrah Umrani o‘zingiz, oilangiz yoki do‘stlaringiz uchun katta guruhsiz tashkil qilishga yordam beradi, Care esa shu safarga bog‘langan qoladi.",
    connectedTitle: "Bitta safar. Hammasi bog‘langan.",
    connectedBody: "Parvoz → mehmonxona → transfer → Umra → Care. Tarqoq xizmatlar o‘rniga bitta xotirjam safar.",
    faqEyebrow: "IUMRAH",
    faqTitle: "Shaxsiy Umra — siz va yaqinlaringiz uchun",
    faqSubtitle: "Iumrah sizni standart tur guruhiga bog‘lamaydi. O‘zingiz, oilangiz yoki do‘stlaringiz uchun shaxsiy Umra tuzing va safarni bitta joydan boshqaring.",
    faq: [
      { id: "what", question: "Iumrah nima?", answer: "Iumrah — mustaqil va shaxsiy Umra uchun platforma. U parvoz, mehmonxona, transfer va xizmatlarni bitta tushunarli paketga birlashtiradi va safarni bitta ilovada boshqarishga yordam beradi." },
      { id: "why", question: "Iumrah nima uchun yaratildi?", answer: "Ziyoratchi katta tur guruhiga bog‘lanib qolmasligi va ko‘plab alohida bronlarni boshqarmasligi uchun. Iumrah safar davomida ko‘proq nazorat, shaffoflik va g‘amxo‘rlik berish uchun yaratilgan." },
      { id: "personal", question: "«Shaxsiy Umra» nimani anglatadi?", answer: "Safar sizning sanalaringiz, budjetingiz, mehmonxona darajasi va tanlagan xizmatlaringiz asosida tuziladi. 30–50 nafar notanish kishilik majburiy guruh yo‘q — kim bilan borishni o‘zingiz tanlaysiz." },
      { id: "family", question: "Faqat oilam yoki do‘stlarim bilan bora olamanmi?", answer: "Ha. Paketni bir kishi, juftlik, oila yoki do‘stlar uchun tuzish mumkin. Safarda faqat o‘zingiz qo‘shgan insonlar bo‘ladi." },
      { id: "care", question: "Hammasini o‘zim tuzishni istamasam-chi?", answer: "Iumrah Care’ga murojaat qiling. Biz variant tanlash, tafsilotlarni tekshirish va safarni rasmiylashtirishga yordam beramiz — majburiy katta guruhsiz." },
    ],
    aboutEyebrow: "SINCE 2026 · BORN IN MAKKAH",
    aboutBody: "Iumrah — shaxsiy va mustaqil Umra loyihasi: yo‘nalish, mehmonxona, transfer va yordamni bitta sokin platformada jamlash uchun yaratilgan.",
    aboutCta: "Iumrah Project haqida",
  },
  "uz-Cyrl": {
    confidence: ["Меҳмонхоналар", "Авиачипталар", "Iumrah Care"],
    philosophyTitle: "Тур эмас. Ўзингизнинг Умрангиз.",
    philosophyBody: "Iumrah Умрани ўзингиз, оилангиз ёки дўстларингиз учун катта гуруҳсиз ташкил қилишга ёрдам беради, Care эса шу сафарга боғланган қолади.",
    connectedTitle: "Битта сафар. Ҳаммаси боғланган.",
    connectedBody: "Парвоз → меҳмонхона → трансфер → Умра → Care. Тарқоқ хизматлар ўрнига битта хотиржам сафар.",
    faqEyebrow: "IUMRAH",
    faqTitle: "Шахсий Умра — сиз ва яқинларингиз учун",
    faqSubtitle: "Iumrah сизни стандарт тур гуруҳига боғламайди. Ўзингиз, оилангиз ёки дўстларингиз учун шахсий Умра тузинг ва сафарни битта жойдан бошқаринг.",
    faq: [
      { id: "what", question: "Iumrah нима?", answer: "Iumrah — мустақил ва шахсий Умра учун платформа. У парвоз, меҳмонхона, трансфер ва хизматларни битта тушунарли пакетга бирлаштиради ва сафарни битта иловада бошқаришга ёрдам беради." },
      { id: "why", question: "Iumrah нима учун яратилди?", answer: "Зиёратчи катта тур гуруҳига боғланиб қолмаслиги ва кўплаб алоҳида бронларни бошқармаслиги учун. Iumrah сафар давомида кўпроқ назорат, шаффофлик ва ғамхўрлик бериш учун яратилган." },
      { id: "personal", question: "«Шахсий Умра» нимани англатади?", answer: "Сафар сизнинг саналарингиз, бюджетингиз, меҳмонхона даражаси ва танлаган хизматларингиз асосида тузилади. 30–50 нафар нотаниш кишилик мажбурий гуруҳ йўқ — ким билан боришни ўзингиз танлайсиз." },
      { id: "family", question: "Фақат оилам ёки дўстларим билан бора оламанми?", answer: "Ҳа. Пакетни бир киши, жуфтлик, оила ёки дўстлар учун тузиш мумкин. Сафарда фақат ўзингиз қўшган инсонлар бўлади." },
      { id: "care", question: "Ҳаммасини ўзим тузишни истамасам-чи?", answer: "Iumrah Care’га мурожаат қилинг. Биз вариант танлаш, тафсилотларни текшириш ва сафарни расмийлаштиришга ёрдам берамиз — мажбурий катта гуруҳсиз." },
    ],
    aboutEyebrow: "SINCE 2026 · BORN IN MAKKAH",
    aboutBody: "Iumrah — шахсий ва мустақил Умра лойиҳаси: йўналиш, меҳмонхона, трансфер ва ёрдамни битта сокин платформада жамлаш учун яратилган.",
    aboutCta: "Iumrah Project ҳақида",
  },
};


const NARRATIVE_COPY: Record<SiteLocale, HomeNarrativeCopy> = {
  ru: {
    category: {
      eyebrow: 'IUMRAH · A NEW WAY TO PILGRIMAGE',
      title: 'Новая эра Умры',
      subtitle: 'Iumrah поднимает идею персональной Umrah выше набора функций: это новый формат паломничества, где вся поездка строится вокруг Вас.',
      slides: [
        {
          id: 'category-main',
          eyebrow: 'IUMRAH · A NEW WAY TO PILGRIMAGE',
          title: 'Новая эра Умры.',
          body: 'Умра больше не должна подстраиваться под готовую поездку. Iumrah собирает путь вокруг Ваших дат, близких и нужного уровня комфорта — от перелёта до отеля, от трансфера до сопровождения.',
          quote: 'Ваша Umrah. Ваш путь.',
          labels: ['Flight', 'Hotel', 'Transfer', 'Care', 'Advisor', 'eSIM'],
          route: 'Tashkent → Madinah → Makkah',
          journeyMeta: '12–20 October · 2 pilgrims',
          journeyTitle: 'Your Umrah',
          journeySubtitle: 'Все ключевые сервисы собраны как одна спокойная поездка.',
          connectedLine: 'One journey. One system.',
          footer: 'Iumrah собирает перелёт, размещение и сервисы в одну личную систему поездки.',
        },
        {
          id: 'category-path',
          eyebrow: 'PERSONAL UMRah EXPERIENCE',
          title: 'Ваша Umrah. Ваш путь.',
          body: 'Iumrah не заставляет паломника подстраиваться под чужой формат. Вы выбираете даты, состав поездки и нужный уровень комфорта, а платформа объединяет всё в понятную структуру.',
          quote: 'Не просто сервисы. Новая продуктовая категория вокруг паломника.',
          labels: ['Flight', 'Hotel', 'Pickup', 'Ziyarat', 'Care', 'Guide'],
          route: 'Dates · Family · Comfort level',
          journeyMeta: 'Configured around you',
          journeyTitle: 'Personal Umrah',
          journeySubtitle: 'Маршрут и сервисы подстраиваются под Вас, а не наоборот.',
          connectedLine: 'Nazorat sizda. G‘amxo‘rlik Iumrah’da.',
          footer: 'Сначала идея персональной Umrah — затем уже выбор отеля, перелёта и сервиса.',
        },
      ],
    },
    worship: {
      eyebrow: 'LESS NOISE · MORE WORSHIP',
      title: 'Больше времени для поклонения',
      subtitle: 'Главная ценность Iumrah не в том, что бронировать удобнее, а в том, что платформа убирает лишнюю организационную нагрузку, сохраняя контроль у паломника.',
      slides: [
        {
          id: 'worship-main',
          eyebrow: 'KAMROQ TASHVISH',
          title: 'Меньше забот. Больше времени для поклонения.',
          body: 'Вы выбираете саму поездку. Iumrah соединяет перелёт, отель, встречу, трансфер, зийарат, сопровождение и Care в одной системе. Контроль остаётся у Вас. Сложность — внутри Iumrah.',
          quote: 'Меньше внимания к броням и логистике. Больше внимания к самой Umrah.',
          labels: ['Flight confirmation', 'Hotel stay', 'Airport pickup', 'Transfer', 'Guide', 'Support'],
          route: 'Everything connected',
          journeyMeta: 'One personal journey',
          journeyTitle: 'Your Umrah',
          journeySubtitle: 'Все элементы поездки синхронизированы внутри одной системы.',
          connectedLine: 'One journey. One system.',
          footer: 'Когда сервисы связаны между собой, паломнику проще сохранять внимание на поклонении.',
        },
        {
          id: 'worship-control',
          eyebrow: 'CONTROL STAYS WITH YOU',
          title: 'Контроль остаётся у Вас',
          body: 'Iumrah не забирает у человека выбор. Вы сами определяете свой маршрут, а платформа координирует сервисы и снижает организационный шум по пути.',
          quote: 'Nazorat sizda qoladi. Murakkablik esa — Iumrah ichida.',
          labels: ['Visa', 'Flights', 'Hotel', 'Transfer', 'Ziyarat', 'Iumrah Care'],
          route: 'Private package · Unified flow',
          journeyMeta: 'Built around the pilgrim',
          journeyTitle: 'One calm structure',
          journeySubtitle: 'Одна система вместо разрозненных подтверждений, чатов и бронирований.',
          connectedLine: 'Kamroq tashvish. Ko‘proq vaqt ibodat uchun.',
          footer: 'Чем меньше организационного шума, тем свободнее паломник проживает саму Umrah.',
        },
      ],
    },
  },
  en: {
    category: {
      eyebrow: 'IUMRAH · A NEW WAY TO PILGRIMAGE',
      title: 'A new era of Umrah',
      subtitle: 'Iumrah lifts the idea of a personal Umrah above a list of features: it presents a new way to organize pilgrimage around the pilgrim.',
      slides: [
        {
          id: 'category-main',
          eyebrow: 'IUMRAH · A NEW WAY TO PILGRIMAGE',
          title: 'A new era of Umrah.',
          body: 'Umrah no longer has to fit into a prebuilt trip. Iumrah shapes the journey around your dates, the people you travel with and the comfort level you want — from flights to hotel, from transfer to care.',
          quote: 'Your Umrah. Your way.',
          labels: ['Flight', 'Hotel', 'Transfer', 'Care', 'Advisor', 'eSIM'],
          route: 'Tashkent → Madinah → Makkah',
          journeyMeta: '12–20 October · 2 pilgrims',
          journeyTitle: 'Your Umrah',
          journeySubtitle: 'Core services are gathered into one calm journey.',
          connectedLine: 'One journey. One system.',
          footer: 'Iumrah brings flights, stay and care together as one personal trip system.',
        },
        {
          id: 'category-path',
          eyebrow: 'PERSONAL UMRAH EXPERIENCE',
          title: 'Your Umrah. Your way.',
          body: 'Iumrah does not force the pilgrim into someone else’s format. You choose the dates, the group and the comfort level, while the platform turns everything into one clear structure.',
          quote: 'Not simply services. A new product category around the pilgrim.',
          labels: ['Flight', 'Hotel', 'Pickup', 'Ziyarat', 'Care', 'Guide'],
          route: 'Dates · Family · Comfort level',
          journeyMeta: 'Configured around you',
          journeyTitle: 'Personal Umrah',
          journeySubtitle: 'The route and services adapt to you, not the other way around.',
          connectedLine: 'Control stays with you. Care stays with Iumrah.',
          footer: 'The idea of a personal Umrah comes first — then flights, hotel and service choices.',
        },
      ],
    },
    worship: {
      eyebrow: 'LESS NOISE · MORE WORSHIP',
      title: 'More time for worship',
      subtitle: 'The strongest value is not that booking becomes easier. The real value is that Iumrah removes organizational burden while keeping control with the pilgrim.',
      slides: [
        {
          id: 'worship-main',
          eyebrow: 'LESS WORRY',
          title: 'Less worry. More time for worship.',
          body: 'You choose the journey itself. Iumrah connects flights, hotel, airport pickup, transfer, ziyarat, guidance and Care inside one system. Control stays with you. Complexity stays inside Iumrah.',
          quote: 'Less attention on bookings and logistics. More attention on Umrah itself.',
          labels: ['Flight confirmation', 'Hotel stay', 'Airport pickup', 'Transfer', 'Guide', 'Support'],
          route: 'Everything connected',
          journeyMeta: 'One personal journey',
          journeyTitle: 'Your Umrah',
          journeySubtitle: 'Every trip element stays synchronized inside one system.',
          connectedLine: 'One journey. One system.',
          footer: 'When services move together, the pilgrim can focus more on worship.',
        },
        {
          id: 'worship-control',
          eyebrow: 'CONTROL STAYS WITH YOU',
          title: 'Control stays with you',
          body: 'Iumrah does not take choice away from the pilgrim. You still shape the route, while the platform coordinates services and lowers the operational noise around the trip.',
          quote: 'Control stays with you. Complexity stays inside Iumrah.',
          labels: ['Visa', 'Flights', 'Hotel', 'Transfer', 'Ziyarat', 'Iumrah Care'],
          route: 'Private package · Unified flow',
          journeyMeta: 'Built around the pilgrim',
          journeyTitle: 'One calm structure',
          journeySubtitle: 'One system instead of scattered confirmations, chats and bookings.',
          connectedLine: 'Less worry. More time for worship.',
          footer: 'The less organizational noise there is, the more freely the pilgrim can live the journey.',
        },
      ],
    },
  },
  uz: {
    category: {
      eyebrow: 'IUMRAH · A NEW WAY TO PILGRIMAGE',
      title: 'Umraning yangi davri',
      subtitle: 'Iumrah shaxsiy Umra g‘oyasini oddiy funksiyalar to‘plamidan yuqoriga ko‘taradi: bu ziyoratchi atrofida qurilgan yangi safar formati.',
      slides: [
        {
          id: 'category-main',
          eyebrow: 'IUMRAH · A NEW WAY TO PILGRIMAGE',
          title: 'Umraning yangi davri.',
          body: 'Umra endi tayyor sayohatga moslashish emas. Iumrah safarni sizning sanalaringiz, yaqinlaringiz va qulaylik darajangiz atrofida birlashtiradi — parvozdan mehmonxonagacha, transferdan hamrohlikkacha.',
          quote: 'Sizning Umrangiz. Sizning yo‘lingiz.',
          labels: ['Flight', 'Hotel', 'Transfer', 'Care', 'Advisor', 'eSIM'],
          route: 'Tashkent → Madinah → Makkah',
          journeyMeta: '12–20 October · 2 ziyoratchi',
          journeyTitle: 'Your Umrah',
          journeySubtitle: 'Asosiy servislar bitta sokin safarga yig‘iladi.',
          connectedLine: 'One journey. One system.',
          footer: 'Iumrah parvoz, joylashuv va xizmatlarni bitta shaxsiy safar tizimiga birlashtiradi.',
        },
        {
          id: 'category-path',
          eyebrow: 'PERSONAL UMRAH EXPERIENCE',
          title: 'Sizning Umrangiz. Sizning yo‘lingiz.',
          body: 'Iumrah ziyoratchini boshqalarning formatiga majburlamaydi. Siz sanalarni, safar tarkibini va qulaylik darajasini tanlaysiz, platforma esa barchasini tushunarli tizimga birlashtiradi.',
          quote: 'Bu shunchaki servislar emas. Ziyoratchi atrofida yaratilgan yangi mahsulot kategoriyasi.',
          labels: ['Flight', 'Hotel', 'Pickup', 'Ziyarat', 'Care', 'Guide'],
          route: 'Sanalar · Oila · Qulaylik darajasi',
          journeyMeta: 'Sizga mos tarzda tuzilgan',
          journeyTitle: 'Personal Umrah',
          journeySubtitle: 'Yo‘nalish va servislar Sizga moslashadi, aksincha emas.',
          connectedLine: 'Nazorat sizda. G‘amxo‘rlik Iumrah’da.',
          footer: 'Avval shaxsiy Umra g‘oyasi, keyin esa mehmonxona, parvoz va servis tanlovi.',
        },
      ],
    },
    worship: {
      eyebrow: 'KAMROQ TASHVISH · KO‘PROQ IBODAT',
      title: 'Ko‘proq vaqt ibodat uchun',
      subtitle: 'Iumrahning eng katta qiymati shunchaki bron qilishning qulayligida emas. Asl qiymat — tashkiliy yukni kamaytirib, nazoratni ziyoratchining o‘zida qoldirishida.',
      slides: [
        {
          id: 'worship-main',
          eyebrow: 'KAMROQ TASHVISH',
          title: 'Kamroq tashvish. Ko‘proq vaqt ibodat uchun.',
          body: 'Siz safaringizni tanlaysiz. Iumrah parvoz, mehmonxona, kutib olish, transfer, ziyorat, yo‘l-yo‘riq va Iumrah Care’ni bitta tizimga birlashtiradi. Nazorat sizda qoladi. Murakkablik esa — Iumrah ichida.',
          quote: 'Bronlar va logistika haqida kamroq o‘ylash. Umraning o‘zi haqida ko‘proq o‘ylash.',
          labels: ['Flight confirmation', 'Hotel stay', 'Airport pickup', 'Transfer', 'Guide', 'Support'],
          route: 'Hammasi bog‘langan',
          journeyMeta: 'Bitta shaxsiy safar',
          journeyTitle: 'Your Umrah',
          journeySubtitle: 'Safarning barcha qismlari bitta tizim ichida sinxron ishlaydi.',
          connectedLine: 'One journey. One system.',
          footer: 'Servislar birga ishlaganda, ziyoratchi ko‘proq e’tiborini ibodatga qaratadi.',
        },
        {
          id: 'worship-control',
          eyebrow: 'NAZORAT SIZDA QOLADI',
          title: 'Nazorat sizda qoladi',
          body: 'Iumrah ziyoratchidan tanlovni olib qo‘ymaydi. Siz yo‘nalishni belgilaysiz, platforma esa servislarni muvofiqlashtirib, safar atrofidagi tashkiliy shovqinni kamaytiradi.',
          quote: 'Nazorat sizda qoladi. Murakkablik esa — Iumrah ichida.',
          labels: ['Visa', 'Flights', 'Hotel', 'Transfer', 'Ziyarat', 'Iumrah Care'],
          route: 'Shaxsiy paket · Yagona oqim',
          journeyMeta: 'Ziyoratchi atrofida qurilgan',
          journeyTitle: 'One calm structure',
          journeySubtitle: 'Tarqoq bronlar, chatlar va tasdiqlar o‘rniga bitta tizim.',
          connectedLine: 'Kamroq tashvish. Ko‘proq vaqt ibodat uchun.',
          footer: 'Tashkiliy shovqin qancha kam bo‘lsa, ziyoratchi Umrani shuncha xotirjam yashaydi.',
        },
      ],
    },
  },
  'uz-Cyrl': {
    category: {
      eyebrow: 'IUMRAH · A NEW WAY TO PILGRIMAGE',
      title: 'Умранинг янги даври',
      subtitle: 'Iumrah шахсий Умра ғоясини оддий функциялар тўпламидан юқорига кўтаради: бу зиёратчи атрофида қурилган янги сафар формати.',
      slides: [
        {
          id: 'category-main',
          eyebrow: 'IUMRAH · A NEW WAY TO PILGRIMAGE',
          title: 'Умранинг янги даври.',
          body: 'Умра энди тайёр саёҳатга мослашиш эмас. Iumrah сафарни сизнинг саналарингиз, яқинларингиз ва қулайлик даражангиз атрофида бирлаштиради — парвоздан меҳмонхонагача, трансфердан ҳамроҳликкача.',
          quote: 'Сизнинг Умрангиз. Сизнинг йўлингиз.',
          labels: ['Flight', 'Hotel', 'Transfer', 'Care', 'Advisor', 'eSIM'],
          route: 'Tashkent → Madinah → Makkah',
          journeyMeta: '12–20 October · 2 зиёратчи',
          journeyTitle: 'Your Umrah',
          journeySubtitle: 'Асосий сервислар битта сокин сафарга йиғилади.',
          connectedLine: 'One journey. One system.',
          footer: 'Iumrah парвоз, жойлашув ва хизматларни битта шахсий сафар тизимига бирлаштиради.',
        },
        {
          id: 'category-path',
          eyebrow: 'PERSONAL UMRAH EXPERIENCE',
          title: 'Сизнинг Умрангиз. Сизнинг йўлингиз.',
          body: 'Iumrah зиёратчини бошқаларнинг форматига мажбурламайди. Сиз саналарни, сафар таркибини ва қулайлик даражасини танлайсиз, платформа эса барчасини тушунарли тизимга бирлаштиради.',
          quote: 'Бу шунчаки сервислар эмас. Зиёратчи атрофида яратилган янги маҳсулот категорияси.',
          labels: ['Flight', 'Hotel', 'Pickup', 'Ziyarat', 'Care', 'Guide'],
          route: 'Саналар · Оила · Қулайлик даражаси',
          journeyMeta: 'Сизга мос тарзда тузилган',
          journeyTitle: 'Personal Umrah',
          journeySubtitle: 'Йўналиш ва сервислар Сизга мослашади, аксинча эмас.',
          connectedLine: 'Назорат сизда. Ғамхўрлик Iumrah’да.',
          footer: 'Аввал шахсий Умра ғояси, кейин эса меҳмонхона, парвоз ва сервис танлови.',
        },
      ],
    },
    worship: {
      eyebrow: 'КАМРОҚ ТАШВИШ · КЎПРОҚ ИБОДАТ',
      title: 'Кўпроқ вақт ибодат учун',
      subtitle: 'Iumrah’нинг энг катта қиймати шунчаки брон қилишнинг қулайлигида эмас. Асл қиймат — ташкилий юкни камайтириб, назоратни зиёратчининг ўзида қолдиришида.',
      slides: [
        {
          id: 'worship-main',
          eyebrow: 'КАМРОҚ ТАШВИШ',
          title: 'Камроқ ташвиш. Кўпроқ вақт ибодат учун.',
          body: 'Сиз сафарингизни танлайсиз. Iumrah парвоз, меҳмонхона, кутиб олиш, трансфер, зиёрат, йўл-йўриқ ва Iumrah Care’ни битта тизимга бирлаштиради. Назорат сизда қолади. Мураккаблик эса — Iumrah ичида.',
          quote: 'Бронлар ва логистика ҳақида камроқ ўйлаш. Умранинг ўзи ҳақида кўпроқ ўйлаш.',
          labels: ['Flight confirmation', 'Hotel stay', 'Airport pickup', 'Transfer', 'Guide', 'Support'],
          route: 'Ҳаммаси боғланган',
          journeyMeta: 'Битта шахсий сафар',
          journeyTitle: 'Your Umrah',
          journeySubtitle: 'Сафарнинг барча қисмлари битта тизим ичида синхрон ишлайди.',
          connectedLine: 'One journey. One system.',
          footer: 'Сервислар бирга ишлаганда, зиёратчи кўпроқ эътиборини ибодатга қаратади.',
        },
        {
          id: 'worship-control',
          eyebrow: 'НАЗОРАТ СИЗДА ҚОЛАДИ',
          title: 'Назорат сизда қолади',
          body: 'Iumrah зиёратчидан танловни олиб қўймайди. Сиз йўналишни белгилайсиз, платформа эса сервисларни мувофиқлаштириб, сафар атрофидаги ташкилий шовқинни камайтиради.',
          quote: 'Назорат сизда қолади. Мураккаблик эса — Iumrah ичида.',
          labels: ['Visa', 'Flights', 'Hotel', 'Transfer', 'Ziyarat', 'Iumrah Care'],
          route: 'Шахсий пакет · Ягона оқим',
          journeyMeta: 'Зиёратчи атрофида қурилган',
          journeyTitle: 'One calm structure',
          journeySubtitle: 'Тарқоқ бронлар, чатлар ва тасдиқлар ўрнига битта тизим.',
          connectedLine: 'Камроқ ташвиш. Кўпроқ вақт ибодат учун.',
          footer: 'Ташкилий шовқин қанча кам бўлса, зиёратчи Умрани шунча хотиржам яшайди.',
        },
      ],
    },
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
  const href = type === "system" ? "/products/configurator" : "/products/advisor";

  if (type === "advisor") {
    return (
      <Link href={href} className={styles.productLink} aria-label={copy.title}>
        <article className={styles.productCard} data-product="advisor">
          <div className={styles.advisorField} aria-hidden="true">
            <span className={styles.advisorBlob} data-blob="violet" />
            <span className={styles.advisorBlob} data-blob="pink" />
            <span className={styles.advisorBlob} data-blob="orange" />
            <span className={styles.advisorBlob} data-blob="black" />
            <span className={styles.advisorShade} />
          </div>

          <div className={styles.advisorCardContent}>
            <div className={styles.advisorTopline}>
              <span className={styles.advisorBrand}><Symbol name="mic" size={15} />{copy.eyebrow}</span>
              <span className={styles.productArrow}><Symbol name="arrowRight" size={16} /></span>
            </div>

            <div className={styles.advisorHeroMark} aria-hidden="true">
              <span><Symbol name="waveform" size={42} /></span>
            </div>

            <div className={styles.advisorProductCopy}>
              <h3>{copy.title}</h3>
              <p>{copy.body}</p>
              <span className={styles.advisorProductButton}>{copy.cta}<Symbol name="arrowRight" size={14} /></span>
            </div>
          </div>
        </article>
      </Link>
    );
  }

  return (
    <Link href={href} className={styles.productLink} aria-label={copy.title}>
      <article className={styles.productCard} data-product="system">
        <div className={styles.productTopline}>
          <span>{copy.eyebrow}</span>
          <span className={styles.productArrow}><Symbol name="arrowRight" size={16} /></span>
        </div>

        <div className={styles.productVisual} aria-hidden="true">
          <div className={styles.networkVisual}>
            <span className={styles.networkGlow} />
            <span className={styles.networkBeam} data-beam="a" />
            <span className={styles.networkBeam} data-beam="b" />
            <span className={styles.networkBeam} data-beam="c" />
            <span className={styles.networkBeam} data-beam="d" />
            <span className={styles.networkBeam} data-beam="e" />
            <span className={styles.networkBeam} data-beam="f" />
            <span className={styles.networkPacket} data-packet="one" />
            <span className={styles.networkPacket} data-packet="two" />
            <span className={styles.networkPacket} data-packet="three" />
            <span className={styles.networkNode} data-node="a"><Symbol name="airplane" size={17} /></span>
            <span className={styles.networkNode} data-node="b"><Symbol name="bed" size={17} /></span>
            <span className={styles.networkNode} data-node="c"><Symbol name="car" size={17} /></span>
            <span className={styles.networkNode} data-node="d"><Symbol name="person" size={17} /></span>
            <span className={styles.networkNode} data-node="e"><Symbol name="globe" size={17} /></span>
            <span className={styles.networkNode} data-node="f"><Symbol name="heart" size={17} /></span>
            <span className={styles.networkCore}>
              <Image src="/iumrah-logo-wide.png" alt="" width={430} height={128} className={styles.networkWordmark} />
              <i />
            </span>
          </div>
        </div>

        <div className={styles.productCopy}>
          <h3>{copy.title}</h3>
          <p>{copy.body}</p>
          <span className={styles.productCta}>{copy.cta}<Symbol name="chevronRight" size={14} /></span>
        </div>
      </article>
    </Link>
  );
}


function NarrativeCard({ slide, tone }: { slide: NarrativeSlideCopy; tone: 'category' | 'worship' }) {
  const labelNodes = slide.labels.map((label, index) => (
    <span key={label} className={styles.narrativeChip} data-index={String(index + 1)}>{label}</span>
  ));

  return (
    <article className={styles.narrativeCard} data-tone={tone}>
      <div className={styles.narrativeCardCopy}>
        <span className={styles.narrativeCardEyebrow}>{slide.eyebrow}</span>
        <h3>{slide.title}</h3>
        <p>{slide.body}</p>
        <strong>{slide.quote}</strong>
        <div className={styles.narrativeCardFooter}>{slide.footer}</div>
      </div>

      <div className={styles.narrativeVisual}>
        <div className={styles.narrativeScatter}>{labelNodes}</div>
        <div className={styles.narrativeJourneyCard}>
          <small>{slide.route}</small>
          <span>{slide.journeyMeta}</span>
          <h4>{slide.journeyTitle}</h4>
          <p>{slide.journeySubtitle}</p>
          <b>{slide.connectedLine}</b>
        </div>
      </div>
    </article>
  );
}

function NarrativeSection({ block, tone }: { block: NarrativeBlockCopy; tone: 'category' | 'worship' }) {
  return (
    <section className={styles.narrativeSection} data-tone={tone}>
      <div className={styles.narrativeHeader}>
        <span>{block.eyebrow}</span>
        <h2>{block.title}</h2>
        <p>{block.subtitle}</p>
      </div>

      <div className={styles.narrativeRail}>
        {block.slides.map((slide) => <NarrativeCard key={slide.id} slide={slide} tone={tone} />)}
      </div>
    </section>
  );
}

export function HomePage() {
  const { locale } = useSiteLocale();
  const copy = COPY[locale];
  const extra = EXTRA_COPY[locale];
  const narrative = NARRATIVE_COPY[locale];
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);

  return (
    <div className={styles.page}>
      <main>
        <PlatformMediaNav active="platform" />

        <NarrativeSection block={narrative.category} tone="category" />
        <NarrativeSection block={narrative.worship} tone="worship" />

        <section className={styles.contentSection}>
          <SectionHeader title={copy.audienceTitle} />
          <div className={styles.horizontalRail} data-rail="audience">
            {copy.audience.map((item) => (
              <article className={styles.audienceCard} data-tone={item.tone} key={item.id}>
                <span className={styles.audienceIcon}><Symbol name={item.icon} size={23} /></span>
                <div><h3>{item.title}</h3><p>{item.body}</p></div>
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
              <div className={styles.buildMedia}><Image src="/iumrah/home/configurator-hero.jpeg" alt="Iumrah Configurator" fill sizes="352px" className={styles.coverImage} /></div>
              <div className={styles.buildBody}>
                <div className={styles.buildMeta}><span><Symbol name="sparkles" size={16} />{copy.configuratorBadge}</span><b>{copy.configuratorTime}</b></div>
                <h3>{copy.configuratorTitle}</h3><p>{copy.configuratorBody}</p>
                <PublicButtonLink href="/generator" tone="light" trailingIcon="arrowRight">{copy.configuratorCta}</PublicButtonLink>
              </div>
            </article>

            <article className={styles.buildCard} data-tone="light">
              <div className={styles.buildMedia}><Image src="/iumrah/home/care-showcase.jpeg" alt="Iumrah Care" fill sizes="352px" className={styles.coverImage} /></div>
              <div className={styles.buildBody}>
                <div className={styles.buildMeta}><span><Symbol name="heart" size={16} />{copy.careBadge}</span><b>{copy.careTime}</b></div>
                <h3>{copy.careTitle}</h3><p>{copy.careBody}</p>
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

        <section className={styles.marketingSection}>
          <div className={styles.confidenceStrip} aria-label="Iumrah services">
            <span><Symbol name="bed" size={16} />{extra.confidence[0]}</span>
            <span><Symbol name="airplane" size={16} />{extra.confidence[1]}</span>
            <span><Symbol name="heart" size={16} />{extra.confidence[2]}</span>
          </div>

          <article className={styles.philosophyCard}>
            <span className={styles.marketingBadge}><Symbol name="sparkles" size={14} />Iumrah</span>
            <h2>{extra.philosophyTitle}</h2>
            <p>{extra.philosophyBody}</p>
          </article>

          <article className={styles.connectedCard}>
            <div className={styles.journeyLine} aria-hidden="true">
              {(["airplane", "bed", "car", "location", "heart"] as SymbolName[]).map((icon, index) => (
                <span className={styles.journeyStep} key={icon}><i><Symbol name={icon} size={16} /></i>{index < 4 ? <b /> : null}</span>
              ))}
            </div>
            <h2>{extra.connectedTitle}</h2>
            <p>{extra.connectedBody}</p>
          </article>
        </section>

        <section className={styles.faqSection}>
          <div className={styles.faqHeader}>
            <span>{extra.faqEyebrow}</span>
            <h2>{extra.faqTitle}</h2>
            <p>{extra.faqSubtitle}</p>
          </div>
          <div className={styles.faqList}>
            {extra.faq.map((item) => {
              const open = expandedFaq === item.id;
              return (
                <article key={item.id} className={styles.faqItem} data-open={open ? "true" : "false"}>
                  <button type="button" onClick={() => setExpandedFaq(open ? null : item.id)} aria-expanded={open}>
                    <span>{item.question}</span><Symbol name="chevronDown" size={16} />
                  </button>
                  <div className={styles.faqAnswer}><p>{item.answer}</p></div>
                </article>
              );
            })}
          </div>
        </section>

        <section className={styles.aboutCardSection}>
          <Link href="/about" className={styles.aboutCard}>
            <div className={styles.aboutMedia}><Image src="/iumrah/about/born-in-makkah.jpeg" alt="Iumrah Project" fill sizes="(max-width: 700px) 100vw, 520px" className={styles.coverImage} /></div>
            <div className={styles.aboutCopy}>
              <span>{extra.aboutEyebrow}</span>
              <p>{extra.aboutBody}</p>
              <strong>{extra.aboutCta}<Symbol name="arrowRight" size={16} /></strong>
            </div>
          </Link>
        </section>
      </main>

    </div>
  );
}
