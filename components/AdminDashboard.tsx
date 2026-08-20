/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRightIcon,
  BedIcon,
  BookingIcon,
  CalendarIcon,
  CheckIcon,
  HeadsetIcon,
  LayersIcon,
  MessageIcon,
  PeopleIcon,
  PlaneIcon,
  RouteIcon,
  ShieldCheckIcon,
  UserIcon,
  XIcon,
} from "@/components/Icons";

type SessionUser = {
  login: string;
  role: "superadmin";
  displayName: string;
};

type BookingStatus = "AVAILABILITY_CHECK" | "PAYMENT_PENDING" | "BOOKING_CONFIRMED" | "READY_TO_TRAVEL" | "COMPLETED";

type BookingSummary = {
  id: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
  lang: "ru" | "uz" | "uz-cyrl" | "en";
  planId: "economy" | "standard" | "comfort" | "luxury";
  totalUsd: number;
  perPilgrimUsd: number;
  travelerCount: number;
  rooms: number;
  originCode: string;
  outboundDestination: "JED" | "MED";
  returnOrigin: "JED" | "MED";
  startDate: string;
  endDate: string;
  flightName: string;
  makkahHotel: string;
  madinahHotel: string;
};

type BookingEvent = {
  id: number;
  status: BookingStatus;
  actorType: "system" | "staff";
  actorId: string;
  note: string;
  createdAt: string;
};

type BookingPayload = {
  includedServices?: string[];
  customization?: {
    accompaniment?: boolean;
    ziyaratMakkah?: boolean;
    ziyaratMadinah?: boolean;
    meals?: boolean;
    esim?: boolean;
  };
};

type BookingDetail = {
  booking: BookingSummary;
  payload: BookingPayload;
  events: BookingEvent[];
};

type SessionState = "loading" | "ready" | "signed-out";
type AdminView = "overview" | "bookings" | "chats" | "team";

const statusCopy: Record<BookingStatus, { label: string; short: string; tone: string }> = {
  AVAILABILITY_CHECK: { label: "Ожидает подтверждения наличия", short: "Наличие", tone: "checking" },
  PAYMENT_PENDING: { label: "Готово к оплате", short: "Оплата", tone: "payment" },
  BOOKING_CONFIRMED: { label: "Бронирование подтверждено", short: "Бронь", tone: "confirmed" },
  READY_TO_TRAVEL: { label: "Готово к поездке", short: "Поездка", tone: "ready" },
  COMPLETED: { label: "Поездка завершена", short: "Готово", tone: "done" },
};

const nextStatus: Partial<Record<BookingStatus, { status: BookingStatus; action: string; helper: string }>> = {
  AVAILABILITY_CHECK: { status: "PAYMENT_PENDING", action: "Подтвердить наличие", helper: "У клиента откроется этап оплаты." },
  PAYMENT_PENDING: { status: "BOOKING_CONFIRMED", action: "Подтвердить бронирование", helper: "Используйте после получения оплаты и фиксации компонентов." },
  BOOKING_CONFIRMED: { status: "READY_TO_TRAVEL", action: "Отметить готовым к поездке", helper: "Документы и маршрут готовы для паломника." },
  READY_TO_TRAVEL: { status: "COMPLETED", action: "Завершить поездку", helper: "Финальный статус после возвращения." },
};

