/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, BookingIcon, LayersIcon, MessageIcon, PeopleIcon, RouteIcon, ShieldCheckIcon, UserIcon } from "@/components/Icons";
import { dateLabel, money, planCopy, statusCopy, type BookingSummary, type ChatThread } from "@/lib/admin-ui";

type SessionUser = { login: string; role: "superadmin"; displayName: string };
type SessionState = "loading" | "ready" | "signed-out";
type AdminView = "overview" | "bookings" | "team";

export function AdminDashboard() {
  const router = useRouter();
  const [state, setState] = useState<SessionState>("loading");
  const [user, setUser] = useState<SessionUser | null>(null);
  const [view, setView] = useState<AdminView>("overview");
  const [bookings, setBookings] = useState<BookingSummary[]>([]);
  const [bookingsState, setBookingsState] = useState<"loading" | "ready" | "error">("loading");
  const [unreadChats, setUnreadChats] = useState(0);

  const loadBookings = useCallback(async (silent = false) => {
    if (!silent) setBookingsState("loading");
    try {
      const response = await fetch("/api/admin/bookings", { cache: "no-store" });
      if (response.status === 401) { router.replace("/ru/login?mode=staff&next=/admin"); return; }
      const body = await response.json() as { bookings?: BookingSummary[] };
      if (!response.ok || !Array.isArray(body.bookings)) throw new Error("BOOKINGS_FAILED");
      setBookings(body.bookings); setBookingsState("ready");
    } catch { setBookingsState("error"); }
  }, [router]);

  const loadUnread = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/chats", { cache: "no-store" });
      if (!response.ok) return;
      const body = await response.json() as { threads?: ChatThread[] };
      if (Array.isArray(body.threads)) setUnreadChats(body.threads.filter((item) => item.unreadForStaff).length);
    } catch { /* badge is non-critical */ }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/staff/session", { cache: "no-store" }).then(async (response) => {
      if (!active) return;
      if (!response.ok) { setState("signed-out"); router.replace("/ru/login?mode=staff&next=/admin"); return; }
      const body = await response.json() as { user?: SessionUser };
      if (!body.user) { setState("signed-out"); router.replace("/ru/login?mode=staff&next=/admin"); return; }
      setUser(body.user); setState("ready");
    }).catch(() => { if (active) { setState("signed-out"); router.replace("/ru/login?mode=staff&next=/admin"); } });
    return () => { active = false; };
  }, [router]);

  useEffect(() => {
    if (state !== "ready") return;
    const initial = window.setTimeout(() => { void loadBookings(); void loadUnread(); }, 0);
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") { void loadBookings(true); void loadUnread(); } }, 25_000);
    return () => { window.clearTimeout(initial); window.clearInterval(timer); };
  }, [state, loadBookings, loadUnread]);

  const stats = useMemo(() => ({
    total: bookings.length,
    checking: bookings.filter((item) => item.status === "AVAILABILITY_CHECK").length,
    payment: bookings.filter((item) => item.status === "PAYMENT_PENDING").length,
    active: bookings.filter((item) => item.status === "BOOKING_CONFIRMED" || item.status === "READY_TO_TRAVEL").length,
  }), [bookings]);

  async function logout() { await fetch("/api/auth/staff/logout", { method: "POST" }).catch(() => undefined); router.replace("/ru/login?mode=staff"); router.refresh(); }

  if (state !== "ready" || !user) return <main className="admin-loading"><div className="admin-loading-mark">i</div><p>iumrah Control</p><span /></main>;

  const recent = bookings.slice(0, view === "overview" ? 6 : 100);
  const queueTitle = view === "overview" ? "Последние заявки" : "Все бронирования";

  return <main className="admin-page admin-v9-page admin-v11-page">
    <aside className="admin-sidebar admin-v9-sidebar">
      <div className="admin-brand"><img src="/iumrah-logo-wide.png" alt="iumrah Project" /><small>CONTROL</small></div>
      <nav className="admin-nav" aria-label="Admin navigation">
        <button type="button" className={view === "overview" ? "active" : ""} onClick={() => setView("overview")}><LayersIcon /><span>Обзор</span></button>
        <button type="button" className={view === "bookings" ? "active" : ""} onClick={() => setView("bookings")}><BookingIcon /><span>Брони</span>{stats.checking ? <i>{stats.checking}</i> : null}</button>
        <button type="button" onClick={() => router.push("/admin/chats")}><MessageIcon /><span>Чаты</span>{unreadChats ? <i>{unreadChats}</i> : null}</button>
        <button type="button" className={view === "team" ? "active" : ""} onClick={() => setView("team")}><UserIcon /><span>Команда</span></button>
      </nav>
      <div className="admin-profile-mini"><span>SA</span><div><strong>{user.login}</strong><small>Super administrator</small></div></div>
    </aside>

    <section className="admin-workspace admin-v9-workspace">
      <header className="admin-topbar admin-v9-topbar"><div><p>IUMRAH CONTROL</p><h1>{view === "bookings" ? "Бронирования" : view === "team" ? "Команда" : "Центр управления"}</h1></div><div className="admin-top-actions"><span className="admin-online"><i /> Live</span><button type="button" onClick={logout}>Выйти</button></div></header>

      {(view === "overview" || view === "bookings") ? <>
        <section className="admin-v9-hero"><div><span className="admin-v9-kicker">BOOKING OPERATIONS</span><h2>{stats.checking ? `${stats.checking} ${stats.checking % 10 === 1 && stats.checking % 100 !== 11 ? "заявка ждёт" : stats.checking % 10 >= 2 && stats.checking % 10 <= 4 && (stats.checking % 100 < 12 || stats.checking % 100 > 14) ? "заявки ждут" : "заявок ждут"} подтверждения.` : "Очередь подтверждений чистая."}</h2><p>D1 хранит реальные заявки. Откройте бронь, чтобы увидеть полный состав поездки, источники, выбранные услуги и все параметры паломников.</p></div><div className="admin-v9-hero-art"><ShieldCheckIcon /><small>SUPERADMIN</small></div></section>
        <section className="admin-v9-stats" aria-label="Booking statistics"><article><span>ВСЕГО</span><strong>{stats.total}</strong><small>заявок в базе</small></article><article className="attention"><span>НАЛИЧИЕ</span><strong>{stats.checking}</strong><small>требуют проверки</small></article><article><span>ОПЛАТА</span><strong>{stats.payment}</strong><small>готовы к оплате</small></article><article><span>В РАБОТЕ</span><strong>{stats.active}</strong><small>подтверждены / поездка</small></article></section>
        <section className="admin-v9-booking-board"><header><div><span>BOOKING QUEUE</span><h2>{queueTitle}</h2></div><button type="button" onClick={() => void loadBookings()} disabled={bookingsState === "loading"}>{bookingsState === "loading" ? "Обновляем…" : "Обновить"}</button></header>
          {bookingsState === "error" ? <div className="admin-v9-empty"><BookingIcon /><h3>База пока недоступна</h3><button type="button" onClick={() => void loadBookings()}>Повторить</button></div> : null}
          {bookingsState === "ready" && !recent.length ? <div className="admin-v9-empty"><BookingIcon /><h3>Заявок пока нет</h3><p>Первая заявка появится здесь после перехода пользователя к бронированию.</p></div> : null}
          <div className="admin-v9-booking-list">{recent.map((item) => { const status = statusCopy[item.status]; return <button type="button" className="admin-v9-booking-row" key={item.id} onClick={() => router.push(`/admin/bookings/${encodeURIComponent(item.id)}`)}><div className="admin-v9-booking-main"><span className={`admin-v9-status ${status.tone}`}><i />{status.short}</span><strong>{item.id}</strong><small>{dateLabel(item.createdAt, true)}</small></div><div className="admin-v9-booking-route"><RouteIcon /><span><strong>{item.originCode} → {item.outboundDestination}</strong><small>{dateLabel(item.startDate)} — {dateLabel(item.endDate)}</small></span></div><div className="admin-v9-booking-people"><PeopleIcon /><span><strong>{item.travelerCount}</strong><small>{item.rooms} комн.</small></span></div><div className="admin-v9-booking-price"><strong>{money(item.totalUsd)}</strong><small>{planCopy[item.planId]}</small></div><ArrowRightIcon /></button>; })}</div>
          {view === "overview" && bookings.length > 6 ? <button className="admin-v9-see-all" type="button" onClick={() => setView("bookings")}>Все бронирования <ArrowRightIcon /></button> : null}
        </section>
      </> : null}

      {view === "team" ? <section className="admin-v9-soon"><UserIcon /><span>КОМАНДА</span><h2>Роли сотрудников.</h2><p>Сейчас активен один Super Administrator. Следующим этапом можно добавить administrator и support с ограниченными разрешениями.</p></section> : null}
    </section>
  </main>;
}
