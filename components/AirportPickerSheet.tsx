"use client";

import { useRef, useState } from "react";
import type { Airport } from "@/lib/airports/types";
import { PlaneIcon, SearchIcon, XIcon } from "@/components/Icons";

export function AirportPickerSheet({
  open,
  title,
  initialText,
  onClose,
  onSelect,
}: {
  open: boolean;
  title: string;
  initialText: string;
  onClose: () => void;
  onSelect: (airport: Airport) => void;
}) {
  const [query, setQuery] = useState(initialText);
  const [results, setResults] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(false);
  const seq = useRef(0);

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
        <button className="round-control" type="button" onClick={onClose} aria-label="Close"><XIcon /></button>
        <strong>{title}</strong>
        <span className="portal-header-spacer" />
      </div>
      <div className="airport-search-field">
        <SearchIcon />
        <input
          autoFocus
          value={query}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) => void search(event.target.value)}
          placeholder="Tashkent, TAS, Москва…"
          autoComplete="off"
          spellCheck={false}
        />
        {query ? <button type="button" onClick={() => void search("")} aria-label="Clear"><XIcon /></button> : null}
      </div>
      <div className="airport-results">
        {loading ? <div className="airport-state"><span className="spinner" /> Searching airports…</div> : null}
        {!loading && query.trim().length >= 2 && results.length === 0 ? <div className="airport-state">No matching commercial airport</div> : null}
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
