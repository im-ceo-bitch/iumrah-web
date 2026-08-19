"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Airport } from "@/lib/airports/types";
import type { Language, Travelers } from "@/lib/domain";
import type { Copy } from "@/lib/i18n";
import { CalendarIcon, ChevronIcon, PeopleIcon, PinIcon, SparkIcon } from "@/components/Icons";
import { DateSheet } from "@/components/DateSheet";
import { TravelerSheet } from "@/components/TravelerSheet";
import { AirportPickerSheet } from "@/components/AirportPickerSheet";

const TAS: Airport = {
  iata: "TAS",
  icao: "UTTT",
  name: "Tashkent International Airport",
  city: "Tashkent",
  country: "Uzbekistan",
  countryCode: "UZ",
  region: "Tashkent",
  lat: 41.2579,
  lon: 69.2812,
  type: "large",
  score: 0,
  aliases: ["Toshkent", "Ташкент"],
};

function localeFor(lang: Language) {
  return lang === "uz-cyrl" ? "uz-Cyrl-UZ" : lang === "uz" ? "uz-Latn-UZ" : lang;
}

function humanDate(iso: string, lang: Language) {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat(localeFor(lang), { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
  } catch {
    return iso;
  }
}

export function Generator({ lang, text }: { lang: Language; text: Copy }) {
  const router = useRouter();
  const [origin, setOrigin] = useState<Airport>(TAS);
  const [airportOpen, setAirportOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [travelerOpen, setTravelerOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [flexibleDays, setFlexibleDays] = useState<0 | 1 | 2>(0);
  const [travelers, setTravelers] = useState<Travelers>({ adults: 2, children: 0, infants: 0, rooms: 1 });
  const [error, setError] = useState<string | null>(null);

  const count = travelers.adults + travelers.children + travelers.infants;
  const dateLabel = startDate && endDate
    ? `${humanDate(startDate, lang)} — ${humanDate(endDate, lang)}${flexibleDays ? ` · ±${flexibleDays}` : ""}`
    : text.chooseDates;

  function continueToBuilder() {
    if (!startDate || !endDate) {
      setError(text.datesRequired);
      setDateOpen(true);
      return;
    }

    setError(null);
    const params = new URLSearchParams({
      origin: origin.iata,
      start: startDate,
      end: endDate,
      flex: String(flexibleDays),
      adults: String(travelers.adults),
      children: String(travelers.children),
      infants: String(travelers.infants),
      rooms: String(travelers.rooms),
    });
    router.push(`/${lang}/build?${params.toString()}`);
  }

  return <>
    <section id="build" className="builder-card home-start-card">
      <p className="eyebrow">{text.cardEyebrow}</p>
      <h2>{text.cardTitle}</h2>
      <p className="home-start-intro">{text.noGroup}</p>

      <div className="trip-group">
        <button className="trip-row" type="button" onClick={() => setAirportOpen(true)}>
          <span className="row-icon"><PinIcon /></span>
          <span className="row-copy"><small>{text.from}</small><strong>{origin.city || origin.name} ({origin.iata})</strong></span>
          <ChevronIcon className="row-chevron" />
        </button>
        <button className={`trip-row${!startDate || !endDate ? " empty" : ""}`} type="button" onClick={() => setDateOpen(true)}>
          <span className="row-icon"><CalendarIcon /></span>
          <span className="row-copy"><small>{text.dates}</small><strong>{dateLabel}</strong></span>
          <ChevronIcon className="row-chevron" />
        </button>
        <button className="trip-row" type="button" onClick={() => setTravelerOpen(true)}>
          <span className="row-icon"><PeopleIcon /></span>
          <span className="row-copy"><small>{text.pilgrims}</small><strong>{count} · {travelers.rooms} {text.rooms.toLowerCase()}</strong></span>
          <ChevronIcon className="row-chevron" />
        </button>
      </div>

      <button className="primary-button build-button" type="button" onClick={continueToBuilder}><SparkIcon />{text.continueBuild}</button>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
    </section>

    {dateOpen ? <DateSheet
      lang={lang}
      startDate={startDate}
      endDate={endDate}
      flexibleDays={flexibleDays}
      onChange={(value) => {
        setStartDate(value.startDate);
        setEndDate(value.endDate);
        setFlexibleDays(value.flexibleDays);
        setError(null);
      }}
      onClose={() => setDateOpen(false)}
    /> : null}

    {travelerOpen ? <TravelerSheet
      lang={lang}
      from={origin.city || origin.name}
      dateLabel={dateLabel}
      value={travelers}
      onChange={setTravelers}
      onClose={() => setTravelerOpen(false)}
    /> : null}

    {airportOpen ? <AirportPickerSheet
      open
      lang={lang}
      title={text.from}
      initialText={origin.city}
      onClose={() => setAirportOpen(false)}
      onSelect={(airport) => {
        setOrigin(airport);
        setAirportOpen(false);
      }}
    /> : null}
  </>;
}
