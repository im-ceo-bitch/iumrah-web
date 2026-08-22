/* eslint-disable @next/next/no-img-element */
import type { Language } from "@/lib/domain";
import type { Copy } from "@/lib/i18n";
import { Generator } from "@/components/Generator";
import {
  ArrowRightIcon,
  BedIcon,
  CalendarIcon,
  CheckIcon,
  HeadsetIcon,
  MessageIcon,
  PeopleIcon,
  PlaneIcon,
  RouteIcon,
  ShieldCheckIcon,
  SparkIcon,
} from "@/components/Icons";

type ShowcaseCopy = {
  eyebrow: string;
  titleA: string;
  titleB: string;
  intro: string;
  routeKicker: string;
  routeTitle: string;
  routeText: string;
  routeTrip: string;
  routeDestinations: string;
  routeReady: string;
  routeFlight: string;
  routeStay: string;
  routeTransfer: string;
  privateTransfer: string;
  togetherKicker: string;
  togetherTitle: string;
  togetherText: string;
  optimal: string;
  travelerOne: string;
  travelerTwo: string;
  shared: string;
  careKicker: string;
  careTitle: string;
  careText: string;
  careOnline: string;
  careMessageA: string;
  careMessageB: string;
  allKicker: string;
  allTitle: string;
  allText: string;
  packageLabel: string;
  onePrice: string;
  services: string[];
  cta: string;
};

