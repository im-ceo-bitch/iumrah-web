"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, BedIcon, BookingIcon, CalendarIcon, CheckIcon, HeadsetIcon, PeopleIcon, PlaneIcon, RouteIcon, ShieldCheckIcon } from "@/components/Icons";
import { dateLabel, languageCopy, money, nextStatus, planCopy, serviceCopy, statusCopy, yesNo, type BookingDetail, type Evidence, type HotelDetails } from "@/lib/admin-ui";

function Fact({ label, value, wide = false }: { label: string; value: ReactNode; wide?: boolean }) { return <div className={`admin-v11-fact ${wide ? "wide" : ""}`}><small>{label}</small><strong>{value ?? "—"}</strong></div>; }
function EvidenceLinks({ items }: { items: Evidence[] | undefined }) { if (!items?.length) return <small className="admin-v11-no-source">Источники не сохранены</small>; return <div className="admin-v11-sources">{items.map((item, index) => <a href={item.url} target="_blank" rel="noreferrer" key={`${item.url}-${index}`}>{item.title || `Источник ${index + 1}`} <ArrowRightIcon /></a>)}</div>; }
function HotelBlock({ title, hotel, fallback }: { title: string; hotel: HotelDetails | null | undefined; fallback: string }) { return <section className="admin-v11-component-card"><header><span><BedIcon /></span><div><small>{title}</small><h3>{hotel?.name || fallback || "Не выбран"}</h3></div></header>{hotel ? <><div className="admin-v11-detail-grid"><Fact label="Категория" value={`${hotel.stars}★`} /><Fact label="Рейтинг" value={hotel.rating ?? "Нет данных"} /><Fact label="До Харама" value={hotel.distanceMeters != null ? `${Math.round(hotel.distanceMeters)} м` : "Нет данных"} /><Fact label="Стоимость" value={money(hotel.totalPrice, hotel.currency)} /><Fact label="Check-in" value={dateLabel(hotel.checkIn)} /><Fact label="Check-out" value={dateLabel(hotel.checkOut)} /><Fact label="ID варианта" value={hotel.id} wide /></div><EvidenceLinks items={hotel.evidence} /></> : <p className="admin-v11-legacy-note">Эта бронь была создана до сохранения расширенных данных отеля. Название и выбранный ID ниже всё равно доступны.</p>}</section>; }

