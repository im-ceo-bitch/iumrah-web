"use client";

import Image from "next/image";
import Link from "next/link";
import { Symbol } from "@/components/design/Symbol";
import { useSiteDictionary } from "@/components/site/SiteLocaleProvider";
import { ReadyPackagesSection } from "./ReadyPackagesSection";
import styles from "./HomePage.module.css";

export function HomePage() {
  const t = useSiteDictionary();

  const productStories = [
    {
      icon: "airplane" as const,
      eyebrow: t.nav.flights,
      title: t.home.readyTitle,
      body: t.home.readyBody,
      href: "/flights",
    },
    {
      icon: "bed" as const,
      eyebrow: t.cards.hotelLineTitle,
      title: t.home.experienceTitleBreak,
      body: t.home.experienceBody,
      href: "/generator",
    },
    {
      icon: "message" as const,
      eyebrow: t.nav.care,
      title: t.home.careTitleBreak,
      body: t.home.careBody,
      href: "/support",
    },
  ];

  return (
    <div className={styles.page}>
      <main>
        <section className={styles.heroMedia} aria-label="Iumrah Project">
          <div className={styles.heroImageWrap}>
            <Image
              src="/iumrah/makkah-background.jpg"
              alt="Makkah"
              fill
              priority
              sizes="(max-width: 900px) 100vw, 1280px"
              className={styles.heroImage}
            />
            <div className={styles.heroShade} aria-hidden="true" />
            <div className={styles.heroCaption}>
              <span>{t.home.heroEyebrow}</span>
              <strong>{t.home.directFlightsTitle}</strong>
              <small>{t.home.directFlightsBody}</small>
            </div>
          </div>
        </section>

        <section className={styles.heroStatement}>
          <p className={styles.kicker}>{t.home.heroEyebrow}</p>
          <h1>
            {t.home.heroTitle}
            <span>{t.home.heroTitleAccent}</span>
          </h1>
          <div className={styles.heroStatementBottom}>
            <p>{t.home.heroLead}</p>
            <div className={styles.heroButtons}>
              <Link href="/generator" className={styles.darkPill}>
                <span>{t.home.primaryCta}</span>
                <Symbol name="arrowRight" size={18} />
              </Link>
              <a href="#ready-packages" className={styles.secondaryPill}>
                <span>{t.home.secondaryCta}</span>
              </a>
            </div>
          </div>
        </section>

        <ReadyPackagesSection />

        <section className={styles.section}>
          <div className={styles.sectionHeading}>
            <p className={styles.kicker}>{t.home.storyEyebrow}</p>
            <h2>{t.home.storyTitle}<span>{t.home.storyTitleBreak}</span></h2>
            <p>{t.home.storyBody}</p>
          </div>

          <div className={styles.productRail}>
            {productStories.map((item) => (
              <Link href={item.href} className={styles.storyCard} key={item.eyebrow}>
                <div className={styles.storyIcon}>
                  <Symbol name={item.icon} size={28} />
                </div>
                <div className={styles.storyCopy}>
                  <span>{item.eyebrow}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
                <span className={styles.storyAction} aria-hidden="true">
                  <Symbol name="chevronRight" size={17} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className={styles.section} id="how">
          <div className={styles.locationCard}>
            <div className={styles.locationCopy}>
              <p className={styles.kicker}>{t.home.experienceEyebrow}</p>
              <h2>{t.home.experienceTitle}<span>{t.home.experienceTitleBreak}</span></h2>
              <p>{t.home.experienceBody}</p>
              <Link href="/generator" className={styles.darkPill}>
                <span>{t.home.openConfigurator}</span>
                <Symbol name="arrowRight" size={18} />
              </Link>
            </div>
            <div className={styles.locationVisual}>
              <Image
                src="/iumrah/hotels-showcase.jpeg"
                alt="Hotels for private Umrah"
                fill
                sizes="(max-width: 900px) 100vw, 560px"
                className={styles.locationImage}
              />
              <div className={styles.locationBadge}>
                <Symbol name="bed" size={18} />
                <span>{t.home.experienceEyebrow}</span>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.darkExperience}>
            <div className={styles.darkCopy}>
              <p className={styles.kicker}>{t.home.careEyebrow}</p>
              <h2>{t.home.careTitle}<span>{t.home.careTitleBreak}</span></h2>
              <p>{t.home.careBody}</p>
              <Link href="/support" className={styles.lightPill}>
                <span>{t.nav.care}</span>
                <Symbol name="arrowRight" size={18} />
              </Link>
            </div>
            <div className={styles.darkFeatureGrid}>
              <div><Symbol name="message" size={24} /><strong>24/7</strong><span>{t.nav.care}</span></div>
              <div><Symbol name="map" size={24} /><strong>1</strong><span>{t.home.storyTitleBreak}</span></div>
              <div><Symbol name="shield" size={24} /><strong>Care</strong><span>{t.home.footerMissionB}</span></div>
            </div>
          </div>
        </section>

        <section className={styles.closingSection}>
          <div className={styles.closingCopy}>
            <p className={styles.kicker}>{t.home.closingEyebrow}</p>
            <h2>{t.home.closingTitle}<span>{t.home.closingTitleBreak}</span></h2>
            <p>{t.home.closingBody}</p>
          </div>
          <Link href="/generator" className={styles.darkPill}>
            <span>{t.home.closingCta}</span>
            <Symbol name="arrowRight" size={18} />
          </Link>
        </section>
      </main>

      <footer className={styles.footer}>
        <Image src="/iumrah-logo-brand-black.png" alt="Iumrah Project" width={856} height={334} />
        <div className={styles.footerLinks}>
          <Link href="/flights">{t.nav.flights}</Link>
          <Link href="/generator">{t.nav.configurator}</Link>
          <Link href="/support">{t.nav.care}</Link>
        </div>
        <p>{t.home.footerMissionA}<br />{t.home.footerMissionB}<br />{t.home.footerSince}</p>
      </footer>
    </div>
  );
}
