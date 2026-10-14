"use client";

import { localizeCopy } from "@/lib/web-locale-bridge";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Symbol } from "@/components/design/Symbol";
import { PublicFilterSelect } from "@/components/public-ui";
import { PlatformMediaNav } from "@/components/platform/PlatformMediaNav";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { LegacySiteLocale, SiteLocale } from "@/lib/site-i18n";
import {
  STORE_ORIGINS,
  STOREFRONT_CACHE_REFRESHED_EVENT,
  loadStorefrontPackages,
  storefrontOriginCity,
  type StorefrontPackage,
} from "@/lib/storefront-packages";
import { fetchHotelsByCity, type HotelSummary } from "@/lib/web-package";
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
  packagePending: string;
  packagePendingBody: string;
  share: string;
  favorite: string;
  makkah: string;
  madinah: string;
  makkahHotels: string;
  madinahHotels: string;
};

const COPY: Record<LegacySiteLocale, Copy> = {
  ru: {
    pageTitle: "Отели",
    platform: "Iumrah",
    hotels: "Отели",
    flights: "Flights",
    originLabel: "Город вылета",
    originHint: "Каталог отелей не зависит от наличия конкретного рейса: все отели из базы остаются видимыми.",
    heroTitle: "iumrah Hotels",
    heroBody: "Выберите отель как основу поездки. Один и тот же опубликованный рейс может использоваться в пакетах разных отелей — Iumrah подбирает комбинацию отдельно для каждого отеля.",
    heroNote: "Отдельная закупочная цена отеля на клиенте не отображается.",
    eyebrow: "КАТАЛОГ IUMRAH",
    title: "Все отели",
    subtitle: "Отели берутся напрямую из каталога Iumrah. Готовый пакет привязывается к отелю отдельно, поэтому отсутствие одной комбинации рейсов больше не скрывает отель из списка.",
    perPilgrim: "на паломника",
    packageForTwo: "пакет для двоих",
    includes: "Перелёт + отель + Iumrah Services",
    loading: "Iumrah загружает каталог и серверные пакеты…",
    emptyTitle: "Каталог отелей временно недоступен.",
    emptyBody: "Список отелей загружается напрямую из базы Iumrah и не должен зависеть от Package Engine.",
    packagePending: "Пакет формируется",
    packagePendingBody: "Отель уже доступен в каталоге. Сервер подбирает подходящую комбинацию рейсов.",
    share: "Поделиться пакетом",
    favorite: "Добавить в избранное",
    makkah: "Мекка",
    madinah: "Медина",
    makkahHotels: "Отели Мекки",
    madinahHotels: "Отели Медины",
  },
  en: {
    pageTitle: "Hotels",
    platform: "Iumrah",
    hotels: "Hotels",
    flights: "Flights",
    originLabel: "Departure city",
    originHint: "The hotel catalogue is independent from flight availability, so every database hotel stays visible.",
    heroTitle: "iumrah Hotels",
    heroBody: "Choose a hotel as the trip anchor. The same published flight may be reused across many hotel packages while Iumrah builds a separate combination for each hotel.",
    heroNote: "Standalone supplier hotel rates are never exposed to the client.",
    eyebrow: "IUMRAH CATALOGUE",
    title: "All hotels",
    subtitle: "Hotels come directly from the Iumrah catalogue. Packages are attached separately, so one missing flight combination can no longer remove a hotel from this page.",
    perPilgrim: "per pilgrim",
    packageForTwo: "package for two",
    includes: "Flight + hotel + Iumrah Services",
    loading: "Iumrah is loading the hotel catalogue and server packages…",
    emptyTitle: "The hotel catalogue is temporarily unavailable.",
    emptyBody: "The hotel list is loaded directly from the Iumrah database and does not depend on Package Engine availability.",
    packagePending: "Package is being prepared",
    packagePendingBody: "The hotel is already in the catalogue. The server is matching a suitable flight combination.",
    share: "Share package",
    favorite: "Add to favourites",
    makkah: "Makkah",
    madinah: "Madinah",
    makkahHotels: "Makkah hotels",
    madinahHotels: "Madinah hotels",
  },
  uz: {
    pageTitle: "Mehmonxonalar",
    platform: "Iumrah",
    hotels: "Mehmonxonalar",
    flights: "Aviabiletlar",
    originLabel: "Uchish shahri",
    originHint: "Mehmonxonalar katalogi reys mavjudligiga bog‘liq emas — bazadagi barcha mehmonxonalar ko‘rinadi.",
    heroTitle: "iumrah Mehmonxonalar",
    heroBody: "Mehmonxonani safarning asosi sifatida tanlang. Bir xil e’lon qilingan reys turli mehmonxona paketlarida qayta ishlatilishi mumkin.",
    heroNote: "Mehmonxonaning alohida yetkazib beruvchi narxi mijozga ko‘rsatilmaydi.",
    eyebrow: "IUMRAH KATALOGI",
    title: "Barcha mehmonxonalar",
    subtitle: "Mehmonxonalar to‘g‘ridan-to‘g‘ri Iumrah katalogidan olinadi. Paket alohida bog‘lanadi, shuning uchun bitta reys kombinatsiyasi topilmasa mehmonxona ro‘yxatdan yo‘qolmaydi.",
    perPilgrim: "ziyoratchi uchun",
    packageForTwo: "ikki kishilik paket",
    includes: "Parvoz + mehmonxona + Iumrah Services",
    loading: "Iumrah katalog va server paketlarini yuklamoqda…",
    emptyTitle: "Mehmonxonalar katalogi vaqtincha mavjud emas.",
    emptyBody: "Ro‘yxat Iumrah bazasidan to‘g‘ridan-to‘g‘ri yuklanadi va Package Engine holatiga bog‘liq emas.",
    packagePending: "Paket shakllanmoqda",
    packagePendingBody: "Mehmonxona katalogda mavjud. Server mos reys kombinatsiyasini tanlamoqda.",
    share: "Paketni ulashish",
    favorite: "Sevimlilarga qo‘shish",
    makkah: "Makka",
    madinah: "Madina",
    makkahHotels: "Makka mehmonxonalari",
    madinahHotels: "Madina mehmonxonalari",
  },
  "uz-Cyrl": {
    pageTitle: "Меҳмонхоналар",
    platform: "Iumrah",
    hotels: "Меҳмонхоналар",
    flights: "Авиачипталар",
    originLabel: "Учиш шаҳри",
    originHint: "Меҳмонхоналар каталоги рейс мавжудлигига боғлиқ эмас — базадаги барча меҳмонхоналар кўринади.",
    heroTitle: "iumrah Меҳмонхоналар",
    heroBody: "Меҳмонхонани сафарнинг асоси сифатида танланг. Бир хил эълон қилинган рейс турли меҳмонхона пакетларида қайта ишлатилиши мумкин.",
    heroNote: "Меҳмонхонанинг алоҳида етказиб берувчи нархи мижозга кўрсатилмайди.",
    eyebrow: "IUMRAH КАТАЛОГИ",
    title: "Барча меҳмонхоналар",
    subtitle: "Меҳмонхоналар тўғридан-тўғри Iumrah каталогидан олинади. Пакет алоҳида боғланади, шунинг учун битта рейс комбинацияси топилмаса меҳмонхона рўйхатдан йўқолмайди.",
    perPilgrim: "зиёратчи учун",
    packageForTwo: "икки кишилик пакет",
    includes: "Парвоз + меҳмонхона + Iumrah Services",
    loading: "Iumrah каталог ва сервер пакетларини юкламоқда…",
    emptyTitle: "Меҳмонхоналар каталоги вақтинча мавжуд эмас.",
    emptyBody: "Рўйхат Iumrah базасидан тўғридан-тўғри юкланади ва Package Engine ҳолатига боғлиқ эмас.",
    packagePending: "Пакет шаклланмоқда",
    packagePendingBody: "Меҳмонхона каталогдан жой олган. Сервер мос рейс комбинациясини танламоқда.",
    share: "Пакетни улашиш",
    favorite: "Севимлиларга қўшиш",
    makkah: "Макка",
    madinah: "Мадина",
    makkahHotels: "Макка меҳмонхоналари",
    madinahHotels: "Мадина меҳмонхоналари",
  },
};