export function AdminBookingDetailPage({ id }: { id: string }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [detail, setDetail] = useState<BookingDetail | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [updating, setUpdating] = useState(false);

  const load = useCallback(async () => {
    setState("loading");
    try {
      const response = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, { cache: "no-store" });
      if (response.status === 401) { router.replace(`/ru/login?mode=staff&next=/admin/bookings/${encodeURIComponent(id)}`); return; }
      const body = await response.json() as BookingDetail;
      if (!response.ok || !body.booking) throw new Error("DETAIL_FAILED");
      setDetail(body); setState("ready");
    } catch { setState("error"); }
  }, [id, router]);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/staff/session", { cache: "no-store" }).then((response) => { if (!active) return; if (!response.ok) { router.replace(`/ru/login?mode=staff&next=/admin/bookings/${encodeURIComponent(id)}`); return; } setReady(true); }).catch(() => router.replace(`/ru/login?mode=staff&next=/admin/bookings/${encodeURIComponent(id)}`));
    return () => { active = false; };
  }, [id, router]);
  useEffect(() => { if (!ready) return; const initial = window.setTimeout(() => { void load(); }, 0); return () => window.clearTimeout(initial); }, [ready, load]);

  async function advance() {
    if (!detail) return; const next = nextStatus[detail.booking.status]; if (!next || updating) return;
    setUpdating(true);
    try { const response = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: next.status }) }); if (!response.ok) throw new Error("STATUS_FAILED"); await load(); }
    finally { setUpdating(false); }
  }

  if (!ready) return <main className="admin-loading"><div className="admin-loading-mark">i</div><p>Booking</p><span /></main>;
  if (state === "loading") return <main className="admin-route-page"><div className="admin-v11-detail-loading"><i /><h2>Загружаем все данные поездки…</h2></div></main>;
  if (state === "error" || !detail) return <main className="admin-route-page"><div className="admin-v11-detail-loading"><BookingIcon /><h2>Не удалось открыть бронь</h2><button type="button" onClick={() => void load()}>Повторить</button></div></main>;

  const { booking, payload, events, documents = [] } = detail;
  const input = payload.input; const stay = payload.stay; const custom = payload.customization; const selected = payload.selectionDetails;
  const flight = selected?.flight; const next = nextStatus[booking.status];
  const hotelPref = input?.hotelPreference ? `${input.hotelPreference}★` : "—";
  const travelerDetails = payload.travelerDetails;

  return <main className="admin-route-page admin-v11-booking-detail-page"><div className="admin-route-shell">
    <header className="admin-route-topbar"><Link href="/admin" className="admin-v11-back">← Брони</Link><div><small>BOOKING CONTROL</small><strong>{booking.id}</strong></div><Link className="admin-v11-booking-link" href={`/admin/chats/${encodeURIComponent(booking.id)}`}><HeadsetIcon /> Чат</Link></header>

    <section className="admin-v11-booking-hero"><div><span className={`admin-v9-status ${statusCopy[booking.status].tone}`}><i />{statusCopy[booking.status].label}</span><p>{planCopy[booking.planId]} · {languageCopy[booking.lang]}</p><h1>{booking.originCode} → {booking.outboundDestination}</h1><small>{dateLabel(booking.startDate)} — {dateLabel(booking.endDate)} · создано {dateLabel(booking.createdAt, true)}</small></div><div className="admin-v11-booking-price"><small>ИТОГО</small><strong>{money(booking.totalUsd)}</strong><span>{money(booking.perPilgrimUsd)} / паломник</span></div></section>

    {next ? <section className="admin-v11-next-action"><div><small>NEXT ACTION</small><h2>{next.action}</h2><p>{next.helper}</p></div><button type="button" onClick={() => void advance()} disabled={updating}><CheckIcon />{updating ? "Обновляем…" : next.action}</button></section> : <section className="admin-v11-next-action complete"><ShieldCheckIcon /><div><small>COMPLETE</small><h2>Workflow завершён</h2><p>Поездка находится в финальном состоянии.</p></div></section>}

    <section className="admin-v11-detail-section"><header><span>01</span><div><small>ПАЛОМНИКИ И ВХОДНЫЕ ДАННЫЕ</small><h2>Что выбрал пользователь</h2></div></header><div className="admin-v11-detail-grid">
      <Fact label="Откуда" value={input?.from || booking.originCode} wide /><Fact label="Аэропорт вылета" value={input?.originCode || booking.originCode} /><Fact label="Аэропорт прибытия" value={input?.arrivalAirportCode || booking.outboundDestination} />
      <Fact label="Взрослые" value={input?.travelers.adults ?? booking.travelerCount} /><Fact label="Дети" value={input?.travelers.children ?? 0} /><Fact label="Младенцы" value={input?.travelers.infants ?? 0} /><Fact label="Комнаты" value={input?.travelers.rooms ?? booking.rooms} />
      <Fact label="Класс перелёта" value={input?.cabinClass === "business" ? "Бизнес" : "Эконом"} /><Fact label="Гибкость дат" value={`±${input?.flexibleDays ?? 0} дн.`} /><Fact label="Медина" value={yesNo(input?.includeMadinah)} /><Fact label="Звёздность отеля" value={hotelPref} /><Fact label="Предпочтённый тариф" value={input?.preferredPlan ? planCopy[input.preferredPlan] : planCopy[booking.planId]} />
    </div></section>

    <section className="admin-v11-detail-section admin-v14-traveler-data"><header><span>02</span><div><small>ДАННЫЕ ДЛЯ ОФОРМЛЕНИЯ</small><h2>Паспорта и контакты</h2></div></header>
      {travelerDetails ? <>
        <div className="admin-v11-detail-grid admin-v14-contact-grid">
          <Fact label="Email" value={travelerDetails.contact.email} /><Fact label="Телефон" value={travelerDetails.contact.phone} /><Fact label="WhatsApp" value={travelerDetails.contact.whatsapp || "—"} />
          <Fact label="Экстренный контакт" value={travelerDetails.contact.emergencyName} /><Fact label="Телефон экстренного контакта" value={travelerDetails.contact.emergencyPhone} /><Fact label="Кем приходится" value={travelerDetails.contact.emergencyRelation || "—"} />
          <Fact label="Комментарий" value={travelerDetails.contact.notes || "—"} wide /><Fact label="Согласие получено" value={dateLabel(travelerDetails.consentAt, true)} />
        </div>
        <div className="admin-v14-traveler-list">
          {travelerDetails.travelers.map((traveler, travelerIndex) => {
            const passport = documents.find((document) => document.travelerIndex === travelerIndex && document.kind === "passport");
            const kindLabel = traveler.kind === "adult" ? "Взрослый" : traveler.kind === "child" ? "Ребёнок" : "Младенец";
            return <article className="admin-v14-traveler-card" key={`${traveler.passportNumber}-${travelerIndex}`}>
              <header><div><small>ПАЛОМНИК {travelerIndex + 1} · {kindLabel.toUpperCase()}</small><h3>{traveler.lastName} {traveler.firstName} {traveler.middleName}</h3></div>{passport ? <a href={passport.downloadUrl} target="_blank" rel="noreferrer">Открыть паспорт</a> : <span>Паспорт не загружен</span>}</header>
              <div className="admin-v11-detail-grid">
                <Fact label="Пол" value={traveler.gender === "male" ? "Мужской" : "Женский"} /><Fact label="Дата рождения" value={dateLabel(traveler.birthDate)} /><Fact label="Место рождения" value={traveler.placeOfBirth} /><Fact label="Гражданство" value={traveler.nationality} /><Fact label="Страна проживания" value={traveler.countryOfResidence} />
                <Fact label="Номер паспорта" value={traveler.passportNumber} /><Fact label="Страна выдачи" value={traveler.passportIssuingCountry} /><Fact label="Дата выдачи" value={dateLabel(traveler.passportIssueDate)} /><Fact label="Действителен до" value={dateLabel(traveler.passportExpiryDate)} />
                {passport ? <Fact label="Файл" value={`${passport.fileName} · ${Math.max(1, Math.round(passport.sizeBytes / 1024))} KB`} wide /> : null}
              </div>
            </article>;
          })}
        </div>
      </> : <p className="admin-v11-legacy-note">У этой заявки нет паспортных данных. Она была создана до внедрения формы оформления.</p>}
    </section>

    <section className="admin-v11-detail-section"><header><span>03</span><div><small>МАРШРУТ И ПРОЖИВАНИЕ</small><h2>Каждая дата и ночь</h2></div></header><div className="admin-v11-detail-grid">
      <Fact label="Полный маршрут" value={`${booking.originCode} → ${booking.outboundDestination} · ${booking.returnOrigin} → ${booking.originCode}`} wide /><Fact label="Всего дней" value={stay?.totalDays ?? "—"} /><Fact label="Всего ночей" value={stay?.totalNights ?? "—"} />
      <Fact label="Мекка · check-in" value={stay?.makkahCheckIn ? dateLabel(stay.makkahCheckIn) : "—"} /><Fact label="Мекка · check-out" value={stay?.makkahCheckOut ? dateLabel(stay.makkahCheckOut) : "—"} /><Fact label="Мекка · ночей" value={stay?.makkahNights ?? input?.makkahNights ?? "—"} />
      <Fact label="Медина · check-in" value={stay?.madinahCheckIn ? dateLabel(stay.madinahCheckIn) : "Не включена"} /><Fact label="Медина · check-out" value={stay?.madinahCheckOut ? dateLabel(stay.madinahCheckOut) : "Не включена"} /><Fact label="Медина · ночей" value={stay?.madinahNights ?? input?.madinahNights ?? 0} />
    </div></section>

    <section className="admin-v11-component-card"><header><span><PlaneIcon /></span><div><small>ПЕРЕЛЁТ</small><h3>{flight?.airline || booking.flightName || "Требует подтверждения"}</h3></div></header>{flight ? <><div className="admin-v11-detail-grid"><Fact label="Туда" value={`${flight.outboundOrigin} → ${flight.outboundDestination}`} /><Fact label="Дата туда" value={dateLabel(flight.outboundDate)} /><Fact label="Вылет / прилёт" value={`${flight.outboundDepartureTime || "—"} → ${flight.outboundArrivalTime || "—"}`} /><Fact label="Длительность" value={flight.outboundDuration || "—"} /><Fact label="Пересадки" value={flight.outboundStops} /><Fact label="Цена туда" value={money(flight.outboundPrice, flight.outboundCurrency)} /><Fact label="Обратно" value={`${flight.returnOrigin} → ${flight.returnDestination}`} /><Fact label="Дата обратно" value={dateLabel(flight.returnDate)} /><Fact label="Вылет / прилёт" value={`${flight.returnDepartureTime || "—"} → ${flight.returnArrivalTime || "—"}`} /><Fact label="Длительность" value={flight.returnDuration || "—"} /><Fact label="Пересадки" value={flight.returnStops} /><Fact label="Цена обратно" value={money(flight.returnPrice, flight.returnCurrency)} /><Fact label="ID варианта" value={flight.id} wide /></div><EvidenceLinks items={flight.evidence} /></> : <p className="admin-v11-legacy-note">Для старой заявки расширенные времена и стоимость конкретного найденного рейса не сохранены. Основное название и выбранный ID доступны ниже.</p>}</section>

    <div className="admin-v11-components-grid"><HotelBlock title="ОТЕЛЬ · МЕККА" hotel={selected?.makkahHotel} fallback={booking.makkahHotel} />{input?.includeMadinah || booking.madinahHotel ? <HotelBlock title="ОТЕЛЬ · МЕДИНА" hotel={selected?.madinahHotel} fallback={booking.madinahHotel} /> : null}</div>

    <section className="admin-v11-detail-section"><header><span>04</span><div><small>СЕРВИСЫ И НАСТРОЙКИ</small><h2>Что входит в пакет</h2></div></header><div className="admin-v11-service-pills">{(payload.includedServices ?? []).map((service) => <span key={service}><CheckIcon />{serviceCopy[service] || service}</span>)}</div><div className="admin-v11-detail-grid settings"><Fact label="Сопровождение" value={yesNo(custom?.accompaniment)} /><Fact label="Встреча гида" value={custom?.guideMeetingPoint === "airport" ? "Аэропорт" : "Отель"} /><Fact label="Зиярат · Мекка" value={yesNo(custom?.ziyaratMakkah)} /><Fact label="Зиярат · Медина" value={yesNo(custom?.ziyaratMadinah)} /><Fact label="Питание" value={yesNo(custom?.meals)} /><Fact label="eSIM" value={yesNo(custom?.esim)} /></div></section>

    <section className="admin-v11-detail-section technical"><header><span>05</span><div><small>ТЕХНИЧЕСКИЕ ДАННЫЕ</small><h2>IDs и происхождение расчёта</h2></div></header><div className="admin-v11-detail-grid"><Fact label="Booking ID" value={booking.id} wide /><Fact label="Flight selection ID" value={payload.selection?.flightId || "—"} wide /><Fact label="Makkah hotel ID" value={payload.selection?.makkahHotelId || "—"} wide /><Fact label="Madinah hotel ID" value={payload.selection?.madinahHotelId || "—"} wide /><Fact label="Pricing mode" value={selected?.pricingMode || "legacy"} /><Fact label="Сгенерировано" value={selected?.generatedAt ? dateLabel(selected.generatedAt, true) : "—"} /><Fact label="Последнее обновление" value={dateLabel(booking.updatedAt, true)} /><Fact label="Язык" value={languageCopy[booking.lang]} /><Fact label="Примечание расчёта" value={selected?.pricingNote || "—"} wide /></div></section>

    <section className="admin-v11-history"><header><span>ИСТОРИЯ</span><h2>Состояние заявки</h2></header>{events.map((event) => <div key={event.id}><i /><span><strong>{statusCopy[event.status].label}</strong><small>{dateLabel(event.createdAt, true)} · {event.actorType === "staff" ? event.actorId : "system"}</small>{event.note ? <em>{event.note}</em> : null}</span></div>)}</section>
  </div></main>;
}
