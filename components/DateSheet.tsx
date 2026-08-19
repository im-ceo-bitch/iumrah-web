"use client";

import { useEffect, useState } from "react";
import type { Language } from "@/lib/domain";
import { CalendarIcon, XIcon } from "@/components/Icons";

const DAY_MS = 86_400_000;

const content: Record<Language, {
  title: string;
  subtitle: string;
  departure: string;
  returning: string;
  choose: string;
  exact: string;
  one: string;
  two: string;
  reset: string;
  apply: string;
  tooShort: string;
  weekdays: string[];
}> = {
  ru: {
    title: "Выберите даты",
    subtitle: "Сначала выберите день вылета, затем день возвращения.",
    departure: "Вылет",
    returning: "Возвращение",
    choose: "Выберите дату",
    exact: "Точные даты",
    one: "± 1 день",
    two: "± 2 дня",
    reset: "Очистить",
    apply: "Применить",
    tooShort: "Поездка должна быть минимум на 3 ночи.",
    weekdays: ["П", "В", "С", "Ч", "П", "С", "В"],
  },
  uz: {
    title: "Sanalarni tanlang",
    subtitle: "Avval uchish kunini, keyin qaytish kunini tanlang.",
    departure: "Uchish",
    returning: "Qaytish",
    choose: "Sanani tanlang",
    exact: "Aniq sanalar",
    one: "± 1 kun",
    two: "± 2 kun",
    reset: "Tozalash",
    apply: "Qo‘llash",
    tooShort: "Safar kamida 3 kecha bo‘lishi kerak.",
    weekdays: ["D", "S", "C", "P", "J", "S", "Y"],
  },
  "uz-cyrl": {
    title: "Саналарни танланг",
    subtitle: "Аввал учиш кунини, кейин қайтиш кунини танланг.",
    departure: "Учиш",
    returning: "Қайтиш",
    choose: "Санани танланг",
    exact: "Аниқ саналар",
    one: "± 1 кун",
    two: "± 2 кун",
    reset: "Тозалаш",
    apply: "Қўллаш",
    tooShort: "Сафар камида 3 кеча бўлиши керак.",
    weekdays: ["Д", "С", "Ч", "П", "Ж", "Ш", "Я"],
  },
  en: {
    title: "Choose dates",
    subtitle: "Choose your departure day first, then your return day.",
    departure: "Departure",
    returning: "Return",
    choose: "Choose date",
    exact: "Exact dates",
    one: "± 1 day",
    two: "± 2 days",
    reset: "Clear",
    apply: "Apply",
    tooShort: "The journey must be at least 3 nights.",
    weekdays: ["M", "T", "W", "T", "F", "S", "S"],
  },
};

