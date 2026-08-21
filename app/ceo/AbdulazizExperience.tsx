"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./abdulaziz.module.css";

const disciplines = ["Product", "Automotive", "Motorsport", "Systems"];

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowDown() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14m0 0-5-5m5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Crosshair() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="7" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M20 2v10M20 28v10M2 20h10M28 20h10" fill="none" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function AbdulazizExperience() {
  const pageRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const [introDone, setIntroDone] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const root = pageRef.current;
    const introTimer = window.setTimeout(() => setIntroDone(true), 920);
    if (!root) return () => window.clearTimeout(introTimer);

    const revealItems = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          (entry.target as HTMLElement).dataset.visible = "true";
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -7% 0px" },
    );
    revealItems.forEach((item) => observer.observe(item));

    let raf = 0;
    const update = () => {
      raf = 0;
      const scrollY = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${Math.min(1, scrollY / max)})`;
      root.style.setProperty("--hero-shift", `${Math.min(110, scrollY * 0.13)}px`);
      root.style.setProperty("--hero-copy-shift", `${Math.min(48, scrollY * 0.055)}px`);
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    const onPointerMove = (event: PointerEvent) => {
      root.style.setProperty("--pointer-x", `${event.clientX}px`);
      root.style.setProperty("--pointer-y", `${event.clientY}px`);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.clearTimeout(introTimer);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <main ref={pageRef} className={styles.page} lang="en">
      <div className={`${styles.intro} ${introDone ? styles.introDone : ""}`} aria-hidden="true">
        <div className={styles.introTop}><span>ABDULAZIZ</span><span>PERSONAL / 2026</span></div>
        <div className={styles.introCenter}>A.</div>
        <div className={styles.introRail}><span /></div>
      </div>

      <div className={styles.pointerGlow} aria-hidden="true" />
      <div className={styles.progress} aria-hidden="true"><span ref={progressRef} /></div>

      <header className={styles.header}>
        <a href="#top" className={styles.brand} aria-label="Abdulaziz home">
          <span className={styles.brandMark}>A.</span>
          <span className={styles.brandText}>ABDULAZIZ</span>
        </a>

        <nav className={styles.desktopNav} aria-label="Primary navigation">
          <a href="#profile">Profile</a>
          <a href="#automotive">Automotive</a>
          <a href="#iumrah">iumrah</a>
        </nav>

        <a className={styles.domainBadge} href="https://iumrah.app" target="_blank" rel="noreferrer">
          iumrah.app <ArrowUpRight />
        </a>

        <button
          className={`${styles.menuButton} ${menuOpen ? styles.menuButtonOpen : ""}`}
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
        >
          <i />
          <i />
        </button>
      </header>

      <div className={`${styles.mobileMenu} ${menuOpen ? styles.mobileMenuOpen : ""}`}>
        <a href="#profile" onClick={() => setMenuOpen(false)}><span>01</span> Profile</a>
        <a href="#automotive" onClick={() => setMenuOpen(false)}><span>02</span> Automotive</a>
        <a href="#iumrah" onClick={() => setMenuOpen(false)}><span>03</span> iumrah</a>
        <a href="https://iumrah.app" target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>Open iumrah <ArrowUpRight /></a>
      </div>

      <section className={styles.hero} id="top">
        <div className={styles.heroMedia} aria-hidden="true">
          <Image src="/ceo/assets/portrait.webp" alt="" fill sizes="100vw" priority unoptimized />
          <div className={styles.heroMediaShade} />
        </div>

        <div className={styles.heroGrid} aria-hidden="true" />
        <div className={styles.heroTechnical} aria-hidden="true">
          <span>PERSONAL SYSTEM / 001</span>
          <span>TASHKENT · 2026</span>
          <span>40°N / 69°E</span>
        </div>

        <div className={styles.heroCopy} data-reveal>
          <p className={styles.eyebrow}><span /> PERSONAL DIGITAL PRESENCE</p>
          <h1>ABDULAZIZ</h1>
          <div className={styles.heroDescriptor}>
            <p>Product builder.<br />Automotive mind.<br />Motorsport energy.</p>
            <p>I like things that are engineered with intent — from an interface to a machine.</p>
          </div>
        </div>

        <div className={styles.heroBottom}>
          <a href="#profile" className={styles.scrollCue}>
            <span>Enter</span><ArrowDown />
          </a>
          <div className={styles.disciplineRail} aria-label="Areas of interest">
            {disciplines.map((item, index) => <span key={item}><b>0{index + 1}</b>{item}</span>)}
          </div>
        </div>
      </section>

      <section className={styles.profile} id="profile">
        <div className={styles.profileHeader} data-reveal>
          <p className={styles.kicker}>01 / PROFILE</p>
          <p className={styles.micro}>A PERSONAL OPERATING PRINCIPLE</p>
        </div>

        <div className={styles.profileStatement} data-reveal>
          <h2>I am interested in the point where <em>performance</em>, taste and real-world use become one system.</h2>
        </div>

        <div className={styles.profileDetail}>
          <div className={styles.profileImage} data-reveal>
            <Image src="/ceo/assets/eye-study.webp" alt="Monochrome eye study" fill sizes="(max-width: 760px) 100vw, 42vw" unoptimized />
            <div className={styles.imageLabel}><span>OBSERVATION</span><span>DETAIL / 02</span></div>
          </div>

          <div className={styles.profileCopy} data-reveal>
            <p className={styles.bigCopy}>I do not separate design from operation. If something looks precise but feels confusing, it is unfinished.</p>
            <p>That is how I approach products, service and the environments around them: understand the real friction first, then make the experience cleaner, faster and more deliberate.</p>
            <div className={styles.profileFacts}>
              <div><span>Building</span><b>iumrah</b></div>
              <div><span>Working in</span><b>Auto Sale Umar</b></div>
              <div><span>Interests</span><b>Cars / Motorsport / Product</b></div>
              <div><span>Base</span><b>Tashkent</b></div>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.automotive} id="automotive">
        <div className={styles.sectionTopDark} data-reveal>
          <p className={styles.kickerDark}>02 / AUTOMOTIVE</p>
          <p className={styles.microDark}>ENGINEERING / MOTION / CONTROL</p>
        </div>

        <div className={styles.autoLead} data-reveal>
          <h2>Cars are where engineering becomes <span>emotion.</span></h2>
          <p>I love cars and motorsport because nothing is accidental: aero, balance, feedback, timing, control. The best machines make complexity feel immediate.</p>
        </div>

        <figure className={styles.telemetryHero} data-reveal>
          <Image src="/ceo/assets/ferrari-sf26.webp" alt="Ferrari Formula 1 technical artwork" fill sizes="100vw" unoptimized />
          <div className={styles.telemetryOverlay} aria-hidden="true">
            <span className={styles.telemetryA}>AERO / 01</span>
            <span className={styles.telemetryB}>FLOW MAP</span>
            <span className={styles.telemetryC}>CONTROL</span>
            <Crosshair />
          </div>
        </figure>

        <div className={styles.autoGrid}>
          <article className={styles.autoStory} data-reveal>
            <p className={styles.autoIndex}>AUTO SALE UMAR / CURRENT</p>
            <h3>Close to the cars.<br />Close to the customer.</h3>
            <p>I work inside Auto Sale Umar, where the digital experience has to connect with a real showroom, real inventory and real buying decisions. That proximity keeps product thinking grounded.</p>
            <a href="https://autosaleumar.com" target="_blank" rel="noreferrer">Visit Auto Sale Umar <ArrowUpRight /></a>
          </article>

          <figure className={`${styles.autoVisual} ${styles.porscheVisual}`} data-reveal>
            <Image src="/ceo/assets/porsche-gt3rs.webp" alt="Porsche GT3 RS technical artwork" fill sizes="(max-width: 760px) 100vw, 50vw" unoptimized />
            <figcaption><span>PRECISION</span><b>GT3 RS / ENGINEERED FOR PURPOSE</b></figcaption>
          </figure>

          <figure className={`${styles.autoVisual} ${styles.f1Visual}`} data-reveal>
            <Image src="/ceo/assets/f1-night.webp" alt="Formula 1 cars on track" fill sizes="(max-width: 760px) 100vw, 42vw" unoptimized />
            <figcaption><span>MOTION</span><b>NO STATIC THINKING.</b></figcaption>
          </figure>

          <div className={styles.autoManifesto} data-reveal>
            <div><span>01</span><b>Precision</b><p>Small decisions compound.</p></div>
            <div><span>02</span><b>Feedback</b><p>Reality is the best interface test.</p></div>
            <div><span>03</span><b>Control</b><p>Speed without control is noise.</p></div>
          </div>
        </div>
      </section>

      <section className={styles.focusSection}>
        <div className={styles.focusVisual} data-reveal>
          <Image src="/ceo/assets/focus.webp" alt="Classical sculpture with the word Focus" fill sizes="100vw" unoptimized />
        </div>
        <div className={styles.focusCopy} data-reveal>
          <p className={styles.kicker}>03 / FOCUS</p>
          <h2>Less decoration.<br />More <em>direction.</em></h2>
          <p>I am drawn to products and brands that know exactly what they are. The goal is not to make more screens. The goal is to make every layer feel deliberate.</p>
        </div>
      </section>

      <section className={styles.iumrah} id="iumrah">
        <div className={styles.iumrahTop} data-reveal>
          <p className={styles.kicker}>04 / IUMRAH</p>
          <p className={styles.micro}>BORN FROM A REAL SERVICE PROBLEM</p>
        </div>

        <div className={styles.iumrahHero}>
          <div className={styles.iumrahBrandCard} data-reveal>
            <Image src="/ceo/assets/iumrah-project.webp" alt="iumrah Project logo" fill sizes="(max-width: 760px) 100vw, 38vw" unoptimized />
          </div>
          <div className={styles.iumrahHeadline} data-reveal>
            <p>MAKKAH / SERVICE / PRODUCT</p>
            <h2>iumrah did not begin as a travel brand. It began as a response to what pilgrims were actually experiencing.</h2>
          </div>
        </div>

        <div className={styles.storyGrid}>
          <div className={styles.storyMap} data-reveal>
            <Image src="/ceo/assets/world-map.webp" alt="Dotted world map" fill sizes="(max-width: 760px) 100vw, 48vw" unoptimized />
            <span>FROM MAKKAH → FOR INDEPENDENT PILGRIMS</span>
          </div>

          <div className={styles.storyCopy} data-reveal>
            <span className={styles.storyNumber}>01 — WHY</span>
            <p className={styles.storyLead}>After more than a year in Makkah, I kept seeing the same gap: pilgrims arrived with promises of care, but the real experience often depended on fragmented agencies, middlemen and last-minute coordination.</p>
            <p>iumrah came from that frustration. The idea was to build a better independent Umrah experience — clearer choices, transparent trip assembly, useful guidance and support that exists when it is actually needed.</p>
            <p>What started as service thinking is becoming a product system: a platform that can assemble the journey around the pilgrim instead of forcing the pilgrim to navigate the industry.</p>
            <a href="https://iumrah.app" target="_blank" rel="noreferrer">Open iumrah <ArrowUpRight /></a>
          </div>
        </div>

        <div className={styles.iumrahPrinciple} data-reveal>
          <span>THE PRINCIPLE</span>
          <p>Care should not be a promise in a brochure.<br /><strong>It should be designed into the system.</strong></p>
        </div>
      </section>

      <section className={styles.closing}>
        <div className={styles.closingTexture} aria-hidden="true" />
        <div className={styles.closingTop} data-reveal>
          <span>ABDULAZIZ / PERSONAL SITE</span>
          <span>CEO.IUMRAH.APP</span>
        </div>
        <div className={styles.closingWord} data-reveal>MOVE.</div>
        <div className={styles.closingBottom} data-reveal>
          <p>Build with intent.<br />Keep moving.</p>
          <div>
            <a href="https://iumrah.app" target="_blank" rel="noreferrer">iumrah <ArrowUpRight /></a>
            <a href="https://autosaleumar.com" target="_blank" rel="noreferrer">Auto Sale Umar <ArrowUpRight /></a>
          </div>
        </div>
      </section>
    </main>
  );
}