const showcaseCopy: Record<Language, ShowcaseCopy> = {
  ru: {
    eyebrow: "ВЕСЬ МАРШРУТ В ОДНОМ МЕСТЕ",
    titleA: "Меньше хаоса.",
    titleB: "Больше Умры.",
    intro: "iumrah собирает ключевые части поездки в один понятный маршрут — от вылета до возвращения домой.",
    routeKicker: "ВАША ПОЕЗДКА",
    routeTitle: "Всё видно сразу.",
    routeText: "Перелёт, Мекка, Медина и трансферы собраны в одной спокойной структуре.",
    routeTrip: "Умра · 6 дней",
    routeDestinations: "Мекка + Медина",
    routeReady: "Маршрут готов",
    routeFlight: "Ташкент → Джидда",
    routeStay: "Мекка · 3 ночи",
    routeTransfer: "Джидда → Мекка",
    privateTransfer: "Персональный трансфер",
    togetherKicker: "УМНАЯ СТОИМОСТЬ",
    togetherTitle: "Вдвоём выгоднее.",
    togetherText: "Общие расходы на размещение, трансфер и часть сервисов распределяются между путешественниками.",
    optimal: "Оптимально",
    travelerOne: "1 путешественник",
    travelerTwo: "2 путешественника",
    shared: "Общие расходы разделены",
    careKicker: "IUMRAH CARE",
    careTitle: "Вы не остаётесь одни.",
    careText: "Поддержка остаётся рядом до, во время и после ключевых этапов поездки.",
    careOnline: "Care online",
    careMessageA: "Ваш трансфер подтверждён.",
    careMessageB: "Мы рядом. Напишите в любой момент.",
    allKicker: "ОДИН ПАКЕТ",
    allTitle: "Всё необходимое уже внутри.",
    allText: "Не нужно держать десятки вкладок и отдельных расчётов. iumrah собирает поездку как единый продукт.",
    packageLabel: "Персональная Умра",
    onePrice: "Одна итоговая цена",
    services: ["Перелёт", "Отели", "Трансфер", "Виза", "Зиярат", "Care 24/7"],
    cta: "Собрать мою Умру",
  },
  uz: {
    eyebrow: "BUTUN YO‘NALISH BIR JOYDA",
    titleA: "Kamroq tartibsizlik.",
    titleB: "Ko‘proq Umra.",
    intro: "iumrah safarning asosiy qismlarini uchishdan uyga qaytishgacha bitta tushunarli yo‘nalishga jamlaydi.",
    routeKicker: "SIZNING SAYOHATINGIZ",
    routeTitle: "Hammasi bir qarashda.",
    routeText: "Parvoz, Makka, Madina va transferlar bitta sokin tuzilishda jamlangan.",
    routeTrip: "Umra · 6 kun",
    routeDestinations: "Makka + Madina",
    routeReady: "Yo‘nalish tayyor",
    routeFlight: "Toshkent → Jidda",
    routeStay: "Makka · 3 kecha",
    routeTransfer: "Jidda → Makka",
    privateTransfer: "Shaxsiy transfer",
    togetherKicker: "AQLLI NARX",
    togetherTitle: "Birga foydaliroq.",
    togetherText: "Joylashuv, transfer va ayrim xizmatlarning umumiy xarajatlari sayohatchilar o‘rtasida taqsimlanadi.",
    optimal: "Optimal",
    travelerOne: "1 sayohatchi",
    travelerTwo: "2 sayohatchi",
    shared: "Umumiy xarajatlar bo‘lindi",
    careKicker: "IUMRAH CARE",
    careTitle: "Siz yolg‘iz qolmaysiz.",
    careText: "Yordam safarning muhim bosqichlaridan oldin, davomida va keyin yoningizda qoladi.",
    careOnline: "Care online",
    careMessageA: "Transferingiz tasdiqlandi.",
    careMessageB: "Biz yoningizdamiz. Istalgan payt yozing.",
    allKicker: "BITTA PAKET",
    allTitle: "Kerakli hamma narsa ichida.",
    allText: "O‘nlab sahifa va alohida hisob-kitoblar kerak emas. iumrah safarni yagona mahsulot sifatida yig‘adi.",
    packageLabel: "Shaxsiy Umra",
    onePrice: "Bitta yakuniy narx",
    services: ["Parvoz", "Mehmonxona", "Transfer", "Viza", "Ziyorat", "Care 24/7"],
    cta: "Umramni tuzish",
  },
  "uz-cyrl": {
    eyebrow: "БУТУН ЙЎНАЛИШ БИР ЖОЙДА",
    titleA: "Камроқ тартибсизлик.",
    titleB: "Кўпроқ Умра.",
    intro: "iumrah сафарнинг асосий қисмларини учишдан уйга қайтишгача битта тушунарли йўналишга жамлайди.",
    routeKicker: "СИЗНИНГ САЁҲАТИНГИЗ",
    routeTitle: "Ҳаммаси бир қарашда.",
    routeText: "Парвоз, Макка, Мадина ва трансферлар битта сокин тузилмада жамланган.",
    routeTrip: "Умра · 6 кун",
    routeDestinations: "Макка + Мадина",
    routeReady: "Йўналиш тайёр",
    routeFlight: "Тошкент → Жидда",
    routeStay: "Макка · 3 кеча",
    routeTransfer: "Жидда → Макка",
    privateTransfer: "Шахсий трансфер",
    togetherKicker: "АҚЛЛИ НАРХ",
    togetherTitle: "Бирга фойдалироқ.",
    togetherText: "Жойлашув, трансфер ва айрим хизматларнинг умумий харажатлари саёҳатчилар ўртасида тақсимланади.",
    optimal: "Оптимал",
    travelerOne: "1 саёҳатчи",
    travelerTwo: "2 саёҳатчи",
    shared: "Умумий харажатлар бўлинди",
    careKicker: "IUMRAH CARE",
    careTitle: "Сиз ёлғиз қолмайсиз.",
    careText: "Ёрдам сафарнинг муҳим босқичларидан олдин, давомида ва кейин ёнингизда қолади.",
    careOnline: "Care online",
    careMessageA: "Трансферингиз тасдиқланди.",
    careMessageB: "Биз ёнингиздамиз. Исталган пайт ёзинг.",
    allKicker: "БИТТА ПАКЕТ",
    allTitle: "Керакли ҳамма нарса ичида.",
    allText: "Ўнлаб саҳифа ва алоҳида ҳисоб-китоблар керак эмас. iumrah сафарни ягона маҳсулот сифатида йиғади.",
    packageLabel: "Шахсий Умра",
    onePrice: "Битта якуний нарх",
    services: ["Парвоз", "Меҳмонхона", "Трансфер", "Виза", "Зиёрат", "Care 24/7"],
    cta: "Умрамни тузиш",
  },
  en: {
    eyebrow: "YOUR WHOLE ROUTE IN ONE PLACE",
    titleA: "Less travel chaos.",
    titleB: "More Umrah.",
    intro: "iumrah brings the essential parts of your journey into one clear route — from departure to the moment you return home.",
    routeKicker: "YOUR JOURNEY",
    routeTitle: "Everything at a glance.",
    routeText: "Flights, Makkah, Madinah and transfers are organized into one calm travel structure.",
    routeTrip: "Umrah · 6 days",
    routeDestinations: "Makkah + Madinah",
    routeReady: "Route ready",
    routeFlight: "Tashkent → Jeddah",
    routeStay: "Makkah · 3 nights",
    routeTransfer: "Jeddah → Makkah",
    privateTransfer: "Private transfer",
    togetherKicker: "SMARTER VALUE",
    togetherTitle: "Better together.",
    togetherText: "Shared accommodation, transfer and selected service costs are distributed across travellers.",
    optimal: "Optimal",
    travelerOne: "1 traveller",
    travelerTwo: "2 travellers",
    shared: "Shared costs distributed",
    careKicker: "IUMRAH CARE",
    careTitle: "You are not left alone.",
    careText: "Support stays close before, during and after the key moments of your journey.",
    careOnline: "Care online",
    careMessageA: "Your transfer is confirmed.",
    careMessageB: "We are here. Message us anytime.",
    allKicker: "ONE PACKAGE",
    allTitle: "Everything essential, already inside.",
    allText: "No need to manage dozens of tabs and separate calculations. iumrah builds the journey as one product.",
    packageLabel: "Personal Umrah",
    onePrice: "One final price",
    services: ["Flight", "Hotels", "Transfer", "Visa", "Ziyarat", "Care 24/7"],
    cta: "Build my Umrah",
  },
};