function localeCode(locale: SiteLocale) {
  if (locale === "uz-Cyrl") return "uz-Cyrl-UZ";
  if (locale === "uz") return "uz-UZ";
  if (locale === "en") return "en-US";
  if (locale === "tr") return "tr-TR";
  if (locale === "id") return "id-ID";
  if (locale === "ms") return "ms-MY";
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

function hotelFromPackage(item: StorefrontPackage): HotelSummary {
  const anchorIsMadinah = item.hotelFirstAnchorCity === "Madinah";
  const id = item.hotelFirstAnchorHotelId || (anchorIsMadinah ? item.madinahHotelId : item.makkahHotelId) || item.makkahHotelId || item.madinahHotelId || item.id;
  const name = anchorIsMadinah ? (item.hotelSecondaryName ?? item.hotelName) : item.hotelName;
  return {
    id,
    name,
    city: item.hotelCity || item.hotelFirstAnchorCity || "Makkah",
    country: "Saudi Arabia",
    stars: item.hotelStars ?? null,
    rating: item.hotelRating ?? null,
    reviewCount: item.hotelReviewCount ?? null,
    address: "",
    description: "",
    checkIn: null,
    checkOut: null,
    status: "active",
    amenities: [],
    images: item.hotelImages.map((url, index) => ({ id: `${id}:${index}`, url, isCover: index === 0, position: index })),
    rooms: [],
  };
}

function HotelCollage({ hotel, item }: { hotel: HotelSummary; item?: StorefrontPackage }) {
  const images = useMemo(() => {
    const hotelImages = hotel.images.map((image) => image.url);
    const all = [item?.imageUrl ?? "", ...(item?.hotelImages ?? []), ...hotelImages].filter(Boolean);
    const unique = Array.from(new Set(all));
    while (unique.length < 3) unique.push(unique[0] || "/iumrah/hotels-showcase.jpeg");
    return unique.slice(0, 3);
  }, [hotel, item]);

  return (
    <div className={styles.collage} aria-hidden="true">
      <span className={styles.heroImage} style={{ backgroundImage: `url("${safeImage(images[0])}")` }} />
      <span className={styles.thumbImage} data-side="left" style={{ backgroundImage: `url("${safeImage(images[1])}")` }} />
      <span className={styles.thumbImage} data-side="right" style={{ backgroundImage: `url("${safeImage(images[2])}")` }} />
    </div>
  );
}

function HotelPackageCard({ hotel, item, copy, locale }: { hotel: HotelSummary; item?: StorefrontPackage; copy: Copy; locale: SiteLocale }) {
  const [favorite, setFavorite] = useState(false);
  const href = item ? `/flights/package/${encodeURIComponent(item.id)}` : null;
  const stars = Math.max(0, Math.min(5, hotel.stars ?? 0));

  async function sharePackage() {
    if (!href || !item) return;
    const url = `${window.location.origin}${href}`;
    const data = { title: hotel.name, text: `${copy.includes} · ${money(item.totalPackagePrice, item.currency, locale)}`, url };
    if (navigator.share) {
      try { await navigator.share(data); } catch { /* User cancelled. */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); } catch { /* Clipboard may be unavailable. */ }
  }

  const content = (
    <>
      <div className={styles.mediaColumn}><HotelCollage hotel={hotel} item={item} /></div>
      <div className={styles.hotelBody}>
        <div className={styles.hotelTitleRow}><span className={styles.hotelTitleIcon}><Symbol name="bed" size={15} /></span><h3>{hotel.name}</h3></div>
        <div className={styles.ratingLine}>
          {stars > 0 ? <span className={styles.stars}>{Array.from({ length: stars }, (_, index) => <Symbol name="star" size={14} key={index} />)}</span> : null}
          {hotel.rating !== null && hotel.rating !== undefined ? <strong>{hotel.rating.toFixed(1)}</strong> : null}
        </div>
        <div className={styles.cityLine}><Symbol name="location" size={16} /><span>{hotel.city || "Makkah"}</span></div>
        {item ? (
          <div className={styles.priceArea}>
            <div className={styles.priceLine}>
              <strong>{money(item.pricePerPerson, item.currency, locale)}</strong>
              <span>{copy.perPilgrim}</span>
            </div>
            <p>{money(item.totalPackagePrice, item.currency, locale)} · {copy.packageForTwo}</p>
            <div className={styles.includesLine}><span>{copy.includes}</span><Symbol name="chevronRight" size={16} /></div>
          </div>
        ) : (
          <div className={`${styles.priceArea} ${styles.pendingArea}`}>
            <div className={styles.pendingTitle}><span className={styles.pendingDot} />{copy.packagePending}</div>
            <p className={styles.pendingBody}>{copy.packagePendingBody}</p>
          </div>
        )}
      </div>
    </>
  );

  return (
    <article className={styles.hotelCard} data-package-ready={item ? "true" : "false"}>
      {href ? (
        <Link href={href} className={styles.cardLink} aria-label={`${hotel.name} — ${money(item?.pricePerPerson ?? null, item?.currency ?? "USD", locale)}`}>
          {content}
        </Link>
      ) : (
        <div className={`${styles.cardLink} ${styles.cardStatic}`} aria-label={`${hotel.name} — ${copy.packagePending}`}>
          {content}
        </div>
      )}
      <div className={styles.mediaActions}>
        <button type="button" aria-label={copy.favorite} data-active={favorite ? "true" : "false"} onClick={() => setFavorite((value) => !value)}>
          <Symbol name="heart" size={15} />
        </button>
        {item ? (
          <button type="button" aria-label={copy.share} onClick={sharePackage}>
            <Symbol name="share" size={15} />
          </button>
        ) : null}
      </div>
    </article>
  );
}

type HotelCity = "Makkah" | "Madinah";

function hotelCity(hotel: HotelSummary): HotelCity {
  return /mad|med/i.test(hotel.city) ? "Madinah" : "Makkah";
}

function sortHotels(values: HotelSummary[]) {
  return [...values].sort((a, b) => {
    const aMakkah = /makk|mecc/i.test(a.city) ? 0 : 1;
    const bMakkah = /makk|mecc/i.test(b.city) ? 0 : 1;
    if (aMakkah !== bMakkah) return aMakkah - bMakkah;
    const stars = (b.stars ?? 0) - (a.stars ?? 0);
    if (stars !== 0) return stars;
    return a.name.localeCompare(b.name);
  });
}

export function HotelsPage() {
  const { locale } = useSiteLocale();
  const copy = localizeCopy(COPY, locale, "hotels");
  const [packages, setPackages] = useState<StorefrontPackage[]>([]);
  const [catalogHotels, setCatalogHotels] = useState<HotelSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [origin, setOrigin] = useState("TAS");
  const [leadCity, setLeadCity] = useState<HotelCity>("Makkah");

  useEffect(() => {
    let cancelled = false;

    Promise.allSettled([
      Promise.all([
        fetchHotelsByCity("Makkah"),
        fetchHotelsByCity("Madinah"),
      ]),
      loadStorefrontPackages({ mode: "hotel-first", maxPackages: 1200, origins: [origin] }),
    ]).then(([hotelResult, packageResult]) => {
      if (cancelled) return;

      const nextPackages = packageResult.status === "fulfilled"
        ? packageResult.value.filter((item) => item.entryMode === "hotel-first" && item.pricePerPerson !== null && item.totalPackagePrice !== null)
        : [];
      setPackages(nextPackages);

      if (hotelResult.status === "fulfilled") {
        const merged = new Map<string, HotelSummary>();
        for (const hotel of [...hotelResult.value[0], ...hotelResult.value[1]]) merged.set(hotel.id, hotel);
        setCatalogHotels(sortHotels([...merged.values()]));
      } else {
        const fallback = new Map<string, HotelSummary>();
        for (const item of nextPackages) {
          const hotel = hotelFromPackage(item);
          fallback.set(hotel.id, hotel);
        }
        setCatalogHotels(sortHotels([...fallback.values()]));
      }
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => { cancelled = true; };
  }, [origin]);

  useEffect(() => {
    let cancelled = false;

    const refreshPackages = () => {
      void loadStorefrontPackages({ mode: "hotel-first", maxPackages: 1200, origins: [origin] })
        .then((items) => {
          if (cancelled) return;
          setPackages(items.filter((item) => item.entryMode === "hotel-first" && item.pricePerPerson !== null && item.totalPackagePrice !== null));
        });
    };

    window.addEventListener(STOREFRONT_CACHE_REFRESHED_EVENT, refreshPackages);
    return () => {
      cancelled = true;
      window.removeEventListener(STOREFRONT_CACHE_REFRESHED_EVENT, refreshPackages);
    };
  }, [origin]);

  const packageByHotel = useMemo(() => {
    const byHotel = new Map<string, StorefrontPackage>();
    for (const item of packages) {
      const key = item.hotelFirstAnchorHotelId || item.makkahHotelId || item.madinahHotelId || item.hotelName;
      const current = byHotel.get(key);
      if (!current || (item.hotelFirstVariantIndex ?? 99) < (current.hotelFirstVariantIndex ?? 99)) byHotel.set(key, item);
    }
    return byHotel;
  }, [packages]);

  const hotelsByCity = useMemo(() => {
    const makkah = sortHotels(catalogHotels.filter((hotel) => hotelCity(hotel) === "Makkah"));
    const madinah = sortHotels(catalogHotels.filter((hotel) => hotelCity(hotel) === "Madinah"));
    return { Makkah: makkah, Madinah: madinah };
  }, [catalogHotels]);

  const cityOrder: HotelCity[] = leadCity === "Makkah" ? ["Makkah", "Madinah"] : ["Madinah", "Makkah"];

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

        <div className={styles.citySwitcher} role="tablist" aria-label={copy.hotels}>
          <button
            type="button"
            role="tab"
            aria-selected={leadCity === "Makkah"}
            data-active={leadCity === "Makkah" ? "true" : "false"}
            onClick={() => setLeadCity("Makkah")}
          >
            {copy.makkah}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={leadCity === "Madinah"}
            data-active={leadCity === "Madinah" ? "true" : "false"}
            onClick={() => setLeadCity("Madinah")}
          >
            {copy.madinah}
          </button>
        </div>

        <section className={styles.heading}>
          <p>{copy.eyebrow}</p>
          <h2>{copy.title}</h2>
          <span>{copy.subtitle}</span>
        </section>

        {loading && !catalogHotels.length ? <div className={styles.status}><span className={styles.loader} /><Symbol name="sparkles" size={17} /><p>{copy.loading}</p></div> : null}
        {!loading && !catalogHotels.length ? <div className={styles.empty}><Symbol name="bed" size={25} /><h3>{copy.emptyTitle}</h3><p>{copy.emptyBody}</p></div> : null}

        <div className={styles.cityLists} aria-live="polite">
          {cityOrder.map((city, index) => {
            const values = hotelsByCity[city];
            if (!values.length) return null;
            const title = city === "Makkah" ? copy.makkahHotels : copy.madinahHotels;
            return (
              <section className={styles.citySection} data-secondary={index === 1 ? "true" : "false"} key={city}>
                <div className={styles.citySectionHeading}>
                  <h3>{title}</h3>
                  <span>{values.length}</span>
                </div>
                <div className={styles.hotelList}>
                  {values.map((hotel) => (
                    <HotelPackageCard
                      hotel={hotel}
                      item={packageByHotel.get(hotel.id)}
                      copy={copy}
                      locale={locale}
                      key={hotel.id}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
