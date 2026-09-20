"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Symbol } from "@/components/design/Symbol";
import { PublicFilterSelect } from "@/components/public-ui";
import { PlatformMediaNav } from "@/components/platform/PlatformMediaNav";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { SiteLocale } from "@/lib/site-i18n";
import { STORE_ORIGINS, loadStorefrontPackages, storefrontOriginCity, type StorefrontPackage } from "@/lib/storefront-packages";
import styles from "./HotelsPage.module.css";

type Copy = {
  pageTitle: string;
  platform: string;
  hotels: string;
  flights: string;
  originLabel: string;
  originHint: string;
  heroTitle: string;
  heroBody: string;
  heroNote: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  perPilgrim: string;
  packageForTwo: string;
  includes: string;
  loading: string;
  emptyTitle: string;
  emptyBody: string;
  share: string;
  favorite: string;
};

const COPY: Record<SiteLocale, Copy> = {
  ru: {
    pageTitle: "Отели",
    platform: "Iumrah",
    hotels: "Отели",
    flights: "Flights",
    originLabel: "Город вылета",
    originHint: "Цена пакета автоматически пересчитывается сервером для выбранного аэропорта.",
    heroTitle: "iumrah Hotels",
    heroBody: "Выберите отель как основу поездки. Iumrah автоматически добавит опубликованный перелёт и сервисы и покажет одну итоговую цену пакета.",
    heroNote: "Отдельная закупочная цена отеля на клиенте не отображается.",
    eyebrow: "ПОДОБРАНО IUMRAH",
    title: "Подборка для Мекки",
    subtitle: "На карточке показана стоимость всей поездки, а не отдельная цена отеля. Перелёт, отель и Iumrah Services рассчитываются сервером как один пакет.",
    perPilgrim: "на паломника",
    packageForTwo: "пакет для двоих",
    includes: "Перелёт + отель + Iumrah Services",
    loading: "Iumrah рассчитывает пакеты на сервере…",
    emptyTitle: "Пакеты отелей пересчитываются.",
    emptyBody: "Отдельная стоимость отеля не публикуется. Как только сервер завершит расчёт полного пакета, карточки появятся здесь.",
    share: "Поделиться пакетом",
    favorite: "Добавить в избранное",
  },
  en: {
    pageTitle: "Hotels",
    platform: "Iumrah",
    hotels: "Hotels",
    flights: "Flights",
    originLabel: "Departure city",
    originHint: "The package is recalculated server-side for the selected airport.",
    heroTitle: "iumrah Hotels",
    heroBody: "Choose a hotel as the starting point. Iumrah adds the published flight and services and returns one final package price.",
    heroNote: "Standalone supplier hotel rates are never exposed to the client.",
    eyebrow: "SELECTED BY IUMRAH",
    title: "Makkah selection",
    subtitle: "Every card shows the whole journey price, never a standalone hotel rate. Flight, hotel and Iumrah Services are calculated server-side as one package.",
    perPilgrim: "per pilgrim",
    packageForTwo: "package for two",
    includes: "Flight + hotel + Iumrah Services",
    loading: "Iumrah is calculating packages on the server…",
    emptyTitle: "Hotel packages are being recalculated.",
    emptyBody: "Standalone hotel prices are not published. Cards appear here once the server finishes the full package quote.",
    share: "Share package",
    favorite: "Add to favourites",
  },
  uz: {
    pageTitle: "Mehmonxonalar",
    platform: "Iumrah",
    hotels: "Mehmonxonalar",
    flights: "Flights",
    originLabel: "Uchish shahri",
    originHint: "Paket narxi tanlangan aeroport uchun serverda qayta hisoblanadi.",
    heroTitle: "iumrah Hotels",
    heroBody: "Mehmonxonani safarning asosi sifatida tanlang. Iumrah e’lon qilingan parvoz va servislarni qo‘shib, bitta yakuniy paket narxini qaytaradi.",
    heroNote: "Mehmonxonaning alohida yetkazib beruvchi narxi mijozga ko‘rsatilmaydi.",
    eyebrow: "IUMRAH TANLOVI",
    title: "Makka uchun tanlov",
    subtitle: "Kartada alohida mehmonxona narxi emas, butun safar narxi ko‘rsatiladi. Parvoz, mehmonxona va Iumrah Services serverda bitta paket sifatida hisoblanadi.",
    perPilgrim: "ziyoratchi uchun",
    packageForTwo: "ikki kishilik paket",
    includes: "Parvoz + mehmonxona + Iumrah Services",
    loading: "Iumrah paketlarni serverda hisoblamoqda…",
    emptyTitle: "Mehmonxona paketlari qayta hisoblanmoqda.",
    emptyBody: "Alohida mehmonxona narxi ko‘rsatilmaydi. Server to‘liq paketni hisoblagach, kartalar shu yerda paydo bo‘ladi.",
    share: "Paketni ulashish",
    favorite: "Sevimlilarga qo‘shish",
  },
  "uz-Cyrl": {
    pageTitle: "Меҳмонхоналар",
    platform: "Iumrah",
    hotels: "Меҳмонхоналар",
    flights: "Flights",
    originLabel: "Учиш шаҳри",
    originHint: "Пакет нархи танланган аэропорт учун серверда қайта ҳисобланади.",
    heroTitle: "iumrah Hotels",
    heroBody: "Меҳмонхонани сафарнинг асоси сифатида танланг. Iumrah эълон қилинган парвоз ва сервисларни қўшиб, битта якуний пакет нархини қайтаради.",
    heroNote: "Меҳмонхонанинг алоҳида етказиб берувчи нархи мижозга кўрсатилмайди.",
    eyebrow: "IUMRAH ТАНЛОВИ",
    title: "Макка учун танлов",
    subtitle: "Картада алоҳида меҳмонхона нархи эмас, бутун сафар нархи кўрсатилади. Парвоз, меҳмонхона ва Iumrah Services серверда битта пакет сифатида ҳисобланади.",
    perPilgrim: "зиёратчи учун",
    packageForTwo: "икки кишилик пакет",
    includes: "Парвоз + меҳмонхона + Iumrah Services",
    loading: "Iumrah пакетларни серверда ҳисобламоқда…",
    emptyTitle: "Меҳмонхона пакетлари қайта ҳисобланмоқда.",
    emptyBody: "Алоҳида меҳмонхона нархи кўрсатилмайди. Сервер тўлиқ пакетни ҳисоблагач, карталар шу ерда пайдо бўлади.",
    share: "Пакетни улашиш",
    favorite: "Севимлиларга қўшиш",
  },
};

