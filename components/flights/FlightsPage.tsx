"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Symbol } from "@/components/design/Symbol";
import { useSiteDictionary } from "@/components/site/SiteLocaleProvider";
import {
  STORE_ORIGINS,
  loadStorefrontPackages,
  STOREFRONT_CACHE_REFRESHED_EVENT,
  type StorefrontPackage,
} from "@/lib/storefront-packages";
import { StorefrontPackageCard } from "./StorefrontPackageCard";
import styles from "./FlightsPage.module.css";

const ORIGIN_META: Record<string, { city: string; airport: string; lat: number; lon: number }> = {
  TAS: { city: "Tashkent", airport: "Tashkent International Airport", lat: 41.2579, lon: 69.2812 },
  SKD: { city: "Samarkand", airport: "Samarkand International Airport", lat: 39.7005, lon: 66.9838 },
  FEG: { city: "Fergana", airport: "Fergana International Airport", lat: 40.3588, lon: 71.745 },
  NMA: { city: "Namangan", airport: "Namangan Airport", lat: 40.9846, lon: 71.5567 },
  UGC: { city: "Urgench", airport: "Urgench International Airport", lat: 41.5843, lon: 60.6417 },
  BHK: { city: "Bukhara", airport: "Bukhara International Airport", lat: 39.775, lon: 64.4833 },
  NCU: { city: "Nukus", airport: "Nukus Airport", lat: 42.4884, lon: 59.6233 },
  TMJ: { city: "Termez", airport: "Termez Airport", lat: 37.2867, lon: 67.3092 },
  KSQ: { city: "Karshi", airport: "Karshi Airport", lat: 38.8025, lon: 65.7731 },
  AZN: { city: "Andijan", airport: "Andijan Airport", lat: 40.7277, lon: 72.294 },
};

function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earth = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return earth * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function detectNearestOrigin(lat: number, lon: number) {
  const options = Object.entries(ORIGIN_META);
  options.sort((a, b) => {
    const first = distanceKm(lat, lon, a[1].lat, a[1].lon);
    const second = distanceKm(lat, lon, b[1].lat, b[1].lon);
    return first - second;
  });
  return options[0]?.[0] ?? "TAS";
}

export function FlightsPage() {
  const t = useSiteDictionary();
  const [items, setItems] = useState<StorefrontPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [originFilter, setOriginFilter] = useState<string>("all");
  const [destinationFilter, setDestinationFilter] = useState<string>("all");
  const [detectedOrigin, setDetectedOrigin] = useState<string>("TAS");

  useEffect(() => {
    let cancelled = false;
    loadStorefrontPackages({ maxPackages: 500 })
      .then((result) => {
        if (!cancelled) setItems(result);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => setDetectedOrigin(detectNearestOrigin(position.coords.latitude, position.coords.longitude)),
      () => undefined,
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 600000 },
    );
  }, []);

  useEffect(() => {
    const onCacheRefresh = () => {
      loadStorefrontPackages({ maxPackages: 500 })
        .then((result) => {
          if (result.length) setItems(result);
        })
        .catch(() => undefined);
    };
    window.addEventListener(STOREFRONT_CACHE_REFRESHED_EVENT, onCacheRefresh);
    return () => window.removeEventListener(STOREFRONT_CACHE_REFRESHED_EVENT, onCacheRefresh);
  }, []);

  const displayedItems = useMemo(() => {
    return items.filter((item) => {
      if (originFilter !== "all" && item.originCode !== originFilter) return false;
      if (destinationFilter !== "all" && item.destinationCode !== destinationFilter) return false;
      return true;
    });
  }, [items, originFilter, destinationFilter]);

  const detected = ORIGIN_META[detectedOrigin] ?? ORIGIN_META.TAS;

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <section className={styles.heroStatement}>
          <p className={styles.kicker}>{t.flights.eyebrow}</p>
          <h1>{t.flights.title}</h1>
          <div className={styles.heroBottom}>
            <p>{t.flights.subtitle}</p>
            <Link href="/generator" className={styles.darkPill}>
              <span>{t.flights.openConfigurator}</span>
              <Symbol name="arrowRight" size={18} />
            </Link>
          </div>
        </section>

        <section className={styles.controlsCard} aria-label={t.nav.menuTitle}>
          <button
            className={styles.detectedAirport}
            type="button"
            onClick={() => setOriginFilter(detectedOrigin)}
            data-selected={originFilter === detectedOrigin ? "true" : "false"}
          >
            <span className={styles.detectedIcon}><Symbol name="location" size={21} /></span>
            <span className={styles.detectedCopy}>
              <small>{t.flights.autoOriginLabel}</small>
              <strong>{detectedOrigin} · {detected.city}</strong>
              <span>{detected.airport} · {t.flights.autoOriginHint}</span>
            </span>
            <Symbol name="chevronRight" size={18} />
          </button>

          <div className={styles.filters}>
            <label className={styles.selectWrap}>
              <span>{t.flights.from}</span>
              <select value={originFilter} onChange={(event) => setOriginFilter(event.target.value)}>
                <option value="all">{t.flights.allOrigins}</option>
                {STORE_ORIGINS.map((code) => (
                  <option key={code} value={code}>{code} · {ORIGIN_META[code]?.city ?? code}</option>
                ))}
              </select>
              <i><Symbol name="chevronDown" size={17} /></i>
            </label>

            <label className={styles.selectWrap}>
              <span>{t.flights.to}</span>
              <select value={destinationFilter} onChange={(event) => setDestinationFilter(event.target.value)}>
                <option value="all">{t.flights.allDestinations}</option>
                <option value="JED">JED · Jeddah</option>
                <option value="MED">MED · Madinah</option>
              </select>
              <i><Symbol name="chevronDown" size={17} /></i>
            </label>
          </div>

          <div className={styles.controlsFooter}>
            <span className={styles.countPill}>
              <Symbol name="calendar" size={16} />
              <span>{loading ? "—" : displayedItems.length} {t.flights.packageCount}</span>
            </span>
            {(originFilter !== "all" || destinationFilter !== "all") ? (
              <button type="button" className={styles.resetButton} onClick={() => { setOriginFilter("all"); setDestinationFilter("all"); }}>
                {t.flights.allPackages}
              </button>
            ) : null}
          </div>
        </section>

        <section className={styles.inventorySection}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.kicker}>{t.flights.eyebrow}</p>
              <h2>{t.flights.publishedPackages}</h2>
            </div>
            <span className={styles.countPill}>
              <Symbol name="sparkles" size={16} />
              <span>{loading ? "—" : displayedItems.length} {t.home.publishedCount}</span>
            </span>
          </div>

          {loading ? (
            <div className={styles.grid} aria-hidden="true">
              {Array.from({ length: 6 }).map((_, index) => (
                <div className={styles.skeletonCard} key={index}>
                  <div className={styles.skeletonMedia} />
                  <div className={styles.skeletonBody}>
                    <span /><span /><span /><span />
                  </div>
                </div>
              ))}
            </div>
          ) : displayedItems.length ? (
            <div className={styles.grid}>
              {displayedItems.map((item) => <StorefrontPackageCard key={item.id} item={item} />)}
            </div>
          ) : (
            <div className={styles.empty}>
              <span className={styles.emptyIcon}><Symbol name="airplane" size={28} /></span>
              <h3>{t.flights.emptyTitle}</h3>
              <p>{t.flights.emptyBody}</p>
              <Link href="/generator" className={styles.darkPill}>
                <span>{t.flights.openConfigurator}</span>
                <Symbol name="arrowRight" size={18} />
              </Link>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
