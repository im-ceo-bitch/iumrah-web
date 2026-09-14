import Image from "next/image";
import Link from "next/link";
import styles from "./HomePage.module.css";

const tripParts = [
  {
    index: "01",
    label: "ПЕРЕЛЁТ",
    title: "Рейс под ваши даты.",
    body: "Выбирайте удобный вылет и сразу видите его внутри общей стоимости поездки.",
  },
  {
    index: "02",
    label: "ОТЕЛИ",
    title: "Ваш уровень комфорта.",
    body: "Мекка и Медина собираются в один маршрут — от практичного до премиального уровня.",
  },
  {
    index: "03",
    label: "ТРАНСФЕР",
    title: "Передвижение без хаоса.",
    body: "Аэропорт, Мекка, Медина и обратный путь соединены в одну понятную последовательность.",
  },
];

const steps = [
  {
    index: "01",
    title: "Укажите даты",
    body: "Выберите период поездки, количество путешественников и желаемый уровень.",
  },
  {
    index: "02",
    title: "Соберите пакет",
    body: "Настройте перелёт, отели, трансфер и дополнительные услуги под себя.",
  },
  {
    index: "03",
    title: "Получите маршрут",
    body: "Iumrah собирает поездку в один план с понятной стоимостью и поддержкой Care.",
  },
];

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={styles.arrowIcon}>
      <path
        d="M4 10h11M11 6l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.roundIconSvg}>
      <circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" strokeWidth="1.55" />
      <path d="M3.9 12h16.2M12 3.8c2.25 2.2 3.35 4.93 3.35 8.2S14.25 18 12 20.2M12 3.8C9.75 6 8.65 8.73 8.65 12S9.75 18 12 20.2" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.roundIconSvg}>
      <path d="M5 8.2h14M5 15.8h14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function PlaneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.productIconSvg}>
      <path d="M3.7 13.1 20.1 5.9c.7-.3 1.4.4 1.1 1.1l-7.1 16.4-2.2-7.8-8.2-2.5Z" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" />
      <path d="m11.9 15.6 4.7-4.7" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
    </svg>
  );
}

function HotelIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.productIconSvg}>
      <path d="M5 20V6.8c0-.9.7-1.6 1.6-1.6h10.8c.9 0 1.6.7 1.6 1.6V20M3.5 20h17" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M8.2 8.4h2.2M13.6 8.4h2.2M8.2 12.2h2.2M13.6 12.2h2.2M10 20v-4h4v4" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}

function CarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.productIconSvg}>
      <path d="M4.1 14.7 5.7 9c.25-.88 1.05-1.48 1.96-1.48h8.68c.91 0 1.71.6 1.96 1.48l1.6 5.7M3.7 14.6h16.6v4.2H3.7z" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" />
      <path d="M6.7 18.8v1.4M17.3 18.8v1.4M7 14.6h.01M17 14.6h.01" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function Brand() {
  return (
    <Link href="/" className={styles.brand} aria-label="Iumrah — главная">
      <span className={styles.brandMark} aria-hidden="true">
        <Image src="/iumrah/brand-mark.png" alt="" width={44} height={44} />
      </span>
      <span className={styles.brandText}>iumrah</span>
    </Link>
  );
}

