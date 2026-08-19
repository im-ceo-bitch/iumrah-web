/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
import type { Language } from "@/lib/domain";

const stageText: Record<Language, string[]> = {
  ru: [
    "Ищем подходящие авиабилеты…",
    "Сравниваем варианты перелёта…",
    "Ищем лучшие отели в Мекке…",
    "Подбираем лучшие отели в Медине…",
    "Добавляем трансфер и сервисы…",
    "Собираем четыре варианта вашей Умры…",
    "Почти готово…",
  ],
  uz: [
    "Mos aviachiptalarni qidiryapmiz…",
    "Parvoz variantlarini solishtiryapmiz…",
    "Makkadagi eng yaxshi mehmonxonalarni qidiryapmiz…",
    "Madinadagi eng yaxshi variantlarni tanlayapmiz…",
    "Transfer va xizmatlarni qo‘shyapmiz…",
    "Umrangiz uchun to‘rtta variant tuzyapmiz…",
    "Deyarli tayyor…",
  ],
  "uz-cyrl": [
    "Мос авиачипталарни қидиряпмиз…",
    "Парвоз вариантларини солиштиряпмиз…",
    "Маккадаги энг яхши меҳмонхоналарни қидиряпмиз…",
    "Мадинадаги энг яхши вариантларни танлаяпмиз…",
    "Трансфер ва хизматларни қўшяпмиз…",
    "Умрангиз учун тўртта вариант тузяпмиз…",
    "Деярли тайёр…",
  ],
  en: [
    "Finding suitable flights…",
    "Comparing flight options…",
    "Finding the best Makkah hotels…",
    "Choosing the best Madinah stays…",
    "Adding transfer and services…",
    "Building four Umrah options…",
    "Almost ready…",
  ],
};

const readyText: Record<Language, { title: string; subtitle: string }> = {
  ru: { title: "Готово", subtitle: "iumrah собрал для вас лучшие варианты поездки." },
  uz: { title: "Tayyor", subtitle: "iumrah siz uchun eng yaxshi sayohat variantlarini yig‘di." },
  "uz-cyrl": { title: "Тайёр", subtitle: "iumrah сиз учун энг яхши саёҳат вариантларини йиғди." },
  en: { title: "Ready", subtitle: "iumrah has built the best journey options for you." },
};

export function GenerationScreen({ lang, ready }: { lang: Language; ready: boolean }) {
  const [stage, setStage] = useState(0);
  const [showReadyCopy, setShowReadyCopy] = useState(false);
  const messages = useMemo(() => stageText[lang], [lang]);

  useEffect(() => {
    if (ready) return;
    const delays = [0, 5000, 11000, 18000, 26000, 35000, 47000];
    const timers = delays.slice(1).map((delay, index) => window.setTimeout(() => setStage(index + 1), delay));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => setShowReadyCopy(true), 6200);
    return () => window.clearTimeout(timer);
  }, [ready]);

  return <div className="generation-screen" role="status" aria-live="polite">
    <div className="generation-content">
      <video
        key={ready ? "ready" : "search"}
        className="generation-video"
        src={ready ? "/media/iumrah-generator-ready.mp4" : "/media/iumrah-generator-search.mp4"}
        autoPlay
        muted
        playsInline
        loop={!ready}
      />
      {ready ? <div className={`generation-ready-copy${showReadyCopy ? " visible" : ""}`}>
        <img className="generation-logo" src="/iumrah-logo-brand-white.png" alt="iumrah Project" />
        <h2>{readyText[lang].title}</h2>
        <p>{readyText[lang].subtitle}</p>
      </div>
      : <>
        <img className="generation-logo subtle" src="/iumrah-logo-brand-white.png" alt="iumrah Project" />
        <p className="generation-stage">{messages[Math.min(stage, messages.length - 1)]}</p>
      </>}
    </div>
  </div>;
}