type MissionTeaserCopy = {
  eyebrow: string;
  title: string;
  text: string;
  points: string[];
  cta: string;
};

const missionTeaserCopy: Record<Language, MissionTeaserCopy> = {
  ru: {
    eyebrow: "ПОЧЕМУ IUMRAH PROJECT",
    title: "Рождённый в Мекке. Создан для гостей Аллаха.",
    text: "iumrah появилась не из идеи сделать ещё один туристический сервис. Она выросла из реального опыта рядом с паломниками и из желания дать человеку возможность пройти Умру достойно, спокойно и независимо.",
    points: ["Born in Makkah", "Built for the Guests of Allah", "Independent Umrah"],
    cta: "Открыть историю",
  },
  uz: {
    eyebrow: "NEGA IUMRAH PROJECT",
    title: "Makkada tug‘ilgan. Alloh mehmonlari uchun yaratilgan.",
    text: "iumrah yana bir turistik servis bo‘lish uchun yaratilmagan. U ziyoratchilar yonidagi haqiqiy tajriba va Umrani munosib, xotirjam hamda mustaqil o‘tish imkonini berish istagidan tug‘ildi.",
    points: ["Born in Makkah", "Built for the Guests of Allah", "Independent Umrah"],
    cta: "Hikoyani ochish",
  },
  "uz-cyrl": {
    eyebrow: "НЕГА IUMRAH PROJECT",
    title: "Маккада туғилган. Аллоҳ меҳмонлари учун яратилган.",
    text: "iumrah яна бир туристик сервис бўлиш учун яратилмаган. У зиёратчилар ёнидаги ҳақиқий тажриба ва Умрани муносиб, хотиржам ҳамда мустақил ўтиш имконини бериш истагидан туғилди.",
    points: ["Born in Makkah", "Built for the Guests of Allah", "Independent Umrah"],
    cta: "Ҳикояни очиш",
  },
  en: {
    eyebrow: "WHY IUMRAH PROJECT",
    title: "Born in Makkah. Built for the Guests of Allah.",
    text: "iumrah did not come from the idea of launching another travel service. It came from real experience beside pilgrims and from the desire to help a person perform Umrah with dignity, calm and independence.",
    points: ["Born in Makkah", "Built for the Guests of Allah", "Independent Umrah"],
    cta: "Open our story",
  },
};

