/* eslint-disable @next/next/no-img-element */
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import type { Language } from "@/lib/domain";
import { ArrowRightIcon, CheckIcon, HeadsetIcon, ShieldCheckIcon, UserIcon } from "@/components/Icons";

type Mode = "staff" | "pilgrim";

type LoginCopy = {
  eyebrow: string;
  title: string;
  lead: string;
  staff: string;
  pilgrim: string;
  staffTitle: string;
  staffLead: string;
  login: string;
  loginPlaceholder: string;
  password: string;
  passwordPlaceholder: string;
  submit: string;
  submitting: string;
  protected: string;
  protectedText: string;
  error: string;
  setupError: string;
  pilgrimTitle: string;
  pilgrimLead: string;
  pilgrimPointOne: string;
  pilgrimPointTwo: string;
  pilgrimPointThree: string;
  pilgrimCta: string;
  back: string;
};

const copy: Record<Language, LoginCopy> = {
  ru: {
    eyebrow: "IUMRAH ACCESS",
    title: "Один вход. Два режима.",
    lead: "Сотрудники управляют системой, а кабинет паломника будет доступен только клиентам с оформленным бронированием.",
    staff: "Сотрудник",
    pilgrim: "Паломник",
    staffTitle: "Вход сотрудника",
    staffLead: "Защищённый доступ к административной системе iumrah.",
    login: "Логин",
    loginPlaceholder: "superadmin",
    password: "Пароль",
    passwordPlaceholder: "Введите пароль",
    submit: "Войти в панель",
    submitting: "Проверяем…",
    protected: "Защищённый доступ",
    protectedText: "Сессия хранится в HttpOnly cookie. Пароль не сохраняется в браузере.",
    error: "Неверный логин или пароль.",
    setupError: "Вход ещё не активирован. Добавьте Cloudflare secrets для суперадминистратора.",
    pilgrimTitle: "Личный кабинет паломника",
    pilgrimLead: "Мы не будем создавать аккаунт каждому посетителю. Кабинет появляется только после оформления пакета.",
    pilgrimPointOne: "Бронь и её текущее состояние",
    pilgrimPointTwo: "Документы, маршрут и iumrah Care",
    pilgrimPointThree: "Чат один-на-один с сотрудником",
    pilgrimCta: "К моему бронированию",
    back: "Вернуться на iumrah",
  },
  uz: {
    eyebrow: "IUMRAH ACCESS",
    title: "Bitta kirish. Ikki rejim.",
    lead: "Xodimlar tizimni boshqaradi, ziyoratchi kabineti esa faqat bron rasmiylashtirgan mijozlar uchun ochiladi.",
    staff: "Xodim",
    pilgrim: "Ziyoratchi",
    staffTitle: "Xodim kirishi",
    staffLead: "iumrah boshqaruv tizimiga himoyalangan kirish.",
    login: "Login",
    loginPlaceholder: "superadmin",
    password: "Parol",
    passwordPlaceholder: "Parolni kiriting",
    submit: "Panelga kirish",
    submitting: "Tekshirilmoqda…",
    protected: "Himoyalangan kirish",
    protectedText: "Sessiya HttpOnly cookie orqali saqlanadi. Parol brauzerda saqlanmaydi.",
    error: "Login yoki parol noto‘g‘ri.",
    setupError: "Kirish hali faollashtirilmagan. Superadmin uchun Cloudflare secrets qo‘shing.",
    pilgrimTitle: "Ziyoratchi kabineti",
    pilgrimLead: "Har bir tashrifchiga akkaunt ochmaymiz. Kabinet faqat paket rasmiylashtirilgandan keyin paydo bo‘ladi.",
    pilgrimPointOne: "Bron va uning joriy holati",
    pilgrimPointTwo: "Hujjatlar, yo‘nalish va iumrah Care",
    pilgrimPointThree: "Xodim bilan birga-bir chat",
    pilgrimCta: "Bronimga o‘tish",
    back: "iumrah'ga qaytish",
  },
  "uz-cyrl": {
    eyebrow: "IUMRAH ACCESS",
    title: "Битта кириш. Икки режим.",
    lead: "Ходимлар тизимни бошқаради, зиёратчи кабинети эса фақат брон расмийлаштирган мижозлар учун очилади.",
    staff: "Ходим",
    pilgrim: "Зиёратчи",
    staffTitle: "Ходим кириши",
    staffLead: "iumrah бошқарув тизимига ҳимояланган кириш.",
    login: "Логин",
    loginPlaceholder: "superadmin",
    password: "Парол",
    passwordPlaceholder: "Паролни киритинг",
    submit: "Панелга кириш",
    submitting: "Текширилмоқда…",
    protected: "Ҳимояланган кириш",
    protectedText: "Сессия HttpOnly cookie орқали сақланади. Парол браузерда сақланмайди.",
    error: "Логин ёки парол нотўғри.",
    setupError: "Кириш ҳали фаоллаштирилмаган. Суперадмин учун Cloudflare secrets қўшинг.",
    pilgrimTitle: "Зиёратчи кабинети",
    pilgrimLead: "Ҳар бир ташрифчига аккаунт очмаймиз. Кабинет фақат пакет расмийлаштирилгандан кейин пайдо бўлади.",
    pilgrimPointOne: "Брон ва унинг жорий ҳолати",
    pilgrimPointTwo: "Ҳужжатлар, йўналиш ва iumrah Care",
    pilgrimPointThree: "Ходим билан бирга-бир чат",
    pilgrimCta: "Бронимга ўтиш",
    back: "iumrah'га қайтиш",
  },
  en: {
    eyebrow: "IUMRAH ACCESS",
    title: "One login. Two modes.",
    lead: "Staff manage the system, while pilgrim accounts are created only for customers who complete a booking.",
    staff: "Staff",
    pilgrim: "Pilgrim",
    staffTitle: "Staff login",
    staffLead: "Protected access to the iumrah administration system.",
    login: "Login",
    loginPlaceholder: "superadmin",
    password: "Password",
    passwordPlaceholder: "Enter password",
    submit: "Open admin panel",
    submitting: "Checking…",
    protected: "Protected access",
    protectedText: "The session uses an HttpOnly cookie. The password is not stored in the browser.",
    error: "Incorrect login or password.",
    setupError: "Login has not been activated yet. Add the Cloudflare secrets for the super administrator.",
    pilgrimTitle: "Pilgrim account",
    pilgrimLead: "We will not create an account for every visitor. The account is created only after a package is booked.",
    pilgrimPointOne: "Booking and live status",
    pilgrimPointTwo: "Documents, itinerary and iumrah Care",
    pilgrimPointThree: "One-to-one chat with a staff member",
    pilgrimCta: "Open my booking",
    back: "Back to iumrah",
  },
};

