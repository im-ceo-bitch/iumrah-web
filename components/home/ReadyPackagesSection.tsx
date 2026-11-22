"use client";

import { useEffect, useState } from "react";
import { Symbol } from "@/components/design/Symbol";
import { PublicButtonLink, PublicCountPill } from "@/components/public-ui";
import { useSiteDictionary } from "@/components/site/SiteLocaleProvider";
import { loadStorefrontPackages, STOREFRONT_CACHE_REFRESHED_EVENT, type StorefrontPackage } from "@/lib/storefront-packages";
import { StorefrontPackageCard } from "@/components/flights/StorefrontPackageCard";
import styles from "./HomePage.module.css";

const HOME_CARD_DISPLAY = 10;
const HOME_CARD_LOAD = 500;

export function ReadyPackagesSection() {
  const t = useSiteDictionary();
  const [packages, setPackages] = useState<StorefrontPackage[]>([]);
  const [loading, setLoading] = useState(true);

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
    const onCacheRefresh = () => {
      loadStorefrontPackages({ maxPackages: HOME_CARD_LOAD }).then((result) => {
        if (result.length) setPackages(result);
      }).catch(() => undefined);
    };
    window.addEventListener(STOREFRONT_CACHE_REFRESHED_EVENT, onCacheRefresh);
    return () => window.removeEventListener(STOREFRONT_CACHE_REFRESHED_EVENT, onCacheRefresh);
  }, []);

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
              <PublicCountPill icon="sparkles">{loading ? "—" : packages.length} {t.home.publishedCount}</PublicCountPill>
              <PublicButtonLink href="/flights" trailingIcon="arrowRight">
                {t.home.viewAllPackages} ({loading ? "—" : packages.length})
              </PublicButtonLink>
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
            <PublicButtonLink href="/generator" trailingIcon="arrowRight">{t.home.openConfigurator}</PublicButtonLink>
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
