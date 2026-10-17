/** Explicit Uzbek months: ICU builds without Uzbek CLDR month data otherwise show `M10`. */
const MONTHS = {
  uz: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"],
  "uz-Cyrl": ["январ", "феврал", "март", "апрел", "май", "июн", "июл", "август", "сентябр", "октабр", "ноябр", "декабр"],
} as const;

export function localizedDate(value: string | Date, locale: string, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) {
  const date = value instanceof Date ? value : new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value);
  if (Number.isNaN(date.getTime())) return String(value);
  const lang = locale.toLowerCase().includes("cyrl") ? "uz-Cyrl" : locale.toLowerCase().startsWith("uz") ? "uz" : null;
  if (!lang || !options.month) return new Intl.DateTimeFormat(locale, options).format(date);
  const month = MONTHS[lang][date.getMonth()];
  const formattedMonth = options.month === "numeric" ? String(date.getMonth() + 1)
    : options.month === "2-digit" ? String(date.getMonth() + 1).padStart(2, "0")
    : options.month === "short" ? month.slice(0, 3) : month;
  const day = options.day ? String(date.getDate()).padStart(options.day === "2-digit" ? 2 : 1, "0") : "";
  const year = options.year ? String(date.getFullYear()) : "";
  const datePart = [day, formattedMonth, year].filter(Boolean).join(" ");
  if (!options.hour && !options.minute) return datePart;
  const time = new Intl.DateTimeFormat("en-GB", { hour: options.hour ?? "2-digit", minute: options.minute ?? "2-digit", hour12: false }).format(date);
  return `${datePart}, ${time}`;
}

export function countWord(number: number, locale: string, words: { ru: [string, string, string]; en: string; uz: string; cyrl: string }) {
  if (locale.toLowerCase().startsWith("ru")) {
    const mod100 = Math.abs(number) % 100, mod10 = Math.abs(number) % 10;
    return words.ru[mod100 >= 11 && mod100 <= 14 ? 2 : mod10 === 1 ? 0 : mod10 >= 2 && mod10 <= 4 ? 1 : 2];
  }
  if (locale.toLowerCase().includes("cyrl")) return words.cyrl;
  if (locale.toLowerCase().startsWith("uz")) return words.uz;
  return words.en;
}
export const daysWord = (count: number, locale: string) => countWord(count, locale, { ru: ["день", "дня", "дней"], en: count === 1 ? "day" : "days", uz: "kun", cyrl: "кун" });
export const nightsWord = (count: number, locale: string) => countWord(count, locale, { ru: ["ночь", "ночи", "ночей"], en: count === 1 ? "night" : "nights", uz: "tun", cyrl: "тун" });
