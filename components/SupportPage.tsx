"use client";

import Link from "next/link";
import type { Language } from "@/lib/domain";
import { GlobeIcon, ShieldCheckIcon } from "@/components/Icons";

const copy = {
  ru: {
    title: "Поддержка",
    subtitle: "iumrah Care сопровождает паломника на каждом этапе поездки.",
    care: "iumrah Care 24/7",
    careText: "Сотрудники iumrah сопровождают вас на каждом этапе поездки удалённо — от подготовки до возвращения домой.",
    settings: "Настройки",
    language: "Язык",
  },
  uz: {
    title: "Yordam",
    subtitle: "iumrah Care ziyoratchini safarning har bir bosqichida qo‘llab-quvvatlaydi.",
    care: "iumrah Care 24/7",
    careText: "iumrah xodimlari tayyorgarlikdan uyga qaytguningizgacha safarning har bir bosqichida masofadan yordam beradi.",
    settings: "Sozlamalar",
    language: "Til",
  },
  "uz-cyrl": {
    title: "Ёрдам",
    subtitle: "iumrah Care зиёратчини сафарнинг ҳар бир босқичида қўллаб-қувватлайди.",
    care: "iumrah Care 24/7",
    careText: "iumrah ходимлари тайёргарликдан уйга қайтгунингизгача сафарнинг ҳар бир босқичида масофадан ёрдам беради.",
    settings: "Созламалар",
    language: "Тил",
  },
  en: {
    title: "Support",
    subtitle: "iumrah Care supports the pilgrim throughout the journey.",
    care: "iumrah Care 24/7",
    careText: "iumrah staff support you remotely at every stage, from preparation until you return home.",
    settings: "Settings",
    language: "Language",
  },
} as const;

export function SupportPage({ lang }: { lang: Language }) {
  const text = copy[lang];
  return <main className="app-page support-page">
    <header className="app-page-header"><p className="eyebrow">IUMRAH CARE</p><h1>{text.title}</h1><p>{text.subtitle}</p></header>
    <section className="support-care-card"><span className="support-big-icon"><ShieldCheckIcon /></span><div><h2>{text.care}</h2><p>{text.careText}</p></div></section>
    <section className="settings-card"><h2>{text.settings}</h2><div className="settings-row"><GlobeIcon /><span>{text.language}</span><div className="settings-languages"><Link className={lang === "ru" ? "active" : ""} href="/ru/support">RU</Link><Link className={lang === "uz" ? "active" : ""} href="/uz/support">UZ</Link><Link className={lang === "uz-cyrl" ? "active" : ""} href="/uz-cyrl/support">ЎЗ</Link><Link className={lang === "en" ? "active" : ""} href="/en/support">EN</Link></div></div></section>
  </main>;
}
