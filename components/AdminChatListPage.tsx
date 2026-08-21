"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, HeadsetIcon, MessageIcon, PeopleIcon } from "@/components/Icons";
import { dateLabel, money, statusCopy, type ChatThread } from "@/lib/admin-ui";

export function AdminChatListPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  const load = useCallback(async (silent = false) => {
    if (!silent) setState("loading");
    try {
      const response = await fetch("/api/admin/chats", { cache: "no-store" });
      if (response.status === 401) { router.replace("/ru/login?mode=staff&next=/admin/chats"); return; }
      const body = await response.json() as { threads?: ChatThread[] };
      if (!response.ok || !Array.isArray(body.threads)) throw new Error("CHAT_THREADS_FAILED");
      setThreads(body.threads); setState("ready");
    } catch { setState("error"); }
  }, [router]);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/staff/session", { cache: "no-store" }).then((response) => { if (!active) return; if (!response.ok) { router.replace("/ru/login?mode=staff&next=/admin/chats"); return; } setReady(true); }).catch(() => router.replace("/ru/login?mode=staff&next=/admin/chats"));
    return () => { active = false; };
  }, [router]);
  useEffect(() => {
    if (!ready) return;
    const initial = window.setTimeout(() => { void load(); }, 0);
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void load(true); }, 25_000);
    return () => { window.clearTimeout(initial); window.clearInterval(timer); };
  }, [ready, load]);

  if (!ready) return <main className="admin-loading"><div className="admin-loading-mark">i</div><p>iumrah Care</p><span /></main>;
  const unread = threads.filter((thread) => thread.unreadForStaff).length;

  return <main className="admin-route-page admin-v11-chat-list-page"><div className="admin-route-shell">
    <header className="admin-route-topbar"><Link href="/admin" className="admin-v11-back">← Control</Link><div><small>IUMRAH CARE</small><strong>Диалоги</strong></div><button type="button" onClick={() => void load()}>Обновить</button></header>
    <section className="admin-v11-route-hero"><div><span>CARE INBOX</span><h1>Каждый диалог — отдельная поездка.</h1><p>Список работает как inbox: откройте конкретный диалог, и переписка займёт отдельную страницу без смешивания со списком.</p></div><div className="admin-v11-route-stat"><strong>{unread}</strong><small>непрочитанных</small></div></section>
    <section className="admin-v11-chat-list-card">
      {state === "error" ? <div className="admin-v10-chat-empty"><MessageIcon /><strong>Чаты недоступны</strong><button type="button" onClick={() => void load()}>Повторить</button></div> : null}
      {state === "ready" && threads.length === 0 ? <div className="admin-v10-chat-empty"><HeadsetIcon /><strong>Диалогов пока нет</strong><p>Первый чат появится, когда паломник напишет из iumrah Care.</p></div> : null}
      <div className="admin-v11-chat-rows">{threads.map((thread) => <button type="button" className={`admin-v11-chat-row ${thread.unreadForStaff ? "unread" : ""}`} key={thread.booking.id} onClick={() => router.push(`/admin/chats/${encodeURIComponent(thread.booking.id)}`)}><span className="admin-v11-chat-avatar"><PeopleIcon /></span><span className="admin-v11-chat-main"><span><strong>{thread.booking.id}</strong><time>{dateLabel(thread.lastMessageAt, true)}</time></span><small>{thread.booking.originCode} → {thread.booking.outboundDestination} · {thread.booking.travelerCount} паломников · {money(thread.booking.totalUsd)}</small><em>{thread.lastMessagePreview || "Диалог создан"}</em></span><span className="admin-v11-chat-end"><span className={`admin-v9-status ${statusCopy[thread.booking.status].tone}`}><i />{statusCopy[thread.booking.status].short}</span>{thread.unreadForStaff ? <b>NEW</b> : null}<ArrowRightIcon /></span></button>)}</div>
    </section>
  </div></main>;
}
