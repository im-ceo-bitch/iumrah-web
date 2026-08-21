"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Language } from "@/lib/domain";
import {
  ArrowRightIcon,
  BookingIcon,
  CheckIcon,
  GlobeIcon,
  HeadsetIcon,
  MessageIcon,
  PlaneIcon,
  RouteIcon,
  ShieldCheckIcon,
  XIcon,
} from "@/components/Icons";

const BOOKING_STORAGE = "iumrah.booking.v2";
const EMPTY = "";

type ChatMessage = {
  id: number;
  bookingId: string;
  senderType: "pilgrim" | "staff";
  senderId: string;
  body: string;
  createdAt: string;
};
type BookingLink = { id: string; accessToken: string };

function subscribeBooking(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}
function bookingSnapshot() { return window.localStorage.getItem(BOOKING_STORAGE) ?? EMPTY; }
function serverBookingSnapshot() { return EMPTY; }
function parseBookingLink(raw: string): BookingLink | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as { id?: unknown; accessToken?: unknown };
    if (typeof value.id !== "string" || typeof value.accessToken !== "string") return null;
    if (!/^IUM-\d{4}-[A-Z2-9]{7}$/.test(value.id) || value.accessToken.length < 24) return null;
    return { id: value.id, accessToken: value.accessToken };
  } catch { return null; }
}

