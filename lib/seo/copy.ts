import trWeb from "@/data/web-tr-overrides.json";
import idWeb from "@/data/web-id-overrides.json";
import msWeb from "@/data/web-ms-overrides.json";
import type { SeoDescriptor, SeoLocale } from "./catalog";

export const SEO_COPY = {
  ru: { all: "Умра: готовые пакеты", from: "Умра из", via: "через", month: "Вылеты:", hotel: "Умра с проживанием в", city: "Умра с отелями в", makkah: "Мекке", madinah: "Медине", jed: "Джидду", med: "Медину", intro: "Выберите готовую поездку: перелёт туда и обратно, выбранные отели и услуги по составу пакета. Авиабилеты доступны только внутри пакета.", empty: "Сейчас подходящих пакетов нет. Посмотрите другие направления или обратитесь в поддержку для подбора поездки.", count: "Доступные пакеты", updated: "Расчёт обновлён", notice: "Стоимость указана для состава путешественников в карточке. Наличие и итоговые условия подтверждаются при бронировании. Состав включённых услуг смотрите в выбранном пакете.", browse: "Все направления", support: "Подобрать поездку", related: "Другие варианты умры", languages: "Язык страницы", previous: "Назад", next: "Далее", page: "Страница", dates: "Даты вылета", hotels: "Отели", origins: "Города вылета", routes: "Маршруты", months: "Месяцы поездки", cities: "Города проживания", faq: "Перед бронированием", question: "Можно купить только авиабилет?", answer: "Перелёт входит в пакет умры. Откройте понравившуюся поездку, проверьте отели, даты, услуги и продолжите бронирование.", window: "Предложения с вылетом на ближайшие два месяца обновляются по данным серверного каталога." },
  uz: { all: "Umra: tayyor paketlar", from: "Umra — jo‘nash shahri:", via: "orqali", month: "Jo‘nash oyi:", hotel: "Umra — mehmonxona:", city: "Umra — mehmonxonalar:", makkah: "Makka", madinah: "Madina", jed: "Jidda", med: "Madina", intro: "Tayyor safarni tanlang: borish va qaytish parvozlari, tanlangan mehmonxonalar va paket tarkibidagi xizmatlar. Aviachiptalar faqat paket ichida mavjud.", empty: "Hozir mos paketlar yo‘q. Boshqa yo‘nalishlarni ko‘ring yoki safar tanlash uchun yordam xizmatiga murojaat qiling.", count: "Mavjud paketlar", updated: "Hisob yangilangan", notice: "Narx kartadagi sayohatchilar tarkibi uchun ko‘rsatilgan. Mavjudlik va yakuniy shartlar bron qilishda tasdiqlanadi. Kiritilgan xizmatlarni tanlangan paketda tekshiring.", browse: "Barcha yo‘nalishlar", support: "Safar tanlash", related: "Umraning boshqa variantlari", languages: "Sahifa tili", previous: "Orqaga", next: "Keyingi", page: "Sahifa", dates: "Jo‘nash sanalari", hotels: "Mehmonxonalar", origins: "Jo‘nash shaharlari", routes: "Yo‘nalishlar", months: "Safar oylari", cities: "Yashash shaharlari", faq: "Bron qilishdan oldin", question: "Faqat aviachipta sotib olish mumkinmi?", answer: "Parvoz umra paketiga kiradi. Tanlangan safarni oching, mehmonxonalar, sanalar va xizmatlarni tekshiring, so‘ng bron qilishni davom ettiring.", window: "Yaqin ikki oyda jo‘naydigan takliflar server katalogi asosida yangilanadi." },
  en: { all: "Umrah packages", from: "Umrah from", via: "via", month: "Departures:", hotel: "Umrah staying at", city: "Umrah with hotels in", makkah: "Makkah", madinah: "Madinah", jed: "Jeddah", med: "Madinah", intro: "Choose a complete trip with outbound and return flights, selected hotels and the services listed in your package. Flights are available only as part of a package.", empty: "No matching packages are currently available. Explore other destinations or contact support to plan your trip.", count: "Available packages", updated: "Quote updated", notice: "Prices apply to the traveler group shown on the card. Availability and final terms are confirmed during booking. Check the selected package for included services.", browse: "All destinations", support: "Plan a trip", related: "More Umrah options", languages: "Page language", previous: "Previous", next: "Next", page: "Page", dates: "Departure dates", hotels: "Hotels", origins: "Departure cities", routes: "Routes", months: "Travel months", cities: "Stay cities", faq: "Before booking", question: "Can I buy a flight separately?", answer: "Flights are included in an Umrah package. Open a trip, check its hotels, dates and services, then continue to booking.", window: "Departures over the next two months are updated from the server package catalog." },
  "uz-Cyrl": { all: "Умра: тайёр пакетлар", from: "Умра — жўнаш шаҳри:", via: "орқали", month: "Жўнаш ойи:", hotel: "Умра — меҳмонхона:", city: "Умра — меҳмонхоналар:", makkah: "Макка", madinah: "Мадина", jed: "Жидда", med: "Мадина", intro: "Тайёр сафарни танланг: бориш ва қайтиш парвозлари, танланган меҳмонхоналар ва пакет таркибидаги хизматлар. Авиачипталар фақат пакет ичида мавжуд.", empty: "Ҳозир мос пакетлар йўқ. Бошқа йўналишларни кўринг ёки сафар танлаш учун ёрдам хизматига мурожаат қилинг.", count: "Мавжуд пакетлар", updated: "Ҳисоб янгиланган", notice: "Нарх картадаги саёҳатчилар таркиби учун кўрсатилган. Мавжудлик ва якуний шартлар брон қилишда тасдиқланади. Киритилган хизматларни танланган пакетда текширинг.", browse: "Барча йўналишлар", support: "Сафар танлаш", related: "Умранинг бошқа вариантлари", languages: "Саҳифа тили", previous: "Орқага", next: "Кейинги", page: "Саҳифа", dates: "Жўнаш саналари", hotels: "Меҳмонхоналар", origins: "Жўнаш шаҳарлари", routes: "Йўналишлар", months: "Сафар ойлари", cities: "Яшаш шаҳарлари", faq: "Брон қилишдан олдин", question: "Фақат авиачипта сотиб олиш мумкинми?", answer: "Парвоз умра пакетига киради. Танланган сафарни очинг, меҳмонхоналар, саналар ва хизматларни текширинг, сўнг брон қилишни давом эттиринг.", window: "Яқин икки ойда жўнайдиган таклифлар сервер каталоги асосида янгиланади." },
  tr: trWeb.seo,
  id: idWeb.seo,
  ms: msWeb.seo,
} satisfies Record<SeoLocale, Record<string, string>>;