export function HomePage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Brand />

          <nav className={styles.desktopNav} aria-label="Навигация по главной странице">
            <a href="#platform">Платформа</a>
            <a href="#how">Как это работает</a>
            <Link href="/support">Iumrah Care</Link>
          </nav>

          <div className={styles.headerActions}>
            <span className={styles.roundControl} aria-label="Язык: русский">
              <GlobeIcon />
            </span>
            <a href="#how" className={styles.roundControl} aria-label="Перейти к разделам страницы">
              <MenuIcon />
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <p className={styles.eyebrow}>PRIVATE UMRAH · IUMRAH PROJECT</p>
            <h1>
              Соберите свою Умру.
              <span> За 5 минут.</span>
            </h1>
            <p className={styles.heroLead}>
              Индивидуальная поездка без группы и чужого расписания. Перелёт, отели, трансфер и поддержка — в одном понятном пакете.
            </p>

            <div className={styles.heroActions}>
              <Link href="/generator" className={styles.primaryCta}>
                <span>Собрать свою Умру</span>
                <ArrowIcon />
              </Link>
              <a href="#platform" className={styles.secondaryCta}>Посмотреть платформу</a>
            </div>
          </div>
        </section>

        <section className={styles.showcase} id="platform">
          <div className={styles.wideInner}>
            <div className={styles.showcaseFrame}>
              <Image
                src="/iumrah/makkah-background.jpg"
                alt="Мекка — маршрут приватной Умры"
                fill
                priority
                sizes="(max-width: 900px) 100vw, 1320px"
                className={styles.showcaseImage}
              />
              <div className={styles.showcaseShade} aria-hidden="true" />

              <div className={styles.showcaseContent}>
                <span className={styles.showcasePill}>Ваш приватный маршрут</span>
                <h2>Мекка и Медина.<br />В вашем ритме.</h2>
                <p>Без группового графика. Без десятков отдельных бронирований.</p>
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
              <span className={styles.eyebrow}>ОДНА ПОЕЗДКА · ОДНА ПЛАТФОРМА</span>
              <h2>Всё путешествие.<br />В одном месте.</h2>
              <p>
                Iumrah соединяет основные части поездки в один цифровой маршрут, чтобы вам не приходилось собирать Умру по десяткам сайтов и переписок.
              </p>
            </div>

            <div className={styles.productGrid}>
              {tripParts.map((item, index) => (
                <article className={styles.productCard} key={item.index}>
                  <span className={styles.productIndex}>{item.index}</span>
                  <div className={styles.productIcon}>
                    {index === 0 ? <PlaneIcon /> : index === 1 ? <HotelIcon /> : <CarIcon />}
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
              <span className={styles.eyebrow}>КАК ЭТО РАБОТАЕТ</span>
              <h2>От идеи до маршрута.<br />Без лишних шагов.</h2>
              <p>
                Вместо заявки менеджеру — прозрачный процесс, который сразу показывает структуру вашей поездки.
              </p>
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
              <span>Открыть конфигуратор</span>
              <ArrowIcon />
            </Link>
          </div>
        </section>

        <section className={styles.experienceSection}>
          <div className={styles.wideInner}>
            <div className={styles.centerIntro}>
              <span className={styles.eyebrow}>ПРИВАТНАЯ УМРА</span>
              <h2>Не тур по чужому сценарию.<br />Ваша поездка.</h2>
              <p>
                Вы выбираете уровень проживания, темп, даты и дополнительные услуги. Iumrah собирает их в одну понятную систему.
              </p>
            </div>

            <div className={styles.experienceVisual}>
              <Image
                src="/iumrah/hotels-showcase.jpeg"
                alt="Отели для индивидуальной поездки"
                fill
                sizes="(max-width: 900px) 100vw, 1320px"
                className={styles.experienceImage}
              />
              <div className={styles.experienceShade} aria-hidden="true" />
              <div className={styles.experienceBadge}>
                <span>Комфорт выбираете вы</span>
                <strong>От практичного до premium</strong>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.careSection}>
          <div className={styles.sectionInner}>
            <div className={styles.centerIntro}>
              <span className={styles.eyebrow}>IUMRAH CARE</span>
              <h2>Платформа заканчивает расчёт.<br />Забота — нет.</h2>
              <p>
                Когда поездка уже началась, Iumrah Care помогает с контекстом вашего маршрута и остаётся рядом на важных этапах.
              </p>
            </div>

            <div className={styles.carePanel}>
              <div className={styles.careStatus}>
                <span className={styles.careDot} />
                <span>Care online</span>
              </div>
              <p>«Мы знаем ваш маршрут и можем помочь без повторных объяснений.»</p>
              <Link href="/support" className={styles.careLink}>
                <span>Открыть Iumrah Care</span>
                <ArrowIcon />
              </Link>
            </div>
          </div>
        </section>

        <section className={styles.closingSection}>
          <div className={styles.closingInner}>
            <span className={styles.eyebrow}>ВАША УМРА НАЧИНАЕТСЯ ЗДЕСЬ</span>
            <h2>Соберите поездку<br />по-своему.</h2>
            <p>Приватно. Понятно. С поддержкой на каждом этапе.</p>
            <Link href="/generator" className={styles.primaryCta}>
              <span>Начать сборку</span>
              <ArrowIcon />
            </Link>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <Brand />
          <p className={styles.footerMission}>
            Independent Umrah platform.<br />Built around the pilgrim.
          </p>
          <div className={styles.footerLinks}>
            <Link href="/support">Iumrah Care</Link>
            <Link href="/generator">Configurator</Link>
          </div>
          <div className={styles.footerBottom}>
            <span>Since 2026</span>
            <span>Iumrah Project · Born in Makkah</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