const copy = {
  ru: {
    eyebrow: "IUMRAH CARE", title: "Мы рядом с вами.", subtitle: "Бронирование, дорога и сама Умра — поддержка собрана в одном спокойном месте.",
    careKicker: "CARE 24/7", careTitle: "Один центр поддержки на весь путь.", careText: "До поездки поможем с подтверждением пакета. Во время поездки — с маршрутом, трансфером и вопросами по сервисам. После возвращения — с завершением поездки.", careBadge: "Включено в пакет", bookingCta: "Открыть бронирование", bookingHint: "Статус, пакет и следующие действия — внутри бронирования.",
    chatKicker: "ЛИЧНЫЙ ДИАЛОГ", chatTitle: "Напишите iumrah Care.", chatText: "Диалог привязан к вашей заявке. Сотрудник уже видит маршрут, пакет и статус — повторно объяснять поездку не нужно.", chatOpen: "Открыть чат", chatLocked: "Чат откроется после оформления пакета", chatLockedText: "Сначала создайте заявку — так поддержка автоматически получит контекст вашей поездки.",
    chatOnline: "Care online", chatWith: "Диалог по заявке", chatEmpty: "Начните диалог", chatEmptyText: "Напишите вопрос по брони, рейсу, отелю, трансферу или маршруту.", chatPlaceholder: "Напишите сообщение…", chatSend: "Отправить", chatSending: "Отправляем…", chatError: "Не удалось обновить чат. Проверьте соединение.", chatClose: "Закрыть чат", staff: "iumrah Care", you: "Вы",
    helpEyebrow: "ЧЕМ ПОМОЖЕМ", helpTitle: "Не ищите, кому писать.", helpSubtitle: "iumrah Care знает контекст вашей поездки и помогает по ключевым частям пакета.", helpBooking: "Бронь и наличие", helpBookingText: "Подтверждение компонентов, статус и следующий шаг.", helpFlight: "Рейс и отель", helpFlightText: "Вопросы по выбранному перелёту и размещению.", helpTransfer: "Трансфер и маршрут", helpTransferText: "Встреча, перемещения между городами и план поездки.", helpUmrah: "Поездка и Умра", helpUmrahText: "Поддержка по сервисам и организации вашего маршрута.",
    journeyEyebrow: "ОДНА ЛИНИЯ ПОДДЕРЖКИ", journeyTitle: "До. Во время. После.", journeyText: "Вам не нужно заново объяснять поездку на каждом этапе — iumrah Care сопровождает один и тот же маршрут от оформления до возвращения домой.", before: "До поездки", beforeText: "Проверка наличия и подготовка пакета.", during: "В поездке", duringText: "Маршрут, трансфер и помощь по сервисам.", after: "После", afterText: "Закрытие поездки и вопросы после возвращения.", settings: "Настройки", language: "Язык", buildCta: "Собрать новую Умру",
  },
  uz: {
    eyebrow: "IUMRAH CARE", title: "Yoningizdamiz.", subtitle: "Bron, yo‘l va Umraning o‘zi — yordam bitta sokin markazda jamlangan.",
    careKicker: "CARE 24/7", careTitle: "Butun safar uchun bitta yordam markazi.", careText: "Safargacha paketni tasdiqlashda yordam beramiz. Safar davomida — yo‘nalish, transfer va xizmatlar bo‘yicha. Uyga qaytgach — safarni yakunlashda.", careBadge: "Paketga kiritilgan", bookingCta: "Bronni ochish", bookingHint: "Holat, paket va keyingi qadamlar bron ichida ko‘rinadi.",
    chatKicker: "SHAXSIY MULOQOT", chatTitle: "iumrah Care'ga yozing.", chatText: "Chat broningizga bog‘langan. Xodim yo‘nalish, paket va holatni ko‘radi — safarni qayta tushuntirishingiz shart emas.", chatOpen: "Chatni ochish", chatLocked: "Chat paket rasmiylashtirilgach ochiladi", chatLockedText: "Avval so‘rov yarating — shunda yordam jamoasi safaringiz kontekstini avtomatik oladi.",
    chatOnline: "Care online", chatWith: "So‘rov bo‘yicha chat", chatEmpty: "Muloqotni boshlang", chatEmptyText: "Bron, parvoz, mehmonxona, transfer yoki yo‘nalish bo‘yicha savolingizni yozing.", chatPlaceholder: "Xabar yozing…", chatSend: "Yuborish", chatSending: "Yuborilmoqda…", chatError: "Chatni yangilab bo‘lmadi. Internetni tekshiring.", chatClose: "Chatni yopish", staff: "iumrah Care", you: "Siz",
    helpEyebrow: "NIMADA YORDAM BERAMIZ", helpTitle: "Kimga yozishni qidirmang.", helpSubtitle: "iumrah Care safaringiz kontekstini biladi va paketning asosiy qismlari bo‘yicha yordam beradi.", helpBooking: "Bron va mavjudlik", helpBookingText: "Komponentlarni tasdiqlash, holat va keyingi qadam.", helpFlight: "Parvoz va mehmonxona", helpFlightText: "Tanlangan reys va joylashuv bo‘yicha savollar.", helpTransfer: "Transfer va yo‘nalish", helpTransferText: "Kutib olish, shaharlar orasidagi harakat va safar rejasi.", helpUmrah: "Safar va Umra", helpUmrahText: "Xizmatlar va yo‘nalishingizni tashkil qilish bo‘yicha yordam.",
    journeyEyebrow: "BITTA YORDAM YO‘LI", journeyTitle: "Oldin. Safarda. Keyin.", journeyText: "Har bosqichda safaringizni qaytadan tushuntirish shart emas — iumrah Care rasmiylashtirishdan uyga qaytguningizgacha bir yo‘nalish bilan birga qoladi.", before: "Safargacha", beforeText: "Mavjudlikni tekshirish va paketni tayyorlash.", during: "Safarda", duringText: "Yo‘nalish, transfer va xizmatlar bo‘yicha yordam.", after: "Qaytgach", afterText: "Safarni yakunlash va qaytgandan keyingi savollar.", settings: "Sozlamalar", language: "Til", buildCta: "Yangi Umra yig‘ish",
  },
  "uz-cyrl": {
    eyebrow: "IUMRAH CARE", title: "Ёнингиздамиз.", subtitle: "Брон, йўл ва Умранинг ўзи — ёрдам битта сокин марказда жамланган.",
    careKicker: "CARE 24/7", careTitle: "Бутун сафар учун битта ёрдам маркази.", careText: "Сафаргача пакетни тасдиқлашда ёрдам берамиз. Сафар давомида — йўналиш, трансфер ва хизматлар бўйича. Уйга қайтгач — сафарни якунлашда.", careBadge: "Пакетга киритилган", bookingCta: "Бронни очиш", bookingHint: "Ҳолат, пакет ва кейинги қадамлар брон ичида кўринади.",
    chatKicker: "ШАХСИЙ МУЛОҚОТ", chatTitle: "iumrah Care'га ёзинг.", chatText: "Чат бронга боғланган. Ходим йўналиш, пакет ва ҳолатни кўради — сафарни қайта тушунтириш шарт эмас.", chatOpen: "Чатни очиш", chatLocked: "Чат пакет расмийлаштирилгандан кейин очилади", chatLockedText: "Аввал сўров яратинг — шунда ёрдам жамоаси сафар контекстини автоматик олади.",
    chatOnline: "Care online", chatWith: "Сўров бўйича чат", chatEmpty: "Мулоқотни бошланг", chatEmptyText: "Брон, парвоз, меҳмонхона, трансфер ёки йўналиш бўйича савол ёзинг.", chatPlaceholder: "Хабар ёзинг…", chatSend: "Юбориш", chatSending: "Юборилмоқда…", chatError: "Чатни янгилаб бўлмади. Интернетни текширинг.", chatClose: "Чатни ёпиш", staff: "iumrah Care", you: "Сиз",
    helpEyebrow: "НИМАДА ЁРДАМ БЕРАМИЗ", helpTitle: "Кимга ёзишни қидирманг.", helpSubtitle: "iumrah Care сафарингиз контекстини билади ва пакетнинг асосий қисмлари бўйича ёрдам беради.", helpBooking: "Брон ва мавжудлик", helpBookingText: "Компонентларни тасдиқлаш, ҳолат ва кейинги қадам.", helpFlight: "Парвоз ва меҳмонхона", helpFlightText: "Танланган рейс ва жойлашув бўйича саволлар.", helpTransfer: "Трансфер ва йўналиш", helpTransferText: "Кутиб олиш, шаҳарлар орасидаги ҳаракат ва сафар режаси.", helpUmrah: "Сафар ва Умра", helpUmrahText: "Хизматлар ва йўналишингизни ташкил қилиш бўйича ёрдам.",
    journeyEyebrow: "БИТТА ЁРДАМ ЙЎЛИ", journeyTitle: "Олдин. Сафарда. Кейин.", journeyText: "Ҳар босқичда сафарингизни қайтадан тушунтириш шарт эмас — iumrah Care расмийлаштиришдан уйга қайтгунингизгача бир йўналиш билан бирга қолади.", before: "Сафаргача", beforeText: "Мавжудликни текшириш ва пакетни тайёрлаш.", during: "Сафарда", duringText: "Йўналиш, трансфер ва хизматлар бўйича ёрдам.", after: "Қайтгач", afterText: "Сафарни якунлаш ва қайтгандан кейинги саволлар.", settings: "Созламалар", language: "Тил", buildCta: "Янги Умра йиғиш",
  },
  en: {
    eyebrow: "IUMRAH CARE", title: "We stay with you.", subtitle: "Booking, travel and Umrah support — brought together in one calm place.",
    careKicker: "CARE 24/7", careTitle: "One support center for the whole journey.", careText: "Before the trip, we help with package confirmation. During the journey — with your route, transfers and services. After you return — with closing out the trip.", careBadge: "Included in your package", bookingCta: "Open booking", bookingHint: "Your status, package and next actions live inside your booking.",
    chatKicker: "PRIVATE CONVERSATION", chatTitle: "Message iumrah Care.", chatText: "The conversation is attached to your booking. Our team already sees your route, package and status — no need to explain the trip again.", chatOpen: "Open chat", chatLocked: "Chat opens after you submit a package", chatLockedText: "Create a booking request first so Care automatically receives the context of your journey.",
    chatOnline: "Care online", chatWith: "Conversation for", chatEmpty: "Start the conversation", chatEmptyText: "Ask about your booking, flight, hotel, transfer or route.", chatPlaceholder: "Write a message…", chatSend: "Send", chatSending: "Sending…", chatError: "Chat could not refresh. Check your connection.", chatClose: "Close chat", staff: "iumrah Care", you: "You",
    helpEyebrow: "HOW WE HELP", helpTitle: "No need to find who to contact.", helpSubtitle: "iumrah Care knows the context of your trip and supports the key parts of your package.", helpBooking: "Booking & availability", helpBookingText: "Component confirmation, status and the next step.", helpFlight: "Flight & hotel", helpFlightText: "Questions about your selected flight and stay.", helpTransfer: "Transfer & route", helpTransferText: "Meet-and-greet, city transfers and your travel plan.", helpUmrah: "Journey & Umrah", helpUmrahText: "Support with services and organization around your route.",
    journeyEyebrow: "ONE SUPPORT LINE", journeyTitle: "Before. During. After.", journeyText: "You do not need to explain your trip again at every stage — iumrah Care stays with the same journey from confirmation until you return home.", before: "Before", beforeText: "Availability checks and package preparation.", during: "During", duringText: "Route, transfers and service support.", after: "After", afterText: "Trip completion and questions after you return.", settings: "Settings", language: "Language", buildCta: "Build a new Umrah",
  },
} as const;

