import Image from "next/image";
import Link from "next/link";
import { Symbol } from "@/components/design/Symbol";
import { ReadyPackagesSection } from "./ReadyPackagesSection";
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
            <a href="#ready-packages">Готовые пакеты</a>
            <a href="#platform">Платформа</a>
            <Link href="/support">Iumrah Care</Link>
          </nav>

          <div className={styles.headerActions}>
            <span className={styles.roundControl} aria-label="Язык: русский">
              <Symbol name="globe" size={24} />
            </span>
            <a href="#how" className={styles.roundControl} aria-label="Перейти к разделам страницы">
              <Symbol name="menu" size={24} />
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
                <Symbol name="arrowRight" size={18} />
              </Link>
              <a href="#ready-packages" className={styles.secondaryCta}>Посмотреть готовые даты</a>
            </div>
          </div>
        </section>

        <ReadyPackagesSection />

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
              <Symbol name="arrowRight" size={18} />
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
                <Symbol name="arrowRight" size={18} />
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
              <Symbol name="arrowRight" size={18} />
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
