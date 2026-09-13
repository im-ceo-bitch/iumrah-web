"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Symbol } from "@/components/design/Symbol";
import { loadBooking, reconcileStoredBooking, type StoredWebBooking } from "@/lib/web-package";

type ChatMessage = {
  id: string;
  bookingID?: string;
  senderType: string;
  senderName?: string | null;
  body: string;
  createdAt: string;
};

export function SupportClient() {
  const [booking, setBooking] = useState<StoredWebBooking | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const loadMessages = useCallback(async (current: StoredWebBooking) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/catalog/hotels/client/chats/${encodeURIComponent(current.id)}/messages`, {
        headers: { "x-booking-token": current.accessToken },
        cache: "no-store",
      });
      const body = await response.json() as { messages?: ChatMessage[]; error?: string };
      if (!response.ok) throw new Error(body.error || "CHAT_UNAVAILABLE");
      setMessages(body.messages ?? []);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Чат временно недоступен.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const current = loadBooking();
      setBooking(current);
      if (!current) return;

      void reconcileStoredBooking(current).then((result) => {
        if (cancelled) return;
        setBooking(result.booking);
        void loadMessages(result.booking);
      });
    });
    return () => { cancelled = true; };
  }, [loadMessages]);

  async function send(event: FormEvent) {
    event.preventDefault();
    if (!booking || !message.trim() || sending) return;
    const bodyText = message.trim();
    setSending(true);
    setError("");
    try {
      const response = await fetch(`/api/catalog/hotels/client/chats/${encodeURIComponent(booking.id)}/messages`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-booking-token": booking.accessToken },
        body: JSON.stringify({ body: bodyText, clientMessageID: crypto.randomUUID() }),
      });
      const body = await response.json() as { message?: ChatMessage; error?: string };
      if (!response.ok) throw new Error(body.error || "MESSAGE_SEND_FAILED");
      setMessage("");
      await loadMessages(booking);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Не удалось отправить сообщение.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="support-page page-width">
      <section className="support-heading">
        <div className="support-orb"><Symbol name="heart" size={24} /></div>
        <span className="flow-kicker"><span className="flow-dot" /> iumrah Care</span>
        <h1>Поддержка,<br /><span>которая рядом.</span></h1>
        <p>По поездке, отелю, трансферу или бронированию — пишите сюда. История привязана к Вашей брони.</p>
      </section>

      <div className="support-layout">
        <section className="support-chat-card">
          <div className="chat-card-head">
            <div><strong>Care chat</strong><span>{booking ? `Бронь ${booking.id}` : "После бронирования"}</span></div>
            <span className="online-pill"><span /> Online</span>
          </div>

          {!booking ? (
            <div className="chat-empty">
              <span className="chat-empty-icon"><Symbol name="message" size={22} /></span>
              <strong>Чат откроется после бронирования</strong>
              <p>Соберите пакет и закрепите его — поддержка автоматически получит контекст поездки.</p>
              <Link href="/generator" className="solid-link-button">Собрать пакет <Symbol name="chevron" size={16} /></Link>
            </div>
          ) : (
            <>
              <div className="message-list">
                {loading && !messages.length && <div className="chat-loading"><span className="spinner" /> Загружаем диалог…</div>}
                {!loading && !messages.length && <div className="care-welcome"><strong>Assalamu alaikum.</strong><span>iumrah Care уже знает Вашу бронь. Напишите, чем помочь.</span></div>}
                {messages.map((item) => (
                  <div className={item.senderType === "client" ? "message-row own" : "message-row"} key={item.id}>
                    <div className="message-bubble"><span className="message-sender">{item.senderType === "client" ? "Вы" : item.senderName || "iumrah Care"}</span><p>{item.body}</p></div>
                  </div>
                ))}
              </div>
              <form className="chat-composer" onSubmit={send}>
                <input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Напишите сообщение…" maxLength={4000} />
                <button type="submit" disabled={!message.trim() || sending} aria-label="Отправить сообщение"><Symbol name="chevron" size={18} /></button>
              </form>
            </>
          )}
          {error && <div className="chat-error">{error}</div>}
        </section>

        <aside className="support-info-stack">
          <article className="support-info-card"><span className="support-info-icon tone-blue"><Symbol name="calendar" size={18} /></span><div><strong>По бронированию</strong><p>Изменения, документы, статус и детали поездки.</p></div></article>
          <article className="support-info-card"><span className="support-info-icon tone-mint"><Symbol name="car" size={18} /></span><div><strong>В Саудовской Аравии</strong><p>Трансфер, заселение, маршрут и помощь на месте.</p></div></article>
          <article className="support-info-card"><span className="support-info-icon tone-violet"><Symbol name="shield" size={18} /></span><div><strong>Безопасный контекст</strong><p>Ваш диалог привязан к бронированию, а служебные данные поездки остаются защищёнными.</p></div></article>
        </aside>
      </div>
    </div>
  );
}
