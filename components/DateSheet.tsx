"use client";

import { useEffect, useMemo, useState } from "react";
import type { Language } from "@/lib/domain";
import { XIcon } from "@/components/Icons";

const DAY_MS = 86_400_000;

const content: Record<Language, {
  title: string; dates: string; flexible: string; exact: string; one: string; two: string; reset: string; next: string;
  where: string; tooShort: string; weekdays: string[];
}> = {
  ru: { title: "Когда?", dates: "Даты", flexible: "Гибко", exact: "Точные даты", one: "± 1 день", two: "± 2 дня", reset: "Сбросить", next: "Далее", where: "Откуда", tooShort: "Выберите минимум 3 ночи", weekdays: ["П", "В", "С", "Ч", "П", "С", "В"] },
  uz: { title: "Qachon?", dates: "Sanalar", flexible: "Moslashuvchan", exact: "Aniq sanalar", one: "± 1 kun", two: "± 2 kun", reset: "Tozalash", next: "Keyingi", where: "Qayerdan", tooShort: "Kamida 3 kecha tanlang", weekdays: ["D", "S", "C", "P", "J", "S", "Y"] },
  "uz-cyrl": { title: "Қачон?", dates: "Саналар", flexible: "Мослашувчан", exact: "Аниқ саналар", one: "± 1 кун", two: "± 2 кун", reset: "Тозалаш", next: "Кейинги", where: "Қаердан", tooShort: "Камида 3 кеча танланг", weekdays: ["Д", "С", "Ч", "П", "Ж", "Ш", "Я"] },
  en: { title: "When?", dates: "Dates", flexible: "Flexible", exact: "Exact dates", one: "± 1 day", two: "± 2 days", reset: "Reset", next: "Next", where: "From", tooShort: "Choose at least 3 nights", weekdays: ["M", "T", "W", "T", "F", "S", "S"] },
};

function utcDate(iso: string) { return new Date(`${iso}T00:00:00Z`); }
function isoDate(date: Date) { return date.toISOString().slice(0, 10); }
function addDays(iso: string, days: number) { return isoDate(new Date(utcDate(iso).getTime() + days * DAY_MS)); }
function nights(start: string, end: string) { return start && end ? Math.round((utcDate(end).getTime() - utcDate(start).getTime()) / DAY_MS) : 0; }
function firstOfMonth(iso: string) { const d = utcDate(iso); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)); }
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

export function DateSheet({ lang, from = "", startDate, endDate, flexibleDays, onChange, onClose }: {
  lang: Language;
  from?: string;
  startDate: string;
  endDate: string;
  flexibleDays: 0 | 1 | 2;
  onChange: (value: { startDate: string; endDate: string; flexibleDays: 0 | 1 | 2 }) => void;
  onClose: () => void;
}) {
  const t = content[lang];
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [draftStart, setDraftStart] = useState(startDate);
  const [draftEnd, setDraftEnd] = useState(endDate);
  const [draftFlexible, setDraftFlexible] = useState<0 | 1 | 2>(flexibleDays);
  const [baseMonth, setBaseMonth] = useState(firstOfMonth(startDate || today));

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", onKey); };
  }, [onClose]);

  function choose(date: string) {
    if (date < today) return;
    if (!draftStart || draftEnd) { setDraftStart(date); setDraftEnd(""); return; }
    if (date <= draftStart) { setDraftStart(date); setDraftEnd(""); return; }
    setDraftEnd(date);
  }

  function reset() {
    const start = addDays(today, 10);
    setDraftStart(start);
    setDraftEnd(addDays(start, 7));
    setDraftFlexible(0);
    setBaseMonth(firstOfMonth(start));
  }

  const valid = Boolean(draftStart && draftEnd && nights(draftStart, draftEnd) >= 3);
  const months = Array.from({ length: 12 }, (_, index) => addMonths(baseMonth, index));

  return (
    <div className="portal-overlay selector-overlay" role="dialog" aria-modal="true" aria-label={t.title}>
      <div className="portal-shell selector-shell">
        <div className="selector-closebar">
          <button className="portal-close" type="button" onClick={onClose} aria-label="Close"><XIcon /></button>
        </div>

        <div className="portal-summary-stack selector-summary-stack">
          <div className="portal-summary-row"><span>{t.where}</span><strong>{from}</strong></div>
        </div>

        <section className="portal-card calendar-card selector-card">
          <h2>{t.title}</h2>
          <div className="calendar-mode">
            <button type="button" className={draftFlexible === 0 ? "selected" : ""} onClick={() => setDraftFlexible(0)}>{t.dates}</button>
            <button type="button" className={draftFlexible > 0 ? "selected" : ""} onClick={() => setDraftFlexible(draftFlexible || 1)}>{t.flexible}</button>
          </div>

          <div className="weekday-row">{t.weekdays.map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}</div>

          <div className="months-scroll">
            {months.map((month) => {
              const { count, mondayOffset } = daysForMonth(month);
              const title = new Intl.DateTimeFormat(localeFor(lang), { month: "long", year: "numeric", timeZone: "UTC" }).format(month);
              const key = monthKey(month);
              return (
                <div className="calendar-month" key={key}>
                  <h3>{title}</h3>
                  <div className="calendar-grid">
                    {Array.from({ length: mondayOffset }).map((_, i) => <span className="calendar-empty" key={`empty-${key}-${i}`} />)}
                    {Array.from({ length: count }).map((_, i) => {
                      const day = i + 1;
                      const iso = `${key}-${String(day).padStart(2, "0")}`;
                      const disabled = iso < today;
                      const selectedStart = iso === draftStart;
                      const selectedEnd = iso === draftEnd;
                      const inRange = Boolean(draftStart && draftEnd && iso > draftStart && iso < draftEnd);
                      const column = (mondayOffset + i) % 7;
                      const rangeStart = Boolean(selectedStart && draftEnd && column < 6);
                      const rangeEnd = Boolean(selectedEnd && draftStart && column > 0);
                      const stateClass = [
                        selectedStart || selectedEnd ? "selected" : "",
                        inRange ? "in-range" : "",
                        rangeStart ? "range-start" : "",
                        rangeEnd ? "range-end" : "",
                      ].filter(Boolean).join(" ");
                      return (
                        <button key={iso} type="button" disabled={disabled} className={stateClass} onClick={() => choose(iso)} aria-pressed={selectedStart || selectedEnd}>
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="date-flex-pills">
            {([0, 1, 2] as const).map((value) => (
              <button key={value} type="button" className={draftFlexible === value ? "selected" : ""} onClick={() => setDraftFlexible(value)}>
                {value === 0 ? t.exact : value === 1 ? t.one : t.two}
              </button>
            ))}
          </div>
          {!valid && draftEnd && <p className="calendar-hint">{t.tooShort}</p>}
        </section>

        <div className="portal-bottom-actions selector-bottom-actions">
          <button className="portal-reset" type="button" onClick={reset}>{t.reset}</button>
          <button className="portal-primary" type="button" disabled={!valid} onClick={() => { if (!valid) return; onChange({ startDate: draftStart, endDate: draftEnd, flexibleDays: draftFlexible }); onClose(); }}>{t.next}</button>
        </div>
      </div>
    </div>
  );
}
