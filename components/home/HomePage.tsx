import Image from "next/image";
import Link from "next/link";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { ButtonLink, PageContainer, Section } from "@/components/ui";
import styles from "./HomePage.module.css";

type JourneyItem = {
  date: string;
  title: string;
  detail: string;
  icon: SymbolName;
  tone: "flight" | "hotel" | "transfer" | "train" | "care";
};

const journey: JourneyItem[] = [
  { date: "18 окт.", title: "Ташкент → Медина", detail: "Прямой рейс · TAS → MED", icon: "airplane", tone: "flight" },
  { date: "18–21 окт.", title: "Медина", detail: "Отель рядом с Аль-Масджид ан-Набави", icon: "bed", tone: "hotel" },
  { date: "21 окт.", title: "Медина → Мекка", detail: "Haramain или приватный трансфер", icon: "train", tone: "train" },
  { date: "21–26 окт.", title: "Мекка", detail: "Отель под выбранную категорию пакета", icon: "bed", tone: "hotel" },
  { date: "26 окт.", title: "Джидда → Ташкент", detail: "Прямой обратный рейс · JED → TAS", icon: "airplane", tone: "flight" },
];

const categories: { label: string; icon: SymbolName; tone: JourneyItem["tone"] }[] = [
  { label: "Рейсы", icon: "airplane", tone: "flight" },
  { label: "Отели", icon: "bed", tone: "hotel" },
  { label: "Трансфер", icon: "car", tone: "transfer" },
  { label: "Haramain", icon: "train", tone: "train" },
  { label: "Care", icon: "message", tone: "care" },
];

function ToneIcon({ icon, tone, size = 20 }: { icon: SymbolName; tone: JourneyItem["tone"]; size?: number }) {
  return (
    <span className={styles.toneIcon} data-tone={tone} aria-hidden="true">
      <Symbol name={icon} size={size} />
    </span>
  );
}

