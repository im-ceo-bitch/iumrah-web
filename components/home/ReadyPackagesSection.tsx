"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Symbol } from "@/components/design/Symbol";
import { useSiteDictionary } from "@/components/site/SiteLocaleProvider";
import { loadStorefrontPackages, type StorefrontPackage } from "@/lib/storefront-packages";
import { StorefrontPackageCard } from "@/components/flights/StorefrontPackageCard";
import styles from "./HomePage.module.css";

const HOME_CARD_DISPLAY = 10;
const HOME_CARD_LOAD = 60;

export function ReadyPackagesSection() {
  const t = useSiteDictionary();
  const [packages, setPackages] = useState<StorefrontPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshAttempt, setRefreshAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadStorefrontPackages({ maxPackages: HOME_CARD_LOAD })
      .then((result) => {
        if (!cancelled) setPackages(result);
      })
      .catch(() => {
        if (!cancelled) setPackages([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!packages.some((item) => item.status === "calculating") || refreshAttempt >= 12) return;
    const timer = window.setTimeout(() => {
      loadStorefrontPackages({ maxPackages: HOME_CARD_LOAD })
        .then((result) => {
          if (result.length) setPackages(result);
        })
        .finally(() => setRefreshAttempt((value) => value + 1));
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [packages, refreshAttempt]);

  return (
    <section className={styles.readyPackages} id="ready-packages">
      <div className={styles.wideInner}>
        <div className={styles.readyPackagesIntro}>
          <span className={styles.eyebrow}>{t.home.readyEyebrow}</span>
          <div className={styles.readyHeaderRow}>
            <div>
              <h2>
                {t.home.readyTitle}
                <br />
                {t.home.readyTitleBreak}
              </h2>
              <p>{t.home.readyBody}</p>
            </div>
            <div className={styles.readyHeaderActions}>
              <span className={styles.readyCounterPill}>
                <Symbol name="sparkles" size={16} />
                <span>{loading ? "—" : packages.length} {t.home.publishedCount}</span>
              </span>
              <Link href="/flights" className={styles.readyViewAll}>
                <span>{t.home.viewAllPackages} ({loading ? "—" : packages.length})</span>
                <Symbol name="arrowRight" size={18} />
              </Link>
            </div>
          </div>
        </div>

        {loading ? (
          <div className={styles.readyPackagesScroller} aria-hidden="true">
            <div className={styles.readyPackagesRail}>
              {Array.from({ length: 4 }).map((_, index) => (
                <div className={styles.readyPackageSkeleton} key={index}>
                  <div className={styles.readyPackageSkeletonMedia} />
                  <div className={styles.readyPackageSkeletonBody}>
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : packages.length ? (
          <div className={styles.readyPackagesScroller}>
            <div className={styles.readyPackagesRail}>
              {packages.slice(0, HOME_CARD_DISPLAY).map((item) => (
                <div className={styles.readyPackageRailItem} key={item.id}>
                  <StorefrontPackageCard item={item} variant="rail" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className={styles.readyPackagesEmpty}>
            <span className={styles.readyPackagesEmptyIcon}><Symbol name="airplane" size={28} /></span>
            <h3>{t.home.readyEmptyTitle}</h3>
            <p>{t.home.readyEmptyBody}</p>
            <Link href="/generator" className={styles.readyPackagesEmptyLink}>
              <span>{t.home.openConfigurator}</span>
              <Symbol name="arrowRight" size={18} />
            </Link>
          </div>
        )}

        <div className={styles.readyPackagesFootnote}>
          <span>{t.home.footnoteIndividual}</span>
          <span>{t.home.footnoteDirect}</span>
          <span>{t.home.footnoteHidden}</span>
        </div>
      </div>
    </section>
  );
}
