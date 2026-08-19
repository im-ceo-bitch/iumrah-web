"use client";

import Link from "next/link";
import type { Language } from "@/lib/domain";
import { GlobeIcon, HeadsetIcon, MessageIcon, ShieldCheckIcon } from "@/components/Icons";

const copy = {
  ru: {
    title: "Support",
    subtitle: "iumrah Care сопровождает паломника на каждом этапе поездки.",
    care: "iumrah Care 24/7",
    careText: "Сотрудники iumrah сопровождают вас на каждом этапе поездки удалённо — от подготовки до возвращения домой.",
    live: "Чат с сотрудником",
    liveText: "Персональный диалог 1-на-1 будет привязан к вашему Booking и конкретной поездке.",
    status: "Backend чата подключим отдельным D1 / Durable Object слоем, не меняя интерфейс.",
    settings: "Настройки",
    language: "Язык",
  },
  en: {
    title: "Support",
    subtitle: "iumrah Care supports the pilgrim throughout the journey.",
    care: "iumrah Care 24/7",
    careText: "iumrah staff support you remotely at every stage, from preparation until you return home.",
    live: "Chat with a staff member",
    liveText: "A private 1-to-1 conversation will be linked to your Booking and specific journey.",
    status: "The chat backend can be attached later through D1 / Durable Objects without changing this UI.",
    settings: "Settings",
    language: "Language",
  },
} as const;

export function SupportPage({ lang }: { lang: Language }) {
  const text = lang === "en" ? copy.en : copy.ru;
  return <main className="app-page support-page">
    <header className="app-page-header"><p className="eyebrow">IUMRAH CARE</p><h1>{text.title}</h1><p>{text.subtitle}</p></header>
    <section className="support-care-card"><span className="support-big-icon"><ShieldCheckIcon /></span><div><h2>{text.care}</h2><p>{text.careText}</p></div></section>
    <section className="support-chat-card"><div className="support-chat-head"><span className="color-icon purple"><MessageIcon /></span><div><h2>{text.live}</h2><p>{text.liveText}</p></div></div><div className="support-foundation-note"><HeadsetIcon /><span>{text.status}</span></div></section>
    <section className="settings-card"><h2>{text.settings}</h2><div className="settings-row"><GlobeIcon /><span>{text.language}</span><div className="settings-languages"><Link className={lang === "ru" ? "active" : ""} href="/ru/support">RU</Link><Link className={lang === "uz" ? "active" : ""} href="/uz/support">UZ</Link><Link className={lang === "uz-cyrl" ? "active" : ""} href="/uz-cyrl/support">ЎЗ</Link><Link className={lang === "en" ? "active" : ""} href="/en/support">EN</Link></div></div></section>
  </main>;
}
