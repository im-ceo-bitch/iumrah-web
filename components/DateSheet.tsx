"use client";

import { useEffect, type ChangeEvent } from "react";
import { CalendarIcon, CheckIcon, XIcon } from "@/components/Icons";
import type { Copy } from "@/lib/i18n";

export function DateSheet({ open, text, startDate, endDate, flexibleDays, onChange, onClose }: {
  open: boolean;
  text: Copy;
  startDate: string;
  endDate: string;
  flexibleDays: 0 | 1 | 2;
  onChange: (value: { startDate: string; endDate: string; flexibleDays: 0 | 1 | 2 }) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <div className="sheet-layer" data-open={open} aria-hidden={!open}>
      <button className="sheet-scrim" type="button" onClick={onClose} aria-label="Close" tabIndex={open ? 0 : -1} />
      <section className="sheet-card" role="dialog" aria-modal="true" aria-label={text.dateTitle}>
        <div className="sheet-grabber" aria-hidden="true" />
        <div className="sheet-heading">
          <div><span className="sheet-icon"><CalendarIcon /></span><div><p>IUMRAH TRIP</p><h2>{text.dateTitle}</h2></div></div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close" tabIndex={open ? 0 : -1}><XIcon /></button>
        </div>
        <div className="date-fields">
          <label><span>{text.start}</span><input tabIndex={open ? 0 : -1} type="date" value={startDate} onChange={(event: ChangeEvent<HTMLInputElement>) => onChange({ startDate: event.target.value, endDate, flexibleDays })} /></label>
          <label><span>{text.end}</span><input tabIndex={open ? 0 : -1} type="date" min={startDate} value={endDate} onChange={(event: ChangeEvent<HTMLInputElement>) => onChange({ startDate, endDate: event.target.value, flexibleDays })} /></label>
        </div>
        <div className="sheet-section-label">{text.flexibility}</div>
        <div className="segment-control three">
          {[0, 1, 2].map((value) => (
            <button key={value} tabIndex={open ? 0 : -1} type="button" className={flexibleDays === value ? "selected" : ""} aria-pressed={flexibleDays === value} onClick={() => onChange({ startDate, endDate, flexibleDays: value as 0 | 1 | 2 })}>
              {flexibleDays === value && <CheckIcon />}{value === 0 ? text.exact : value === 1 ? text.flexible1 : text.flexible2}
            </button>
          ))}
        </div>
        <button className="primary-button" tabIndex={open ? 0 : -1} type="button" onClick={onClose}>{text.done}</button>
      </section>
    </div>
  );
}
