"use client";

import { useEffect } from "react";
import { PeopleIcon, XIcon } from "@/components/Icons";
import type { Travelers } from "@/lib/domain";
import type { Copy } from "@/lib/i18n";

function Stepper({ value, min, max, active, onChange }: { value: number; min: number; max: number; active: boolean; onChange: (value: number) => void }) {
  return (
    <div className="stepper">
      <button tabIndex={active ? 0 : -1} type="button" aria-label="Decrease" disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <strong aria-live="polite">{value}</strong>
      <button tabIndex={active ? 0 : -1} type="button" aria-label="Increase" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}

export function TravelerSheet({ open, text, value, onChange, onClose }: { open: boolean; text: Copy; value: Travelers; onChange: (value: Travelers) => void; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const row = (key: keyof Travelers, title: string, subtitle: string, min: number, max: number) => (
    <div className="traveler-row" key={key}>
      <div><strong>{title}</strong>{subtitle && <span>{subtitle}</span>}</div>
      <Stepper value={value[key]} min={min} max={max} active={open} onChange={(number) => onChange({ ...value, [key]: number })} />
    </div>
  );

  return (
    <div className="sheet-layer" data-open={open} aria-hidden={!open}>
      <button className="sheet-scrim" tabIndex={open ? 0 : -1} type="button" onClick={onClose} aria-label="Close" />
      <section className="sheet-card" role="dialog" aria-modal="true" aria-label={text.travelerTitle}>
        <div className="sheet-grabber" aria-hidden="true" />
        <div className="sheet-heading">
          <div><span className="sheet-icon"><PeopleIcon /></span><div><p>IUMRAH TRIP</p><h2>{text.travelerTitle}</h2></div></div>
          <button className="icon-button" tabIndex={open ? 0 : -1} type="button" onClick={onClose} aria-label="Close"><XIcon /></button>
        </div>
        <div className="traveler-list">
          {row("adults", text.adults, text.adultSub, 1, 10)}
          {row("children", text.children, text.childSub, 0, 8)}
          {row("infants", text.infants, text.infantSub, 0, 4)}
          {row("rooms", text.rooms, "", 1, 6)}
        </div>
        <button className="primary-button" tabIndex={open ? 0 : -1} type="button" onClick={onClose}>{text.done}</button>
      </section>
    </div>
  );
}