function localeCode(locale: SiteLocale) {
  if (locale === "uz-Cyrl") return "uz-Cyrl-UZ";
  if (locale === "uz") return "uz-UZ";
  if (locale === "en") return "en-US";
  return "ru-RU";
}

function money(value: number | null, currency: string, locale: SiteLocale) {
  const amount = Math.round(value ?? 0);
  if ((currency || "USD").toUpperCase() === "USD") return `$${amount}`;
  return new Intl.NumberFormat(localeCode(locale), { style: "currency", currency: currency || "USD", maximumFractionDigits: 0 }).format(amount);
}

function safeImage(value: string) {
  return value.replace(/["'()]/g, (character) => encodeURIComponent(character));
}

function HotelCollage({ item }: { item: StorefrontPackage }) {
  const images = useMemo(() => {
    const all = [item.imageUrl, ...item.hotelImages].filter(Boolean);
    const unique = Array.from(new Set(all));
    while (unique.length < 3) unique.push(unique[0] || "/iumrah/hotels-showcase.jpeg");
    return unique.slice(0, 3);
  }, [item]);

  return (
    <div className={styles.collage} aria-hidden="true">
      <span className={styles.heroImage} style={{ backgroundImage: `url("${safeImage(images[0])}")` }} />
      <span className={styles.thumbImage} data-side="left" style={{ backgroundImage: `url("${safeImage(images[1])}")` }} />
      <span className={styles.thumbImage} data-side="right" style={{ backgroundImage: `url("${safeImage(images[2])}")` }} />
    </div>
  );
}

function HotelPackageCard({ item, copy, locale }: { item: StorefrontPackage; copy: Copy; locale: SiteLocale }) {
  const [favorite, setFavorite] = useState(false);
  const href = `/flights/package/${encodeURIComponent(item.id)}`;
  const stars = Math.max(0, Math.min(5, item.hotelStars ?? 0));
  const displayHotelName = item.hotelFirstAnchorCity === "Madinah"
    ? (item.hotelSecondaryName ?? item.hotelName)
    : item.hotelName;

  async function sharePackage() {
    const url = `${window.location.origin}${href}`;
    const data = { title: displayHotelName, text: `${copy.includes} · ${money(item.totalPackagePrice, item.currency, locale)}`, url };
    if (navigator.share) {
      try { await navigator.share(data); } catch { /* User cancelled. */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); } catch { /* Clipboard may be unavailable. */ }
  }

  return (
    <article className={styles.hotelCard}>
      <Link href={href} className={styles.cardLink} aria-label={`${displayHotelName} — ${money(item.pricePerPerson, item.currency, locale)}`}>
        <div className={styles.mediaColumn}><HotelCollage item={item} /></div>
        <div className={styles.hotelBody}>
          <div className={styles.hotelTitleRow}><span className={styles.hotelTitleIcon}><Symbol name="bed" size={15} /></span><h3>{displayHotelName}</h3></div>
          <div className={styles.ratingLine}>
            {stars > 0 ? <span className={styles.stars}>{Array.from({ length: stars }, (_, index) => <Symbol name="star" size={14} key={index} />)}</span> : null}
            {item.hotelRating !== null && item.hotelRating !== undefined ? <strong>{item.hotelRating.toFixed(1)}</strong> : null}
          </div>
          <div className={styles.cityLine}><Symbol name="location" size={16} /><span>{item.hotelCity || "Makkah"}</span></div>
          <div className={styles.priceArea}>
            <div className={styles.priceLine}>
              <strong>{money(item.pricePerPerson, item.currency, locale)}</strong>
              <span>{copy.perPilgrim}</span>
            </div>
            <p>{money(item.totalPackagePrice, item.currency, locale)} · {copy.packageForTwo}</p>
            <div className={styles.includesLine}><span>{copy.includes}</span><Symbol name="chevronRight" size={16} /></div>
          </div>
        </div>
      </Link>
      <div className={styles.mediaActions}>
        <button type="button" aria-label={copy.favorite} data-active={favorite ? "true" : "false"} onClick={() => setFavorite((value) => !value)}>
          <Symbol name="heart" size={15} />
        </button>
        <button type="button" aria-label={copy.share} onClick={sharePackage}>
          <Symbol name="share" size={15} />
        </button>
      </div>
    </article>
  );
}

export function HotelsPage() {
  const { locale } = useSiteLocale();
  const copy = COPY[locale];
  const [items, setItems] = useState<StorefrontPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [origin, setOrigin] = useState("TAS");

  useEffect(() => {
    let cancelled = false;
    loadStorefrontPackages({ mode: "hotel-first", maxPackages: 300, origins: [origin] })
      .then((packages) => {
        if (cancelled) return;
        const ready = packages.filter((item) => item.entryMode === "hotel-first" && item.pricePerPerson !== null && item.totalPackagePrice !== null);
        const byHotel = new Map<string, StorefrontPackage>();
        for (const item of ready) {
          const key = item.hotelFirstAnchorHotelId || item.makkahHotelId || item.hotelName;
          const current = byHotel.get(key);
          if (!current || (item.hotelFirstVariantIndex ?? 99) < (current.hotelFirstVariantIndex ?? 99)) byHotel.set(key, item);
        }
        setItems([...byHotel.values()]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [origin]);

  return (
    <main className={styles.page}>
      <PlatformMediaNav active="hotels" />
      <div className={styles.shell}>
        <h1 className={styles.pageTitle}>{copy.pageTitle}</h1>

        <section className={styles.originPanel}>
          <PublicFilterSelect
            icon="airplane"
            label={copy.originLabel}
            value={origin}
            onChange={(event) => {
              setLoading(true);
              setOrigin(event.target.value);
            }}
            options={STORE_ORIGINS.map((code) => ({ value: code, label: `${code} · ${storefrontOriginCity(code)}` }))}
          />
          <p>{copy.originHint}</p>
        </section>

        <section className={styles.showcaseHero}>
          <div className={styles.showcaseMedia} aria-hidden="true" />
          <div className={styles.showcaseBody}>
            <h2>{copy.heroTitle}</h2>
            <p>{copy.heroBody}</p>
            <div className={styles.showcaseNote}><Symbol name="check" size={16} /><span>{copy.heroNote}</span></div>
          </div>
        </section>

        <section className={styles.heading}>
          <p>{copy.eyebrow}</p>
          <h2>{copy.title}</h2>
          <span>{copy.subtitle}</span>
        </section>

        {loading ? <div className={styles.status}><span className={styles.loader} /><Symbol name="sparkles" size={17} /><p>{copy.loading}</p></div> : null}
        {!loading && !items.length ? <div className={styles.empty}><Symbol name="bed" size={25} /><h3>{copy.emptyTitle}</h3><p>{copy.emptyBody}</p></div> : null}

        <section className={styles.hotelList} aria-live="polite">
          {items.map((item) => <HotelPackageCard item={item} copy={copy} locale={locale} key={item.id} />)}
        </section>
      </div>
    </main>
  );
}
