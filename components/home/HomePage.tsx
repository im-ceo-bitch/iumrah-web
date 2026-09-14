import Image from "next/image";
import Link from "next/link";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { ButtonLink, PageContainer } from "@/components/ui";
import styles from "./HomePage.module.css";

type FormatOption = {
  name: string;
  detail: string;
  icon: SymbolName;
};

type TripOption = {
  date: string;
  route: string;
  tier: string;
  hotel: string;
  transfer: string;
  price: string;
  accent: "flight" | "hotel" | "care";
};

const formats: FormatOption[] = [
  { name: "Standard", detail: "Точный базовый маршрут", icon: "map" },
  { name: "Comfort", detail: "Больше комфорта в пути", icon: "bed" },
  { name: "Private", detail: "Индивидуальный сервис", icon: "car" },
  { name: "Luxury", detail: "Премиальный формат", icon: "sparkles" },
];

const trips: TripOption[] = [
  {
    date: "18–26 октября",
    route: "Ташкент · Медина · Мекка",
    tier: "Standard",
    hotel: "2 отеля · рядом с Харамами",
    transfer: "Haramain + трансфер",
    price: "от $1 317 / чел.",
    accent: "flight",
  },
  {
    date: "2–10 ноября",
    route: "Ташкент · Медина · Мекка",
    tier: "Comfort",
    hotel: "4–5★ · завтрак включён",
    transfer: "Приватный трансфер",
    price: "Рассчитать",
    accent: "hotel",
  },
  {
    date: "Любые даты",
    route: "Маршрут под вас",
    tier: "Private",
    hotel: "Отели и транспорт на выбор",
    transfer: "Индивидуальный сервис",
    price: "Собрать пакет",
    accent: "care",
  },
];

const comparisonRows = [
  ["Перелёт", "Прямой / оптимальный", "Прямой / приоритетный"],
  ["Отели", "Под выбранный бюджет", "Выше категория и локация"],
  ["Трансфер", "Общий или комбинированный", "Приватный"],
  ["Care", "24/7", "24/7 + приоритет"],
];

const routeSteps = [
  { index: "01", title: "Выберите даты", text: "Начинаем с реальной доступности рейсов и длительности поездки." },
  { index: "02", title: "Соберите маршрут", text: "Отели, межгород и трансфер подстраиваются под выбранные даты." },
  { index: "03", title: "Забронируйте пакет", text: "Один итоговый маршрут вместо набора отдельных бронирований." },
  { index: "04", title: "Путешествуйте с Care", text: "Поддержка видит контекст вашей поездки на каждом этапе." },
];

function ToneIcon({ name, tone }: { name: SymbolName; tone: "flight" | "hotel" | "transfer" | "care" | "warm" }) {
  return (
    <span className={styles.toneIcon} data-tone={tone} aria-hidden="true">
      <Symbol name={name} size={22} />
    </span>
  );
}

