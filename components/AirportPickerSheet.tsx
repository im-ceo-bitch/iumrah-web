"use client";

import { useRef, useState } from "react";
import type { Airport } from "@/lib/airports/types";
import type { Language } from "@/lib/domain";
import { PlaneIcon, SearchIcon, XIcon } from "@/components/Icons";

const copy: Record<Language, { placeholder: string; loading: string; empty: string; close: string }> = {
  ru: { placeholder: "Ташкент, TAS, Москва…", loading: "Ищем аэропорты…", empty: "Подходящий аэропорт не найден", close: "Закрыть" },
  uz: { placeholder: "Toshkent, TAS, Moskva…", loading: "Aeroportlar qidirilmoqda…", empty: "Mos aeroport topilmadi", close: "Yopish" },
  "uz-cyrl": { placeholder: "Тошкент, TAS, Москва…", loading: "Аэропортлар қидирилмоқда…", empty: "Мос аэропорт топилмади", close: "Ёпиш" },
  en: { placeholder: "Tashkent, TAS, Moscow…", loading: "Searching airports…", empty: "No matching airport found", close: "Close" },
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
  lang: Language;
  title: string;
  initialText: string;
  onClose: () => void;
  onSelect: (airport: Airport) => void;
}) {
  const [query, setQuery] = useState(initialText);
  const [results, setResults] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(false);
  const seq = useRef(0);
  const text = copy[lang];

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

  return <div className="portal-screen airport-picker" role="dialog" aria-modal="true">
    <div className="portal-shell airport-shell">
      <div className="portal-header compact">
        <button className="round-control" type="button" onClick={onClose} aria-label={text.close}><XIcon /></button>
        <strong>{title}</strong>
        <span className="portal-header-spacer" />
      </div>
      <div className="airport-search-field">
        <SearchIcon />
        <input
          autoFocus
          value={query}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) => void search(event.target.value)}
          placeholder={text.placeholder}
          autoComplete="off"
          spellCheck={false}
        />
        {query ? <button type="button" onClick={() => void search("")} aria-label={text.close}><XIcon /></button> : null}
      </div>
      <div className="airport-results">
        {loading ? <div className="airport-state"><span className="spinner" /> {text.loading}</div> : null}
        {!loading && query.trim().length >= 2 && results.length === 0 ? <div className="airport-state">{text.empty}</div> : null}
        {results.map((airport) => <button key={`${airport.iata}-${airport.icao ?? ""}`} type="button" className="airport-option" onClick={() => onSelect(airport)}>
          <span className="airport-option-icon"><PlaneIcon /></span>
          <span>
            <strong>{airport.city || airport.name} <b>({airport.iata})</b></strong>
            <small>{airport.name} · {airport.country}</small>
          </span>
        </button>)}
      </div>
    </div>
  </div>;
}
