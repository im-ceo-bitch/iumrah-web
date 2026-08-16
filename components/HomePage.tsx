"use client";

import { useMemo, useRef, useState } from "react";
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

const today = new Date();
const defaultStart = new Date(today.getFullYear(), today.getMonth() + 1, 12).toISOString().slice(0, 10);
const defaultEnd = new Date(today.getFullYear(), today.getMonth() + 1, 21).toISOString().slice(0, 10);

function ArrowIcon() {
  return <span className="arrow-icon" aria-hidden="true">↗</span>;
}

function PlaneIcon() {
  return <span className="line-icon" aria-hidden="true">✈</span>;
}

function HotelIcon() {
  return <span className="line-icon" aria-hidden="true">⌂</span>;
}

function CheckIcon() {
  return <span className="check-icon" aria-hidden="true">✓</span>;
}

export function HomePage({ lang, dictionary: d }: HomePageProps) {
  const [from, setFrom] = useState("Tashkent");
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [pilgrims, setPilgrims] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [hotelLevel, setHotelLevel] = useState("4+");
  const [generated, setGenerated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activePlan, setActivePlan] = useState<PlanId>("comfort");
  const [sheet, setSheet] = useState<SheetType>(null);
  const [selections, setSelections] = useState<Record<PlanId, PackageSelections>>({
    economy: { ...plans.economy.initial },
    comfort: { ...plans.comfort.initial },
    signature: { ...plans.signature.initial },
  });
  const resultsRef = useRef<HTMLElement | null>(null);

  const dateLabel = useMemo(() => {
    const start = new Date(`${startDate}T12:00:00`);
    const end = new Date(`${endDate}T12:00:00`);
    const locale = lang === "ru" ? "ru-RU" : lang.startsWith("uz") ? "uz-UZ" : "en-US";
    const formatter = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
    return `${formatter.format(start)} — ${formatter.format(end)}`;
  }, [startDate, endDate, lang]);

  const generate = () => {
    setLoading(true);
    window.setTimeout(() => {
      setGenerated(true);
      setLoading(false);
      window.setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }, 650);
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
              <p className="eyebrow light">IUMRAH · BETA</p>
              <h2>{d.form.title}</h2>
            </div>
            <span className="builder-orbit" aria-hidden="true"><i /><i /></span>
          </div>

          <div className="builder-fields">
            <label className="field-card field-wide">
              <span>{d.form.from}</span>
              <div className="field-input-row"><span className="field-symbol">⌖</span><input value={from} onChange={(event) => setFrom(event.target.value)} placeholder={d.form.fromPlaceholder} /></div>
            </label>

            <label className="field-card field-wide date-field">
              <span>{d.form.dates}</span>
              <div className="date-pair">
                <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
                <b>→</b>
                <input type="date" value={endDate} min={startDate} onChange={(event) => setEndDate(event.target.value)} />
              </div>
            </label>

            <label className="field-card compact-field">
              <span>{d.form.pilgrims}</span>
              <select value={pilgrims} onChange={(event) => setPilgrims(Number(event.target.value))}>
                {[1,2,3,4,5,6,7,8].map((count) => <option key={count} value={count}>{count}</option>)}
              </select>
            </label>

            <label className="field-card compact-field">
              <span>{d.form.rooms}</span>
              <select value={rooms} onChange={(event) => setRooms(Number(event.target.value))}>
                {[1,2,3,4].map((count) => <option key={count} value={count}>{count}</option>)}
              </select>
            </label>

            <label className="field-card field-wide">
              <span>{d.form.hotel}</span>
              <select value={hotelLevel} onChange={(event) => setHotelLevel(event.target.value)}>
                <option value="any">{d.form.hotelAny}</option>
                <option value="4+">{d.form.hotel4}</option>
                <option value="5">{d.form.hotel5}</option>
              </select>
            </label>
          </div>

          <button type="button" className="primary-action" onClick={generate} disabled={loading}>
            <span>{loading ? d.form.searching : d.form.build}</span><span className="primary-action__icon">→</span>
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
            <div><small>{dateLabel}</small><strong>{pilgrims} · {d.form.pilgrims}</strong></div>
          </div>

          <div className="plan-tabs">
            {(Object.keys(plans) as PlanId[]).map((planId) => {
              const price = priceFor(planId, selections[planId]);
              const active = planId === activePlan;
              const title = d.plans[planId];
              return (
                <button key={planId} type="button" className={active ? "active" : ""} onClick={() => setActivePlan(planId)}>
                  {planId === "comfort" && <span className="recommend-dot" />}
                  <small>{title}</small><strong>{formatMoney(price)}</strong>
                </button>
              );
            })}
          </div>

          <article className={`package-detail package-${activePlan}`}>
            <div className="package-detail__top">
              <div>
                <div className="package-label-row">
                  <p className="eyebrow light">{d.plans[activePlan].toUpperCase()}</p>
                  {activePlan === "comfort" && <span className="recommended-badge">{d.result.recommended}</span>}
                </div>
                <h3>{formatMoney(currentPrice)} <small>{d.result.perPilgrim}</small></h3>
                <p>{activePlanDescription}</p>
              </div>
              <div className="package-total">
                <span>{d.result.total}</span>
                <strong>{formatMoney(currentPrice * pilgrims)}</strong>
              </div>
            </div>

            <div className="package-components">
              <button type="button" className="component-row" onClick={() => setSheet("flight")}>
                <span className="component-icon"><PlaneIcon /></span>
                <span className="component-copy"><small>{d.result.flight}</small><strong>{currentFlight.name}</strong><em>{currentFlight.route} · {currentFlight.stops === 0 ? d.result.direct : d.result.oneStop}</em></span>
                <span className="component-change">{d.result.change}<b>›</b></span>
              </button>

              <button type="button" className="component-row" onClick={() => setSheet("makkah")}>
                <span className="component-icon"><HotelIcon /></span>
                <span className="component-copy"><small>{d.result.makkah} · 5 {d.result.nights}</small><strong>{currentMakkah.name}</strong><em>{currentMakkah.stars}★ · {currentMakkah.rating} · {currentMakkah.distance} m {d.result.fromHaram}</em></span>
                <span className="component-change">{d.result.change}<b>›</b></span>
              </button>

              <button type="button" className="component-row" onClick={() => setSheet("madinah")}>
                <span className="component-icon"><HotelIcon /></span>
                <span className="component-copy"><small>{d.result.madinah} · 4 {d.result.nights}</small><strong>{currentMadinah.name}</strong><em>{currentMadinah.stars}★ · {currentMadinah.rating} · {currentMadinah.distance} m {d.result.fromNabawi}</em></span>
                <span className="component-change">{d.result.change}<b>›</b></span>
              </button>
            </div>

            <div className="included-grid">
              {[d.result.transfer, d.result.guide, d.result.voice, d.result.esim, d.result.care].map((item) => (
                <div key={item}><CheckIcon /><span>{item}</span></div>
              ))}
            </div>

            <button type="button" className="package-cta"><span>{d.result.selected}</span><ArrowIcon /></button>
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
          <span className="care-badge">✦ {d.care.badge}</span>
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

      <div className={`bottom-sheet-layer ${sheet ? "is-open" : ""}`} aria-hidden={!sheet}>
        <button type="button" className="sheet-backdrop" onClick={() => setSheet(null)} aria-label="Close" />
        <div className="bottom-sheet">
          <div className="sheet-grabber" />
          <div className="sheet-head">
            <div>
              <p className="eyebrow">CUSTOMIZE</p>
              <h3>{sheet === "flight" ? d.customize.flightTitle : sheet === "makkah" ? d.customize.makkahTitle : d.customize.madinahTitle}</h3>
            </div>
            <button type="button" onClick={() => setSheet(null)}>×</button>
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
            <div><small>{d.result.total}</small><strong>{formatMoney(priceFor(activePlan, selections[activePlan]) * pilgrims)}</strong></div>
            <button type="button" onClick={() => setSheet(null)}>{d.customize.close}</button>
          </div>
        </div>
      </div>
    </main>
  );
}
