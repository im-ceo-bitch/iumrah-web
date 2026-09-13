"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import {
  buildGeneratorTrace,
  clearPackageDraft,
  formatMoney,
  formatTripDate,
  hotelStarsForTier,
  loadBooking,
  loadPackageDraft,
  reconcileStoredBooking,
  saveBooking,
  type BookingContactProfile,
  type StoredWebBooking,
  type WebPackageDraft,
} from "@/lib/web-package";

function bookingPayload(draft: WebPackageDraft, profile: BookingContactProfile) {
  const trace = buildGeneratorTrace(draft);
  const flightName = [
    `${draft.journey.outbound.airline} ${draft.journey.outbound.flight_number}`.trim(),
    `${draft.journey.inbound.airline} ${draft.journey.inbound.flight_number}`.trim(),
  ].filter(Boolean).join(" / ");
  return {
    lang: "ru",
    booking: {
      planId: draft.tier,
      totalUsd: draft.quote.totalPackagePrice,
      perPilgrimUsd: draft.quote.pricePerPerson,
      input: {
        from: draft.originCode,
        originCode: draft.originCode,
        arrivalAirportCode: "MED",
        cabinClass: "economy",
        preferredPlan: draft.tier,
        startDate: draft.stay.startDate,
        endDate: draft.stay.endDate,
        flexibleDays: 0,
        hotelPreference: String(hotelStarsForTier(draft.tier)),
        includeMadinah: true,
        travelers: draft.travelers,
      },
      route: { originCode: draft.originCode, outboundDestination: "MED", returnOrigin: "JED" },
      stay: {
        totalDays: draft.stay.totalDays,
        totalNights: draft.stay.totalNights,
        makkahCheckIn: draft.stay.makkahCheckIn,
        makkahCheckOut: draft.stay.makkahCheckOut,
        makkahNights: draft.stay.makkahNights,
        madinahCheckIn: draft.stay.madinahCheckIn,
        madinahCheckOut: draft.stay.madinahCheckOut,
        madinahNights: draft.stay.madinahNights,
      },
      selection: {
        flightId: `${draft.journey.outboundOfferId}|${draft.journey.inboundOfferId}`,
        makkahHotelId: draft.makkahHotel.id,
        madinahHotelId: draft.madinahHotel.id,
      },
      customization: {
        accompaniment: true,
        guideMeetingPoint: "airport",
        ziyaratMakkah: true,
        ziyaratMadinah: true,
        meals: true,
        esim: true,
      },
      includedServices: ["flight", "makkahHotel", "madinahHotel", "visa", "meals", "transfer", ...(draft.haramainEnabled ? ["haramainTrain"] : []), "accompaniment", "ziyaratMakkah", "ziyaratMadinah", "care", "esim"],
      hotelNames: { makkah: draft.makkahHotel.name, madinah: draft.madinahHotel.name },
      flight: flightName,
      generatorTrace: trace,
      pilgrimProfile: profile,
    },
  };
}