function RouteVisual({ copy }: { copy: ShowcaseCopy }) {
  return <div className="route-visual" aria-hidden="true">
    <div className="route-halo route-halo-a" />
    <div className="route-halo route-halo-b" />

    <div className="route-float route-float-flight">
      <span className="mini-icon blue"><PlaneIcon /></span>
      <div><small>{copy.routeFlight}</small><strong>HY 335</strong></div>
      <span className="route-status">08:25</span>
    </div>

    <div className="route-float route-float-hotel">
      <span className="mini-icon purple"><BedIcon /></span>
      <div><small>{copy.routeStay}</small><strong>4★</strong></div>
      <CheckIcon />
    </div>

    <div className="route-phone">
      <div className="route-phone-island" />
      <div className="route-phone-top"><span>9:41</span><span>● ● ●</span></div>
      <div className="route-phone-heading">
        <small>{copy.routeTrip}</small>
        <strong>{copy.routeDestinations}</strong>
        <span>{copy.routeReady}</span>
      </div>
      <div className="route-phone-flow">
        <div><span className="timeline-dot blue"><PlaneIcon /></span><div><small>{copy.routeFlight}</small><strong>08:25 — 13:10</strong></div></div>
        <div><span className="timeline-dot orange"><RouteIcon /></span><div><small>{copy.routeTransfer}</small><strong>{copy.privateTransfer}</strong></div></div>
        <div><span className="timeline-dot purple"><BedIcon /></span><div><small>{copy.routeStay}</small><strong>Check-in · 16:00</strong></div></div>
      </div>
    </div>
  </div>;
}

function TogetherVisual({ copy }: { copy: ShowcaseCopy }) {
  return <div className="together-visual" aria-hidden="true">
    <div className="people-orbit">
      <span className="person-bubble person-one"><PeopleIcon /></span>
      <span className="orbit-link" />
      <span className="person-bubble person-two"><PeopleIcon /></span>
    </div>
    <div className="together-panel">
      <div className="together-panel-top"><span>{copy.travelerTwo}</span><strong>{copy.optimal}</strong></div>
      <div className="value-lines"><span /><span /><span /></div>
      <div className="shared-pill"><CheckIcon />{copy.shared}</div>
    </div>
    <div className="solo-chip">{copy.travelerOne}</div>
  </div>;
}

function CareVisual({ copy }: { copy: ShowcaseCopy }) {
  return <div className="care-visual" aria-hidden="true">
    <div className="care-status"><span className="care-dot" />{copy.careOnline}</div>
    <div className="care-chat care-chat-a"><span className="care-avatar"><HeadsetIcon /></span><p>{copy.careMessageA}</p></div>
    <div className="care-chat care-chat-b"><span className="care-avatar"><MessageIcon /></span><p>{copy.careMessageB}</p></div>
    <div className="care-shield"><ShieldCheckIcon /></div>
  </div>;
}

function PackageVisual({ copy }: { copy: ShowcaseCopy }) {
  const icons = [PlaneIcon, BedIcon, RouteIcon, CalendarIcon, SparkIcon, HeadsetIcon];
  return <div className="package-visual" aria-hidden="true">
    <div className="package-core">
      <div className="package-core-mark"><SparkIcon /></div>
      <small>{copy.packageLabel}</small>
      <strong>{copy.onePrice}</strong>
      <div className="package-core-line" />
      <div className="package-core-footer"><span>iumrah</span><CheckIcon /></div>
    </div>
    <div className="service-cloud">
      {copy.services.map((service, index) => {
        const Icon = icons[index];
        return <div className={`service-chip service-chip-${index + 1}`} key={service}><span><Icon /></span>{service}</div>;
      })}
    </div>
  </div>;
}