function timeLabel(value: string, lang: Language) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(lang === "ru" ? "ru-RU" : lang === "en" ? "en-US" : "uz-UZ", { hour: "2-digit", minute: "2-digit" }).format(d);
}

export function SupportPage({ lang }: { lang: Language }) {
  const text = copy[lang];
  const rawBooking = useSyncExternalStore(subscribeBooking, bookingSnapshot, serverBookingSnapshot);
  const bookingLink = useMemo(() => parseBookingLink(rawBooking), [rawBooking]);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatState, setChatState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const loadChat = useCallback(async (silent = false) => {
    const current = parseBookingLink(bookingSnapshot());
    if (!current) return;
    if (!silent) setChatState("loading");
    try {
      const response = await fetch(`/api/chat/${encodeURIComponent(current.id)}`, { headers: { "x-booking-token": current.accessToken }, cache: "no-store" });
      const data = await response.json() as { messages?: ChatMessage[] };
      if (!response.ok || !Array.isArray(data.messages)) throw new Error("CHAT_LOAD_FAILED");
      setMessages(data.messages);
      setChatState("ready");
    } catch { setChatState("error"); }
  }, []);

  useEffect(() => {
    if (!chatOpen || !bookingLink) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void loadChat(true);
    }, 10_000);
    const onVisible = () => { if (document.visibilityState === "visible") void loadChat(true); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, [chatOpen, bookingLink, loadChat]);

  function openChat() {
    if (!bookingLink) return;
    setChatOpen(true);
    void loadChat();
  }
  async function sendMessage() {
    const current = parseBookingLink(bookingSnapshot());
    const message = draft.trim();
    if (!current || !message || sending) return;
    setSending(true);
    try {
      const response = await fetch(`/api/chat/${encodeURIComponent(current.id)}`, {
        method: "POST", headers: { "Content-Type": "application/json", "x-booking-token": current.accessToken }, body: JSON.stringify({ message }),
      });
      if (!response.ok) throw new Error("CHAT_SEND_FAILED");
      setDraft("");
      await loadChat(true);
    } catch { setChatState("error"); }
    finally { setSending(false); }
  }

  const helpItems = [
    { icon: BookingIcon, title: text.helpBooking, body: text.helpBookingText },
    { icon: PlaneIcon, title: text.helpFlight, body: text.helpFlightText },
    { icon: RouteIcon, title: text.helpTransfer, body: text.helpTransferText },
    { icon: ShieldCheckIcon, title: text.helpUmrah, body: text.helpUmrahText },
  ];
  const journey = [
    { n: "01", title: text.before, body: text.beforeText }, { n: "02", title: text.during, body: text.duringText }, { n: "03", title: text.after, body: text.afterText },
  ];

  return <main className="app-page support-page support-v2-page support-v10-page support-v11-page">
    <header className="support-v2-hero"><p className="eyebrow">{text.eyebrow}</p><h1>{text.title}</h1><p>{text.subtitle}</p></header>

    <section className="support-v2-care-card">
      <div className="support-v2-care-head"><span className="support-v2-care-icon"><HeadsetIcon /></span><span className="support-v2-care-badge"><i />{text.careBadge}</span></div>
      <p className="support-v2-kicker">{text.careKicker}</p><h2>{text.careTitle}</h2><p className="support-v2-care-copy">{text.careText}</p>
      <Link className="support-v2-primary" href={`/${lang}/booking`}><span><BookingIcon />{text.bookingCta}</span><ArrowRightIcon /></Link><p className="support-v2-booking-hint">{text.bookingHint}</p>
    </section>

    <section className={`support-v10-chat-card ${bookingLink ? "available" : "locked"}`}>
      <div className="support-v10-chat-icon"><MessageIcon /></div>
      <div className="support-v10-chat-copy"><p className="eyebrow">{text.chatKicker}</p><h2>{bookingLink ? text.chatTitle : text.chatLocked}</h2><p>{bookingLink ? text.chatText : text.chatLockedText}</p>{bookingLink ? <small>{bookingLink.id}</small> : null}</div>
      {bookingLink ? <button type="button" className="support-v10-chat-open" onClick={openChat}><span><i />{text.chatOnline}</span><strong>{text.chatOpen}</strong><ArrowRightIcon /></button> : <Link className="support-v10-chat-open muted" href={`/${lang}/build`}><strong>{text.buildCta}</strong><ArrowRightIcon /></Link>}
    </section>

    <section className="support-v2-help-section"><div className="support-v2-section-head"><p className="eyebrow">{text.helpEyebrow}</p><h2>{text.helpTitle}</h2><p>{text.helpSubtitle}</p></div><div className="support-v2-help-grid">{helpItems.map(({ icon: Icon, title, body }) => <article key={title} className="support-v2-help-card"><span><Icon /></span><h3>{title}</h3><p>{body}</p></article>)}</div></section>

    <section className="support-v2-journey-card"><div className="support-v2-journey-copy"><p className="eyebrow">{text.journeyEyebrow}</p><h2>{text.journeyTitle}</h2><p>{text.journeyText}</p></div><div className="support-v2-journey-chain">{journey.map((item, index) => <div className="support-v2-journey-step" key={item.n}><div className="support-v2-journey-node"><span>{index === 2 ? <CheckIcon /> : item.n}</span>{index < journey.length - 1 && <i />}</div><div><strong>{item.title}</strong><small>{item.body}</small></div></div>)}</div></section>

    <section className="support-v2-settings-card"><div className="support-v2-settings-head"><span><GlobeIcon /></span><div><small>{text.settings}</small><h2>{text.language}</h2></div></div><div className="support-v2-language-switch" aria-label={text.language}><Link className={lang === "ru" ? "active" : ""} href="/ru/support">RU</Link><Link className={lang === "uz" ? "active" : ""} href="/uz/support">UZ</Link><Link className={lang === "uz-cyrl" ? "active" : ""} href="/uz-cyrl/support">ЎЗ</Link><Link className={lang === "en" ? "active" : ""} href="/en/support">EN</Link></div></section>
    <Link className="support-v2-build-link" href={`/${lang}/build`}><ShieldCheckIcon /><span>{text.buildCta}</span><ArrowRightIcon /></Link>

    {chatOpen && bookingLink ? <div className="care-chat-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setChatOpen(false); }}>
      <section className="care-chat-panel" role="dialog" aria-modal="true" aria-label={text.chatTitle}>
        <header className="care-chat-header"><div className="care-chat-avatar"><HeadsetIcon /></div><div><span><i />{text.chatOnline}</span><h2>{text.staff}</h2><small>{text.chatWith} {bookingLink.id}</small></div><button type="button" onClick={() => setChatOpen(false)} aria-label={text.chatClose}><XIcon /></button></header>
        <div className="care-chat-messages" aria-live="polite">
          {chatState === "loading" ? <div className="care-chat-loading"><i /><span /><i /></div> : null}
          {chatState === "error" ? <button type="button" className="care-chat-error" onClick={() => void loadChat()}>{text.chatError}</button> : null}
          {chatState === "ready" && messages.length === 0 ? <div className="care-chat-empty"><MessageIcon /><h3>{text.chatEmpty}</h3><p>{text.chatEmptyText}</p></div> : null}
          {messages.map((message) => <article key={message.id} className={`care-chat-message ${message.senderType === "pilgrim" ? "mine" : "staff"}`}><div><small>{message.senderType === "pilgrim" ? text.you : text.staff}</small><p>{message.body}</p><time>{timeLabel(message.createdAt, lang)}</time></div></article>)}
        </div>
        <footer className="care-chat-composer"><textarea value={draft} onChange={(event) => setDraft(event.target.value.slice(0, 2000))} placeholder={text.chatPlaceholder} rows={1} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void sendMessage(); } }} /><button type="button" onClick={() => void sendMessage()} disabled={!draft.trim() || sending} aria-label={text.chatSend}>{sending ? <span className="care-chat-send-pulse" /> : <ArrowRightIcon />}</button></footer>
      </section>
    </div> : null}
  </main>;
}
