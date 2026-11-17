"use client";

import Image from "next/image";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import chatTranslations from "@/data/support-chat-i18n.json";
import type { SiteLocale } from "@/lib/site-i18n";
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
import { loadBookings, reconcileStoredBooking } from "@/lib/web-package";
import {getChatBooking,type ChatBooking} from "@/lib/guest-booking-reference";
import styles from "./SupportChat.module.css";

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

function CupertinoIcon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flex: `0 0 ${size}px`,
        fontFamily: "IumrahCupertinoIcons",
        fontSize: size,
        lineHeight: 1,
        fontWeight: 400,
        fontStyle: "normal",
        fontFeatureSettings: '"liga"',
        WebkitFontFeatureSettings: '"liga"',
        WebkitFontSmoothing: "antialiased",
      }}
    >
      {name}
    </span>
  );
}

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

const dateLocales: Record<SiteLocale, string> = { ru: "ru-RU", en: "en-US", uz: "uz-Latn-UZ", "uz-Cyrl": "uz-Cyrl-UZ", tr: "tr-TR", id: "id-ID", ms: "ms-MY" };
const CHAT_TIER_LABELS: Record<SiteLocale, Record<string, string>> = {
  ru: { economy: "Эконом", standard: "Стандарт", comfort: "Комфорт", luxury: "Люкс" },
  en: { economy: "Economy", standard: "Standard", comfort: "Comfort", luxury: "Luxury" },
  uz: { economy: "Ekonom", standard: "Standart", comfort: "Komfort", luxury: "Lyuks" },
  "uz-Cyrl": { economy: "Эконом", standard: "Стандарт", comfort: "Комфорт", luxury: "Люкс" },
  tr: { economy: "Ekonomi", standard: "Standart", comfort: "Konfor", luxury: "Lüks" },
  id: { economy: "Ekonomi", standard: "Standar", comfort: "Nyaman", luxury: "Mewah" },
  ms: { economy: "Ekonomi", standard: "Standard", comfort: "Selesa", luxury: "Mewah" },
};
const chatDictionary: Record<string, Record<string, string>> = chatTranslations;
function chatT(text: string, locale: SiteLocale): string { return chatDictionary[locale]?.[text] ?? text; }

