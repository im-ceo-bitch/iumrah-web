import type { Metadata } from "next";
import type { Language } from "@/lib/domain";

export const SITE_URL = "https://iumrah.app";
export const PROJECT_SITE_URL = "https://iumrahproject.com";
export const SITE_NAME = "iumrah";

const hrefLang: Record<Language, string> = {
  en: "en",
  ru: "ru",
  uz: "uz-Latn",
  "uz-cyrl": "uz-Cyrl",
};

const openGraphLocale: Record<Language, string> = {
  en: "en_US",
  ru: "ru_RU",
  uz: "uz_UZ",
  "uz-cyrl": "uz_UZ",
};

const seoCopy = {
  home: {
    en: {
      title: "Personal Umrah Packages — Build Your Umrah",
      description:
        "Build a personal Umrah journey with flights, Makkah and Madinah hotels, transfers, visa, Ziyarat and iumrah Care in one clear package.",
    },
    ru: {
      title: "Умра самостоятельно — персональный пакет Умры",
      description:
        "Соберите персональную поездку на Умру: перелёт, отели в Мекке и Медине, трансфер, виза, зиярат и поддержка iumrah Care в одном пакете.",
    },
    uz: {
      title: "Umra safari — shaxsiy Umra paketini tuzing",
      description:
        "Umra safarini o‘zingizga mos tuzing: parvoz, Makka va Madinadagi mehmonxona, transfer, viza, ziyorat va iumrah Care — bitta paketda.",
    },
    "uz-cyrl": {
      title: "Умра сафари — шахсий Умра пакетини тузинг",
      description:
        "Умра сафарини ўзингизга мос тузинг: парвоз, Макка ва Мадинадаги меҳмонхона, трансфер, виза, зиёрат ва iumrah Care — битта пакетда.",
    },
  },
  project: {
    en: {
      title: "Why iumrah Project Was Born in Makkah",
      description:
        "Read the story behind iumrah Project: born from real experience in Makkah to help pilgrims perform Umrah with more clarity, dignity and independence.",
    },
    ru: {
      title: "Почему создан iumrah Project — история из Мекки",
      description:
        "История iumrah Project: проект родился из реального опыта в Мекке, чтобы помочь паломникам совершать Умру спокойнее, достойнее и независимо.",
    },
    uz: {
      title: "iumrah Project nega Makkada yaratilgan",
      description:
        "iumrah Project hikoyasi: loyiha Makkadagi haqiqiy tajribadan tug‘ilgan va ziyoratchilarga Umrani xotirjam, munosib va mustaqil ado etishga yordam beradi.",
    },
    "uz-cyrl": {
      title: "iumrah Project нега Маккада яратилган",
      description:
        "iumrah Project ҳикояси: лойиҳа Маккадаги ҳақиқий тажрибадан туғилган ва зиёратчиларга Умрани хотиржам, муносиб ва мустақил адо этишга ёрдам беради.",
    },
  },
  build: {
    en: {
      title: "Build an Umrah Package Online",
      description:
        "Create a personal Umrah package online with route, dates, flights, hotels, transfers and services organized around your journey.",
    },
    ru: {
      title: "Собрать пакет Умры онлайн",
      description:
        "Соберите персональный пакет Умры онлайн: маршрут, даты, перелёт, отели, трансферы и сервисы в одной понятной поездке.",
    },
    uz: {
      title: "Umra paketini onlayn tuzing",
      description:
        "Shaxsiy Umra paketini onlayn tuzing: yo‘nalish, sanalar, parvoz, mehmonxona, transfer va xizmatlar bitta tushunarli safarda.",
    },
    "uz-cyrl": {
      title: "Умра пакетини онлайн тузинг",
      description:
        "Шахсий Умра пакетини онлайн тузинг: йўналиш, саналар, парвоз, меҳмонхона, трансфер ва хизматлар битта тушунарли сафарда.",
    },
  },
  support: {
    en: {
      title: "Umrah Support — iumrah Care",
      description:
        "Get practical support for your Umrah journey with iumrah Care before travel, during key stages and when questions appear.",
    },
    ru: {
      title: "Поддержка во время Умры — iumrah Care",
      description:
        "Практическая поддержка паломников iumrah Care до поездки, во время ключевых этапов Умры и когда появляются вопросы.",
    },
    uz: {
      title: "Umra davomida yordam — iumrah Care",
      description:
        "iumrah Care bilan Umra safaridan oldin, muhim bosqichlarda va savollar paydo bo‘lganda amaliy yordam oling.",
    },
    "uz-cyrl": {
      title: "Умра давомида ёрдам — iumrah Care",
      description:
        "iumrah Care билан Умра сафаридан олдин, муҳим босқичларда ва саволлар пайдо бўлганда амалий ёрдам олинг.",
    },
  },
} as const;

export type SeoPage = keyof typeof seoCopy;

function routeFor(lang: Language, page: SeoPage) {
  if (page === "home") return `/${lang}`;
  return `/${lang}/${page}`;
}

export function languageAlternates(page: SeoPage) {
  const languages = Object.fromEntries(
    (Object.keys(hrefLang) as Language[]).map((lang) => [hrefLang[lang], routeFor(lang, page)]),
  );

  return {
    ...languages,
    "x-default": routeFor("en", page),
  };
}

export function pageMetadata(lang: Language, page: SeoPage): Metadata {
  const content = seoCopy[page][lang];
  const canonical = routeFor(lang, page);
  const ogTitle = `${content.title} | ${SITE_NAME}`;

  return {
    title: content.title,
    description: content.description,
    alternates: {
      canonical,
      languages: languageAlternates(page),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "website",
      url: canonical,
      siteName: SITE_NAME,
      title: ogTitle,
      description: content.description,
      locale: openGraphLocale[lang],
      alternateLocale: (Object.keys(openGraphLocale) as Language[])
        .filter((code) => code !== lang)
        .map((code) => openGraphLocale[code]),
      images: [
        {
          url: "/iumrah-logo-square.png",
          width: 512,
          height: 512,
          alt: "iumrah Project",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: content.description,
      images: ["/iumrah-logo-square.png"],
    },
  };
}


function projectDomainRoute(lang: Language) {
  return lang === "en" ? "/" : `/${lang}`;
}

export function projectDomainAlternates() {
  const languages = Object.fromEntries(
    (Object.keys(hrefLang) as Language[]).map((lang) => [
      hrefLang[lang],
      `${PROJECT_SITE_URL}${projectDomainRoute(lang)}`,
    ]),
  );

  return {
    ...languages,
    "x-default": `${PROJECT_SITE_URL}/`,
  };
}

export function projectDomainMetadata(lang: Language): Metadata {
  const content = seoCopy.project[lang];
  const canonical = `${PROJECT_SITE_URL}${projectDomainRoute(lang)}`;
  const ogTitle = `${content.title} | iumrah Project`;

  return {
    title: content.title,
    description: content.description,
    alternates: {
      canonical,
      languages: projectDomainAlternates(),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "website",
      url: canonical,
      siteName: "iumrah Project",
      title: ogTitle,
      description: content.description,
      locale: openGraphLocale[lang],
      alternateLocale: (Object.keys(openGraphLocale) as Language[])
        .filter((code) => code !== lang)
        .map((code) => openGraphLocale[code]),
      images: [
        {
          url: `${SITE_URL}/iumrah-logo-square.png`,
          width: 512,
          height: 512,
          alt: "iumrah Project",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: content.description,
      images: [`${SITE_URL}/iumrah-logo-square.png`],
    },
  };
}

export function pageLanguageTag(lang: Language) {
  return hrefLang[lang];
}