const CITY_NAMES: Record<string, [string, string, string, string]> = {
  TAS: ["Ташкента", "Toshkent", "Tashkent", "Тошкент"], SKD: ["Самарканда", "Samarqand", "Samarkand", "Самарқанд"],
  FEG: ["Ферганы", "Farg‘ona", "Fergana", "Фарғона"], NMA: ["Намангана", "Namangan", "Namangan", "Наманган"],
  UGC: ["Ургенча", "Urganch", "Urgench", "Урганч"], BHK: ["Бухары", "Buxoro", "Bukhara", "Бухоро"],
  NCU: ["Нукуса", "Nukus", "Nukus", "Нукус"], TMJ: ["Термеза", "Termiz", "Termez", "Термиз"],
  KSQ: ["Карши", "Qarshi", "Karshi", "Қарши"], AZN: ["Андижана", "Andijon", "Andijan", "Андижон"],
};
export function seoTitle(page: SeoDescriptor, locale: SeoLocale) {
  const c = SEO_COPY[locale];
  const index = { ru: 0, uz: 1, en: 2, "uz-Cyrl": 3, tr: 2, id: 2, ms: 2 }[locale];
  const origin = CITY_NAMES[page.origin ?? ""]?.[index] ?? page.originCity ?? page.origin;
  const from = locale === "tr" ? `${origin} çıkışlı Umre` : `${c.from} ${origin}`;
  if (page.kind === "origin") return from;
  if (page.kind === "route") {
    const destination = page.destination === "MED" ? c.med : c.jed;
    if (locale === "tr") return `${origin} çıkışlı ${destination} varışlı Umre`;
    return locale.startsWith("uz") ? `${from} — ${destination} ${c.via}` : `${from} ${c.via} ${destination}`;
  }
  if (page.kind === "month") return `${from} — ${c.month} ${new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${page.month}-01T00:00:00Z`))}`;
  if (page.kind === "hotel") return `${c.hotel} ${page.hotelName}`;
  if (page.kind === "city") return `${c.city} ${page.city === "makkah" ? c.makkah : c.madinah}`;
  return c.all;
}
