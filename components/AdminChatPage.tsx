"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, BookingIcon, HeadsetIcon, MessageIcon, PeopleIcon } from "@/components/Icons";
import { dateLabel, money, statusCopy, type ChatDetail } from "@/lib/admin-ui";

export function AdminChatPage({ id }: { id: string }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [detail, setDetail] = useState<ChatDetail | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const load = useCallback(async (silent = false) => {
    if (!silent) setState("loading");
    try {
      const response = await fetch(`/api/admin/chats/${encodeURIComponent(id)}`, { cache: "no-store" });
      if (response.status === 401) { router.replace(`/ru/login?mode=staff&next=/admin/chats/${encodeURIComponent(id)}`); return; }
      const body = await response.json() as ChatDetail;
      if (!response.ok || !body.booking || !Array.isArray(body.messages)) throw new Error("CHAT_FAILED");
      setDetail(body); setState("ready");
    } catch { setState("error"); }
  }, [id, router]);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/staff/session", { cache: "no-store" }).then((response) => { if (!active) return; if (!response.ok) { router.replace(`/ru/login?mode=staff&next=/admin/chats/${encodeURIComponent(id)}`); return; } setReady(true); }).catch(() => router.replace(`/ru/login?mode=staff&next=/admin/chats/${encodeURIComponent(id)}`));
    return () => { active = false; };
  }, [id, router]);
  useEffect(() => {
    if (!ready) return;
    const initial = window.setTimeout(() => { void load(); }, 0);
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void load(true); }, 10_000);
    return () => { window.clearTimeout(initial); window.clearInterval(timer); };
  }, [ready, load]);

  async function send() {
    const message = draft.trim(); if (!message || sending) return;
    setSending(true);
    try {
      const response = await fetch(`/api/admin/chats/${encodeURIComponent(id)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }) });
      if (!response.ok) throw new Error("SEND_FAILED");
      setDraft(""); await load(true);
    } finally { setSending(false); }
  }

  if (!ready) return <main className="admin-loading"><div className="admin-loading-mark">i</div><p>iumrah Care</p><span /></main>;

  return <main className="admin-route-page admin-v11-chat-page"><div className="admin-route-shell admin-v11-chat-shell">
    <header className="admin-route-topbar"><Link href="/admin/chats" className="admin-v11-back">← Диалоги</Link><div><small>IUMRAH CARE</small><strong>{id}</strong></div>{detail ? <Link className="admin-v11-booking-link" href={`/admin/bookings/${encodeURIComponent(id)}`}><BookingIcon /> Бронь</Link> : <span />}</header>
    {state === "loading" ? <section className="admin-v11-chat-room-page loading"><i /><h2>Открываем диалог…</h2></section> : null}
    {state === "error" ? <section className="admin-v11-chat-room-page error"><MessageIcon /><h2>Не удалось открыть чат</h2><button type="button" onClick={() => void load()}>Повторить</button></section> : null}
    {state === "ready" && detail ? <section className="admin-v11-chat-room-page">
      <header className="admin-v11-chat-room-header"><div className="admin-v11-chat-person"><span><PeopleIcon /></span><div><small>ПАЛОМНИК · BOOKING CHAT</small><h1>{detail.booking.id}</h1><p>{detail.booking.originCode} → {detail.booking.outboundDestination} · {detail.booking.travelerCount} паломников · {money(detail.booking.totalUsd)}</p></div></div><span className={`admin-v9-status ${statusCopy[detail.booking.status].tone}`}><i />{statusCopy[detail.booking.status].label}</span></header>
      <div className="admin-v11-chat-messages">{detail.messages.length === 0 ? <div className="admin-v10-chat-room-empty"><HeadsetIcon /><h3>Диалог ещё пуст</h3><p>Можно написать первым — сообщение появится у паломника на странице поддержки.</p></div> : null}{detail.messages.map((message) => <article key={message.id} className={message.senderType === "staff" ? "staff" : "pilgrim"}><div><small>{message.senderType === "staff" ? "iumrah Care" : "Паломник"}</small><p>{message.body}</p><time>{dateLabel(message.createdAt, true)}</time></div></article>)}</div>
      <footer className="admin-v11-chat-composer"><textarea rows={1} value={draft} onChange={(event) => setDraft(event.target.value.slice(0, 2000))} placeholder="Напишите паломнику…" onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void send(); } }} /><button type="button" disabled={!draft.trim() || sending} onClick={() => void send()} aria-label="Отправить">{sending ? "…" : <ArrowRightIcon />}</button></footer>
    </section> : null}
  </div></main>;
}