function formatTime(raw: string, locale: SiteLocale) {
  const date = parsedDate(raw);
  if (!date) return "";
  return new Intl.DateTimeFormat(dateLocales[locale], { hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
}

function dateLabel(raw: string, locale: SiteLocale) {
  const date = parsedDate(raw);
  if (!date) return "";
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const delta = Math.round((today.getTime() - target.getTime()) / 86_400_000);
  if (delta === 0) return chatT("Сегодня", locale);
  if (delta === 1) return chatT("Вчера", locale);
  return new Intl.DateTimeFormat(dateLocales[locale], { day: "numeric", month: "long" }).format(date);
}

export function SupportClient() {
  const { locale } = useSiteLocale();
  const t = useCallback((value: string) => chatT(value, locale), [locale]);
  const [booking, setBooking] = useState<ChatBooking | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [infoOpen, setInfoOpen] = useState(false);
  const [showJump, setShowJump] = useState(false);
  const messageListRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const stickToBottomRef = useRef(true);

  const loadMessages = useCallback(async (current: ChatBooking, silent = false) => {
    if (!silent) setLoading(true);
    if (!silent) setError("");
    try {
      const response = await fetch(`/api/catalog/hotels/client/chats/${encodeURIComponent(current.id)}/messages`, {
        headers: { "x-booking-token": current.accessToken },
        cache: "no-store",
      });
      const body = await response.json() as { messages?: ChatMessage[]; error?: string };
      if (!response.ok) throw new Error(body.error || "CHAT_UNAVAILABLE");
      const incoming = (body.messages ?? []).map(m=>({...m,id:String(m.id)})).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      setMessages((previous) => {
        const pending = previous.filter((item) => item.localState === "sending" || item.localState === "failed");
        return [...incoming, ...pending.filter((item) => !incoming.some((remote) => remote.id === item.id))];
      });
      void fetch(`/api/catalog/hotels/client/chats/${encodeURIComponent(current.id)}/read`, {method:"POST",headers:{"content-type":"application/json","x-booking-token":current.accessToken},body:"{}"}).catch(()=>undefined);
    } catch {
      if (!silent) setError(t("Чат временно недоступен."));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const current = getChatBooking(new URLSearchParams(window.location.search).get("booking"));
      setBooking(current);
      if (!current) return;

      const saved=loadBookings().find(b=>b.id===current.id);
      if(!saved){void loadMessages(current);return;}
      void reconcileStoredBooking(saved).then((result) => {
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

  const route = booking?.draft ? `${booking.draft.originCode} → ${booking.draft.journey.outbound.destination}` : "";
  const bookingLabel = booking?.bookingDisplayNumber || booking?.id || "";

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
    const nearBottom = distance < 76;
    stickToBottomRef.current = nearBottom;
    setShowJump(!nearBottom);
  }

  function jumpToBottom() {
    stickToBottomRef.current = true;
    setShowJump(false);
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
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
      senderName: t("Вы"),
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
      setMessages((current) => current.map((item) => item.id === localID ? {...body.message as ChatMessage,id:String((body.message as ChatMessage).id)} : item));
      await loadMessages(booking, true);
    } catch {
      setMessages((current) => current.map((item) => item.id === localID ? { ...item, localState: "failed" } : item));
      setError(t("Не удалось отправить сообщение."));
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
    <main className={styles.page}>
      <div className={styles.container}>
        <div className={styles.breadcrumb}><Link href="/support"><CupertinoIcon name="chevron_left" size={13} /> iumrah Care</Link></div>

        <section className={styles.chatShell}>
          <header className={styles.chatHeader}>
            <button type="button" className={styles.identityButton} onClick={() => setInfoOpen(true)}>
              <span className={styles.avatar}><Image src="/iumrah/support/care-chat-avatar.png" alt="iumrah Care" fill sizes="44px" /></span>
              <span className={styles.identityText}>
                <span><strong>iumrah Care</strong><CupertinoIcon name="chevron_right" size={10} /></span>
                <small>{t("Поддержка")}</small>
              </span>
            </button>
            <button type="button" className={styles.infoButton} onClick={() => setInfoOpen(true)} aria-label={t("Информация iumrah Care")}><CupertinoIcon name="info_circle" size={21} /></button>
          </header>

          {!booking ? (
            <div className={styles.lockedState}>
              <span className={styles.lockedIcon}><CupertinoIcon name="lock_fill" size={24} /></span>
              <h1>{t("Чат откроется после бронирования")}</h1>
              <p>{t("Соберите пакет и закрепите поездку. iumrah Care автоматически получит контекст брони и продолжит разговор уже по вашей поездке.")}</p>
              <Link href="/generator" className={styles.primaryButton}>{t("Собрать свою Умру")} <CupertinoIcon name="arrow_right" size={15} /></Link>
              <div className={styles.preBookingActions}>
                <a href="tel:+998508898845"><CupertinoIcon name="phone_fill" size={17} /> {t("Позвонить")}</a>
                <a href="https://t.me/saudiclub966" target="_blank" rel="noreferrer"><CupertinoIcon name="paperplane_fill" size={17} /> Telegram</a>
              </div>
            </div>
          ) : (
            <>
              <div className={styles.bookingStrip}>
                <span className={styles.liveDot}><i /></span>
                <span><strong>{t("Активная поездка")}</strong><small>№ {bookingLabel}{booking.draft ? ` · ${route} · ${CHAT_TIER_LABELS[locale][booking.draft.tier] ?? booking.draft.tier}` : ""}</small></span>
                <CupertinoIcon name="checkmark_shield_fill" size={18} />
              </div>

              <div className={styles.conversationWrap}>
                <div className={styles.messageList} ref={messageListRef} onScroll={handleListScroll}>
                  {loading && !messages.length ? <div className={styles.loading}><span className={styles.spinner} /> {t("Загружаем диалог…")}</div> : null}

                  {!loading && !messages.length ? (
                    <div className={styles.welcome}>
                      <span className={styles.welcomeAvatar}><Image src="/iumrah/support/care-chat-avatar.png" alt="" fill sizes="64px" /></span>
                      <strong>Assalamu alaikum.</strong>
                      <p>{t("iumrah Care уже знает вашу бронь. Напишите, чем помочь.")}</p>
                    </div>
                  ) : null}

                  {renderedMessages.map(({ item, mine, groupStart, groupEnd, showDate }) => (
                    <div className={styles.messageFragment} key={item.id}>
                      {showDate ? <div className={styles.dateSeparator}><span>{dateLabel(item.createdAt, locale)}</span></div> : null}
                      <div className={`${styles.messageRow} ${mine ? styles.mine : styles.incoming} ${groupStart ? styles.groupStart : ""} ${groupEnd ? styles.groupEnd : ""}`}>
                        <div className={styles.bubble}>
                          <p>{item.body}</p>
                          <div className={styles.meta}>
                            <span>{formatTime(item.createdAt, locale)}</span>
                            {mine && item.localState === "sending" ? <span className={styles.sendingDot} aria-label={t("Отправляется")} /> : null}
                            {mine && item.localState === "failed" ? <span className={styles.failed} aria-label={t("Ошибка")}><CupertinoIcon name="exclamationmark_circle_fill" size={12} /></span> : null}
                            {mine && !item.localState ? (
                              <span className={`${styles.checks} ${item.readByStaff ? styles.read : ""}`} aria-label={t(item.readByStaff ? "Прочитано" : "Доставлено")}>
                                <CupertinoIcon name="checkmark" size={10} />
                                {item.readByStaff ? <CupertinoIcon name="checkmark" size={10} /> : null}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={bottomRef} className={styles.bottomAnchor} />
                </div>

                {showJump ? <button type="button" className={styles.jumpButton} onClick={jumpToBottom} aria-label={t("К последним сообщениям")}><CupertinoIcon name="chevron_down" size={17} /></button> : null}
              </div>

              {error ? <div className={styles.errorBar} role="alert"><CupertinoIcon name="exclamationmark_circle_fill" size={15} /><span>{error}</span></div> : null}

              <form className={styles.composer} onSubmit={send}>
                <div className={styles.composerBar}>
                  <span className={styles.plusButton} aria-hidden="true"><CupertinoIcon name="plus" size={18} /></span>
                  <textarea
                    ref={composerRef}
                    value={message}
                    onChange={(event) => {
                      setMessage(event.target.value);
                      resizeComposer(event.currentTarget);
                    }}
                    onKeyDown={handleComposerKeyDown}
                    placeholder={t("Сообщение")}
                    maxLength={4000}
                    rows={1}
                    aria-label={t("Сообщение для iumrah Care")}
                  />
                  <button type="submit" className={styles.sendButton} disabled={!message.trim() || sending} aria-label={t("Отправить сообщение")}>
                    {sending ? <span className={styles.sendSpinner} /> : <CupertinoIcon name="arrow_up" size={15} />}
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>

      {infoOpen ? (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setInfoOpen(false); }}>
          <section className={styles.infoSheet} role="dialog" aria-modal="true" aria-label="iumrah Care">
            <span className={styles.sheetHandle} />
            <button type="button" className={styles.sheetClose} onClick={() => setInfoOpen(false)} aria-label={t("Закрыть")}><CupertinoIcon name="xmark" size={19} /></button>
            <span className={styles.infoAvatar}><Image src="/iumrah/support/care-chat-avatar.png" alt="iumrah Care" fill sizes="82px" /></span>
            <h2>iumrah Care</h2>
            <p>{t("Помощь до, во время и после вашей поездки. Чат связан с конкретным бронированием, поэтому контекст не теряется.")}</p>
            {booking ? <div className={styles.infoBooking}><strong>№ {bookingLabel}</strong><span>{booking.draft ? `${route} · ${booking.draft.tier}` : ""}</span></div> : null}
            <div className={styles.infoActions}>
              <a href="tel:+998508898845"><span><CupertinoIcon name="phone_fill" size={18} /></span><strong>{t("Позвонить")}</strong><small>+998 50 889 88 45</small></a>
              <a href="https://t.me/saudiclub966" target="_blank" rel="noreferrer"><span><CupertinoIcon name="paperplane_fill" size={18} /></span><strong>Telegram</strong><small>@saudiclub966</small></a>
            </div>
          </section>
        </div>
      ) : null}
    </main>
  );
}
