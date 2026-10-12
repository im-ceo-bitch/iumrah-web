"use client";

import { localizeCopy } from "@/lib/web-locale-bridge";
import Image from "next/image";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { LegacySiteLocale, SiteLocale } from "@/lib/site-i18n";
import styles from "./AboutPage.module.css";

type Principle = { icon: SymbolName; title: string; body: string };

type AboutCopy = {
  kicker: string;
  title: string;
  intro: string;
  metrics: string[];
  p1: string;
  p2: string;
  whyTitle: string;
  whyBody: string;
  principlesTitle: string;
  principles: Principle[];
  missionTitle: string;
  missionBody: string;
  promiseTitle: string;
  promiseBody: string;
};

const COPY: Record<LegacySiteLocale, AboutCopy> = {
  ru: {
    kicker: "ПРОЕКТ, РОЖДЁННЫЙ В МЕККЕ",
    title: "Почему Iumrah Project",
    intro: "Iumrah появилась не из идеи создать ещё один туристический сервис. Она появилась из опыта.",
    metrics: ["Рождён в Мекке", "> 1 года рядом с паломниками", "Проект ради пользы"],
    p1: "Проведя больше года в Мекке и находясь рядом с паломниками, мы снова и снова видели одну проблему: поездка, ради которой человек преодолевает тысячи километров, слишком часто становилась зависимой от большой группы, посредников и чужого расписания.",
    p2: "Мы захотели построить другой путь — чтобы человек мог совершить Умру самостоятельно, с семьёй или друзьями, но при этом не оставался один на один с организацией поездки.",
    whyTitle: "Почему Project",
    whyBody: "Потому что этот путь не должен однажды считаться законченным. С каждой поездкой, каждым вопросом и каждой новой потребностью паломника Iumrah должна становиться лучше.",
    principlesTitle: "На чём стоит Iumrah",
    principles: [
      { icon: "person", title: "Независимая Umrah", body: "Чтобы паломник мог пройти путь без группы, посредников и лишней путаницы." },
      { icon: "heart", title: "Семья и друзья", body: "Чтобы поездку можно было собрать для себя и близких, а не только под формат тургруппы." },
      { icon: "check", title: "Полный пакет", body: "Маршрут, рейсы, отель, трансфер и сервисы должны соединяться в один понятный путь." },
      { icon: "sparkles", title: "Забота, а не шум", body: "Технология не должна отвлекать от поклонения — она должна спокойно помогать до, во время и после Umrah." },
    ],
    missionTitle: "Наша задача",
    missionBody: "Не заставлять паломника разбираться в системе. Система должна разбираться в его поездке.",
    promiseTitle: "Что такое Iumrah сегодня",
    promiseBody: "Это не просто идея и не просто контент о паломничестве. Iumrah — реальный продукт и платформа, созданные, чтобы сделать путь к Umrah чище, понятнее и достойнее для гостя Аллаха.",
  },
  en: {
    kicker: "BORN IN MAKKAH",
    title: "Why Iumrah Project",
    intro: "Iumrah did not begin as an idea for another travel service. It began with experience.",
    metrics: ["Born in Makkah", "> 1 year with pilgrims", "Built for benefit"],
    p1: "After spending more than a year in Makkah and staying close to pilgrims, we kept seeing the same problem: a journey people travel thousands of kilometres for too often depended on a large group, intermediaries and someone else’s schedule.",
    p2: "We wanted to build another path — one where a person can perform Umrah independently, with family or friends, without being left alone with the organisation of the journey.",
    whyTitle: "Why Project",
    whyBody: "Because this path should never be considered finished. With every trip, every question and every new pilgrim need, Iumrah should become better.",
    principlesTitle: "What Iumrah stands on",
    principles: [
      { icon: "person", title: "Independent Umrah", body: "So a pilgrim can complete the journey without a group, middlemen or unnecessary confusion." },
      { icon: "heart", title: "Family and friends", body: "So the trip can be assembled for you and your close ones, not only around a tour-group format." },
      { icon: "check", title: "Full package", body: "Route, flights, hotel, transfer and services should connect into one understandable journey." },
      { icon: "sparkles", title: "Care, not noise", body: "Technology should not distract from worship — it should calmly help before, during and after Umrah." },
    ],
    missionTitle: "Our task",
    missionBody: "Do not make the pilgrim understand the system. The system should understand the pilgrim’s trip.",
    promiseTitle: "What Iumrah is today",
    promiseBody: "This is not just an idea and not just content about pilgrimage. Iumrah is a real product and platform built to make the path to Umrah clearer, calmer and more dignified for the guest of Allah.",
  },
  uz: {
    kicker: "MAKKADA TUG‘ILGAN LOYIHA",
    title: "Nega Iumrah Project",
    intro: "Iumrah yana bir sayohat xizmatini yaratish g‘oyasidan boshlanmagan. U tajribadan tug‘ilgan.",
    metrics: ["Makkada tug‘ilgan", "> 1 yil ziyoratchilar bilan", "Foyda uchun loyiha"],
    p1: "Makkada bir yildan ortiq vaqt yashab, ziyoratchilar yonida bo‘lganimizda bir muammoni qayta-qayta ko‘rdik: odam minglab kilometr bosib keladigan safar ko‘pincha katta guruh, vositachilar va boshqalarning jadvaliga bog‘lanib qolardi.",
    p2: "Biz boshqa yo‘lni qurishni istadik — inson Umrani mustaqil, oilasi yoki do‘stlari bilan ado eta olsin, lekin safarni tashkil qilishda yolg‘iz qolmasin.",
    whyTitle: "Nega Project",
    whyBody: "Chunki bu yo‘l bir kun tugallangan deb hisoblanmasligi kerak. Har bir safar, har bir savol va ziyoratchining har bir yangi ehtiyoji bilan Iumrah yaxshilanib borishi kerak.",
    principlesTitle: "Iumrah nimaga tayanadi",
    principles: [
      { icon: "person", title: "Mustaqil Umra", body: "Ziyoratchi guruhsiz, vositachilarsiz va ortiqcha chalkashliksiz yo‘lni bosib o‘tishi uchun." },
      { icon: "heart", title: "Oila va do‘stlar", body: "Safarni faqat tur-guruh uchun emas, o‘zingiz va yaqinlaringiz uchun ham yig‘ish mumkin bo‘lishi uchun." },
      { icon: "check", title: "To‘liq paket", body: "Yo‘nalish, parvoz, mehmonxona, transfer va xizmatlar bitta tushunarli safarga birlashishi kerak." },
      { icon: "sparkles", title: "Shovqin emas, g‘amxo‘rlik", body: "Texnologiya ibodatdan chalg‘itmasligi kerak — u Umradan oldin, davomida va keyin sokin yordam berishi kerak." },
    ],
    missionTitle: "Bizning vazifamiz",
    missionBody: "Ziyoratchini tizimni tushunishga majbur qilmaslik. Tizim uning safarini tushunishi kerak.",
    promiseTitle: "Iumrah bugun nima",
    promiseBody: "Bu shunchaki g‘oya ham, ziyorat haqidagi kontent ham emas. Iumrah — Alloh mehmoni uchun Umraga eltuvchi yo‘lni yanada toza, tushunarli va munosib qilish uchun yaratilgan haqiqiy mahsulot va platforma.",
  },
  "uz-Cyrl": {
    kicker: "МАККАДА ТУҒИЛГАН ЛОЙИҲА",
    title: "Нега Iumrah Project",
    intro: "Iumrah яна бир саёҳат хизматини яратиш ғоясидан бошланмаган. У тажрибадан туғилган.",
    metrics: ["Маккада туғилган", "> 1 йил зиёратчилар билан", "Фойда учун лойиҳа"],
    p1: "Маккада бир йилдан ортиқ вақт яшаб, зиёратчилар ёнида бўлганимизда бир муаммони қайта-қайта кўрдик: одам минглаб километр босиб келадиган сафар кўпинча катта гуруҳ, воситачилар ва бошқаларнинг жадвалига боғланиб қоларди.",
    p2: "Биз бошқа йўлни қуришни истадик — инсон Умрани мустақил, оиласи ёки дўстлари билан адо эта олсин, лекин сафарни ташкил қилишда ёлғиз қолмасин.",
    whyTitle: "Нега Project",
    whyBody: "Чунки бу йўл бир кун тугалланган деб ҳисобланмаслиги керак. Ҳар бир сафар, ҳар бир савол ва зиёратчининг ҳар бир янги эҳтиёжи билан Iumrah яхшиланиб бориши керак.",
    principlesTitle: "Iumrah нимага таянади",
    principles: [
      { icon: "person", title: "Мустақил Умра", body: "Зиёратчи гуруҳсиз, воситачиларсиз ва ортиқча чалкашликсиз йўлни босиб ўтиши учун." },
      { icon: "heart", title: "Оила ва дўстлар", body: "Сафарни фақат тур-гуруҳ учун эмас, ўзингиз ва яқинларингиз учун ҳам йиғиш мумкин бўлиши учун." },
      { icon: "check", title: "Тўлиқ пакет", body: "Йўналиш, парвоз, меҳмонхона, трансфер ва хизматлар битта тушунарли сафарга бирлашиши керак." },
      { icon: "sparkles", title: "Шовқин эмас, ғамхўрлик", body: "Технология ибодатдан чалғитмаслиги керак — у Умрадан олдин, давомида ва кейин сокин ёрдам бериши керак." },
    ],
    missionTitle: "Бизнинг вазифамиз",
    missionBody: "Зиёратчини тизимни тушунишга мажбур қилмаслик. Тизим унинг сафарини тушуниши керак.",
    promiseTitle: "Iumrah бугун нима",
    promiseBody: "Бу шунчаки ғоя ҳам, зиёрат ҳақидаги контент ҳам эмас. Iumrah — Аллоҳ меҳмони учун Умрага элтувчи йўлни янада тоза, тушунарли ва муносиб қилиш учун яратилган ҳақиқий маҳсулот ва платформа.",
  },
};

