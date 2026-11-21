"use client";

import { useCallback, useEffect, useState } from "react";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { Symbol } from "@/components/design/Symbol";
import styles from "./AccountBenefitsPanel.module.css";

type Gift = {
  id: string;
  code: string;
  position: number;
  status: string;
  rewardStatus: string | null;
  rewardUsd: number;
  discountUsd: number;
};
type Dashboard = {
  ok: true;
  availableCreditUsd: number;
  pendingRewardsUsd: number;
  earnedRewardsUsd: number;
  gifts: Gift[];
};
export type BenefitsMode = "balance" | "rewards" | "friends";
const words = {
  ru: { balance: "iumrah Balance", rewards: "iumrah Rewards", friends: "Пригласить друга", available: "Доступный баланс", pending: "Ожидаемые бонусы", earned: "Зачисленные бонусы", gifts: "Подарочные коды", noGifts: "Коды пока недоступны", copy: "Скопировать", copied: "Код скопирован", loading: "Загружаем подтверждённые данные…", login: "Войдите в iumrah ID, чтобы увидеть свой баланс и подарки", failed: "Не удалось загрузить баланс. Попробуйте снова.", retry: "Обновить", availableGift: "Доступен", usedGift: "Использован", note: "Применение купонов выполняется во время подтверждённой оплаты бронирования. Баланс и бонусы приходят из iumrah backend.", level: "Бонусы начисляются только за подтверждённые поездки и приглашения." },
  en: { balance: "iumrah Balance", rewards: "iumrah Rewards", friends: "Invite a friend", available: "Available balance", pending: "Pending rewards", earned: "Earned rewards", gifts: "Gift codes", noGifts: "No gift codes available", copy: "Copy", copied: "Code copied", loading: "Loading verified information…", login: "Sign in to iumrah ID to see your balance and gifts", failed: "Unable to load balance. Please retry.", retry: "Refresh", availableGift: "Available", usedGift: "Used", note: "Coupons are applied during verified booking checkout. Balances and rewards are provided by the iumrah backend.", level: "Rewards are earned only for verified trips and referrals." },
  uz: { balance: "iumrah Balance", rewards: "iumrah Rewards", friends: "Do‘stni taklif qilish", available: "Mavjud balans", pending: "Kutilayotgan bonuslar", earned: "Hisoblangan bonuslar", gifts: "Sovg‘a kodlari", noGifts: "Kodlar hozircha mavjud emas", copy: "Nusxalash", copied: "Kod nusxalandi", loading: "Tasdiqlangan ma’lumotlar yuklanmoqda…", login: "Balans va sovg‘alarni ko‘rish uchun iumrah ID ga kiring", failed: "Balansni yuklab bo‘lmadi. Qayta urinib ko‘ring.", retry: "Yangilash", availableGift: "Mavjud", usedGift: "Ishlatilgan", note: "Kuponlar tasdiqlangan bron to‘lovida qo‘llanadi. Balans va bonuslar iumrah serveridan olinadi.", level: "Bonuslar faqat tasdiqlangan safarlar va takliflar uchun beriladi." },
  "uz-Cyrl": { balance: "iumrah Balance", rewards: "iumrah Rewards", friends: "Дўстни таклиф қилиш", available: "Мавжуд баланс", pending: "Кутилаётган бонуслар", earned: "Ҳисобланган бонуслар", gifts: "Совға кодлари", noGifts: "Кодлар ҳозирча мавжуд эмас", copy: "Нусхалаш", copied: "Код нусхаланди", loading: "Тасдиқланган маълумотлар юкланмоқда…", login: "Баланс ва совғаларни кўриш учун iumrah ID га киринг", failed: "Балансни юклаб бўлмади. Қайта уриниб кўринг.", retry: "Янгилаш", availableGift: "Мавжуд", usedGift: "Ишлатилган", note: "Купонлар тасдиқланган брон тўловида қўлланади. Баланс ва бонуслар iumrah серверидан олинади.", level: "Бонуслар фақат тасдиқланган сафарлар ва таклифлар учун берилади." },
} as const;
function deviceHeaders() {
  try {
    const id = localStorage.getItem("iumrah.web.installation.v1") || "";
    const secret = localStorage.getItem("iumrah.web.device-secret.v1") || "";
    if (!/^[A-Za-z0-9-]{20,80}$/.test(id) || !/^[A-Za-z0-9_-]{32,180}$/.test(secret)) return null;
    return { "x-iumrah-device-id": id, "x-iumrah-device-secret": secret };
  } catch { return null; }
}
function usd(amount: number) { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(amount); }
export function AccountBenefitsPanel({ mode }: { mode: BenefitsMode }) {
  const { locale } = useSiteLocale();
  const t = words[locale as keyof typeof words] ?? words.en;
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const refresh = useCallback(async (signal?: AbortSignal) => {
    const headers = deviceHeaders();
    if (!headers) { setLoading(false); setDashboard(null); setError("LOGIN"); return; }
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/account/friends", { cache: "no-store", headers, signal });
      const result: Dashboard & { error?: string } = await response.json();
      if (!response.ok || result.ok !== true || !Array.isArray(result.gifts) || !Number.isFinite(result.availableCreditUsd)) throw Error("UNAVAILABLE");
      if (!signal?.aborted) setDashboard(result);
    } catch { if (!signal?.aborted) { setDashboard(null); setError("UNAVAILABLE"); } }
    finally { if (!signal?.aborted) setLoading(false); }
  }, []);
  useEffect(() => { const controller = new AbortController(); const timer = window.setTimeout(() => { void refresh(controller.signal); }, 0); return () => { controller.abort(); window.clearTimeout(timer); }; }, [refresh]);
  const title = mode === "balance" ? t.balance : mode === "rewards" ? t.rewards : t.friends;
  const gifts = dashboard?.gifts ?? [];
  const available = gifts.filter(gift => gift.status.toLowerCase() === "available");
  async function copy(code: string) {
    try { await navigator.clipboard.writeText(code); setCopied(code); } catch { /* clipboard is optional */ }
  }
  return <section className={styles.page} data-account-benefits={mode}>
    <header className={styles.heading}><h2>{title}</h2><button type="button" disabled={loading} onClick={() => void refresh()}>{t.retry}</button></header>
    {loading && <p role="status">{t.loading}</p>}
    {error && <p className={styles.notice} role="status">{error === "LOGIN" ? t.login : t.failed}</p>}
    {dashboard && <>
      <div className={styles.hero}><div className={styles.heroTop}><span>{mode === "balance" ? t.available : mode === "rewards" ? t.earned : t.gifts}</span><Symbol name={mode === "friends" ? "people" : "star"} size={26}/></div>
        <strong>{mode === "friends" ? available.length : usd(mode === "balance" ? dashboard.availableCreditUsd : dashboard.earnedRewardsUsd)}</strong>
        <div className={styles.heroMeta}><span>{t.pending}</span><b>{usd(dashboard.pendingRewardsUsd)}</b></div>
      </div>
      <div className={styles.tiles}><article><span>{t.available}</span><strong>{usd(dashboard.availableCreditUsd)}</strong></article><article><span>{t.earned}</span><strong>{usd(dashboard.earnedRewardsUsd)}</strong></article></div>
      <h3>{t.gifts}</h3>
      {gifts.length ? <div className={styles.gifts}>{gifts.map(gift => <article key={gift.id} className={styles.gift}><div><strong>{gift.code}</strong><small>{gift.status.toLowerCase() === "available" ? t.availableGift : t.usedGift} · {usd(gift.discountUsd)}</small></div>{gift.status.toLowerCase() === "available" && <button type="button" onClick={() => void copy(gift.code)}>{copied === gift.code ? t.copied : t.copy}</button>}</article>)}</div> : <p className={styles.notice}>{t.noGifts}</p>}
      <p className={styles.note}>{mode === "rewards" ? t.level : t.note}</p>
    </>}
  </section>;
}
