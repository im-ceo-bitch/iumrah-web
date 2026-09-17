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

const nextSteps = [
  "Поездка получит защищённый номер бронирования",
  "Начнётся повторная проверка доступности перелётов и отелей",
  "Статус появится во вкладке «Бронь»",
  "Чат iumrah Care автоматически свяжется с этой поездкой",
];

const refundRows = [
  ["Авиабилеты", "По базовому тарифу невозвратные, если конкретный тариф не предусматривает иное."],
  ["Отели", "Базовая ставка невозвратная, если у выбранного тарифа нет бесплатной отмены."],
  ["Трансфер", "Полный возврат при отмене минимум за 120 часов; позже применяется сбор $100."],
  ["Сервисы iumrah", "Неиспользованные услуги возвращаются полностью до начала конкретной услуги."],
] as const;

function tierTitle(value: WebPackageDraft["tier"]) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function transferTitle(value: WebPackageDraft["transferVehicle"]) {
  if (value === "carnival") return "Kia Carnival";
  if (value === "yukon") return "GMC Yukon";
  return "Chevrolet Malibu";
}

export function BookingClient() {
  const [draft, setDraft] = useState<WebPackageDraft | null>(null);
  const [stored, setStored] = useState<StoredWebBooking | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [telegram, setTelegram] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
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
    if (!draft || !valid || submitting) return;
    setProfileOpen(false);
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
      const raw = requestError instanceof Error ? requestError.message : "";
      setError(raw && !raw.includes("BOOKING_") ? raw : "Не удалось создать бронирование. Проверьте соединение и попробуйте ещё раз.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!draft && !stored) {
    return (
      <div className="booking-page booking-native-page page-width narrow-page">
        <section className="empty-state-large booking-empty-native">
          <span className="empty-state-icon"><Symbol name="calendar" size={25} /></span>
          <span className="booking-eyebrow">IUMRAH BOOKING</span>
          <h1>Здесь появится<br />ваша поездка.</h1>
          <p>Сначала соберите приватный пакет с прямыми рейсами. Затем здесь можно проверить его и закрепить бронирование.</p>
          <Link href="/generator" className="solid-link-button booking-pill-link">Собрать Умру <Symbol name="chevron" size={16} /></Link>
        </section>
      </div>
    );
  }

  if (stored && !draft) {
    return (
      <div className="booking-page booking-native-page page-width narrow-page">
        <section className="booking-success-card booking-success-native">
          <div className="success-rings"><i /><i /><i /><span><Symbol name="check" size={25} /></span></div>
          <span className="booking-status-pill">Поездка создана</span>
          <h1>Бронь закреплена.</h1>
          <p>iumrah проверяет доступность. Статус поездки и чат поддержки уже связаны с этим бронированием.</p>
          <div className="success-booking-id">{stored.id}</div>
          <div className="success-route-pill">
            <span>{formatTripDate(stored.draft.journey.outbound.departure_at)} — {formatTripDate(stored.draft.journey.inbound.departure_at)}</span>
            <span className="success-route-segment"><span>{stored.draft.originCode}</span><Symbol name="arrowRight" size={11} /><span>MED / JED</span><Symbol name="arrowRight" size={11} /><span>{stored.draft.originCode}</span></span>
          </div>
          <div className="success-price">{formatMoney(stored.draft.quote.totalPackagePrice, stored.draft.quote.currency)}</div>
          {(stored.pendingQuoteProof || commitWarning) && <div className="inline-warning">{commitWarning || "Синхронизируем защищённый отчёт бронирования…"}</div>}
          <div className="success-actions">
            <Link href="/support" className="solid-link-button booking-pill-link">iumrah Care <Symbol name="message" size={16} /></Link>
            <Link href="/generator" className="soft-link-button booking-pill-link">Новый пакет</Link>
          </div>
        </section>
      </div>
    );
  }

  if (!draft) return null;

  const included: Array<[SymbolName, string, string]> = [
    ["airplane", "Прямые рейсы", `${draft.journey.outbound.airline} · ${draft.journey.inbound.airline}`],
    ["bed", "Primary Hotels", `${draft.madinahHotel.stars ?? hotelStarsForTier(draft.tier)} зв. Медина · ${draft.makkahHotel.stars ?? hotelStarsForTier(draft.tier)} зв. Мекка`],
    ["car", "Приватный трансфер", transferTitle(draft.transferVehicle)],
    ["train", "Между городами", draft.haramainEnabled ? `Haramain · ${draft.haramainFareClass === "business" ? "Business" : "Standard"}` : "Автотрансфер"],
    ["shield", "iumrah Care", "Visa · Ziyarat · eSIM · сопровождение"],
  ];

  return (
    <div className="booking-page booking-native-page page-width">
      <section className="checkout-native-heading">
        <span className="booking-eyebrow">ФИНАЛЬНАЯ ПРОВЕРКА</span>
        <h1>Проверим<br />вашу поездку.</h1>
        <p>Перед подтверждением iumrah ещё раз проверит доступность выбранных отелей и прямых рейсов.</p>
      </section>

      <div className="checkout-native-layout">
        <main className="checkout-native-main">
          <section className="checkout-summary-hero">
            <div className="checkout-summary-head">
              <div><span>{tierTitle(draft.tier)}</span><strong>{people} {people === 1 ? "паломник" : "паломника"}</strong></div>
              <span className="server-verified"><Symbol name="shield" size={15} /> Проверено сервером</span>
            </div>
            <div className="checkout-route-line">
              <div><small>{draft.originCode}</small><strong>{formatTripDate(draft.journey.outbound.departure_at)}</strong><span>{draft.journey.outbound.airline} {draft.journey.outbound.flight_number}</span></div>
              <i><span /><Symbol name="airplane" size={14} /><span /></i>
              <div className="route-right"><small>MED · JED</small><strong>{formatTripDate(draft.journey.inbound.departure_at)}</strong><span>{draft.journey.inbound.airline} {draft.journey.inbound.flight_number}</span></div>
            </div>
            <div className="checkout-hotel-pair">
              <article><span>МЕДИНА · {draft.stay.madinahNights} НОЧ.</span><strong>{draft.madinahHotel.name}</strong></article>
              <article><span>МЕККА · {draft.stay.makkahNights} НОЧ.</span><strong>{draft.makkahHotel.name}</strong></article>
            </div>
            <div className="checkout-total-row"><div><span>Итого за пакет</span><strong>{formatMoney(draft.quote.totalPackagePrice, draft.quote.currency)}</strong></div><small>{formatMoney(draft.quote.pricePerPerson, draft.quote.currency)} / человек</small></div>
          </section>

          <section className="checkout-notice-card manual-payment-card">
            <span className="notice-icon warning"><Symbol name="shield" size={19} /></span>
            <div><span className="notice-kicker">ПЕРВЫЕ 35 ДНЕЙ ЗАПУСКА</span><h2>Временная ручная оплата</h2><p>Платёжный провайдер проходит серверное подключение и будет включён в следующем обновлении. Пока оплата выполняется только по реквизитам внутри Вашего бронирования.</p><div className="notice-chips"><span>Инвойс</span><span>Банковский чек</span><span>Привязано к брони</span></div></div>
          </section>

          <button type="button" className="checkout-policy-card" onClick={() => setRefundOpen((value) => !value)} aria-expanded={refundOpen}>
            <span className="notice-icon neutral"><Symbol name="shield" size={19} /></span>
            <div><strong>Возврат Umrah-пакета</strong><small>Каждый компонент рассчитывается отдельно по своим условиям.</small></div>
            <span className={`policy-chevron ${refundOpen ? "open" : ""}`}><Symbol name="chevron" size={15} /></span>
          </button>
          {refundOpen ? <section className="refund-detail-card">{refundRows.map(([title, body]) => <div key={title}><strong>{title}</strong><p>{body}</p></div>)}</section> : null}

          <section className="checkout-steps-card">
            <span className="booking-eyebrow">ПОСЛЕ ПОДТВЕРЖДЕНИЯ</span>
            <h2>Что произойдёт дальше</h2>
            <div className="checkout-step-list">{nextSteps.map((step, index) => <div key={step}><span>{String(index + 1).padStart(2, "0")}</span><p>{step}</p></div>)}</div>
          </section>

          <section className="checkout-included-card">
            <span className="booking-eyebrow">ВАШ ПАКЕТ</span>
            <h2>Всё в одной поездке</h2>
            <div className="checkout-included-list">{included.map(([icon, title, body]) => <div key={title}><span className="checkout-included-icon"><Symbol name={icon} size={17} /></span><p><strong>{title}</strong><small>{body}</small></p><i><Symbol name="check" size={10} /></i></div>)}</div>
          </section>

          {error ? <div className="inline-error booking-inline-message">{error}</div> : null}
          {commitWarning ? <div className="inline-warning booking-inline-message">{commitWarning}</div> : null}

          <button type="button" className="confirm-booking-button confirm-booking-native" disabled={submitting} onClick={() => setProfileOpen(true)}>
            {submitting ? <><span className="spinner light" /> Закрепляем…</> : <>Проверить и создать бронирование <Symbol name="chevron" size={17} /></>}
          </button>
          <p className="booking-legal">Оплата и паспортные данные оформляются отдельным защищённым этапом после создания бронирования.</p>
        </main>

        <aside className="booking-summary-card booking-sticky-recap">
          <span className="summary-label">{tierTitle(draft.tier)} · {people} чел.</span>
          <strong className="summary-price">{formatMoney(draft.quote.totalPackagePrice, draft.quote.currency)}</strong>
          <span className="summary-per">{formatMoney(draft.quote.pricePerPerson, draft.quote.currency)} / человек</span>
          <div className="summary-divider" />
          <div className="summary-row"><span>Даты</span><strong>{formatTripDate(draft.journey.outbound.departure_at)} — {formatTripDate(draft.journey.inbound.departure_at)}</strong></div>
          <div className="summary-row"><span>Медина</span><strong>{draft.madinahHotel.name}</strong></div>
          <div className="summary-row"><span>Мекка</span><strong>{draft.makkahHotel.name}</strong></div>
          <div className="summary-row"><span>Ночей</span><strong>{draft.stay.totalNights}</strong></div>
          <div className="quote-verified"><Symbol name="shield" size={15} /><span>Server quote · {draft.quote.quoteId.slice(0, 12)}…</span></div>
        </aside>
      </div>

      {profileOpen ? (
        <div className="profile-sheet-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setProfileOpen(false); }}>
          <section className="profile-sheet" role="dialog" aria-modal="true" aria-labelledby="profile-sheet-title">
            <span className="profile-sheet-handle" />
            <div className="profile-sheet-top"><button type="button" onClick={() => setProfileOpen(false)} aria-label="Закрыть"><Symbol name="close" size={16} /></button><strong id="profile-sheet-title">Данные паломника</strong><span /></div>
            <div className="profile-sheet-copy"><span className="booking-eyebrow">ДЛЯ БРОНИРОВАНИЯ</span><h2>Как с Вами связаться?</h2><p>Имя и контакт нужны iumrah Care только для этой поездки.</p></div>
            <div className="profile-native-form">
              <label><span>Имя</span><input value={firstName} onChange={(event) => setFirstName(event.target.value)} autoComplete="given-name" placeholder="Ваше имя" /></label>
              <label><span>Фамилия</span><input value={lastName} onChange={(event) => setLastName(event.target.value)} autoComplete="family-name" placeholder="Ваша фамилия" /></label>
              <label><span>WhatsApp</span><input value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} autoComplete="tel" inputMode="tel" placeholder="+998 …" /></label>
              <label><span>Telegram</span><input value={telegram} onChange={(event) => setTelegram(event.target.value)} autoCapitalize="none" placeholder="@username (необязательно)" /></label>
            </div>
            <button type="button" className="confirm-booking-button profile-sheet-cta" disabled={!valid || submitting} onClick={() => void submitBooking()}>{submitting ? <><span className="spinner light" /> Создаём…</> : <>Сохранить и продолжить <Symbol name="chevron" size={17} /></>}</button>
          </section>
        </div>
      ) : null}
    </div>
  );
}