function SectionHeading({ eyebrow, title, body }: { eyebrow?: string; title: string; body?: string }) {
  return (
    <div className={styles.sectionHeading}>
      {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
      <h2>{title}</h2>
      {body ? <p>{body}</p> : null}
    </div>
  );
}

function PackagePreview() {
  return (
    <div className={styles.packagePreview} aria-label="Пример собранного маршрута Iumrah">
      <div className={styles.previewTopline}>
        <div>
          <span>PRIVATE UMRAH</span>
          <strong>18–26 октября</strong>
        </div>
        <span className={styles.previewStatus}><span /> Маршрут готов</span>
      </div>

      <div className={styles.previewRoute}>
        <div><strong>TAS</strong><span>Ташкент</span></div>
        <div className={styles.routeLine}><Symbol name="airplane" size={18} /></div>
        <div><strong>MED</strong><span>Медина</span></div>
        <div className={styles.routeLine}><Symbol name="train" size={18} /></div>
        <div><strong>Makkah</strong><span>5 ночей</span></div>
        <div className={styles.routeLine}><Symbol name="car" size={18} /></div>
        <div><strong>JED</strong><span>Джидда</span></div>
      </div>

      <div className={styles.previewServices}>
        <div><ToneIcon name="airplane" tone="flight" /><span><strong>Прямой рейс</strong><small>TAS → MED</small></span></div>
        <div><ToneIcon name="bed" tone="hotel" /><span><strong>2 отеля</strong><small>Медина + Мекка</small></span></div>
        <div><ToneIcon name="car" tone="transfer" /><span><strong>Трансфер</strong><small>По маршруту</small></span></div>
        <div><ToneIcon name="message" tone="care" /><span><strong>Iumrah Care</strong><small>24/7</small></span></div>
      </div>

      <div className={styles.previewFooter}>
        <div><span>Итог</span><strong>Один пакет. Один маршрут.</strong></div>
        <Link href="/generator">Открыть конфигуратор <Symbol name="chevron" size={14} /></Link>
      </div>
    </div>
  );
}

function TripCard({ trip }: { trip: TripOption }) {
  return (
    <article className={styles.tripCard} data-accent={trip.accent}>
      <div className={styles.tripCardTop}>
        <span>{trip.date}</span>
        <span>{trip.tier}</span>
      </div>
      <h3>{trip.route}</h3>
      <div className={styles.tripFacts}>
        <span><Symbol name="bed" size={17} /> {trip.hotel}</span>
        <span><Symbol name="car" size={17} /> {trip.transfer}</span>
        <span><Symbol name="message" size={17} /> Care 24/7</span>
      </div>
      <div className={styles.tripCardBottom}>
        <strong>{trip.price}</strong>
        <Link href="/generator" aria-label={`${trip.tier}: открыть в конфигураторе`}>
          <Symbol name="chevron" size={18} />
        </Link>
      </div>
    </article>
  );
}

export function HomePage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <PageContainer>
          <div className={styles.headerCapsule}>
            <Link href="/" aria-label="Iumrah — главная" className={styles.brandLink}>
              <span className={styles.brandMark} aria-hidden="true">
                <Image src="/iumrah/brand-mark.png" alt="" width={50} height={50} priority />
              </span>
              <span className={styles.brandWord}>iumrah</span>
            </Link>

            <nav className={styles.desktopNav} aria-label="Навигация по главной">
              <a href="#formats">Форматы</a>
              <a href="#trips">Поездки</a>
              <a href="#journey">Как проходит</a>
              <Link href="/support">Care</Link>
            </nav>

            <div className={styles.headerActions}>
              <Link href="/support" className={styles.headerIconButton} aria-label="Открыть Iumrah Care">
                <Symbol name="message" size={20} />
              </Link>

              <details className={styles.mobileMenu}>
                <summary className={styles.menuToggle} aria-label="Открыть меню">
                  <span />
                  <span />
                </summary>
                <div className={styles.menuPanel}>
                  <nav aria-label="Мобильная навигация">
                    <a href="#formats">Форматы поездки</a>
                    <a href="#trips">Ближайшие поездки</a>
                    <a href="#journey">Как проходит Умра</a>
                    <Link href="/support">Iumrah Care</Link>
                  </nav>
                  <ButtonLink href="/generator" size="lg">Собрать Умру</ButtonLink>
                </div>
              </details>

              <ButtonLink href="/generator" size="sm" className={styles.headerCta}>Собрать Умру</ButtonLink>
            </div>
          </div>
        </PageContainer>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby="home-title">
          <Image
            src="/iumrah/makkah-background.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className={styles.heroBackground}
            aria-hidden="true"
          />
          <div className={styles.heroShade} aria-hidden="true" />
          <PageContainer className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <span className={styles.heroEyebrow}>PRIVATE UMRAH · BUILT AROUND YOU</span>
              <h1 id="home-title">Ваша Умра. Собранная вокруг вас.</h1>
              <p>Перелёт, отели, трансфер и Iumrah Care — один приватный маршрут без групп и лишних посредников.</p>
              <div className={styles.heroActions}>
                <ButtonLink href="/generator" size="lg">Собрать Умру</ButtonLink>
                <ButtonLink href="#trips" size="lg" variant="secondary">Готовые поездки</ButtonLink>
              </div>
            </div>

            <div className={styles.heroProductStage}>
              <div className={styles.heroProductFrame}>
                <span className={styles.heroProductLabel}>Ваша поездка</span>
                <PackagePreview />
              </div>
            </div>
          </PageContainer>
        </section>

        <section className={styles.formatsSection} id="formats">
          <PageContainer>
            <SectionHeading eyebrow="ВЫБЕРИТЕ ФОРМАТ" title="Начните с того, как хотите путешествовать." body="Не с набора услуг, а с характера поездки. Детали Iumrah соберёт вокруг выбранного уровня." />
            <div className={styles.formatGrid}>
              {formats.map((item) => (
                <Link href="/generator" className={styles.formatItem} key={item.name}>
                  <Symbol name={item.icon} size={24} />
                  <div><strong>{item.name}</strong><span>{item.detail}</span></div>
                  <Symbol name="chevron" size={16} />
                </Link>
              ))}
            </div>
          </PageContainer>
        </section>

        <section className={styles.tripsSection} id="trips">
          <PageContainer>
            <SectionHeading eyebrow="БЛИЖАЙШИЕ ПОЕЗДКИ" title="Можно начать с готового маршрута." body="Выберите близкий по датам вариант и донастройте его под себя — без звонка агентству и ручного расчёта." />
            <div className={styles.tripGrid}>
              {trips.map((trip) => <TripCard key={`${trip.date}-${trip.tier}`} trip={trip} />)}
            </div>
            <div className={styles.centerAction}>
              <ButtonLink href="/generator" variant="secondary" trailing={<Symbol name="chevron" size={16} />}>Открыть все варианты</ButtonLink>
            </div>
          </PageContainer>
        </section>

        <section className={styles.compareSection}>
          <PageContainer size="content">
            <SectionHeading eyebrow="СРАВНИТЕ ПЕРЕД ВЫБОРОМ" title="Два пакета. Один понятный выбор." body="Сравнивайте не красивые названия, а то, что реально меняется в поездке." />
            <div className={styles.comparePanel}>
              <div className={styles.compareHead}>
                <div />
                <div><span>STANDARD</span><strong>Практичный маршрут</strong></div>
                <div><span>COMFORT</span><strong>Больше комфорта</strong></div>
              </div>
              <div className={styles.compareBody}>
                {comparisonRows.map(([label, standard, comfort]) => (
                  <div className={styles.compareRow} key={label}>
                    <strong>{label}</strong><span>{standard}</span><span>{comfort}</span>
                  </div>
                ))}
              </div>
              <div className={styles.compareAction}>
                <ButtonLink href="/generator" trailing={<Symbol name="chevron" size={16} />}>Сравнить в конфигураторе</ButtonLink>
              </div>
            </div>
          </PageContainer>
        </section>

        <section className={styles.advisorSection}>
          <PageContainer size="content">
            <SectionHeading eyebrow="ПЕРСОНАЛЬНАЯ КОНСУЛЬТАЦИЯ" title="Не знаете, какой формат выбрать?" body="Ответьте на несколько простых вопросов. Iumrah соберёт вариант вокруг ваших дат, бюджета и приоритетов." />
            <div className={styles.advisorPanel}>
              <div className={styles.advisorPrompt}>
                <span>Пример запроса</span>
                <p>«Нас двое. Хотим в октябре, прямой рейс и отель ближе к Хараму.»</p>
              </div>
              <div className={styles.advisorResult}>
                <div><ToneIcon name="sparkles" tone="care" /><div><span>Iumrah Advisor</span><strong>Начнём с Comfort</strong></div></div>
                <p>Подберём даты и покажем, где действительно стоит доплатить, а где нет.</p>
                <ButtonLink href="/generator" variant="secondary">Получить рекомендацию</ButtonLink>
              </div>
            </div>
          </PageContainer>
        </section>

        <section className={styles.journeySection} id="journey">
          <PageContainer>
            <SectionHeading eyebrow="ВАША ПОЕЗДКА" title="Всё собрано вокруг вашей Умры." body="Каждый этап — отдельная задача. Для вас они остаются одним маршрутом." />

            <div className={styles.storyStack}>
              <article className={styles.storyBlock}>
                <div className={styles.storyCopy}>
                  <span>01 · ПЕРЕЛЁТ</span>
                  <h3>Начните с рейса, который действительно подходит.</h3>
                  <p>Фиксируем даты и маршрут до того, как строить остальную поездку.</p>
                </div>
                <div className={styles.storyVisualFlight}>
                  <div className={styles.flightTicket}>
                    <div><span>Departure</span><strong>TAS</strong><small>Ташкент</small></div>
                    <div className={styles.flightPath}><Symbol name="airplane" size={24} /><span /></div>
                    <div><span>Arrival</span><strong>MED</strong><small>Медина</small></div>
                  </div>
                </div>
              </article>

              <article className={styles.storyBlock}>
                <div className={styles.storyCopy}>
                  <span>02 · ОТЕЛИ</span>
                  <h3>Отели выбираются вокруг маршрута, а не вокруг буклета.</h3>
                  <p>Категория, расстояние и питание учитываются в контексте всей поездки.</p>
                </div>
                <div className={styles.storyImageWrap}>
                  <Image src="/iumrah/hotels-showcase.jpeg" alt="Отели для Умры" fill sizes="(max-width: 767px) 100vw, 1100px" className={styles.storyImage} />
                </div>
              </article>

              <article className={styles.storyBlock}>
                <div className={styles.storyCopy}>
                  <span>03 · МЕЖДУ ГОРОДАМИ</span>
                  <h3>Haramain или приватный трансфер — там, где это логично.</h3>
                  <p>Способ переезда выбирается под время, состав семьи и уровень пакета.</p>
                </div>
                <div className={styles.storyImageWrap}>
                  <Image src="/iumrah/haramain-hero.jpg" alt="Haramain High Speed Railway" fill sizes="(max-width: 767px) 100vw, 1100px" className={styles.storyImage} />
                </div>
              </article>
            </div>
          </PageContainer>
        </section>

        <section className={styles.routeSection}>
          <PageContainer>
            <SectionHeading eyebrow="ОДИН ПОНЯТНЫЙ ПУТЬ" title="От первого выбора до возвращения домой." body="Iumrah не продаёт отдельные куски поездки. Система удерживает их в одной последовательности." />
            <ol className={styles.routeSteps}>
              {routeSteps.map((step) => (
                <li key={step.index}>
                  <span>{step.index}</span>
                  <strong>{step.title}</strong>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </PageContainer>
        </section>

        <section className={styles.ecosystemSection}>
          <PageContainer size="content">
            <SectionHeading eyebrow="ЭКОСИСТЕМА IUMRAH" title="Сайт, приложение и Care работают как одна система." body="Вы начинаете собирать поездку в вебе, продолжаете в приложении и получаете поддержку с тем же контекстом маршрута." />
            <div className={styles.ecosystemVisual}>
              <div className={styles.ecosystemWeb}><span>WEB</span><strong>Собрать и сравнить</strong><small>Маршрут · пакет · цена</small></div>
              <div className={styles.ecosystemLink} aria-hidden="true"><span /></div>
              <div className={styles.ecosystemApp}><span>APP</span><strong>Путешествовать</strong><small>Маршрут · документы · Care</small></div>
            </div>
          </PageContainer>
        </section>

        <section className={styles.closingSection}>
          <PageContainer>
            <div className={styles.closingVisual}>
              <Image src="/iumrah/makkah-background.jpg" alt="Мекка" fill sizes="(max-width: 767px) 100vw, 1220px" className={styles.closingImage} />
              <div className={styles.closingShade} />
              <div className={styles.closingCopy}>
                <span>BORN IN MAKKAH</span>
                <h2>Ваша Умра начинается с понятного маршрута.</h2>
                <ButtonLink href="/generator" size="lg" variant="secondary" trailing={<Symbol name="chevron" size={16} />}>Собрать поездку</ButtonLink>
              </div>
            </div>
          </PageContainer>
        </section>
      </main>

      <footer className={styles.footer}>
        <PageContainer>
          <div className={styles.footerTop}>
            <div className={styles.footerBrand}>
              <Image src="/iumrah-logo-wide.png" alt="Iumrah" width={120} height={30} />
              <p>Приватная Умра, собранная как один цифровой маршрут.</p>
            </div>
            <div className={styles.footerLinks}>
              <div><strong>Продукт</strong><Link href="/generator">Конфигуратор</Link><Link href="/booking">Бронирование</Link><Link href="/support">Care</Link></div>
              <div><strong>Маршрут</strong><a href="#formats">Форматы</a><a href="#trips">Поездки</a><a href="#journey">Как проходит</a></div>
              <div><strong>Документы</strong><Link href="/privacy">Конфиденциальность</Link><Link href="/refund">Возвраты</Link></div>
            </div>
          </div>
          <div className={styles.footerBottom}><span>© 2026 Iumrah</span><span>Born in Makkah · Built for the Guests of Allah</span></div>
        </PageContainer>
      </footer>
    </div>
  );
}
