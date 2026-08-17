"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { Dictionary, Language } from "@/lib/i18n";
import { CupertinoIcon } from "@/components/CupertinoIcon";

type DateRangePickerProps = {
  open: boolean;
  lang: Language;
  dictionary: Dictionary;
  startDate: string;
  endDate: string;
  flexibleDays: 0 | 1 | 2;
  onApply: (startDate: string, endDate: string, flexibleDays: 0 | 1 | 2) => void;
  onClose: () => void;
};

type Month = { year: number; month: number };

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function toIso(date: Date) {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function fromIso(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}

function monthFromIso(value: string): Month {
  const date = fromIso(value);
  return { year: date.getFullYear(), month: date.getMonth() };
}

function addMonths(value: Month, amount: number): Month {
  const date = new Date(value.year, value.month + amount, 1, 12, 0, 0);
  return { year: date.getFullYear(), month: date.getMonth() };
}

function monthKey(value: Month) {
  return value.year * 12 + value.month;
}

function daysInMonth(value: Month) {
  return new Date(value.year, value.month + 1, 0).getDate();
}

function mondayFirstOffset(value: Month) {
  const weekday = new Date(value.year, value.month, 1).getDay();
  return (weekday + 6) % 7;
}

function isBetween(value: string, start: string, end: string) {
  return Boolean(start && end && value > start && value < end);
}

export function DateRangePicker({
  open,
  lang,
  dictionary: d,
  startDate,
  endDate,
  flexibleDays,
  onApply,
  onClose,
}: DateRangePickerProps) {
  const [draftStart, setDraftStart] = useState(startDate);
  const [draftEnd, setDraftEnd] = useState(endDate);
  const [draftFlexible, setDraftFlexible] = useState<0 | 1 | 2>(flexibleDays);
  const [visibleMonth, setVisibleMonth] = useState<Month>(() => monthFromIso(startDate));

  const todayIso = useMemo(() => toIso(new Date()), []);
  const currentMonth = useMemo(() => monthFromIso(todayIso), [todayIso]);
  const locale = lang === "ru" ? "ru-RU" : lang.startsWith("uz") ? "uz-UZ" : "en-US";


  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const weekdayLabels = useMemo(() => {
    const monday = new Date(2026, 0, 5, 12, 0, 0);
    return Array.from({ length: 7 }, (_, index) =>
      new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(
        new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index, 12, 0, 0),
      ),
    );
  }, [locale]);

  const selectedSummary = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
    if (!draftStart) return d.picker.selectDates;
    if (!draftEnd) return `${formatter.format(fromIso(draftStart))} — …`;
    return `${formatter.format(fromIso(draftStart))} — ${formatter.format(fromIso(draftEnd))}`;
  }, [d.picker.selectDates, draftEnd, draftStart, locale]);

  const chooseDate = (iso: string) => {
    if (iso < todayIso) return;

    if (!draftStart || (draftStart && draftEnd)) {
      setDraftStart(iso);
      setDraftEnd("");
      return;
    }

    if (iso < draftStart) {
      setDraftStart(iso);
      setDraftEnd("");
      return;
    }

    setDraftEnd(iso);
  };

  const renderMonth = (month: Month) => {
    const label = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(
      new Date(month.year, month.month, 1, 12, 0, 0),
    );
    const offset = mondayFirstOffset(month);
    const count = daysInMonth(month);

    return (
      <section className="calendar-month" key={`${month.year}-${month.month}`}>
        <h4>{label}</h4>
        <div className="calendar-grid calendar-weekdays" aria-hidden="true">
          {weekdayLabels.map((weekday, index) => (
            <span key={`${weekday}-${index}`}>{weekday}</span>
          ))}
        </div>
        <div className="calendar-grid calendar-days">
          {Array.from({ length: offset }, (_, index) => (
            <span key={`empty-${index}`} className="calendar-empty" />
          ))}
          {Array.from({ length: count }, (_, index) => {
            const day = index + 1;
            const iso = `${month.year}-${pad(month.month + 1)}-${pad(day)}`;
            const disabled = iso < todayIso;
            const start = iso === draftStart;
            const end = iso === draftEnd;
            const inRange = isBetween(iso, draftStart, draftEnd);

            return (
              <button
                type="button"
                key={iso}
                disabled={disabled}
                onClick={() => chooseDate(iso)}
                className={[
                  "calendar-day",
                  start ? "is-start" : "",
                  end ? "is-end" : "",
                  inRange ? "is-range" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-label={new Intl.DateTimeFormat(locale, { dateStyle: "full" }).format(fromIso(iso))}
              >
                <span>{day}</span>
              </button>
            );
          })}
        </div>
      </section>
    );
  };

  const canGoBack = monthKey(visibleMonth) > monthKey(currentMonth);
  const canApply = Boolean(draftStart && draftEnd);

  return (
    <div className={`search-panel-layer ${open ? "is-open" : ""}`} aria-hidden={!open}>
      <button type="button" className="search-panel-backdrop" onClick={onClose} aria-label="Close" />
      <section className="search-panel calendar-panel" role="dialog" aria-modal="true" aria-label={d.picker.datesTitle}>
        <div className="search-panel__topbar">
          <div className="panel-heading-copy">
            <span className="panel-kicker"><CupertinoIcon name="calendar" size={17} />{d.form.dates}</span>
            <h3>{d.picker.datesTitle}</h3>
          </div>
          <button type="button" className="cupertino-circle-button" onClick={onClose} aria-label="Close">
            <CupertinoIcon name="close" size={22} />
          </button>
        </div>

        <div className="date-selection-summary" aria-live="polite">
          <span className="native-icon blue"><CupertinoIcon name="calendar" size={18} /></span>
          <span>
            <small>{d.picker.selectedDates}</small>
            <strong>{selectedSummary}</strong>
          </span>
        </div>

        <div
          className="calendar-mode-control"
          role="group"
          aria-label={d.picker.flexible}
          style={{ "--segment-index": draftFlexible === 0 ? 0 : 1 } as CSSProperties}
        >
          <button type="button" aria-pressed={draftFlexible === 0} className={draftFlexible === 0 ? "active" : ""} onClick={() => setDraftFlexible(0)}>
            {d.picker.exactDates}
          </button>
          <button type="button" aria-pressed={draftFlexible > 0} className={draftFlexible > 0 ? "active" : ""} onClick={() => setDraftFlexible(draftFlexible === 0 ? 1 : draftFlexible)}>
            {d.picker.flexible}
          </button>
        </div>

        <div className="calendar-nav">
          <button
            type="button"
            className="cupertino-icon-button"
            onClick={() => setVisibleMonth((value) => addMonths(value, -1))}
            disabled={!canGoBack}
            aria-label="Previous month"
          >
            <CupertinoIcon name="chevronLeft" size={18} />
          </button>
          <p>{d.picker.datesHint}</p>
          <button
            type="button"
            className="cupertino-icon-button"
            onClick={() => setVisibleMonth((value) => addMonths(value, 1))}
            aria-label="Next month"
          >
            <CupertinoIcon name="chevronRight" size={18} />
          </button>
        </div>

        <div className="calendar-scroll">
          {renderMonth(visibleMonth)}
          {renderMonth(addMonths(visibleMonth, 1))}
        </div>

        <div className="flex-date-strip">
          {([0, 1, 2] as const).map((days) => (
            <button
              type="button"
              key={days}
              className={draftFlexible === days ? "active" : ""}
              aria-pressed={draftFlexible === days}
              onClick={() => setDraftFlexible(days)}
            >
              {days === 0 ? d.picker.exactDates : days === 1 ? d.picker.plusMinusOne : d.picker.plusMinusTwo}
            </button>
          ))}
        </div>

        <div className="panel-action-bar">
          <button
            type="button"
            className="panel-reset-button"
            onClick={() => {
              setDraftStart(startDate);
              setDraftEnd(endDate);
              setDraftFlexible(0);
            }}
          >
            {d.picker.reset}
          </button>
          <button
            type="button"
            className="apple-primary-button compact"
            disabled={!canApply}
            onClick={() => {
              if (!canApply) return;
              onApply(draftStart, draftEnd, draftFlexible);
              onClose();
            }}
          >
            {d.picker.applyDates}
            <CupertinoIcon name="chevronRight" size={17} />
          </button>
        </div>
      </section>
    </div>
  );
}
