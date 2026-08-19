"use client";

import type { GuideMeetingPoint, Language } from "@/lib/domain";
import { BedIcon, PinIcon, PlaneIcon, SparkIcon } from "@/components/Icons";

type TimelineInput = {
  startDate: string;
  endDate: string;
  route: { outboundDestination: string; returnOrigin: string };
  stay: {
    makkahCheckIn: string;
    makkahCheckOut: string;
    makkahNights: number;
    madinahCheckIn: string | null;
    madinahCheckOut: string | null;
    madinahNights: number;
  };
  customization: {
    accompaniment: boolean;
    guideMeetingPoint: GuideMeetingPoint;
    ziyaratMakkah: boolean;
    ziyaratMadinah: boolean;
  };
};

type EventKind = "flight" | "stay" | "umrah" | "ziyarat" | "transfer";
type TimelineEvent = { date: string; title: string; text: string; kind: EventKind; order: number };

const copy = {
  ru: {
    title: "План поездки по дням",
    subtitle: "Предварительный маршрут собран по вашим датам и выбранным сервисам.",
    arriveJeddah: "Прилёт в Джидду",
    arriveMadinah: "Прилёт в Медину",
    arrivalText: "Встреча в аэропорту и начало сопровождения по маршруту.",
    makkahStay: "Заселение в Мекке",
    madinahStay: "Заселение в Медине",
    makkahStayText: "Трансфер до отеля и размещение.",
    madinahStayText: "Переезд и размещение в отеле Медины.",
    umrah: "Совершение Умры",
    umrahGuided: "Умра с сопровождением",
    umrahText: "Время для Умры по подготовленному маршруту iumrah.",
    ziyaratMakkah: "Зиярат в Мекке",
    ziyaratMadinah: "Зиярат в Медине",
    ziyaratText: "Программа посещения значимых мест по маршруту.",
    transferMadinah: "Переезд в Медину",
    transferMakkah: "Переезд в Мекку",
    transferText: "Организованный межгородской трансфер и заселение.",
    departure: "Вылет домой",
    departureText: "Выселение, трансфер в аэропорт и завершение поездки.",
  },
  uz: {
    title: "Safar rejasi",
    subtitle: "Dastlabki marshrut sanalar va tanlangan xizmatlar asosida tuzildi.",
    arriveJeddah: "Jiddaga yetib kelish", arriveMadinah: "Madinaga yetib kelish", arrivalText: "Aeroportda kutib olish va safar bo‘yicha hamrohlik boshlanishi.",
    makkahStay: "Makkada joylashish", madinahStay: "Madinada joylashish", makkahStayText: "Mehmonxonaga transfer va joylashish.", madinahStayText: "Madinaga o‘tish va mehmonxonaga joylashish.",
    umrah: "Umra ado etish", umrahGuided: "Hamrohlik bilan Umra", umrahText: "iumrah tayyorlagan yo‘nalish bo‘yicha Umra vaqti.",
    ziyaratMakkah: "Makkada ziyorat", ziyaratMadinah: "Madinada ziyorat", ziyaratText: "Yo‘nalish bo‘yicha muhim joylarni ziyorat qilish dasturi.",
    transferMadinah: "Madinaga o‘tish", transferMakkah: "Makkaga o‘tish", transferText: "Tashkil etilgan shaharlararo transfer va joylashish.",
    departure: "Uyga qaytish", departureText: "Mehmonxonadan chiqish, aeroportga transfer va safar yakuni.",
  },
  "uz-cyrl": {
    title: "Сафар режаси",
    subtitle: "Дастлабки маршрут саналар ва танланган хизматлар асосида тузилди.",
    arriveJeddah: "Жиддага етиб келиш", arriveMadinah: "Мадинага етиб келиш", arrivalText: "Аэропортда кутиб олиш ва сафар бўйича ҳамроҳлик бошланиши.",
    makkahStay: "Маккада жойлашиш", madinahStay: "Мадинада жойлашиш", makkahStayText: "Меҳмонхонага трансфер ва жойлашиш.", madinahStayText: "Мадинага ўтиш ва меҳмонхонага жойлашиш.",
    umrah: "Умра адо этиш", umrahGuided: "Ҳамроҳлик билан Умра", umrahText: "iumrah тайёрлаган йўналиш бўйича Умра вақти.",
    ziyaratMakkah: "Маккада зиёрат", ziyaratMadinah: "Мадинада зиёрат", ziyaratText: "Йўналиш бўйича муҳим жойларни зиёрат қилиш дастури.",
    transferMadinah: "Мадинага ўтиш", transferMakkah: "Маккага ўтиш", transferText: "Ташкил этилган шаҳарлараро трансфер ва жойлашиш.",
    departure: "Уйга қайтиш", departureText: "Меҳмонхонадан чиқиш, аэропортга трансфер ва сафар якуни.",
  },
  en: {
    title: "Journey by day",
    subtitle: "A preliminary itinerary based on your dates and selected services.",
    arriveJeddah: "Arrive in Jeddah", arriveMadinah: "Arrive in Madinah", arrivalText: "Airport meeting and the start of your assisted journey.",
    makkahStay: "Check in in Makkah", madinahStay: "Check in in Madinah", makkahStayText: "Transfer to the hotel and check-in.", madinahStayText: "Transfer and check-in at your Madinah hotel.",
    umrah: "Perform Umrah", umrahGuided: "Umrah with accompaniment", umrahText: "Dedicated Umrah time following your iumrah itinerary.",
    ziyaratMakkah: "Makkah Ziyarat", ziyaratMadinah: "Madinah Ziyarat", ziyaratText: "A programme of meaningful places along your route.",
    transferMadinah: "Transfer to Madinah", transferMakkah: "Transfer to Makkah", transferText: "Organised intercity transfer and hotel check-in.",
    departure: "Fly home", departureText: "Check-out, airport transfer and journey completion.",
  },
} as const;