export function AboutPage() {
  const { locale } = useSiteLocale();
  const copy = localizeCopy(COPY, locale, "about");

  return (
    <div className={styles.page}>
      <main>
        <section className={styles.hero}>
          <Image src="/iumrah/about/born-in-makkah.jpeg" alt="Iumrah Project, Makkah" fill priority sizes="100vw" className={styles.heroImage} />
          <div className={styles.heroShade} />
          <div className={styles.heroContent}>
            <span className={styles.kicker}>{copy.kicker}</span>
            <h1>{copy.title}</h1>
            <p>{copy.intro}</p>
            <div className={styles.metrics}>{copy.metrics.map((item) => <span key={item}>{item}</span>)}</div>
          </div>
        </section>

        <section className={styles.storySection}>
          <p className={styles.storyParagraph}>{copy.p1}</p>
          <p className={styles.storyParagraph}>{copy.p2}</p>

          <article className={styles.softCard}>
            <h2>{copy.whyTitle}</h2>
            <p>{copy.whyBody}</p>
          </article>

          <div className={styles.worldImage}>
            <Image src="/iumrah/about/project-world.jpeg" alt="Iumrah Project worldwide" fill sizes="(max-width: 760px) 100vw, 920px" className={styles.coverImage} />
          </div>

          <div className={styles.principles}>
            <h2>{copy.principlesTitle}</h2>
            <div className={styles.principleGrid}>
              {copy.principles.map((item) => (
                <article key={item.title} className={styles.principleCard}>
                  <span className={styles.principleIcon}><Symbol name={item.icon} size={19} /></span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>

          <article className={styles.missionCard}>
            <span>{copy.missionTitle}</span>
            <h2>{copy.missionBody}</h2>
          </article>

          <article className={styles.softCard}>
            <h2>{copy.promiseTitle}</h2>
            <p>{copy.promiseBody}</p>
          </article>
        </section>
      </main>
    </div>
  );
}
