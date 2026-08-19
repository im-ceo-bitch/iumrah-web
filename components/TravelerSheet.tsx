"use client";

import { useEffect, useState } from "react";
import type { Language, Travelers } from "@/lib/domain";
import { MinusIcon, PlusIcon, SearchIcon, XIcon } from "@/components/Icons";

const content: Record<Language, {
  title: string; adults: string; adultsSub: string; children: string; childrenSub: string; infants: string; infantsSub: string; rooms: string; roomsSub: string;
  clear: string; done: string; where: string; when: string;
}> = {
  ru: { title: "Кто", adults: "Взрослые", adultsSub: "От 13 лет", children: "Дети", childrenSub: "Возраст от 2 до 12", infants: "Младенцы", infantsSub: "Младше 2 лет", rooms: "Комнаты", roomsSub: "Количество номеров", clear: "Очистить всё", done: "Готово", where: "Откуда", when: "Когда" },
  uz: { title: "Kim", adults: "Kattalar", adultsSub: "13 yoshdan", children: "Bolalar", childrenSub: "2–12 yosh", infants: "Chaqaloqlar", infantsSub: "2 yoshgacha", rooms: "Xonalar", roomsSub: "Xonalar soni", clear: "Tozalash", done: "Tayyor", where: "Qayerdan", when: "Qachon" },
  "uz-cyrl": { title: "Ким", adults: "Катталар", adultsSub: "13 ёшдан", children: "Болалар", childrenSub: "2–12 ёш", infants: "Чақалоқлар", infantsSub: "2 ёшгача", rooms: "Хоналар", roomsSub: "Хоналар сони", clear: "Тозалаш", done: "Тайёр", where: "Қаердан", when: "Қачон" },
  en: { title: "Who", adults: "Adults", adultsSub: "Age 13+", children: "Children", childrenSub: "Age 2 to 12", infants: "Infants", infantsSub: "Under 2", rooms: "Rooms", roomsSub: "Number of rooms", clear: "Clear all", done: "Done", where: "From", when: "When" },
};

function Stepper({ value, min, max, onChange }: { value: number; min: number; max: number; onChange: (value: number) => void }) {
  return (
    <div className="portal-stepper">
      <button type="button" aria-label="Decrease" disabled={value <= min} onClick={() => onChange(value - 1)}><MinusIcon /></button>
      <strong aria-live="polite">{value}</strong>
      <button type="button" aria-label="Increase" disabled={value >= max} onClick={() => onChange(value + 1)}><PlusIcon /></button>
    </div>
  );
}

export function TravelerSheet({ lang, from, dateLabel, value, onChange, onClose }: {
  lang: Language;
  from: string;
  dateLabel: string;
  value: Travelers;
  onChange: (value: Travelers) => void;
  onClose: () => void;
}) {
  const t = content[lang];
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", onKey); };
  }, [onClose]);

  const row = (key: keyof Travelers, title: string, subtitle: string, min: number, max: number) => (
    <div className="portal-traveler-row" key={key}>
      <div><strong>{title}</strong><span>{subtitle}</span></div>
      <Stepper value={draft[key]} min={min} max={max} onChange={(next) => setDraft({ ...draft, [key]: next })} />
    </div>
  );

  return (
    <div className="portal-overlay selector-overlay" role="dialog" aria-modal="true" aria-label={t.title}>
      <button className="selector-scrim" type="button" onClick={onClose} aria-label="Close" />
      <div className="portal-shell selector-shell traveler-selector-shell">
        <div className="selector-closebar">
          <button className="portal-close" type="button" onClick={onClose} aria-label="Close"><XIcon /></button>
        </div>

        <div className="portal-summary-stack selector-summary-stack">
          <div className="portal-summary-row"><span>{t.where}</span><strong>{from}</strong></div>
          <div className="portal-summary-row"><span>{t.when}</span><strong>{dateLabel}</strong></div>
        </div>

        <section className="portal-card traveler-card selector-card">
          <h2>{t.title}</h2>
          <div className="portal-traveler-list">
            {row("adults", t.adults, t.adultsSub, 1, 10)}
            {row("children", t.children, t.childrenSub, 0, 8)}
            {row("infants", t.infants, t.infantsSub, 0, 4)}
            {row("rooms", t.rooms, t.roomsSub, 1, 6)}
          </div>
        </section>

        <div className="portal-bottom-actions selector-bottom-actions traveler-bottom-actions">
          <button className="portal-reset" type="button" onClick={() => setDraft({ adults: 2, children: 0, infants: 0, rooms: 1 })}>{t.clear}</button>
          <button className="portal-primary traveler-done" type="button" onClick={() => { onChange(draft); onClose(); }}><SearchIcon />{t.done}</button>
        </div>
      </div>
    </div>
  );
}