export function BookingClient() {
  const [draft, setDraft] = useState<WebPackageDraft | null>(null);
  const [stored, setStored] = useState<StoredWebBooking | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [telegram, setTelegram] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [commitWarning, setCommitWarning] = useState("");

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const currentDraft = loadPackageDraft();
      const currentBooking = loadBooking();
      setDraft(currentDraft);
      setStored(currentBooking);
      if (currentBooking?.pendingQuoteProof) {
        void reconcileStoredBooking(currentBooking).then((result) => {
          if (cancelled) return;
          setStored(result.booking);
          if (!result.commitOk || !result.syncOk) {
            setCommitWarning("Бронь сохранена. Синхронизация отчёта продолжится автоматически.");
          }
        });
      }
    });
    return () => { cancelled = true; };
  }, []);

  const people = useMemo(() => draft ? draft.travelers.adults + draft.travelers.children + draft.travelers.infants : 0, [draft]);
  const valid = Boolean(firstName.trim() && lastName.trim() && whatsapp.trim().length >= 6);

  async function submitBooking() {
    if (!draft || !valid) return;
    setSubmitting(true);
    setError("");
    setCommitWarning("");
    const profile: BookingContactProfile = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      telegram: telegram.trim(),
      whatsapp: whatsapp.trim(),
    };

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(bookingPayload(draft, profile)),
      });
      const result = await response.json() as { booking?: { id?: string }; accessToken?: string; error?: string };
      const bookingId = result.booking?.id ?? "";
      const accessToken = result.accessToken ?? "";
      if (!response.ok || !bookingId || !accessToken) throw new Error(result.error || "BOOKING_CREATE_FAILED");

      const safeQuote = {
        totalPackagePrice: draft.quote.totalPackagePrice,
        pricePerPerson: draft.quote.pricePerPerson,
        currency: draft.quote.currency,
        isEstimated: draft.quote.isEstimated,
        quoteId: draft.quote.quoteId,
      };
      const safeDraft: StoredWebBooking["draft"] = { ...draft, quote: safeQuote };
      const pending: StoredWebBooking = {
        id: bookingId,
        accessToken,
        createdAt: new Date().toISOString(),
        draft: safeDraft,
        profile,
        generatorTrace: buildGeneratorTrace(draft),
        pendingQuoteProof: draft.quote.quoteProof,
      };

      // Canonical booking already exists at this point. Persist the opaque proof
      // before any secondary network call so a refresh can never create a duplicate.
      saveBooking(pending);
      clearPackageDraft();
      setStored(pending);
      setDraft(null);

      const reconciled = await reconcileStoredBooking(pending);
      setStored(reconciled.booking);
      if (!reconciled.commitOk || !reconciled.syncOk) {
        setCommitWarning("Бронь закреплена. Синхронизация служебного отчёта продолжится автоматически.");
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Не удалось создать бронирование.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!draft && !stored) {
    return (
      <div className="booking-page page-width narrow-page">
        <section className="empty-state-large">
          <span className="empty-state-icon"><Symbol name="calendar" size={25} /></span>
          <h1>Бронирование</h1>
          <p>Сначала соберите пакет по прямым датам. Здесь появится его финальная проверка и закрепление.</p>
          <Link href="/generator" className="solid-link-button">Собрать Умру <Symbol name="chevron" size={16} /></Link>
        </section>
      </div>
    );
  }

  if (stored && !draft) {
    return (
      <div className="booking-page page-width narrow-page">
        <section className="booking-success-card">
          <span className="success-icon"><Symbol name="check" size={22} /></span>
          <span className="booking-status-pill">Бронь закреплена</span>
          <h1>{stored.id}</h1>
          <p>{formatTripDate(stored.draft.journey.outbound.departure_at)} — {formatTripDate(stored.draft.journey.inbound.departure_at)} · {stored.draft.originCode} → MED / JED → {stored.draft.originCode}</p>
          <div className="success-price">{formatMoney(stored.draft.quote.totalPackagePrice, stored.draft.quote.currency)}</div>
          {(stored.pendingQuoteProof || commitWarning) && <div className="inline-warning">{commitWarning || "Синхронизируем отчёт бронирования…"}</div>}
          <div className="success-actions">
            <Link href="/support" className="solid-link-button">iumrah Care <Symbol name="message" size={16} /></Link>
            <Link href="/generator" className="soft-link-button">Новый пакет</Link>
          </div>
        </section>
      </div>
    );
  }

  if (!draft) return null;

  return (
    <div className="booking-page page-width">
      <section className="booking-heading">
        <span className="flow-kicker"><span className="flow-dot" /> Финальная проверка</span>
        <h1>Закрепите пакет.</h1>
        <p>Итоговая стоимость уже рассчитана. Проверьте маршрут и оставьте контакт для iumrah Care.</p>
      </section>

      <div className="booking-layout">
        <div className="booking-form-column">
          <section className="booking-section-card">
            <div className="booking-section-title"><span>01</span><div><h2>Контакт паломника</h2><p>Мы используем его только для сопровождения этой поездки.</p></div></div>
            <div className="form-grid two-col">
              <label><span>Имя</span><input value={firstName} onChange={(event) => setFirstName(event.target.value)} autoComplete="given-name" placeholder="Имя" /></label>
              <label><span>Фамилия</span><input value={lastName} onChange={(event) => setLastName(event.target.value)} autoComplete="family-name" placeholder="Фамилия" /></label>
              <label><span>WhatsApp</span><input value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} autoComplete="tel" inputMode="tel" placeholder="+998 …" /></label>
              <label><span>Telegram</span><input value={telegram} onChange={(event) => setTelegram(event.target.value)} placeholder="@username" /></label>
            </div>
          </section>

          <section className="booking-section-card">
            <div className="booking-section-title"><span>02</span><div><h2>Что входит</h2><p>Проверьте состав поездки перед закреплением бронирования.</p></div></div>
            <div className="included-grid">
              {([
                ["airplane", "Прямые рейсы", `${draft.journey.outbound.airline} · ${draft.journey.inbound.airline}`],
                ["bed", "Отели", `${draft.madinahHotel.stars ?? hotelStarsForTier(draft.tier)}★ / ${draft.makkahHotel.stars ?? hotelStarsForTier(draft.tier)}★`],
                ["train", "Межгород", draft.haramainEnabled ? "Haramain" : "Автотрансфер"],
                ["shield", "Сопровождение", "Visa · Ziyarat · Care · eSIM"],
              ] satisfies Array<[SymbolName, string, string]>).map(([icon, title, body]) => (
                <div className="included-item" key={title}><span><Symbol name={icon} size={17} /></span><div><strong>{title}</strong><small>{body}</small></div></div>
              ))}
            </div>
          </section>

          {error && <div className="inline-error">{error}</div>}
          {commitWarning && <div className="inline-warning">{commitWarning}</div>}

          <button type="button" className="confirm-booking-button" disabled={!valid || submitting} onClick={submitBooking}>
            {submitting ? <><span className="spinner light" /> Закрепляем…</> : <>Забронировать пакет <Symbol name="chevron" size={17} /></>}
          </button>
          <p className="booking-legal">Нажимая кнопку, Вы отправляете запрос на закрепление пакета. Оплата и паспортные данные оформляются отдельным защищённым этапом.</p>
        </div>

        <aside className="booking-summary-card">
          <span className="summary-label">{draft.tier} · {people} чел.</span>
          <strong className="summary-price">{formatMoney(draft.quote.totalPackagePrice, draft.quote.currency)}</strong>
          <span className="summary-per">{formatMoney(draft.quote.pricePerPerson, draft.quote.currency)} / человек</span>
          <div className="summary-divider" />
          <div className="summary-row"><span>Даты</span><strong>{formatTripDate(draft.journey.outbound.departure_at)} — {formatTripDate(draft.journey.inbound.departure_at)}</strong></div>
          <div className="summary-row"><span>Медина</span><strong>{draft.madinahHotel.name}</strong></div>
          <div className="summary-row"><span>Мекка</span><strong>{draft.makkahHotel.name}</strong></div>
          <div className="summary-row"><span>Ночей</span><strong>{draft.stay.totalNights}</strong></div>
          <div className="quote-verified"><Symbol name="shield" size={15} /><span>Quote {draft.quote.quoteId.slice(0, 18)}…</span></div>
        </aside>
      </div>
    </div>
  );
}