function addDays(iso: string, days: number) {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
function localeFor(lang: Language) { return lang === "uz-cyrl" ? "uz-Cyrl-UZ" : lang === "uz" ? "uz-Latn-UZ" : lang; }
function formatDate(iso: string, lang: Language) {
  return new Intl.DateTimeFormat(localeFor(lang), { day: "numeric", month: "short", weekday: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}

function buildEvents(input: TimelineInput, lang: Language): TimelineEvent[] {
  const t = copy[lang];
  const events: TimelineEvent[] = [];
  const jeddahFirst = input.route.outboundDestination === "JED";

  events.push({
    date: input.startDate,
    title: jeddahFirst ? t.arriveJeddah : t.arriveMadinah,
    text: t.arrivalText,
    kind: "flight",
    order: 0,
  });

  if (jeddahFirst) {
    events.push({ date: input.stay.makkahCheckIn, title: t.makkahStay, text: t.makkahStayText, kind: "stay", order: 1 });
    events.push({ date: addDays(input.stay.makkahCheckIn, 1), title: input.customization.accompaniment ? t.umrahGuided : t.umrah, text: t.umrahText, kind: "umrah", order: 2 });
    if (input.customization.ziyaratMakkah && input.stay.makkahNights >= 3) {
      events.push({ date: addDays(input.stay.makkahCheckIn, 2), title: t.ziyaratMakkah, text: t.ziyaratText, kind: "ziyarat", order: 3 });
    }
    if (input.stay.madinahCheckIn) {
      events.push({ date: input.stay.madinahCheckIn, title: t.transferMadinah, text: t.transferText, kind: "transfer", order: 4 });
      if (input.customization.ziyaratMadinah && input.stay.madinahNights >= 2) {
        events.push({ date: addDays(input.stay.madinahCheckIn, 1), title: t.ziyaratMadinah, text: t.ziyaratText, kind: "ziyarat", order: 5 });
      }
    }
  } else {
    if (input.stay.madinahCheckIn) {
      events.push({ date: input.stay.madinahCheckIn, title: t.madinahStay, text: t.madinahStayText, kind: "stay", order: 1 });
      if (input.customization.ziyaratMadinah && input.stay.madinahNights >= 2) {
        events.push({ date: addDays(input.stay.madinahCheckIn, 1), title: t.ziyaratMadinah, text: t.ziyaratText, kind: "ziyarat", order: 2 });
      }
    }
    events.push({ date: input.stay.makkahCheckIn, title: t.transferMakkah, text: t.transferText, kind: "transfer", order: 3 });
    events.push({ date: addDays(input.stay.makkahCheckIn, 1), title: input.customization.accompaniment ? t.umrahGuided : t.umrah, text: t.umrahText, kind: "umrah", order: 4 });
    if (input.customization.ziyaratMakkah && input.stay.makkahNights >= 3) {
      events.push({ date: addDays(input.stay.makkahCheckIn, 2), title: t.ziyaratMakkah, text: t.ziyaratText, kind: "ziyarat", order: 5 });
    }
  }

  events.push({ date: input.endDate, title: t.departure, text: t.departureText, kind: "flight", order: 99 });
  return events.sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order);
}

function EventIcon({ kind }: { kind: EventKind }) {
  if (kind === "flight") return <PlaneIcon />;
  if (kind === "stay") return <BedIcon />;
  if (kind === "umrah") return <SparkIcon />;
  return <PinIcon />;
}

export function JourneyItinerary({ lang, input, compact = false }: { lang: Language; input: TimelineInput; compact?: boolean }) {
  const t = copy[lang];
  const events = buildEvents(input, lang);
  return <section className={`journey-itinerary${compact ? " compact" : ""}`}>
    <div className="journey-itinerary-head"><div><h3>{t.title}</h3><p>{t.subtitle}</p></div></div>
    <div className="journey-itinerary-list">
      {events.map((event, index) => <article key={`${event.date}-${event.order}-${event.title}`} className="journey-itinerary-row">
        <div className={`journey-itinerary-icon ${event.kind}`}><EventIcon kind={event.kind} /></div>
        {index < events.length - 1 ? <span className="journey-itinerary-line" /> : null}
        <div><small>{formatDate(event.date, lang)}</small><strong>{event.title}</strong><p>{event.text}</p></div>
      </article>)}
    </div>
  </section>;
}
