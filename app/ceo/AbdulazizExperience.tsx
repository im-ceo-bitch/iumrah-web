"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import styles from "./abdulaziz.module.css";

const projects = [
  {
    number: "01",
    title: "iumrah",
    meta: "Travel infrastructure / Product",
    description: "An independent Umrah experience built around clarity, care and a better way to assemble the whole journey.",
    href: "/ru",
  },
  {
    number: "02",
    title: "Auto Sale Umar",
    meta: "Automotive / Digital experience",
    description: "A premium digital layer for a physical automotive business — catalogue, operations, status and showroom experience.",
  },
  {
    number: "03",
    title: "Next systems",
    meta: "Research / Future",
    description: "Ideas around travel, connectivity and software that remove friction instead of adding another interface.",
  },
];

const principles = ["Less noise.", "More intent.", "Make it useful.", "Make it feel inevitable."];

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowDown() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14m0 0-5-5m5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AbdulazizExperience() {
  const pageRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setIntroDone(true), 780);
    const root = pageRef.current;
    if (!root) return () => window.clearTimeout(timer);

    const revealItems = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.visible = "true";
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    revealItems.forEach((item) => observer.observe(item));

    let raf = 0;
    const updateScroll = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateScroll);
    };

    const onPointerMove = (event: PointerEvent) => {
      const x = event.clientX;
      const y = event.clientY;
      root.style.setProperty("--pointer-x", `${x}px`);
      root.style.setProperty("--pointer-y", `${y}px`);
      if (cursorRef.current) cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const tilt = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    event.currentTarget.style.setProperty("--tilt-x", `${(0.5 - py) * 5}deg`);
    event.currentTarget.style.setProperty("--tilt-y", `${(px - 0.5) * 6}deg`);
    event.currentTarget.style.setProperty("--shine-x", `${px * 100}%`);
    event.currentTarget.style.setProperty("--shine-y", `${py * 100}%`);
  };

  const resetTilt = (event: ReactPointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--tilt-x", "0deg");
    event.currentTarget.style.setProperty("--tilt-y", "0deg");
  };

  return (
    <main ref={pageRef} className={styles.page}>
      <div className={`${styles.intro} ${introDone ? styles.introDone : ""}`} aria-hidden="true">
        <div className={styles.introMark}>A.</div>
        <div className={styles.introRail}><span /></div>
        <div className={styles.introMeta}>PERSONAL / 001</div>
      </div>

      <div className={styles.cursor} ref={cursorRef} aria-hidden="true" />
      <div className={styles.pointerGlow} aria-hidden="true" />
      <div className={styles.progress} aria-hidden="true"><span ref={progressRef} /></div>

      <header className={styles.header}>
        <a className={styles.brand} href="#top" aria-label="Abdulaziz — home">
          <span className={styles.brandMark}>A.</span>
          <span className={styles.brandName}>ABDULAZIZ</span>
        </a>

        <nav className={styles.desktopNav} aria-label="Primary navigation">
          <a href="#work">Work</a>
          <a href="#story">Story</a>
          <a href="#principles">Principles</a>
        </nav>

        <Link className={styles.headerCta} href="/ru">
          <span>iumrah</span>
          <ArrowUpRight />
        </Link>

        <button
          className={`${styles.menuButton} ${menuOpen ? styles.menuButtonOpen : ""}`}
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <i />
          <i />
        </button>
      </header>

      <div className={`${styles.mobileMenu} ${menuOpen ? styles.mobileMenuOpen : ""}`}>
        <a href="#work" onClick={() => setMenuOpen(false)}>Work <span>01</span></a>
        <a href="#story" onClick={() => setMenuOpen(false)}>Story <span>02</span></a>
        <a href="#principles" onClick={() => setMenuOpen(false)}>Principles <span>03</span></a>
        <Link href="/ru" onClick={() => setMenuOpen(false)}>iumrah <ArrowUpRight /></Link>
      </div>

      <section className={styles.hero} id="top">
        <div className={styles.heroFrame}>
          <div className={styles.heroNoise} aria-hidden="true" />
          <div className={styles.heroOrb} aria-hidden="true">
            <div className={styles.orbRingOne} />
            <div className={styles.orbRingTwo} />
            <div className={styles.orbCore}>
              <span>A</span>
            </div>
          </div>

          <div className={styles.heroCopy} data-reveal>
            <p className={styles.eyebrow}><span /> PERSONAL DIGITAL PRESENCE · 2026</p>
            <h1>
              I build digital things
              <span> I want to exist.</span>
            </h1>
            <p className={styles.heroLead}>
              Product, direction and systems — shaped with more attention to how they feel, not only how they function.
            </p>
          </div>

          <div className={styles.heroSide} data-reveal>
            <span className={styles.sideNumber}>001</span>
            <p>Based in Tashkent.<br />Building beyond it.</p>
          </div>

          <a className={styles.scrollCue} href="#story" aria-label="Scroll to story">
            <span>Explore</span>
            <ArrowDown />
          </a>

          <div className={styles.heroIndex} aria-label="Areas of work">
            <div><b>01</b><span>Product systems</span></div>
            <div><b>02</b><span>Service design</span></div>
            <div><b>03</b><span>Digital direction</span></div>
            <div><b>04</b><span>Building iumrah</span></div>
          </div>
        </div>

        <div className={styles.brandStrip} aria-hidden="true">
          <span>IUMRAH</span><i />
          <span>AUTO SALE UMAR</span><i />
          <span>PRODUCT</span><i />
          <span>EXPERIENCE</span><i />
          <span>2026</span>
        </div>
      </section>

      <section className={styles.statement} id="story">
        <div className={styles.sectionGrid}>
          <div data-reveal>
            <p className={styles.kicker}>Behind the work</p>
            <h2>I care about the feeling <em>before</em> the feature.</h2>
          </div>
          <div className={styles.statementCopy} data-reveal>
            <p>
              My work grew from seeing real service up close — where promises, operations and human experience do not always meet. That tension pushed me toward product: build the system better, then make the interface feel just as considered.
            </p>
            <span>Service → systems → experience.</span>
          </div>
        </div>

        <div className={styles.visualGrid}>
          <article className={`${styles.visualCard} ${styles.visualCardOne}`} data-reveal onPointerMove={tilt} onPointerLeave={resetTilt}>
            <div className={styles.cardShine} />
            <div className={styles.metalForm} aria-hidden="true"><i /><i /><i /></div>
            <div className={styles.visualMeta}><span>01 / SERVICE</span><b>Care is a system.</b></div>
          </article>

          <article className={`${styles.visualCard} ${styles.visualCardTwo}`} data-reveal onPointerMove={tilt} onPointerLeave={resetTilt}>
            <div className={styles.cardShine} />
            <div className={styles.typeForm} aria-hidden="true">A</div>
            <div className={styles.visualMeta}><span>02 / TASTE</span><b>Make it unmistakable.</b></div>
          </article>

          <article className={`${styles.visualCard} ${styles.visualCardThree}`} data-reveal onPointerMove={tilt} onPointerLeave={resetTilt}>
            <div className={styles.cardShine} />
            <div className={styles.stackForm} aria-hidden="true"><i /><i /><i /><i /></div>
            <div className={styles.visualMeta}><span>03 / SYSTEMS</span><b>Structure creates freedom.</b></div>
          </article>
        </div>
      </section>

      <section className={styles.work} id="work">
        <div className={styles.workHeading} data-reveal>
          <p className={styles.kicker}>Selected worlds</p>
          <h2>Things I am building.</h2>
          <span>Not a portfolio. A snapshot of direction.</span>
        </div>

        <div className={styles.projectList}>
          {projects.map((project) => {
            const content = (
              <>
                <div className={styles.projectTop}>
                  <span>{project.number}</span>
                  <span>{project.meta}</span>
                  <ArrowUpRight />
                </div>
                <div className={styles.projectBody}>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                </div>
              </>
            );

            if (project.href) {
              return <Link key={project.number} className={styles.project} href={project.href} data-reveal>{content}</Link>;
            }
            return <article key={project.number} className={styles.project} data-reveal>{content}</article>;
          })}
        </div>
      </section>

      <section className={styles.origin}>
        <div className={styles.originVisual} data-reveal aria-hidden="true">
          <div className={styles.originCircle} />
          <div className={styles.originWord}>MAKKAH</div>
          <span>21°25&apos;N</span>
          <span>39°49&apos;E</span>
        </div>
        <div className={styles.originCopy} data-reveal>
          <p className={styles.kicker}>Where one idea became serious</p>
          <h2>It started with service, not software.</h2>
          <p>
            iumrah began after spending time close to Umrah pilgrims and the reality behind their journeys. The ambition is simple: make independent Umrah clearer, calmer and better cared for — then keep raising the standard.
          </p>
          <Link href="/ru">See what iumrah is becoming <ArrowUpRight /></Link>
        </div>
      </section>

      <section className={styles.principles} id="principles">
        <div className={styles.principlesTop} data-reveal>
          <p className={styles.kicker}>Personal operating principles</p>
          <span>04 lines I keep coming back to.</span>
        </div>
        <div className={styles.principleList}>
          {principles.map((principle, index) => (
            <div key={principle} data-reveal>
              <span>0{index + 1}</span>
              <h2>{principle}</h2>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.outro}>
        <div className={styles.outroInner} data-reveal>
          <p>ABDULAZIZ / PERSONAL DIGITAL PRESENCE</p>
          <h2>Build with taste.<br /><span>Move with intent.</span></h2>
          <div className={styles.outroBottom}>
            <span>ceo.iumrah.app</span>
            <a href="#top">Back to top <ArrowUpRight /></a>
          </div>
        </div>
      </section>
    </main>
  );
}
