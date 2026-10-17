import type { LegacySiteLocale } from "@/lib/site-i18n";
import type { HelpCategory } from "./help-content";

type HelpUI = {
  eyebrow: string;
  title: string;
  introduction: string;
  search: string;
  searchLabel: string;
  all: string;
  categories: Record<HelpCategory, string>;
  resultCount: (count: number) => string;
  noResults: string;
  noResultsHint: string;
  back: string;
  updated: string;
  shortAnswer: string;
  nextSteps: string;
  contactTitle: string;
  contactBody: string;
  call: string;
  telegram: string;
  support: string;
  booking: string;
  refund: string;
  terms: string;
  moreArticles: string;
  moreIntro: string;
};

export const helpUI: Record<LegacySiteLocale, HelpUI> = {
  ru: {
    eyebrow: "IUMRAH · ЦЕНТР ПОМОЩИ",
    title: "Помощь на каждом этапе Умры",
    introduction: "Ответы о выборе пакета, оплате, документах и поездке. Если ситуация отличается от инструкции, свяжитесь с iumrah Care.",
    search: "Найти ответ: оплата, виза, отель…", searchLabel: "Поиск по инструкциям", all: "Все темы",
    categories: { planning: "Выбор поездки", booking: "Бронирование и оплата", documents: "Документы", changes: "Изменения и возвраты", trip: "Во время поездки" },
    resultCount: (count) => `Статей: ${count}`, noResults: "По вашему запросу ничего не найдено", noResultsHint: "Измените поисковый запрос или обратитесь в Care.",
    back: "Все инструкции", updated: "Обновлено 17 октября 2026", shortAnswer: "Короткий ответ", nextSteps: "Что делать", contactTitle: "Нужна помощь человека?", contactBody: "Перед обращением подготовьте номер бронирования, если он уже есть. Не отправляйте одноразовые коды и данные карты в чат.", call: "Позвонить", telegram: "Написать в Telegram", support: "Открыть Care", booking: "Мои бронирования", refund: "Правила возврата", terms: "Условия использования", moreArticles: "Другие инструкции", moreIntro: "Посмотрите ответы по связанным вопросам.",
  },
  en: {
    eyebrow: "IUMRAH · HELP CENTER",
    title: "Help for every stage of Umrah",
    introduction: "Clear guidance on packages, payment, travel documents and your trip. For a situation not covered here, contact iumrah Care.",
    search: "Search: payment, visa, hotel…", searchLabel: "Search help articles", all: "All topics",
    categories: { planning: "Planning your trip", booking: "Booking & payment", documents: "Documents", changes: "Changes & refunds", trip: "During your trip" },
    resultCount: (count) => `Articles: ${count}`, noResults: "No articles match your search", noResultsHint: "Try another phrase or contact Care.",
    back: "All articles", updated: "Updated 17 October 2026", shortAnswer: "Quick answer", nextSteps: "What to do", contactTitle: "Need help from a person?", contactBody: "Have your booking number ready if you have one. Never share one-time codes or card details in a chat.", call: "Call support", telegram: "Message on Telegram", support: "Open Care", booking: "My bookings", refund: "Refund policy", terms: "Terms of use", moreArticles: "Related articles", moreIntro: "Answers to other common questions.",
  },
  uz: {
    eyebrow: "IUMRAH · YORDAM MARKAZI",
    title: "Umraning har bosqichida yordam",
    introduction: "Paket tanlash, to‘lov, hujjatlar va safar bo‘yicha javoblar. Vaziyatingiz bu yerda ko‘rsatilmagan bo‘lsa, iumrah Care ga murojaat qiling.",
    search: "Izlash: to‘lov, viza, mehmonxona…", searchLabel: "Ko‘rsatmalar ichidan izlash", all: "Barcha mavzular",
    categories: { planning: "Safarni tanlash", booking: "Bron va to‘lov", documents: "Hujjatlar", changes: "O‘zgartirish va qaytarish", trip: "Safar davomida" },
    resultCount: (count) => `Maqolalar: ${count}`, noResults: "So‘rovingiz bo‘yicha maqola topilmadi", noResultsHint: "Boshqa so‘z bilan izlang yoki Care ga yozing.",
    back: "Barcha ko‘rsatmalar", updated: "2026-yil 17-oktabrda yangilangan", shortAnswer: "Qisqa javob", nextSteps: "Nima qilish kerak", contactTitle: "Mutaxassis yordami kerakmi?", contactBody: "Broningiz bo‘lsa, raqamini tayyorlang. Bir martalik kod yoki karta ma’lumotlarini chatda yubormang.", call: "Qo‘ng‘iroq", telegram: "Telegram orqali yozish", support: "Care xizmatini ochish", booking: "Bronlarim", refund: "Qaytarish siyosati", terms: "Foydalanish shartlari", moreArticles: "Boshqa ko‘rsatmalar", moreIntro: "Boshqa savollarga javoblarni ko‘ring.",
  },
  "uz-Cyrl": {
    eyebrow: "IUMRAH · ЁРДАМ МАРКАЗИ",
    title: "Умранинг ҳар босқичида ёрдам",
    introduction: "Пакет танлаш, тўлов, ҳужжатлар ва сафар бўйича жавоблар. Вазиятингиз бу ерда кўрсатилмаган бўлса, iumrah Care га мурожаат қилинг.",
    search: "Излаш: тўлов, виза, меҳмонхона…", searchLabel: "Кўрсатмалар ичидан излаш", all: "Барча мавзулар",
    categories: { planning: "Сафарни танлаш", booking: "Брон ва тўлов", documents: "Ҳужжатлар", changes: "Ўзгартириш ва қайтариш", trip: "Сафар давомида" },
    resultCount: (count) => `Мақолалар: ${count}`, noResults: "Сўровингиз бўйича мақола топилмади", noResultsHint: "Бошқа сўз билан изланг ёки Care га ёзинг.",
    back: "Барча кўрсатмалар", updated: "2026-йил 17-октабрда янгиланган", shortAnswer: "Қисқа жавоб", nextSteps: "Нима қилиш керак", contactTitle: "Мутахассис ёрдами керакми?", contactBody: "Бронингиз бўлса, рақамини тайёрланг. Бир марталик код ёки карта маълумотларини чатда юборманг.", call: "Қўнғироқ", telegram: "Telegram орқали ёзиш", support: "Care хизматини очиш", booking: "Бронларим", refund: "Қайтариш сиёсати", terms: "Фойдаланиш шартлари", moreArticles: "Бошқа кўрсатмалар", moreIntro: "Бошқа саволларга жавобларни кўринг.",
  },
};
