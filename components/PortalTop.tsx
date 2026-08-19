"use client";

import type { Language } from "@/lib/domain";
import { BedIcon, LayersIcon, PlaneIcon, XIcon } from "@/components/Icons";

const labels: Record<Language, { trip: string; hotels: string; services: string; close: string }> = {
  ru: { trip: "Поездка", hotels: "Отели", services: "Услуги", close: "Закрыть" },
  uz: { trip: "Safar", hotels: "Mehmonxona", services: "Xizmatlar", close: "Yopish" },
  "uz-cyrl": { trip: "Сафар", hotels: "Меҳмонхона", services: "Хизматлар", close: "Ёпиш" },
  en: { trip: "Trip", hotels: "Hotels", services: "Services", close: "Close" },
};

export function PortalTop({ lang, onClose }: { lang: Language; onClose: () => void }) {
  const t = labels[lang];
  return (
    <div className="portal-topbar">
      <div className="portal-tabs" aria-label="Trip sections">
        <div className="portal-tab active"><span className="portal-emoji" aria-hidden="true"><PlaneIcon /></span><strong>{t.trip}</strong></div>
        <div className="portal-tab"><span className="portal-emoji" aria-hidden="true"><BedIcon /></span><strong>{t.hotels}</strong></div>
        <div className="portal-tab"><span className="portal-emoji" aria-hidden="true"><LayersIcon /></span><strong>{t.services}</strong></div>
      </div>
      <button className="portal-close" type="button" onClick={onClose} aria-label={t.close}><XIcon /></button>
    </div>
  );
}
