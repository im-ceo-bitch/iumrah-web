"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { Airport } from "@/lib/airports/types";
import type { Language } from "@/lib/domain";
import { PlaneIcon, SearchIcon, XIcon } from "@/components/Icons";

const airportCopy: Record<Language, { placeholder: string; searching: string; empty: string; current: string }> = {
  ru: { placeholder: "Город, аэропорт или IATA", searching: "Ищем аэропорты…", empty: "Аэропорт не найден", current: "Сейчас" },
  uz: { placeholder: "Shahar, aeroport yoki IATA", searching: "Aeroportlar qidirilmoqda…", empty: "Aeroport topilmadi", current: "Hozir" },
  "uz-cyrl": { placeholder: "Шаҳар, аэропорт ёки IATA", searching: "Аэропортлар қидирилмоқда…", empty: "Аэропорт топилмади", current: "Ҳозир" },
  en: { placeholder: "City, airport or IATA", searching: "Searching airports…", empty: "No matching airport", current: "Current" },
};

export function AirportPickerSheet({
  open,
  lang,
  title,
  initialText,
  onClose,
  onSelect,
}: {
  open: boolean;
  lang?: Language;
  title: string;
  initialText: string;
  onClose: () => void;
  onSelect: (airport: Airport) => void;
}) {
  const pathname = usePathname();
  const routeSegment = pathname.split("/").filter(Boolean)[0] as Language | undefined;
  const resolvedLang: Language = lang ?? (routeSegment && routeSegment in airportCopy ? routeSegment : "ru");
  const t = airportCopy[resolvedLang];
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(false);
  const seq = useRef(0);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", onKey); };
  }, [open, onClose]);

  if (!open) return null;

  async function search(value: string) {
    setQuery(value);
    const trimmed = value.trim();
    const current = ++seq.current;
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`/api/airports?q=${encodeURIComponent(trimmed)}&limit=10`);
      const data = await response.json() as { airports?: Airport[] };
      if (current === seq.current) setResults(data.airports ?? []);
    } finally {
      if (current === seq.current) setLoading(false);
    }
  }

  return <div className="portal-overlay selector-overlay airport-selector-overlay" role="dialog" aria-modal="true" aria-label={title}>
    <div className="portal-shell selector-shell airport-shell">
      <div className="selector-closebar">
        <button className="portal-close" type="button" onClick={onClose} aria-label="Close"><XIcon /></button>
      </div>

      <section className="portal-card selector-card airport-picker-card">
        <h2>{title}</h2>
        {initialText ? <div className="airport-current-selection"><span>{t.current}</span><strong>{initialText}</strong></div> : null}
        <div className="airport-search-field">
          <SearchIcon />
          <input
            autoFocus
            value={query}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => void search(event.target.value)}
            placeholder={t.placeholder}
            autoComplete="off"
            spellCheck={false}
          />
          {query ? <button type="button" onClick={() => void search("")} aria-label="Clear"><XIcon /></button> : null}
        </div>
        <div className="airport-results">
          {loading ? <div className="airport-state"><span className="spinner" /> {t.searching}</div> : null}
          {!loading && query.trim().length >= 2 && results.length === 0 ? <div className="airport-state">{t.empty}</div> : null}
          {results.map((airport) => <button key={`${airport.iata}-${airport.icao ?? ""}`} type="button" className="airport-option" onClick={() => onSelect(airport)}>
            <span className="airport-option-icon"><PlaneIcon /></span>
            <span>
              <strong>{airport.city || airport.name} <b>({airport.iata})</b></strong>
              <small>{airport.name} · {airport.country}</small>
            </span>
          </button>)}
        </div>
      </section>
    </div>
  </div>;
}
