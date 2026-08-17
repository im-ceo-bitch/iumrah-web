"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CupertinoIcon } from "@/components/CupertinoIcon";
import { DateRangePicker } from "@/components/DateRangePicker";
import { TravelersPicker, type TravelerCounts } from "@/components/TravelersPicker";
import type { Dictionary, Language } from "@/lib/i18n";
import {
  flightOptions,
  formatMoney,
  madinahOptions,
  makkahOptions,
  plans,
  priceFor,
  type FlightId,
  type MadinahHotelId,
  type MakkahHotelId,
  type PackageSelections,
  type PlanId,
} from "@/lib/packages";

type HomePageProps = {
  lang: Language;
  dictionary: Dictionary;
};

type SheetType = "flight" | "makkah" | "madinah" | null;
type SearchPanel = "dates" | "travelers" | null;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function offsetIsoDate(days: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function parseIso(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}

export function HomePage({ lang, dictionary: d }: HomePageProps) {
  const [from, setFrom] = useState("Tashkent");
  const [startDate, setStartDate] = useState(() => offsetIsoDate(7));
  const [endDate, setEndDate] = useState(() => offsetIsoDate(12));
  const [flexibleDays, setFlexibleDays] = useState<0 | 1 | 2>(0);
  const [travelers, setTravelers] = useState<TravelerCounts>({ adults: 2, children: 0, infants: 0, rooms: 1 });
  const [hotelLevel, setHotelLevel] = useState("4+");
  const [generated, setGenerated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activePlan, setActivePlan] = useState<PlanId>("comfort");
  const [sheet, setSheet] = useState<SheetType>(null);
  const [searchPanel, setSearchPanel] = useState<SearchPanel>(null);
  const [selections, setSelections] = useState<Record<PlanId, PackageSelections>>({
    economy: { ...plans.economy.initial },
    comfort: { ...plans.comfort.initial },
    signature: { ...plans.signature.initial },
  });
  const resultsRef = useRef<HTMLElement | null>(null);

  const totalPilgrims = travelers.adults + travelers.children + travelers.infants;

  useEffect(() => {
    const locked = Boolean(searchPanel || sheet);
    document.body.style.overflow = locked ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [searchPanel, sheet]);

  const dateLabel = useMemo(() => {
    const locale = lang === "ru" ? "ru-RU" : lang.startsWith("uz") ? "uz-UZ" : "en-US";
    const formatter = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
    const suffix = flexibleDays ? ` · ±${flexibleDays}` : "";
    return `${formatter.format(parseIso(startDate))} — ${formatter.format(parseIso(endDate))}${suffix}`;
  }, [startDate, endDate, flexibleDays, lang]);

  const travelerLabel = useMemo(
    () => `${totalPilgrims} ${d.picker.travelers} · ${travelers.rooms} ${d.picker.room}`,
    [d.picker.room, d.picker.travelers, totalPilgrims, travelers.rooms],
  );

  const generate = () => {
    setLoading(true);
    window.setTimeout(() => {
      setGenerated(true);
      setLoading(false);
      window.setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    }, 520);
  };

  const currentSelections = selections[activePlan];
  const currentPrice = priceFor(activePlan, currentSelections);
  const currentFlight = flightOptions[currentSelections.flight];
  const currentMakkah = makkahOptions[currentSelections.makkah];
  const currentMadinah = madinahOptions[currentSelections.madinah];

  const updateSelection = (kind: Exclude<SheetType, null>, value: string) => {
    setSelections((previous) => ({
      ...previous,
      [activePlan]: {
        ...previous[activePlan],
        ...(kind === "flight" ? { flight: value as FlightId } : {}),
        ...(kind === "makkah" ? { makkah: value as MakkahHotelId } : {}),
        ...(kind === "madinah" ? { madinah: value as MadinahHotelId } : {}),
      },
    }));
  };

  const deltaLabel = (delta: number) => {
    if (delta === 0) return d.customize.included;
    if (delta < 0) return `${d.customize.save} ${formatMoney(Math.abs(delta))}`;
    return `${d.customize.add} ${formatMoney(delta)}`;
  };

  const relativeDelta = (kind: Exclude<SheetType, null>, id: string) => {
    const initial = plans[activePlan].initial;
    if (kind === "flight") {
      return flightOptions[id as FlightId].delta - flightOptions[initial.flight].delta;
    }
    if (kind === "makkah") {
      return makkahOptions[id as MakkahHotelId].delta - makkahOptions[initial.makkah].delta;
    }
    return madinahOptions[id as MadinahHotelId].delta - madinahOptions[initial.madinah].delta;
  };

  const activePlanDescription =
    activePlan === "economy"
      ? d.plans.economyText
      : activePlan === "comfort"
        ? d.plans.comfortText
        : d.plans.signatureText;

  return (
    <main className="home-page">
      <section className="hero-section" id="build">
        <div className="hero-copy">
          <p className="eyebrow">{d.hero.eyebrow}</p>
          <h1>{d.hero.title}</h1>
          <p className="hero-subtitle">{d.hero.subtitle}</p>
        </div>

        <div className="builder-card">
          <div className="builder-card__head">
            <div>
              <p className="eyebrow">IUMRAH · PERSONAL PACKAGE</p>
              <h2>{d.form.title}</h2>
            </div>
            <span className="builder-mark" aria-hidden="true"><i /><i /></span>
          </div>

          <div className="search-composer">
            <label className="composer-row composer-origin">
              <span className="composer-icon"><CupertinoIcon name="location" size={21} /></span>
              <span className="composer-copy">
                <small>{d.form.from}</small>
                <input
                  value={from}
                  onChange={(event) => setFrom(event.target.value)}
                  placeholder={d.form.fromPlaceholder}
                  aria-label={d.form.from}
                />
              </span>
            </label>

            <button type="button" className="composer-row" onClick={() => setSearchPanel("dates")}>
              <span className="composer-icon"><CupertinoIcon name="calendar" size={21} /></span>
              <span className="composer-copy">
                <small>{d.form.dates}</small>
                <strong>{dateLabel || d.picker.selectDates}</strong>
              </span>
              <CupertinoIcon className="composer-chevron" name="chevronRight" size={18} />
            </button>

            <button type="button" className="composer-row" onClick={() => setSearchPanel("travelers")}>
              <span className="composer-icon"><CupertinoIcon name="people" size={21} /></span>
              <span className="composer-copy">
                <small>{d.form.pilgrims}</small>
                <strong>{travelerLabel}</strong>
              </span>
              <CupertinoIcon className="composer-chevron" name="chevronRight" size={18} />
            </button>
          </div>

          <div className="hotel-preference">
            <div className="hotel-preference__label">
              <CupertinoIcon name="hotel" size={18} />
              <span>{d.form.hotel}</span>
            </div>
            <div className="hotel-choice" role="group" aria-label={d.form.hotel}>
              {[
                ["any", d.form.hotelAny],
                ["4+", d.form.hotel4],
                ["5", d.form.hotel5],
              ].map(([value, label]) => (
                <button
                  type="button"
                  key={value}
                  className={hotelLevel === value ? "active" : ""}
                  onClick={() => setHotelLevel(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <button type="button" className="apple-primary-button builder-action" onClick={generate} disabled={loading}>
            <span>{loading ? d.form.searching : d.form.build}</span>
            {loading ? <span className="apple-spinner" aria-hidden="true" /> : <CupertinoIcon name="arrowUpRight" size={19} />}
          </button>
          <p className="builder-note">{d.hero.note}</p>
        </div>
      </section>

      {generated && (
        <section className="results-section" id="packages" ref={resultsRef}>
          <div className="section-heading">
            <p className="eyebrow">{d.result.eyebrow}</p>
            <h2>{d.result.title}</h2>
            <p>{d.result.subtitle}</p>
          </div>

          <div className="journey-summary-pill">
            <div><small>{from || d.form.fromPlaceholder}</small><strong>TAS → JED</strong></div>
            <i />
            <div><small>{dateLabel}</small><strong>{travelerLabel}</strong></div>
          </div>

          <div className="plan-tabs">
            {(Object.keys(plans) as PlanId[]).map((planId) => {
              const price = priceFor(planId, selections[planId]);
              const active = planId === activePlan;
              return (
                <button key={planId} type="button" className={active ? "active" : ""} onClick={() => setActivePlan(planId)}>
                  {planId === "comfort" && <span className="recommend-dot" />}
                  <small>{d.plans[planId]}</small><strong>{formatMoney(price)}</strong>
                </button>
              );
            })}
          </div>

          <article className={`package-detail package-${activePlan}`}>
            <div className="package-detail__top">
              <div>
                <div className="package-label-row">
                  <p className="eyebrow">{d.plans[activePlan].toUpperCase()}</p>
                  {activePlan === "comfort" && <span className="recommended-badge">{d.result.recommended}</span>}
                </div>
                <h3>{formatMoney(currentPrice)} <small>{d.result.perPilgrim}</small></h3>
                <p>{activePlanDescription}</p>
              </div>
              <div className="package-total">
                <span>{d.result.total}</span>
                <strong>{formatMoney(currentPrice * totalPilgrims)}</strong>
              </div>
            </div>

            <div className="package-components">
              <button type="button" className="component-row" onClick={() => setSheet("flight")}>
                <span className="component-icon"><CupertinoIcon name="plane" size={21} /></span>
                <span className="component-copy"><small>{d.result.flight}</small><strong>{currentFlight.name}</strong><em>{currentFlight.route} · {currentFlight.stops === 0 ? d.result.direct : d.result.oneStop}</em></span>
                <span className="component-change">{d.result.change}<CupertinoIcon name="chevronRight" size={16} /></span>
              </button>

              <button type="button" className="component-row" onClick={() => setSheet("makkah")}>
                <span className="component-icon"><CupertinoIcon name="building" size={21} /></span>
                <span className="component-copy"><small>{d.result.makkah} · 5 {d.result.nights}</small><strong>{currentMakkah.name}</strong><em>{currentMakkah.stars}★ · {currentMakkah.rating} · {currentMakkah.distance} m {d.result.fromHaram}</em></span>
                <span className="component-change">{d.result.change}<CupertinoIcon name="chevronRight" size={16} /></span>
              </button>

              <button type="button" className="component-row" onClick={() => setSheet("madinah")}>
                <span className="component-icon"><CupertinoIcon name="building" size={21} /></span>
                <span className="component-copy"><small>{d.result.madinah} · 4 {d.result.nights}</small><strong>{currentMadinah.name}</strong><em>{currentMadinah.stars}★ · {currentMadinah.rating} · {currentMadinah.distance} m {d.result.fromNabawi}</em></span>
                <span className="component-change">{d.result.change}<CupertinoIcon name="chevronRight" size={16} /></span>
              </button>
            </div>

            <div className="included-grid">
              {[d.result.transfer, d.result.guide, d.result.voice, d.result.esim, d.result.care].map((item) => (
                <div key={item}><span className="check-icon"><CupertinoIcon name="check" size={12} /></span><span>{item}</span></div>
              ))}
            </div>

            <button type="button" className="apple-primary-button package-cta">
              <span>{d.result.select}</span><CupertinoIcon name="arrowUpRight" size={18} />
            </button>
          </article>
        </section>
      )}

      <section className="editorial-section" id="how">
        <div className="editorial-card dark-card">
          <p className="eyebrow light">{d.story.eyebrow}</p>
          <h2>{d.story.title}</h2>
          <p>{d.story.text}</p>
          <div className="editorial-chips"><span>{d.story.chip1}</span><span>{d.story.chip2}</span><span>{d.story.chip3}</span></div>
          <div className="giant-watermark">01</div>
        </div>

        <div className="editorial-card care-card" id="care">
          <div className="care-glow" />
          <p className="eyebrow light">{d.care.eyebrow}</p>
          <h2>{d.care.title}</h2>
          <p>{d.care.text}</p>
          <span className="care-badge"><CupertinoIcon name="check" size={14} /> {d.care.badge}</span>
          <div className="giant-watermark">24</div>
        </div>
      </section>

      <section className="trust-section">
        <p className="eyebrow">{d.trust.eyebrow}</p>
        <h2>{d.trust.title}</h2>
        <p>{d.trust.text}</p>
      </section>

      <footer className="site-footer">
        <div className="footer-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/iumrah-logo-wide.png" alt="iumrah Project" />
        </div>
        <p>{d.footer.line}</p>
        <span>© 2026 iumrah Project</span>
      </footer>

      <DateRangePicker
        key={`${searchPanel === "dates" ? "open" : "closed"}-${startDate}-${endDate}-${flexibleDays}`}
        open={searchPanel === "dates"}
        lang={lang}
        dictionary={d}
        startDate={startDate}
        endDate={endDate}
        flexibleDays={flexibleDays}
        onApply={(nextStart, nextEnd, nextFlexible) => {
          setStartDate(nextStart);
          setEndDate(nextEnd);
          setFlexibleDays(nextFlexible);
        }}
        onClose={() => setSearchPanel(null)}
      />

      <TravelersPicker
        open={searchPanel === "travelers"}
        dictionary={d}
        counts={travelers}
        onChange={setTravelers}
        onClose={() => setSearchPanel(null)}
      />

      <div className={`bottom-sheet-layer ${sheet ? "is-open" : ""}`} aria-hidden={!sheet}>
        <button type="button" className="sheet-backdrop" onClick={() => setSheet(null)} aria-label="Close" />
        <div className="bottom-sheet">
          <div className="sheet-grabber" />
          <div className="sheet-head">
            <div>
              <p className="eyebrow">CUSTOMIZE</p>
              <h3>{sheet === "flight" ? d.customize.flightTitle : sheet === "makkah" ? d.customize.makkahTitle : d.customize.madinahTitle}</h3>
            </div>
            <button type="button" className="cupertino-circle-button" onClick={() => setSheet(null)} aria-label="Close">
              <CupertinoIcon name="close" size={21} />
            </button>
          </div>

          <div className="option-list">
            {sheet === "flight" && (Object.entries(flightOptions) as [FlightId, (typeof flightOptions)[FlightId]][]).map(([id, option]) => (
              <button key={id} type="button" className={currentSelections.flight === id ? "option-card active" : "option-card"} onClick={() => updateSelection("flight", id)}>
                <span className="option-radio" />
                <span className="option-main"><small>{option.route}</small><strong>{option.name}</strong><em>{option.time} · {option.stops === 0 ? d.result.direct : d.result.oneStop}</em></span>
                <span className={`option-price ${relativeDelta("flight", id) < 0 ? "save" : ""}`}>{deltaLabel(relativeDelta("flight", id))}</span>
              </button>
            ))}

            {sheet === "makkah" && (Object.entries(makkahOptions) as [MakkahHotelId, (typeof makkahOptions)[MakkahHotelId]][]).map(([id, option]) => (
              <button key={id} type="button" className={currentSelections.makkah === id ? "option-card active" : "option-card"} onClick={() => updateSelection("makkah", id)}>
                <span className="option-radio" />
                <span className="option-main"><small>{option.stars}★ · {option.rating}</small><strong>{option.name}</strong><em>{option.distance} m {d.result.fromHaram}</em></span>
                <span className={`option-price ${relativeDelta("makkah", id) < 0 ? "save" : ""}`}>{deltaLabel(relativeDelta("makkah", id))}</span>
              </button>
            ))}

            {sheet === "madinah" && (Object.entries(madinahOptions) as [MadinahHotelId, (typeof madinahOptions)[MadinahHotelId]][]).map(([id, option]) => (
              <button key={id} type="button" className={currentSelections.madinah === id ? "option-card active" : "option-card"} onClick={() => updateSelection("madinah", id)}>
                <span className="option-radio" />
                <span className="option-main"><small>{option.stars}★ · {option.rating}</small><strong>{option.name}</strong><em>{option.distance} m {d.result.fromNabawi}</em></span>
                <span className={`option-price ${relativeDelta("madinah", id) < 0 ? "save" : ""}`}>{deltaLabel(relativeDelta("madinah", id))}</span>
              </button>
            ))}
          </div>

          <div className="sheet-price-bar">
            <div><small>{d.result.total}</small><strong>{formatMoney(priceFor(activePlan, selections[activePlan]) * totalPilgrims)}</strong></div>
            <button type="button" className="apple-primary-button compact" onClick={() => setSheet(null)}>
              {d.customize.close}<CupertinoIcon name="check" size={17} />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
