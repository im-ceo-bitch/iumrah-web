"use client";

import { useEffect } from "react";
import type { Dictionary } from "@/lib/i18n";
import { CupertinoIcon } from "@/components/CupertinoIcon";

export type TravelerCounts = {
  adults: number;
  children: number;
  infants: number;
  rooms: number;
};

type Props = {
  open: boolean;
  dictionary: Dictionary;
  counts: TravelerCounts;
  onChange: (next: TravelerCounts) => void;
  onClose: () => void;
};

type CountKey = keyof TravelerCounts;

export function TravelersPicker({ open, dictionary: d, counts, onChange, onClose }: Props) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const totalPilgrims = counts.adults + counts.children + counts.infants;

  const rows: Array<{
    key: CountKey;
    title: string;
    hint: string;
    minimum: number;
    maximum: number;
  }> = [
    { key: "adults", title: d.picker.adults, hint: d.picker.adultsHint, minimum: 1, maximum: 12 },
    { key: "children", title: d.picker.children, hint: d.picker.childrenHint, minimum: 0, maximum: 8 },
    { key: "infants", title: d.picker.infants, hint: d.picker.infantsHint, minimum: 0, maximum: 4 },
    { key: "rooms", title: d.picker.rooms, hint: d.picker.roomsHint, minimum: 1, maximum: 6 },
  ];

  const change = (key: CountKey, delta: number, min: number, max: number) => {
    const next = Math.min(max, Math.max(min, counts[key] + delta));
    if (next === counts[key]) return;
    onChange({ ...counts, [key]: next });
  };

  return (
    <div className={`search-panel-layer ${open ? "is-open" : ""}`} aria-hidden={!open}>
      <button type="button" className="search-panel-backdrop" onClick={onClose} aria-label="Close" />
      <section className="search-panel travelers-panel" role="dialog" aria-modal="true" aria-label={d.picker.travelersTitle}>
        <div className="search-panel__topbar">
          <div className="panel-heading-copy">
            <span className="panel-kicker"><CupertinoIcon name="people" size={17} />{d.form.pilgrims}</span>
            <h3>{d.picker.travelersTitle}</h3>
          </div>
          <button type="button" className="cupertino-circle-button" onClick={onClose} aria-label="Close">
            <CupertinoIcon name="close" size={22} />
          </button>
        </div>

        <div className="traveler-summary" aria-live="polite">
          <span className="traveler-summary-icon"><CupertinoIcon name="people" size={20} /></span>
          <span>
            <strong>{totalPilgrims}</strong>
            <small>{d.picker.travelers} · {counts.rooms} {d.picker.room}</small>
          </span>
        </div>

        <div className="traveler-list">
          {rows.map((row) => {
            const value = counts[row.key];
            const minusDisabled = value <= row.minimum;
            const plusDisabled = value >= row.maximum;

            return (
              <div className="traveler-row" key={row.key}>
                <div className="traveler-copy">
                  <strong>{row.title}</strong>
                  <span>{row.hint}</span>
                </div>
                <div className="counter-control" aria-label={row.title}>
                  <button
                    type="button"
                    disabled={minusDisabled}
                    onClick={() => change(row.key, -1, row.minimum, row.maximum)}
                    aria-label={`Decrease ${row.title}`}
                  >
                    <CupertinoIcon name="minus" size={18} />
                  </button>
                  <span>{value}</span>
                  <button
                    type="button"
                    disabled={plusDisabled}
                    onClick={() => change(row.key, 1, row.minimum, row.maximum)}
                    aria-label={`Increase ${row.title}`}
                  >
                    <CupertinoIcon name="plus" size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="panel-action-bar traveler-actions">
          <button
            type="button"
            className="panel-reset-button"
            onClick={() => onChange({ adults: 2, children: 0, infants: 0, rooms: 1 })}
          >
            {d.picker.reset}
          </button>
          <button type="button" className="apple-primary-button compact" onClick={onClose}>
            {d.picker.done}
            <CupertinoIcon name="check" size={18} />
          </button>
        </div>
      </section>
    </div>
  );
}
