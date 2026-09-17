"use client";

import Link from "next/link";
import {
  FormEvent,
  KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Symbol } from "@/components/design/Symbol";
import { loadBooking, reconcileStoredBooking, type StoredWebBooking } from "@/lib/web-package";

type LocalMessageState = "sending" | "failed";

type ChatMessage = {
  id: string;
  bookingID?: string;
  senderType: string;
  senderName?: string | null;
  body: string;
  createdAt: string;
  readByStaff?: boolean | null;
  localState?: LocalMessageState;
};

const CHAT_GROUP_WINDOW_MS = 2 * 60 * 1000;

function isMine(item: ChatMessage) {
  const sender = item.senderType.toLowerCase();
  return sender === "client" || sender === "pilgrim";
}

function parsedDate(raw: string) {
  const value = new Date(raw);
  return Number.isNaN(value.getTime()) ? null : value;
}

function sameDay(left: ChatMessage | undefined, right: ChatMessage | undefined) {
  if (!left || !right) return false;
  const a = parsedDate(left.createdAt);
  const b = parsedDate(right.createdAt);
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function sameGroup(left: ChatMessage | undefined, right: ChatMessage | undefined) {
  if (!left || !right || isMine(left) !== isMine(right) || !sameDay(left, right)) return false;
  const a = parsedDate(left.createdAt);
  const b = parsedDate(right.createdAt);
  if (!a || !b) return false;
  return Math.abs(b.getTime() - a.getTime()) <= CHAT_GROUP_WINDOW_MS;
}

function formatTime(raw: string) {
  const date = parsedDate(raw);
  if (!date) return "";
  return new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
}

function dateLabel(raw: string) {
  const date = parsedDate(raw);
  if (!date) return "";
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const delta = Math.round((today.getTime() - target.getTime()) / 86_400_000);
  if (delta === 0) return "Сегодня";
  if (delta === 1) return "Вчера";
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" }).format(date);
}

export function SupportClient() {
  const [booking, setBooking] = useState<StoredWebBooking | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const messageListRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const stickToBottomRef = useRef(true);

  const loadMessages = useCallback(async (current: StoredWebBooking, silent = false) => {
    if (!silent) setLoading(true);
    if (!silent) setError("");
    try {
      const response = await fetch(`/api/catalog/hotels/client/chats/${encodeURIComponent(current.id)}/messages`, {
        headers: { "x-booking-token": current.accessToken },
        cache: "no-store",
      });
      const body = await response.json() as { messages?: ChatMessage[]; error?: string };
      if (!response.ok) throw new Error(body.error || "CHAT_UNAVAILABLE");
      const incoming = (body.messages ?? []).slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      setMessages((previous) => {
        const pending = previous.filter((item) => item.localState === "sending" || item.localState === "failed");
        return [...incoming, ...pending.filter((item) => !incoming.some((remote) => remote.id === item.id))];
      });
      void fetch(`/api/catalog/hotels/client/chats/${encodeURIComponent(current.id)}/read`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-booking-token": current.accessToken },
        body: "{}",
      }).catch(() => undefined);
    } catch (requestError) {
      if (!silent) setError(requestError instanceof Error ? requestError.message : "Чат временно недоступен.");
    } finally {
      if (!silent) setLoading(false);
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

  useEffect(() => {
    if (!booking) return;
    const timer = window.setInterval(() => {
      void loadMessages(booking, true);
    }, 5_000);
    return () => window.clearInterval(timer);
  }, [booking, loadMessages]);

  useEffect(() => {
    if (!stickToBottomRef.current) return;
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const renderedMessages = useMemo(() => messages.map((item, index) => {
    const previous = messages[index - 1];
    const next = messages[index + 1];
    return {
      item,
      mine: isMine(item),
      groupStart: !sameGroup(previous, item),
      groupEnd: !sameGroup(item, next),
      showDate: !previous || !sameDay(previous, item),
    };
  }), [messages]);

  function resizeComposer(target: HTMLTextAreaElement) {
    target.style.height = "44px";
    const nextHeight = Math.min(Math.max(target.scrollHeight, 44), 104);
    target.style.height = `${nextHeight}px`;
    target.style.overflowY = target.scrollHeight > 104 ? "auto" : "hidden";
  }

  function handleListScroll() {
    const element = messageListRef.current;
    if (!element) return;
    const distance = element.scrollHeight - element.scrollTop - element.clientHeight;
    stickToBottomRef.current = distance < 76;
  }

  async function submitMessage() {
    if (!booking || !message.trim() || sending) return;
    const bodyText = message.trim();
    const clientMessageID = crypto.randomUUID();
    const localID = `local-${clientMessageID}`;
    const optimistic: ChatMessage = {
      id: localID,
      bookingID: booking.id,
      senderType: "client",
      senderName: "Вы",
      body: bodyText,
      createdAt: new Date().toISOString(),
      localState: "sending",
    };

    stickToBottomRef.current = true;
    setMessages((current) => [...current, optimistic]);
    setMessage("");
    setSending(true);
    setError("");
    if (composerRef.current) {
      composerRef.current.style.height = "44px";
      composerRef.current.style.overflowY = "hidden";
    }

    try {
      const response = await fetch(`/api/catalog/hotels/client/chats/${encodeURIComponent(booking.id)}/messages`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-booking-token": booking.accessToken },
        body: JSON.stringify({ body: bodyText, clientMessageID }),
      });
      const body = await response.json() as { message?: ChatMessage; error?: string };
      if (!response.ok || !body.message) throw new Error(body.error || "MESSAGE_SEND_FAILED");
      setMessages((current) => current.map((item) => item.id === localID ? body.message as ChatMessage : item));
      await loadMessages(booking, true);
    } catch (requestError) {
      setMessages((current) => current.map((item) => item.id === localID ? { ...item, localState: "failed" } : item));
      setError(requestError instanceof Error ? requestError.message : "Не удалось отправить сообщение.");
    } finally {
      setSending(false);
      window.requestAnimationFrame(() => composerRef.current?.focus());
    }
  }

  function send(event: FormEvent) {
    event.preventDefault();
    void submitMessage();
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    void submitMessage();
  }

  return (
    <div className="support-page page-width">
      <section className="support-heading support-heading-chat">
        <span className="flow-kicker"><span className="flow-dot" /> iumrah Care</span>
        <h1>Чат поддержки<br /><span>без потери контекста.</span></h1>
        <p>Одна история поездки на сайте и в приложении. Сообщения привязаны к Вашей брони.</p>
      </section>

      <div className="support-layout support-layout-chat">
        <section className="support-chat-card support-chat-card-pro">
          <header className="chat-card-head chat-card-head-pro">
            <div className="chat-care-identity">
              <span className="chat-care-avatar"><Symbol name="heart" size={17} /></span>
              <div>
                <strong>iumrah Care</strong>
                <span>{booking ? `Бронь ${booking.id}` : "Поддержка по поездке"}</span>
              </div>
            </div>
            <span className="chat-sync-pill"><span /> Единый чат</span>
          </header>

          {!booking ? (
            <div className="chat-empty">
              <span className="chat-empty-icon"><Symbol name="message" size={22} /></span>
              <strong>Чат откроется после бронирования</strong>
              <p>Соберите пакет и закрепите его — iumrah Care автоматически получит контекст поездки.</p>
              <Link href="/generator" className="solid-link-button">Собрать пакет <Symbol name="chevron" size={16} /></Link>
            </div>
          ) : (
            <>
              <div className="message-list message-list-pro" ref={messageListRef} onScroll={handleListScroll}>
                {loading && !messages.length && <div className="chat-loading"><span className="spinner" /> Загружаем диалог…</div>}
                {!loading && !messages.length && (
                  <div className="care-welcome care-welcome-pro">
                    <span className="chat-care-avatar chat-care-avatar-large"><Symbol name="heart" size={22} /></span>
                    <strong>Assalamu alaikum.</strong>
                    <span>iumrah Care уже знает Вашу бронь. Напишите, чем помочь.</span>
                  </div>
                )}

                {renderedMessages.map(({ item, mine, groupStart, groupEnd, showDate }) => (
                  <div className="chat-message-fragment" key={item.id}>
                    {showDate && <div className="chat-date-separator"><span>{dateLabel(item.createdAt)}</span></div>}
                    <div className={`message-row ${mine ? "own" : "incoming"} ${groupStart ? "group-start" : ""} ${groupEnd ? "group-end" : ""}`}>
                      <div className="message-bubble message-bubble-pro">
                        <p>{item.body}</p>
                        <div className="message-meta">
                          <span>{formatTime(item.createdAt)}</span>
                          {mine && item.localState === "sending" && <span className="message-sending-dot" aria-label="Отправляется" />}
                          {mine && item.localState === "failed" && <span className="message-failed" aria-label="Ошибка отправки"><Symbol name="exclamationCircle" size={12} /></span>}
                          {mine && !item.localState && (
                            <span className={`message-checks ${item.readByStaff ? "read" : "delivered"}`} aria-label={item.readByStaff ? "Прочитано" : "Доставлено"}>
                              <Symbol name="check" size={10} />
                              {item.readByStaff && <Symbol name="check" size={10} />}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} className="chat-bottom-anchor" />
              </div>

              <form className="chat-composer chat-composer-pro" onSubmit={send}>
                <div className="chat-composer-field">
                  <textarea
                    ref={composerRef}
                    value={message}
                    onChange={(event) => {
                      setMessage(event.target.value);
                      resizeComposer(event.currentTarget);
                    }}
                    onKeyDown={handleComposerKeyDown}
                    placeholder="Сообщение"
                    maxLength={4000}
                    rows={1}
                    aria-label="Сообщение для iumrah Care"
                  />
                  <button type="submit" disabled={!message.trim() || sending} aria-label="Отправить сообщение">
                    {sending ? <span className="composer-spinner" /> : <Symbol name="arrowRight" size={17} />}
                  </button>
                </div>
                <span className="chat-composer-hint">Enter — отправить · Shift + Enter — новая строка</span>
              </form>
            </>
          )}
          {error && <div className="chat-error" role="alert">{error}</div>}
        </section>

        <aside className="support-info-stack support-info-stack-chat">
          <article className="support-info-card"><span className="support-info-icon tone-blue"><Symbol name="calendar" size={18} /></span><div><strong>Контекст брони</strong><p>Статус, даты, отели и детали поездки остаются рядом с диалогом.</p></div></article>
          <article className="support-info-card"><span className="support-info-icon tone-mint"><Symbol name="message" size={18} /></span><div><strong>Одна история</strong><p>Продолжайте тот же разговор с другого устройства без нового обращения.</p></div></article>
          <article className="support-info-card"><span className="support-info-icon tone-violet"><Symbol name="shield" size={18} /></span><div><strong>Статус сообщения</strong><p>Время видно у каждого сообщения; две галочки означают, что Care прочитал сообщение.</p></div></article>
        </aside>
      </div>
    </div>
  );
}
