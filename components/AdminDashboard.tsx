/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRightIcon,
  BookingIcon,
  CheckIcon,
  HeadsetIcon,
  LayersIcon,
  MessageIcon,
  ShieldCheckIcon,
  UserIcon,
} from "@/components/Icons";

type SessionUser = {
  login: string;
  role: "superadmin";
  displayName: string;
};

type SessionState = "loading" | "ready" | "signed-out";

export function AdminDashboard() {
  const router = useRouter();
  const [state, setState] = useState<SessionState>("loading");
  const [user, setUser] = useState<SessionUser | null>(null);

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

  async function logout() {
    await fetch("/api/auth/staff/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/ru/login?mode=staff");
    router.refresh();
  }

  if (state !== "ready" || !user) {
    return <main className="admin-loading"><div className="admin-loading-mark">i</div><p>iumrah Control</p><span /></main>;
  }

  return (
    <main className="admin-page">
      <aside className="admin-sidebar">
        <div className="admin-brand"><img src="/iumrah-logo-wide.png" alt="iumrah Project" /><small>CONTROL</small></div>
        <nav className="admin-nav" aria-label="Admin navigation">
          <button type="button" className="active"><LayersIcon /><span>Обзор</span></button>
          <button type="button"><BookingIcon /><span>Брони</span><i>next</i></button>
          <button type="button"><MessageIcon /><span>Чаты</span><i>next</i></button>
          <button type="button"><UserIcon /><span>Команда</span><i>next</i></button>
        </nav>
        <div className="admin-profile-mini">
          <span>SA</span>
          <div><strong>{user.login}</strong><small>Super administrator</small></div>
        </div>
      </aside>

      <section className="admin-workspace">
        <header className="admin-topbar">
          <div><p>IUMRAH CONTROL</p><h1>Панель управления</h1></div>
          <div className="admin-top-actions">
            <span className="admin-online"><i /> System online</span>
            <button type="button" onClick={logout}>Выйти</button>
          </div>
        </header>

        <section className="admin-hero-card">
          <div className="admin-hero-copy">
            <span className="admin-step">01</span>
            <p>SUPER ADMINISTRATOR</p>
            <h2>Система готова к подключению бронирований.</h2>
            <p>Первый защищённый вход уже работает. Следующим слоем подключаем Cloudflare D1: реальные заявки, сотрудников и чат один-на-один.</p>
          </div>
          <div className="admin-hero-shield"><ShieldCheckIcon /><span>Owner access</span></div>
        </section>

        <section className="admin-module-grid">
          <article className="admin-module-card admin-module-primary">
            <span className="admin-module-icon"><BookingIcon /></span>
            <div><small>БРОНИРОВАНИЯ</small><h3>Заявки и статусы</h3><p>Подтверждение наличия, переход к оплате, документы и состояние поездки.</p></div>
            <footer><span>Следующий модуль</span><ArrowRightIcon /></footer>
          </article>
          <article className="admin-module-card">
            <span className="admin-module-icon"><HeadsetIcon /></span>
            <div><small>IUMRAH CARE</small><h3>Чат один-на-один</h3><p>Один диалог между паломником и сотрудником, привязанный к конкретной брони.</p></div>
            <footer><span>После D1</span><ArrowRightIcon /></footer>
          </article>
          <article className="admin-module-card">
            <span className="admin-module-icon"><UserIcon /></span>
            <div><small>КОМАНДА</small><h3>Роли сотрудников</h3><p>Superadmin, administrator и support без доступа к лишним разделам.</p></div>
            <footer><span>1 superadmin</span><CheckIcon /></footer>
          </article>
          <article className="admin-module-card">
            <span className="admin-module-icon"><ShieldCheckIcon /></span>
            <div><small>SECURITY</small><h3>Закрытая сессия</h3><p>HttpOnly cookie, серверная проверка сессии и отдельные защищённые API для панели.</p></div>
            <footer><span>Активно</span><CheckIcon /></footer>
          </article>
        </section>

        <section className="admin-foundation-card">
          <div><p>АРХИТЕКТУРА</p><h2>Не создаём аккаунты всем подряд.</h2><p>Сотрудники получают роли. Паломник получает кабинет только после оформления пакета — это снижает лишние записи, поддержку и стоимость инфраструктуры.</p></div>
          <div className="admin-foundation-chain">
            <span><b>01</b><strong>Booking</strong><small>создана заявка</small></span>
            <i>→</i>
            <span><b>02</b><strong>Account</strong><small>создан клиент</small></span>
            <i>→</i>
            <span><b>03</b><strong>Care</strong><small>открыт чат</small></span>
          </div>
        </section>
      </section>
    </main>
  );
}