function safeNext(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/admin";
  return value;
}

export function LoginPage({ lang, initialMode = "staff", nextPath = "/admin" }: { lang: Language; initialMode?: Mode; nextPath?: string }) {
  const router = useRouter();
  const text = copy[lang];
  const [mode, setMode] = useState<Mode>(initialMode);
  const [login, setLogin] = useState("superadmin");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<"invalid" | "setup" | null>(null);
  const destination = safeNext(nextPath);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || mode !== "staff") return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/staff/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login, password }),
      });
      if (response.ok) {
        router.replace(destination);
        router.refresh();
        return;
      }
      const body = await response.json().catch(() => null) as { error?: string } | null;
      setError(body?.error === "AUTH_NOT_CONFIGURED" ? "setup" : "invalid");
    } catch {
      setError("invalid");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-orb auth-orb-one" />
      <div className="auth-orb auth-orb-two" />
      <section className="auth-shell">
        <header className="auth-brandbar">
          <a href={`/${lang}`} aria-label="iumrah">
            <img src="/iumrah-logo-wide.png" alt="iumrah Project" />
          </a>
          <span className="auth-secure-chip"><ShieldCheckIcon /> Secure</span>
        </header>

        <div className="auth-intro">
          <p className="eyebrow">{text.eyebrow}</p>
          <h1>{text.title}</h1>
          <p>{text.lead}</p>
        </div>

        <div className="auth-card">
          <div className="auth-mode-switch" role="tablist" aria-label="Login mode">
            <button type="button" className={mode === "staff" ? "active" : ""} onClick={() => { setMode("staff"); setError(null); }}>
              <UserIcon /> {text.staff}
            </button>
            <button type="button" className={mode === "pilgrim" ? "active" : ""} onClick={() => { setMode("pilgrim"); setError(null); }}>
              <HeadsetIcon /> {text.pilgrim}
            </button>
          </div>

          {mode === "staff" ? (
            <form className="auth-form" onSubmit={submit}>
              <div className="auth-form-copy">
                <span className="auth-index">01</span>
                <div><h2>{text.staffTitle}</h2><p>{text.staffLead}</p></div>
              </div>

              <label className="auth-field">
                <span>{text.login}</span>
                <input
                  value={login}
                  onChange={(event) => setLogin(event.target.value)}
                  autoComplete="username"
                  inputMode="text"
                  placeholder={text.loginPlaceholder}
                  maxLength={120}
                  required
                />
              </label>
              <label className="auth-field">
                <span>{text.password}</span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  placeholder={text.passwordPlaceholder}
                  maxLength={256}
                  required
                />
              </label>

              {error ? <div className="auth-error" role="alert">{error === "setup" ? text.setupError : text.error}</div> : null}

              <button className="auth-submit" type="submit" disabled={busy}>
                <span>{busy ? text.submitting : text.submit}</span><ArrowRightIcon />
              </button>

              <div className="auth-security-note">
                <span><ShieldCheckIcon /></span>
                <div><strong>{text.protected}</strong><small>{text.protectedText}</small></div>
              </div>
            </form>
          ) : (
            <section className="auth-pilgrim-panel">
              <div className="auth-form-copy">
                <span className="auth-index">02</span>
                <div><h2>{text.pilgrimTitle}</h2><p>{text.pilgrimLead}</p></div>
              </div>
              <div className="auth-pilgrim-list">
                {[text.pilgrimPointOne, text.pilgrimPointTwo, text.pilgrimPointThree].map((item) => (
                  <div key={item}><span><CheckIcon /></span><p>{item}</p></div>
                ))}
              </div>
              <a className="auth-secondary-cta" href={`/${lang}/booking`}><span>{text.pilgrimCta}</span><ArrowRightIcon /></a>
            </section>
          )}
        </div>

        <a className="auth-back-link" href={`/${lang}`}><span>←</span>{text.back}</a>
      </section>
    </main>
  );
}