function utcDate(iso: string) { return new Date(`${iso}T00:00:00Z`); }
function firstOfMonth(iso: string) {
  const d = utcDate(iso);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
}
function addMonths(date: Date, count: number) { return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + count, 1)); }
function monthKey(date: Date) { return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`; }
function daysForMonth(month: Date) {
  const year = month.getUTCFullYear();
  const index = month.getUTCMonth();
  return {
    count: new Date(Date.UTC(year, index + 1, 0)).getUTCDate(),
    mondayOffset: (new Date(Date.UTC(year, index, 1)).getUTCDay() + 6) % 7,
  };
}
function localeFor(lang: Language) { return lang === "uz-cyrl" ? "uz-Cyrl-UZ" : lang === "uz" ? "uz-Latn-UZ" : lang; }
function nights(start: string, end: string) {
  if (!start || !end) return 0;
  return Math.round((utcDate(end).getTime() - utcDate(start).getTime()) / DAY_MS);
}
function prettyDate(iso: string, lang: Language) {
  if (!iso) return "";
  return new Intl.DateTimeFormat(localeFor(lang), { day: "numeric", month: "long", timeZone: "UTC" }).format(utcDate(iso));
}

export function DateSheet({ lang, startDate, endDate, flexibleDays, onChange, onClose }: {
  lang: Language;
  startDate: string;
  endDate: string;
  flexibleDays: 0 | 1 | 2;
  onChange: (value: { startDate: string; endDate: string; flexibleDays: 0 | 1 | 2 }) => void;
  onClose: () => void;
}) {
  const t = content[lang];
  const [today] = useState(() => new Date().toISOString().slice(0, 10));
  const [draftStart, setDraftStart] = useState(startDate);
  const [draftEnd, setDraftEnd] = useState(endDate);
  const [draftFlexible, setDraftFlexible] = useState<0 | 1 | 2>(flexibleDays);
  const baseMonth = firstOfMonth(startDate || today);
  const months = Array.from({ length: 14 }, (_, index) => addMonths(baseMonth, index));
  const valid = Boolean(draftStart && draftEnd && nights(draftStart, draftEnd) >= 3);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  function choose(date: string) {
    if (date < today) return;
    if (!draftStart || draftEnd) {
      setDraftStart(date);
      setDraftEnd("");
      return;
    }
    if (date <= draftStart) {
      setDraftStart(date);
      setDraftEnd("");
      return;
    }
    setDraftEnd(date);
  }

  function reset() {
    setDraftStart("");
    setDraftEnd("");
    setDraftFlexible(0);
  }

  return <div className="date-picker-overlay" role="dialog" aria-modal="true" aria-label={t.title}>
    <section className="date-picker-shell">
      <header className="date-picker-header">
        <div>
          <p className="eyebrow">IUMRAH</p>
          <h2>{t.title}</h2>
          <p>{t.subtitle}</p>
        </div>
        <button className="round-control" type="button" onClick={onClose} aria-label="Close"><XIcon /></button>
      </header>

      <div className="date-picker-summary">
        <div className={draftStart ? "selected" : ""}>
          <span className="date-picker-summary-icon"><CalendarIcon /></span>
          <span><small>{t.departure}</small><strong>{draftStart ? prettyDate(draftStart, lang) : t.choose}</strong></span>
        </div>
        <div className={draftEnd ? "selected" : ""}>
          <span className="date-picker-summary-icon"><CalendarIcon /></span>
          <span><small>{t.returning}</small><strong>{draftEnd ? prettyDate(draftEnd, lang) : t.choose}</strong></span>
        </div>
      </div>

      <div className="date-picker-weekdays">{t.weekdays.map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}</div>

      <div className="date-picker-months">
        {months.map((month) => {
          const { count, mondayOffset } = daysForMonth(month);
          const key = monthKey(month);
          const title = new Intl.DateTimeFormat(localeFor(lang), { month: "long", year: "numeric", timeZone: "UTC" }).format(month);
          return <section className="date-picker-month" key={key}>
            <h3>{title}</h3>
            <div className="date-picker-grid">
              {Array.from({ length: mondayOffset }).map((_, index) => <span key={`blank-${key}-${index}`} />)}
              {Array.from({ length: count }).map((_, index) => {
                const day = index + 1;
                const iso = `${key}-${String(day).padStart(2, "0")}`;
                const disabled = iso < today;
                const edge = iso === draftStart || iso === draftEnd;
                const inRange = Boolean(draftStart && draftEnd && iso > draftStart && iso < draftEnd);
                return <button
                  key={iso}
                  type="button"
                  disabled={disabled}
                  className={`${edge ? "selected" : ""}${inRange ? " in-range" : ""}`}
                  onClick={() => choose(iso)}
                  aria-pressed={edge}
                >{day}</button>;
              })}
            </div>
          </section>;
        })}
      </div>

      <footer className="date-picker-footer">
        <div className="date-flex-pills compact">
          {([0, 1, 2] as const).map((value) => <button key={value} type="button" className={draftFlexible === value ? "selected" : ""} onClick={() => setDraftFlexible(value)}>{value === 0 ? t.exact : value === 1 ? t.one : t.two}</button>)}
        </div>
        {!valid && draftEnd ? <p className="calendar-hint">{t.tooShort}</p> : null}
        <div className="date-picker-actions">
          <button className="date-picker-clear" type="button" onClick={reset}>{t.reset}</button>
          <button className="date-picker-apply" type="button" disabled={!valid} onClick={() => {
            if (!valid) return;
            onChange({ startDate: draftStart, endDate: draftEnd, flexibleDays: draftFlexible });
            onClose();
          }}>{t.apply}</button>
        </div>
      </footer>
    </section>
  </div>;
}
