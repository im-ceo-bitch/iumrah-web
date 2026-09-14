"use client";

import Image from "next/image";
import Link from "next/link";
import { Symbol } from "@/components/design/Symbol";
import { SiteHeader } from "@/components/site/SiteHeader";
import { useSiteDictionary } from "@/components/site/SiteLocaleProvider";
import { ReadyPackagesSection } from "./ReadyPackagesSection";
import styles from "./HomePage.module.css";

function FooterBrand() {
  return (
    <Link href="/" className={styles.brand} aria-label="Iumrah — home">
      <span className={styles.brandMark} aria-hidden="true">
        <Image src="/iumrah/brand-mark.png" alt="" width={44} height={44} />
      </span>
      <span className={styles.brandText}>iumrah</span>
    </Link>
  );
}

export function HomePage() {
  const t = useSiteDictionary();

  const tripParts = [
    {
      index: "01",
      label: "FLIGHT",
      title: t.home.heroTitleAccent,
      body: t.home.readyBody,
    },
    {
      index: "02",
      label: "HOTELS",
      title: t.home.experienceTitleBreak,
      body: t.home.experienceBody,
    },
    {
      index: "03",
      label: "TRANSFER",
      title: t.home.careTitleBreak,
      body: t.home.careBody,
    },
  ];

  const steps = [
    { index: "01", title: t.home.secondaryCta, body: t.home.heroLead },
    { index: "02", title: t.nav.configurator, body: t.home.readyBody },
    { index: "03", title: t.nav.care, body: t.home.careBody },
  ];

  return (
    <div className={styles.page}>
      <SiteHeader />

      <main>
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <p className={styles.eyebrow}>{t.home.heroEyebrow}</p>
            <h1>
              {t.home.heroTitle}
              <span> {t.home.heroTitleAccent}</span>
            </h1>
            <p className={styles.heroLead}>{t.home.heroLead}</p>

            <div className={styles.heroActions}>
              <Link href="/generator" className={styles.primaryCta}>
                <span>{t.home.primaryCta}</span>
                <Symbol name="arrowRight" size={18} />
              </Link>
              <a href="#ready-packages" className={styles.secondaryCta}>{t.home.secondaryCta}</a>
            </div>
          </div>
        </section>

        <ReadyPackagesSection />

        <section className={styles.showcase} id="platform">
          <div className={styles.wideInner}>
            <div className={styles.showcaseFrame}>
              <Image
                src="/iumrah/makkah-background.jpg"
                alt="Makkah — private Umrah route"
                fill
                priority
                sizes="(max-width: 900px) 100vw, 1320px"
                className={styles.showcaseImage}
              />
              <div className={styles.showcaseShade} aria-hidden="true" />

              <div className={styles.showcaseContent}>
                <span className={styles.showcasePill}>{t.home.directFlightsEyebrow}</span>
                <h2>{t.home.directFlightsTitle}<br />{t.home.directFlightsBody}</h2>
                <p>{t.home.readyBody}</p>
              </div>

              <div className={styles.journeyPanel}>
                <div className={styles.journeyPoint}>
                  <small>01</small>
                  <strong>Мекка</strong>
                  <span>Makkah</span>
                </div>
                <div className={styles.journeyTrack} aria-hidden="true">
                  <span />
                  <i>→</i>
                  <span />
                </div>
                <div className={`${styles.journeyPoint} ${styles.journeyPointRight}`}>
                  <small>02</small>
                  <strong>Медина</strong>
                  <span>Madinah</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.storySection}>
          <div className={styles.sectionInner}>
            <div className={styles.centerIntro}>
              <span className={styles.eyebrow}>{t.home.storyEyebrow}</span>
              <h2>{t.home.storyTitle}<br />{t.home.storyTitleBreak}</h2>
              <p>{t.home.storyBody}</p>
            </div>

            <div className={styles.productGrid}>
              {tripParts.map((item, index) => (
                <article className={styles.productCard} key={item.index}>
                  <span className={styles.productIndex}>{item.index}</span>
                  <div className={styles.productIcon}>
                    {index === 0 ? <Symbol name="airplane" size={31} /> : index === 1 ? <Symbol name="bed" size={31} /> : <Symbol name="car" size={31} />}
                  </div>
                  <span className={styles.productLabel}>{item.label}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.howSection} id="how">
          <div className={styles.sectionInner}>
            <div className={styles.centerIntro}>
              <span className={styles.eyebrow}>{t.home.howEyebrow}</span>
              <h2>{t.home.howTitle}<br />{t.home.howTitleBreak}</h2>
              <p>{t.home.howBody}</p>
            </div>

            <div className={styles.stepsGrid}>
              {steps.map((item) => (
                <article className={styles.stepCard} key={item.index}>
                  <span className={styles.stepIndex}>{item.index}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>

            <Link href="/generator" className={styles.inlineCta}>
              <span>{t.home.openConfigurator}</span>
              <Symbol name="arrowRight" size={18} />
            </Link>
          </div>
        </section>

        <section className={styles.experienceSection}>
          <div className={styles.wideInner}>
            <div className={styles.centerIntro}>
              <span className={styles.eyebrow}>{t.home.experienceEyebrow}</span>
              <h2>{t.home.experienceTitle}<br />{t.home.experienceTitleBreak}</h2>
              <p>{t.home.experienceBody}</p>
            </div>

            <div className={styles.experienceVisual}>
              <Image
                src="/iumrah/hotels-showcase.jpeg"
                alt="Hotels for a private Umrah journey"
                fill
                sizes="(max-width: 900px) 100vw, 1320px"
                className={styles.experienceImage}
              />
              <div className={styles.experienceShade} aria-hidden="true" />
              <div className={styles.experienceBadge}>
                <span>{t.home.experienceEyebrow}</span>
                <strong>{t.home.experienceBody}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.careSection}>
          <div className={styles.sectionInner}>
            <div className={styles.centerIntro}>
              <span className={styles.eyebrow}>{t.home.careEyebrow}</span>
              <h2>{t.home.careTitle}<br />{t.home.careTitleBreak}</h2>
              <p>{t.home.careBody}</p>
            </div>

            <div className={styles.carePanel}>
              <div className={styles.careStatus}>
                <span className={styles.careDot} />
                <span>Care online</span>
              </div>
              <p>“{t.home.careBody}”</p>
              <Link href="/support" className={styles.careLink}>
                <span>{t.nav.care}</span>
                <Symbol name="arrowRight" size={18} />
              </Link>
            </div>
          </div>
        </section>

        <section className={styles.closingSection}>
          <div className={styles.closingInner}>
            <span className={styles.eyebrow}>{t.home.closingEyebrow}</span>
            <h2>{t.home.closingTitle}<br />{t.home.closingTitleBreak}</h2>
            <p>{t.home.closingBody}</p>
            <Link href="/generator" className={styles.primaryCta}>
              <span>{t.home.closingCta}</span>
              <Symbol name="arrowRight" size={18} />
            </Link>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <FooterBrand />
          <p className={styles.footerMission}>
            {t.home.footerMissionA}<br />{t.home.footerMissionB}
          </p>
          <div className={styles.footerLinks}>
            <Link href="/support">{t.nav.care}</Link>
            <Link href="/generator">{t.nav.configurator}</Link>
            <Link href="/flights">{t.nav.flights}</Link>
          </div>
          <div className={styles.footerBottom}>
            <span>{t.home.footerSince}</span>
            <span>{t.home.footerBorn}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