const planCopy = { economy: "Эконом", standard: "Стандарт", comfort: "Комфорт", luxury: "Люкс" } as const;

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}
function date(value: string, includeTime = false) {
  const parsed = new Date(includeTime ? value : `${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return value || "—";
  return new Intl.DateTimeFormat("ru-RU", includeTime
    ? { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }
    : { day: "numeric", month: "short", timeZone: "UTC" }).format(parsed);
}

export function AdminDashboard() {
  const router = useRouter();
  const [state, setState] = useState<SessionState>("loading");
  const [user, setUser] = useState<SessionUser | null>(null);
  const [view, setView] = useState<AdminView>("overview");
  const [bookings, setBookings] = useState<BookingSummary[]>([]);
  const [bookingsState, setBookingsState] = useState<"loading" | "ready" | "error">("loading");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<BookingDetail | null>(null);
  const [detailState, setDetailState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [updating, setUpdating] = useState(false);

  const loadBookings = useCallback(async (silent = false) => {
    if (!silent) setBookingsState("loading");
    try {
      const response = await fetch("/api/admin/bookings", { cache: "no-store" });
      if (response.status === 401) {
        router.replace("/ru/login?mode=staff&next=/admin");
        return;
      }
      const body = await response.json() as { bookings?: BookingSummary[] };
      if (!response.ok || !body.bookings) throw new Error("BOOKINGS_FAILED");
      setBookings(body.bookings);
      setBookingsState("ready");
    } catch {
      setBookingsState("error");
    }
  }, [router]);

  const loadDetail = useCallback(async (id: string) => {
    setSelectedId(id);
    setDetail(null);
    setDetailState("loading");
    try {
      const response = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, { cache: "no-store" });
      const body = await response.json() as BookingDetail;
      if (!response.ok || !body.booking) throw new Error("DETAIL_FAILED");
      setDetail(body);
      setDetailState("ready");
    } catch {
      setDetailState("error");
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/staff/session", { cache: "no-store" })
      .then(async (response) => {
        if (!active) return;
        if (!response.ok) {
          setState("signed-out");
          router.replace("/ru/login?mode=staff&next=/admin");
          return;
        }
        const body = await response.json() as { user?: SessionUser };
        if (!body.user) {
          setState("signed-out");
          router.replace("/ru/login?mode=staff&next=/admin");
          return;
        }
        setUser(body.user);
        setState("ready");
      })
      .catch(() => {
        if (!active) return;
        setState("signed-out");
        router.replace("/ru/login?mode=staff&next=/admin");
      });
    return () => { active = false; };
  }, [router]);

  useEffect(() => {
    if (state !== "ready") return;
    const initialLoad = window.setTimeout(() => {
      void loadBookings();
    }, 0);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void loadBookings(true);
    }, 25_000);
    const onVisible = () => { if (document.visibilityState === "visible") void loadBookings(true); };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(initialLoad);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [state, loadBookings]);

  const stats = useMemo(() => ({
    total: bookings.length,
    checking: bookings.filter((item) => item.status === "AVAILABILITY_CHECK").length,
    payment: bookings.filter((item) => item.status === "PAYMENT_PENDING").length,
    active: bookings.filter((item) => item.status === "BOOKING_CONFIRMED" || item.status === "READY_TO_TRAVEL").length,
  }), [bookings]);

  async function logout() {
    await fetch("/api/auth/staff/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/ru/login?mode=staff");
    router.refresh();
  }

  async function advanceStatus() {
    if (!detail) return;
    const next = nextStatus[detail.booking.status];
    if (!next || updating) return;
    setUpdating(true);
    try {
      const response = await fetch(`/api/admin/bookings/${encodeURIComponent(detail.booking.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next.status }),
      });
      if (!response.ok) throw new Error("STATUS_FAILED");
      await Promise.all([loadBookings(true), loadDetail(detail.booking.id)]);
    } finally {
      setUpdating(false);
    }
  }

  if (state !== "ready" || !user) {
    return <main className="admin-loading"><div className="admin-loading-mark">i</div><p>iumrah Control</p><span /></main>;
  }

  const recent = bookings.slice(0, view === "overview" ? 6 : 100);
  const queueTitle = view === "overview" ? "Последние заявки" : "Все бронирования";

  return (
    <main className="admin-page admin-v9-page">
      <aside className="admin-sidebar admin-v9-sidebar">
        <div className="admin-brand"><img src="/iumrah-logo-wide.png" alt="iumrah Project" /><small>CONTROL</small></div>
        <nav className="admin-nav" aria-label="Admin navigation">
          <button type="button" className={view === "overview" ? "active" : ""} onClick={() => setView("overview")}><LayersIcon /><span>Обзор</span></button>
          <button type="button" className={view === "bookings" ? "active" : ""} onClick={() => setView("bookings")}><BookingIcon /><span>Брони</span>{stats.checking ? <i>{stats.checking}</i> : null}</button>
          <button type="button" className={view === "chats" ? "active" : ""} onClick={() => setView("chats")}><MessageIcon /><span>Чаты</span></button>
          <button type="button" className={view === "team" ? "active" : ""} onClick={() => setView("team")}><UserIcon /><span>Команда</span></button>
        </nav>
        <div className="admin-profile-mini">
          <span>SA</span><div><strong>{user.login}</strong><small>Super administrator</small></div>
        </div>
      </aside>

      <section className="admin-workspace admin-v9-workspace">
        <header className="admin-topbar admin-v9-topbar">
          <div><p>IUMRAH CONTROL</p><h1>{view === "bookings" ? "Бронирования" : view === "chats" ? "iumrah Care" : view === "team" ? "Команда" : "Центр управления"}</h1></div>
          <div className="admin-top-actions"><span className="admin-online"><i /> Live</span><button type="button" onClick={logout}>Выйти</button></div>
        </header>

        {(view === "overview" || view === "bookings") ? <>
          <section className="admin-v9-hero">
            <div><span className="admin-v9-kicker">BOOKING OPERATIONS</span><h2>{stats.checking ? `${stats.checking} ${stats.checking % 10 === 1 && stats.checking % 100 !== 11 ? "заявка ждёт" : stats.checking % 10 >= 2 && stats.checking % 10 <= 4 && (stats.checking % 100 < 12 || stats.checking % 100 > 14) ? "заявки ждут" : "заявок ждут"} подтверждения.` : "Очередь подтверждений чистая."}</h2><p>Новые пакеты теперь сохраняются в Cloudflare D1. Подтверждение наличия здесь автоматически меняет состояние на странице паломника.</p></div>
            <div className="admin-v9-hero-art"><ShieldCheckIcon /><small>SUPERADMIN</small></div>
          </section>

          <section className="admin-v9-stats" aria-label="Booking statistics">
            <article><span>ВСЕГО</span><strong>{stats.total}</strong><small>заявок в базе</small></article>
            <article className="attention"><span>НАЛИЧИЕ</span><strong>{stats.checking}</strong><small>требуют проверки</small></article>
            <article><span>ОПЛАТА</span><strong>{stats.payment}</strong><small>готовы к оплате</small></article>
            <article><span>В РАБОТЕ</span><strong>{stats.active}</strong><small>подтверждены / поездка</small></article>
          </section>

          <section className="admin-v9-booking-board">
            <header><div><span>BOOKING QUEUE</span><h2>{queueTitle}</h2></div><button type="button" onClick={() => void loadBookings()} disabled={bookingsState === "loading"}>{bookingsState === "loading" ? "Обновляем…" : "Обновить"}</button></header>
            {bookingsState === "error" ? <div className="admin-v9-empty"><BookingIcon /><h3>База пока недоступна</h3><p>Если это первый деплой с D1, Cloudflare завершит автоматическое создание binding при deployment.</p><button type="button" onClick={() => void loadBookings()}>Повторить</button></div> : null}
            {bookingsState === "ready" && !recent.length ? <div className="admin-v9-empty"><BookingIcon /><h3>Заявок пока нет</h3><p>Первая заявка появится здесь сразу после перехода пользователя с выбранного пакета к бронированию.</p></div> : null}
            <div className="admin-v9-booking-list">
              {recent.map((item) => {
                const status = statusCopy[item.status];
                return <button type="button" className="admin-v9-booking-row" key={item.id} onClick={() => void loadDetail(item.id)}>
                  <div className="admin-v9-booking-main"><span className={`admin-v9-status ${status.tone}`}><i />{status.short}</span><strong>{item.id}</strong><small>{date(item.createdAt, true)}</small></div>
                  <div className="admin-v9-booking-route"><RouteIcon /><span><strong>{item.originCode} → {item.outboundDestination}</strong><small>{date(item.startDate)} — {date(item.endDate)}</small></span></div>
                  <div className="admin-v9-booking-people"><PeopleIcon /><span><strong>{item.travelerCount}</strong><small>{item.rooms} комн.</small></span></div>
                  <div className="admin-v9-booking-price"><strong>{money(item.totalUsd)}</strong><small>{planCopy[item.planId]}</small></div>
                  <ArrowRightIcon />
                </button>;
              })}
            </div>
            {view === "overview" && bookings.length > 6 ? <button className="admin-v9-see-all" type="button" onClick={() => setView("bookings")}>Все бронирования <ArrowRightIcon /></button> : null}
          </section>
        </> : null}

        {view === "chats" ? <section className="admin-v9-soon"><HeadsetIcon /><span>СЛЕДУЮЩИЙ МОДУЛЬ</span><h2>Чат iumrah Care один-на-один.</h2><p>Booking storage уже подключён. Следующим шагом привяжем к каждой заявке отдельный realtime-диалог паломник ↔ сотрудник.</p></section> : null}
        {view === "team" ? <section className="admin-v9-soon"><UserIcon /><span>КОМАНДА</span><h2>Роли сотрудников.</h2><p>Сейчас активен один Super Administrator. После booking workflow добавим administrator и support с ограниченными разрешениями.</p></section> : null}
      </section>

      {selectedId ? <div className="admin-v9-detail-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setSelectedId(null); }}>
        <aside className="admin-v9-detail" role="dialog" aria-modal="true" aria-label={`Booking ${selectedId}`}>
          <header><div><span>BOOKING</span><h2>{selectedId}</h2></div><button type="button" onClick={() => setSelectedId(null)} aria-label="Закрыть"><XIcon /></button></header>
          {detailState === "loading" ? <div className="admin-v9-detail-loading"><i /><p>Загружаем заявку…</p></div> : null}
          {detailState === "error" ? <div className="admin-v9-empty"><h3>Не удалось открыть заявку</h3><button type="button" onClick={() => void loadDetail(selectedId)}>Повторить</button></div> : null}
          {detailState === "ready" && detail ? <div className="admin-v9-detail-body">
            <section className="admin-v9-detail-status">
              <span className={`admin-v9-status ${statusCopy[detail.booking.status].tone}`}><i />{statusCopy[detail.booking.status].label}</span>
              <div><small>ИТОГО</small><strong>{money(detail.booking.totalUsd)}</strong><span>{money(detail.booking.perPilgrimUsd)} / паломник</span></div>
            </section>
            <section className="admin-v9-detail-facts">
              <div className="wide"><RouteIcon /><span><small>Маршрут</small><strong>{detail.booking.originCode} → {detail.booking.outboundDestination} · {detail.booking.returnOrigin} → {detail.booking.originCode}</strong></span></div>
              <div><CalendarIcon /><span><small>Даты</small><strong>{date(detail.booking.startDate)} — {date(detail.booking.endDate)}</strong></span></div>
              <div><PeopleIcon /><span><small>Паломники</small><strong>{detail.booking.travelerCount} · {detail.booking.rooms} комн.</strong></span></div>
              <div><PlaneIcon /><span><small>Рейс</small><strong>{detail.booking.flightName || "Требует подтверждения"}</strong></span></div>
              <div><BedIcon /><span><small>Мекка</small><strong>{detail.booking.makkahHotel || "Требует подтверждения"}</strong></span></div>
              {detail.booking.madinahHotel ? <div><BedIcon /><span><small>Медина</small><strong>{detail.booking.madinahHotel}</strong></span></div> : null}
            </section>
            {nextStatus[detail.booking.status] ? <section className="admin-v9-action-card"><div><span>NEXT ACTION</span><h3>{nextStatus[detail.booking.status]?.action}</h3><p>{nextStatus[detail.booking.status]?.helper}</p></div><button type="button" onClick={() => void advanceStatus()} disabled={updating}><CheckIcon />{updating ? "Обновляем…" : nextStatus[detail.booking.status]?.action}</button></section> : <section className="admin-v9-action-card complete"><CheckIcon /><div><span>COMPLETE</span><h3>Workflow завершён</h3><p>По этой заявке больше нет обязательных переходов статуса.</p></div></section>}
            <section className="admin-v9-events"><header><span>ИСТОРИЯ</span><h3>Состояние заявки</h3></header>{detail.events.map((event) => <div key={event.id}><i /><span><strong>{statusCopy[event.status].label}</strong><small>{date(event.createdAt, true)} · {event.actorType === "staff" ? event.actorId : "system"}</small></span></div>)}</section>
          </div> : null}
        </aside>
      </div> : null}
    </main>
  );
}