export function HomePage({ lang, text }: { lang: Language; text: Copy }) {
  const showcase = showcaseCopy[lang];
  const mission = missionTeaserCopy[lang];

  return <main className="home-page">
    <section className="home-hero">
      <div className="hero-ambient" aria-hidden="true" />
      <div className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">{text.eyebrow}</p>
          <h1>{text.titleA}<br/><span>{text.titleB}</span></h1>
          <p>{text.subtitle}</p>
          <div className="hero-actions">
            <a className="hero-primary" href="#build">{text.navBuild}<ArrowRightIcon /></a>
            <a className="hero-secondary" href="#how">{text.navHow}</a>
          </div>
        </div>
        <div className="generator-stage">
          <Generator lang={lang} text={text} />
        </div>
      </div>
    </section>

    <section id="how" className="home-story">
      <header className="home-story-intro">
        <p className="eyebrow">{showcase.eyebrow}</p>
        <h2>{showcase.titleA}<br/><span>{showcase.titleB}</span></h2>
        <p>{showcase.intro}</p>
      </header>

      <div className="home-story-grid">
        <article className="story-card story-card-route story-card-wide">
          <div className="story-card-copy">
            <p className="story-kicker">{showcase.routeKicker}</p>
            <h3>{showcase.routeTitle}</h3>
            <p>{showcase.routeText}</p>
          </div>
          <RouteVisual copy={showcase} />
        </article>

        <article className="story-card story-card-together">
          <div className="story-card-copy">
            <p className="story-kicker">{showcase.togetherKicker}</p>
            <h3>{showcase.togetherTitle}</h3>
            <p>{showcase.togetherText}</p>
          </div>
          <TogetherVisual copy={showcase} />
        </article>

        <article className="story-card story-card-care story-card-dark">
          <div className="story-card-copy">
            <p className="story-kicker">{showcase.careKicker}</p>
            <h3>{showcase.careTitle}</h3>
            <p>{showcase.careText}</p>
          </div>
          <CareVisual copy={showcase} />
        </article>

        <article className="story-card story-card-package story-card-wide">
          <div className="story-card-copy">
            <p className="story-kicker">{showcase.allKicker}</p>
            <h3>{showcase.allTitle}</h3>
            <p>{showcase.allText}</p>
            <a className="story-cta" href="#build">{showcase.cta}<ArrowRightIcon /></a>
          </div>
          <PackageVisual copy={showcase} />
        </article>
      </div>
    </section>

    <section className="home-mission-feature">
      <article className="mission-feature-card">
        <div className="mission-feature-copy">
          <p className="eyebrow">{mission.eyebrow}</p>
          <h2>{mission.title}</h2>
          <p>{mission.text}</p>
          <div className="mission-feature-points">
            {mission.points.map((point) => (
              <span key={point}>{point}</span>
            ))}
          </div>
          <a className="mission-feature-link" href={`/${lang}/project`}>
            {mission.cta}
            <ArrowRightIcon />
          </a>
        </div>
        <div className="mission-feature-visual" aria-hidden="true">
          <div className="mission-visual-glow mission-visual-glow-a" />
          <div className="mission-visual-glow mission-visual-glow-b" />
          <div className="mission-visual-frame">
            <span className="mission-visual-kicker">iumrah Project</span>
            <strong>Born in Makkah</strong>
            <small>Independent Umrah</small>
          </div>
        </div>
      </article>
    </section>

    <footer><img src="/iumrah-logo-wide.png" alt="iumrah Project" /><span>iumrah.app</span></footer>
  </main>;
}
