"use client";

import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { localizePhrase } from "@/lib/web-locale-bridge";
import { Symbol } from "@/components/design/Symbol";
import { helpLanguage } from "@/lib/help-content";
import { helpUI } from "@/lib/help-ui";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getChatBooking, type ChatBooking } from "@/lib/guest-booking-reference";
import styles from "./SupportHome.module.css";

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

const helpTopics = [
  ["airplane", "Перелёт и маршрут", "flight-disruption"],
  ["building_2_fill", "Отель и размещение", "hotel-checkin"],
  ["car_fill", "Трансфер и услуги", "airport-pickup"],
  ["arrow_2_circlepath", "Изменения бронирования", "change-booking"],
] as const;

const answers = [
  {
    icon: "chat_bubble_fill",
    title: "Когда откроется личный чат?",
    body: "Он открывается автоматически для активного бронирования, чтобы переписка всегда была привязана к конкретной поездке.",
  },
  {
    icon: "phone_fill",
    title: "Можно обратиться до бронирования?",
    body: "Да. Позвоните или напишите в Telegram — поможем разобраться с вариантами ещё до создания бронирования.",
  },
  {
    icon: "checkmark_shield_fill",
    title: "С чем поможет Care?",
    body: "Маршрут, отель, трансфер, услуги, вопросы по бронированию и практические изменения, связанные с поездкой.",
  },
] as const;

export function SupportHomeClient() {
  const { locale } = useSiteLocale();
  const t = (text: string) => localizePhrase(text, locale);
  const help = helpUI[helpLanguage(locale)];
  const [booking, setBooking] = useState<ChatBooking | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setBooking(getChatBooking());
    });
    return () => { cancelled = true; };
  }, []);

  const route = booking?.draft ? `${booking.draft.originCode} → ${booking.draft.journey.outbound.destination}` : "";
  const shortID = booking?.bookingDisplayNumber || booking?.id.slice(0, 8).toUpperCase() || "";

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.intro}>
          <span className={styles.eyebrow}>IUMRAH CARE</span>
          <h1>{t('Поможем собрать и оформить вашу Умру')}</h1>
          <p>{t('Если не хочется разбираться во всём самостоятельно, iumrah Care поможет подобрать маршрут, отель и услуги, проверить детали и довести бронирование до готовой поездки.')}</p>
        </header>

        <section className={styles.heroCard}>
          <div className={styles.heroMedia}>
            <Image src="/iumrah/support/care-team-hero.jpeg" alt="iumrah Care" fill priority sizes="(max-width: 760px) 100vw, 860px" />
            <div className={styles.heroShade} />
            <span className={styles.heroBadge}><CupertinoIcon name="heart_fill" size={15} /> iumrah Care</span>
          </div>

          <div className={styles.heroBody}>
            <div className={styles.heroTitle}>
              <h2>iumrah Care</h2>
              <p>{t('Помощь до, во время и после поездки')}</p>
            </div>

            <div className={styles.actions}>
              {booking ? (
                <Link href={`/support/chat?booking=${encodeURIComponent(booking.id)}`} className={styles.actionTile}>
                  <span className={styles.actionIcon}><CupertinoIcon name="chat_bubble_fill" size={21} /></span>
                  <strong>{t('Чат')}</strong>
                  <small>{t('Доступен')}</small>
                </Link>
              ) : (
                <div className={`${styles.actionTile} ${styles.actionDisabled}`}>
                  <span className={styles.actionIcon}><CupertinoIcon name="lock_fill" size={20} /></span>
                  <strong>{t('Чат')}</strong>
                  <small>{t('После брони')}</small>
                </div>
              )}

              <a href="tel:+998508898845" className={styles.actionTile}>
                <span className={styles.actionIcon}><CupertinoIcon name="phone_fill" size={20} /></span>
                <strong>{t('Позвонить')}</strong>
                <small>{t('Узбекистан')}</small>
              </a>

              <a href="https://t.me/saudiclub966" target="_blank" rel="noreferrer" className={styles.actionTile}>
                <span className={styles.actionIcon}><CupertinoIcon name="paperplane_fill" size={20} /></span>
                <strong>Telegram</strong>
                <small>@saudiclub966</small>
              </a>
            </div>

            {booking ? (
              <Link href={`/support/chat?booking=${encodeURIComponent(booking.id)}`} className={styles.bookingContext}>
                <span className={styles.bookingDot}><i /></span>
                <span className={styles.bookingText}>
                  <strong>{t('Care привязан к вашей активной поездке')}</strong>
                  <small>№ {shortID}{route ? ` · ${route}` : ""}{booking.draft ? " · " : ""}{booking.draft ? ({ economy: { ru: "Эконом", en: "Economy", uz: "Tejamkor", "uz-Cyrl": "Тежамкор" }, standard: { ru: "Стандарт", en: "Standard", uz: "Standart", "uz-Cyrl": "Стандарт" }, comfort: { ru: "Комфорт", en: "Comfort", uz: "Qulaylik", "uz-Cyrl": "Қулайлик" }, luxury: { ru: "Люкс", en: "Luxury", uz: "Lyuks", "uz-Cyrl": "Люкс" } } as Record<string, Record<string, string>>)[booking.draft.tier]?.[locale] ?? booking.draft.tier : ""}</small>
                </span>
                <CupertinoIcon name="chevron_right" size={15} />
              </Link>
            ) : (
              <div className={styles.lockedNote}>
                <span><CupertinoIcon name="lock_fill" size={13} /></span>
                <p>{t('Личный чат с iumrah Care откроется автоматически, когда появится активное бронирование. До этого можно позвонить или написать в Telegram.')}</p>
              </div>
            )}
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeading}>
            <h2>{t('Чем мы можем помочь')}</h2>
            <p>{t('Один контакт для практических вопросов по вашей поездке.')}</p>
          </div>
          <div className={styles.listCard}>
            {helpTopics.map(([icon, title, slug]) => (
              <Link href={`/help/${slug}`} className={styles.topicRow} key={slug}>
                <span className={styles.topicIcon}><CupertinoIcon name={icon} size={18} /></span>
                <strong>{t(title)}</strong>
                <Symbol name="chevronRight" size={16} />
              </Link>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <Link href="/help" className={styles.helpBanner}>
            <span><Symbol name="documentText" size={20} />{help.title}</span>
            <Symbol name="chevronRight" size={18} />
          </Link>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeading}>
            <h2>{t('Быстрые ответы')}</h2>
            <p>{t('Самое важное до обращения в Care.')}</p>
          </div>
          <div className={styles.listCard}>
            {answers.map((item) => (
              <article className={styles.answerRow} key={item.title}>
                <span className={styles.answerIcon}><CupertinoIcon name={item.icon} size={17} /></span>
                <div>
                  <strong>{t(item.title)}</strong>
                  <p>{t(item.body)}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
