import Image from "next/image";
import Link from "next/link";
import styles from "./HomePage.module.css";

const principles = [
  {
    index: "01",
    title: "Приватность",
    headline: "Ваш ритм",
    body: "Без группы и чужого расписания. Маршрут строится вокруг вас, ваших дат и вашего темпа.",
  },
  {
    index: "02",
    title: "Прозрачность",
    headline: "Чёткая цена",
    body: "Вы видите, из чего складывается поездка, до бронирования — без скрытых доплат и неясных пакетов.",
  },
  {
    index: "03",
    title: "Забота",
    headline: "Вы не один",
    body: "Iumrah Care остаётся рядом до поездки, во время Умры и на каждом важном этапе маршрута.",
  },
];

const steps = [
  {
    index: "01",
    title: "Задайте параметры",
    body: "Выберите даты, количество путешественников и уровень поездки.",
  },
  {
    index: "02",
    title: "Соберите пакет",
    body: "Перелёт, отели и трансфер соединяются в один понятный маршрут.",
  },
  {
    index: "03",
    title: "Путешествуйте спокойно",
    body: "Получите готовый план и поддержку Iumrah Care на протяжении поездки.",
  },
];

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={styles.arrowIcon}>
      <path d="M4 10h11M11 6l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Brand() {
  return (
    <Link href="/" className={styles.brand} aria-label="Iumrah — главная">
      <span className={styles.brandIcon} aria-hidden="true">i</span>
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

          <nav className={styles.nav} aria-label="Навигация по главной странице">
            <a href="#about">О платформе</a>
            <a href="#how">Как это работает</a>
            <Link href="/support">Iumrah Care</Link>
          </nav>

          <Link href="/generator" className={styles.headerCta}>
            <span>Собрать Умру</span>
            <ArrowIcon />
          </Link>
        </div>
      </header>

      <main>
        <section className={styles.hero}>
          <Image
            src="/iumrah/makkah-background.jpg"
            alt="Мекка ночью"
            fill
            priority
            sizes="100vw"
            className={styles.heroImage}
          />
          <div className={styles.heroOverlay} aria-hidden="true" />

          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <p className={styles.heroKicker}>PRIVATE UMRAH · IUMRAH PROJECT</p>
              <h1>Ваша Умра.<br />Ваш путь.</h1>
              <p className={styles.heroLead}>
                Соберите приватную поездку за пять минут — перелёт, отели, трансфер и забота в одном понятном маршруте.
              </p>

              <div className={styles.heroActions}>
                <Link href="/generator" className={styles.primaryCta}>
                  <span>Собрать свою Умру</span>
                  <ArrowIcon />
                </Link>
                <a href="#how" className={styles.secondaryCta}>Как это работает</a>
              </div>
            </div>

            <div className={styles.routeCard}>
              <div className={styles.routeCardTop}>
                <span>Приватный маршрут</span>
                <span className={styles.routeDot} />
              </div>
              <div className={styles.routeCities}>
                <div>
                  <small>01</small>
                  <strong>Мекка</strong>
                </div>
                <div className={styles.routeLine} aria-hidden="true">
                  <span />
                  <i>→</i>
                  <span />
                </div>
                <div>
                  <small>02</small>
                  <strong>Медина</strong>
                </div>
              </div>
              <div className={styles.routeCardBottom}>
                <span>Iumrah Care</span>
                <p>Поддержка на каждом этапе.</p>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.principles} id="about">
          <div className={styles.sectionInner}>
            <div className={styles.sectionIntro}>
              <span className={styles.eyebrow}>IUMRAH</span>
              <h2>Умра должна быть вашей.</h2>
              <p>Не туром по чужому сценарию, а продуманной поездкой, собранной вокруг вас.</p>
            </div>

            <div className={styles.principlesGrid}>
              {principles.map((item) => (
                <article className={styles.principleCard} key={item.index}>
                  <div className={styles.cardMeta}>
                    <span>{item.index}</span>
                    <span>{item.title}</span>
                  </div>
                  <div>
                    <h3>{item.headline}</h3>
                    <p>{item.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.process} id="how">
          <div className={styles.sectionInner}>
            <div className={styles.processHeading}>
              <span className={styles.eyebrow}>КАК ЭТО РАБОТАЕТ</span>
              <h2>Пять минут до понятного маршрута.</h2>
            </div>

            <div className={styles.stepsGrid}>
              {steps.map((item) => (
                <article className={styles.stepCard} key={item.index}>
                  <span className={styles.stepIndex}>{item.index}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.careSection}>
          <div className={styles.sectionInner}>
            <div className={styles.careGrid}>
              <div className={styles.careMain}>
                <div className={styles.careMainTop}>
                  <span className={styles.eyebrowLight}>ВАШ МАРШРУТ</span>
                  <span className={styles.livePill}><i /> Iumrah Care</span>
                </div>

                <div className={styles.careRoute}>
                  <div>
                    <span>Мекка</span>
                    <strong>Makkah</strong>
                  </div>
                  <div className={styles.careRouteTrack} aria-hidden="true">
                    <span />
                    <i>→</i>
                    <span />
                  </div>
                  <div className={styles.careRouteEnd}>
                    <span>Медина</span>
                    <strong>Madinah</strong>
                  </div>
                </div>

                <p className={styles.careMainCopy}>
                  Один маршрут объединяет перелёт, проживание, переезды и поддержку — без необходимости собирать поездку по частям.
                </p>
              </div>

              <div className={styles.careSide}>
                <article className={styles.featureCard}>
                  <span className={styles.featureNumber}>01</span>
                  <div>
                    <span className={styles.featureLabel}>Гибкий пакет</span>
                    <h3>Меняйте поездку под себя.</h3>
                    <p>Даты, уровень отеля, способ трансфера и дополнительные услуги остаются вашим выбором.</p>
                  </div>
                </article>

                <article className={styles.featureCardDark}>
                  <span className={styles.featureNumber}>02</span>
                  <div>
                    <span className={styles.featureLabel}>Живая забота</span>
                    <h3>Человек рядом, когда это нужно.</h3>
                    <p>Iumrah Care знает контекст вашей поездки и помогает без повторных объяснений.</p>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.closing}>
          <div className={styles.closingInner}>
            <span className={styles.eyebrow}>НАЧНИТЕ СВОЙ МАРШРУТ</span>
            <h2>Соберите Умру<br />по-своему.</h2>
            <p>Приватно. Понятно. С заботой на каждом этапе.</p>
            <Link href="/generator" className={styles.closingCta}>
              <span>Начать путешествие</span>
              <ArrowIcon />
            </Link>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerMain}>
            <Brand />
            <p>Independent Umrah platform.<br />Born in Makkah.</p>
          </div>
          <div className={styles.footerMeta}>
            <span>© 2026 Iumrah Project</span>
            <span>Сделано с заботой о гостях Аллаха</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