function StoryIntro({
  eyebrow,
  title,
  children,
  action,
}: {
  eyebrow?: string;
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className={styles.storyIntro}>
      {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
      <h2>{title}</h2>
      <p>{children}</p>
      {action ? <div className={styles.storyAction}>{action}</div> : null}
    </div>
  );
}

function JourneyTimeline({ compact = false }: { compact?: boolean }) {
  return (
    <ol className={compact ? `${styles.timeline} ${styles.timelineCompact}` : styles.timeline}>
      {journey.map((item) => (
        <li key={`${item.date}-${item.title}`} className={styles.timelineItem}>
          <div className={styles.timelineDate}>{item.date}</div>
          <div className={styles.timelineRail} aria-hidden="true">
            <ToneIcon icon={item.icon} tone={item.tone} size={compact ? 16 : 18} />
            <span className={styles.timelineLine} />
          </div>
          <div className={styles.timelineCopy}>
            <strong>{item.title}</strong>
            <span>{item.detail}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

function ProductPhone() {
  return (
    <div className={styles.device} aria-hidden="true">
      <div className={styles.deviceFrame}>
        <div className={styles.deviceIsland} aria-hidden="true" />
        <div className={styles.deviceScreen}>
          <div className={styles.deviceHeader}>
            <div>
              <span>18–26 октября 2026</span>
              <h2>Ваша Умра</h2>
            </div>
            <span className={styles.privateMark}>Private</span>
          </div>
          <div className={styles.deviceRoute}>TAS · MED · MAKKAH · JED · TAS</div>
          <JourneyTimeline compact />
          <div className={styles.deviceFooter}>
            <div>
              <span>Пакет собран</span>
              <strong>Всё в одном маршруте</strong>
            </div>
            <span className={styles.deviceCheck}><Symbol name="check" size={16} /></span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HomePage() {
  return (
    <div className={styles.page}>
      <PageContainer className={styles.brandBar}>
        <Link href="/" aria-label="Iumrah — главная" className={styles.brandLink}>
          <Image src="/iumrah-logo-wide.png" alt="Iumrah" width={122} height={31} priority />
        </Link>
        <span className={styles.brandDescriptor}>Private Umrah</span>
      </PageContainer>

      <section className={styles.hero} aria-labelledby="home-title">
        <PageContainer>
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>ПРИВАТНАЯ УМРА · ВАШ МАРШРУТ</span>
            <h1 id="home-title">Вся Умра — в одном маршруте.</h1>
            <p>
              Выберите даты и прямые рейсы. Iumrah соберёт отели, трансфер и поддержку в один приватный пакет без группового тура.
            </p>
            <div className={styles.heroActions}>
              <ButtonLink href="/generator" size="lg" trailing={<Symbol name="chevron" size={16} />}>
                Собрать Умру
              </ButtonLink>
              <Link href="#journey" className={styles.textAction}>
                Посмотреть маршрут
              </Link>
            </div>
          </div>

          <div className={styles.productStage}>
            <span className={`${styles.orbitIcon} ${styles.orbitFlight}`}><ToneIcon icon="airplane" tone="flight" size={26} /></span>
            <span className={`${styles.orbitIcon} ${styles.orbitHotel}`}><ToneIcon icon="bed" tone="hotel" size={25} /></span>
            <span className={`${styles.orbitIcon} ${styles.orbitTransfer}`}><ToneIcon icon="car" tone="transfer" size={24} /></span>
            <span className={`${styles.orbitIcon} ${styles.orbitTrain}`}><ToneIcon icon="train" tone="train" size={24} /></span>
            <span className={`${styles.orbitIcon} ${styles.orbitCare}`}><ToneIcon icon="message" tone="care" size={24} /></span>
            <ProductPhone />
          </div>
        </PageContainer>
      </section>

      <Section className={styles.onePlace} id="journey">
        <PageContainer size="content">
          <div className={styles.categoryRow} aria-label="Сервисы в маршруте">
            {categories.map((item) => (
              <div key={item.label} className={styles.categoryItem}>
                <ToneIcon icon={item.icon} tone={item.tone} size={24} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
          <StoryIntro title="Все детали поездки — вместе.">
            Не нужно собирать перелёт, два города, трансфер и поддержку по разным чатам и таблицам. Маршрут остаётся цельным от первого выбора до возвращения домой.
          </StoryIntro>
        </PageContainer>
      </Section>

      <Section className={styles.routeSection}>
        <PageContainer size="content">
          <StoryIntro
            eyebrow="ВАШ МАРШРУТ"
            title="Сначала даты. Затем маршрут."
            action={(
              <Link href="/generator" className={styles.inlineAction}>
                Открыть конфигуратор <Symbol name="chevron" size={15} />
              </Link>
            )}
          >
            Iumrah строит поездку вокруг конкретных рейсов и дат, чтобы отели, переезды между городами и трансфер не жили отдельной жизнью.
          </StoryIntro>

          <div className={styles.routePanel}>
            <div className={styles.routePanelHead}>
              <div>
                <span>18–26 октября</span>
                <strong>Ташкент · Медина · Мекка</strong>
              </div>
              <span className={styles.routeStatus}><span /> Маршрут готов</span>
            </div>
            <JourneyTimeline />
          </div>
        </PageContainer>
      </Section>

      <Section className={styles.careSection}>
        <PageContainer size="content">
          <StoryIntro
            eyebrow="IUMRAH CARE"
            title="Поддержка знает вашу поездку."
            action={(
              <Link href="/support" className={styles.inlineAction}>
                Открыть Care <Symbol name="chevron" size={15} />
              </Link>
            )}
          >
            После бронирования Care работает с контекстом именно вашего маршрута: датами, отелями, трансфером и этапом поездки.
          </StoryIntro>

          <div className={styles.careVisual}>
            <div className={styles.careScreen}>
              <div className={styles.careScreenHead}>
                <ToneIcon icon="message" tone="care" size={20} />
                <div>
                  <strong>Iumrah Care</strong>
                  <span>Контекст вашей поездки уже здесь</span>
                </div>
              </div>
              <div className={styles.careMessage}>Во сколько лучше выехать из Медины к поезду?</div>
              <div className={styles.careReply}>
                Для вашего рейса Haramain лучше выехать из отеля к 12:10. В маршруте уже учтено время до станции.
              </div>
              <div className={styles.careMeta}>
                <Symbol name="shield" size={16} />
                <span>Поддержка видит ваш маршрут, а не просит объяснять всё заново.</span>
              </div>
            </div>
          </div>
        </PageContainer>
      </Section>

      <section className={styles.closingSection}>
        <PageContainer>
          <div className={styles.closingVisual}>
            <Image
              src="/iumrah/makkah-background.jpg"
              alt="Вид на Мекку"
              fill
              sizes="(max-width: 767px) 100vw, 1180px"
              className={styles.closingImage}
            />
            <div className={styles.closingShade} />
            <div className={styles.closingCopy}>
              <span>Born in Makkah</span>
              <h2>Соберите поездку так, как хотите пройти её вы.</h2>
              <ButtonLink href="/generator" size="lg" variant="secondary" trailing={<Symbol name="chevron" size={16} />}>
                Начать с дат
              </ButtonLink>
            </div>
          </div>
        </PageContainer>
      </section>
    </div>
  );
}
