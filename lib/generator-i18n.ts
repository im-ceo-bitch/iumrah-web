/**
 * Localized copy for the web-only Umrah generator. IDs, dates, quote inputs,
 * booking payloads and pricing calculations are deliberately NOT localized.
 * Keeping translations out of package-engine data avoids accidental mutations.
 */
import type { SiteLocale } from "./site-i18n";
import en from "@/data/generator-en.json";
import tr from "@/data/generator-tr.json";
import id from "@/data/generator-id.json";
import ms from "@/data/generator-ms.json";
import uz from "@/data/generator-uz.json";
import uzCyrl from "@/data/generator-uz-cyrl.json";

// Generator catalogues contain exact display-copy phrases, not IDs or fares.
// English must never fall back to Russian on this Russian-source UI.
const COPY: Partial<Record<SiteLocale, Record<string, string>>> = { en, tr, id, ms, uz, "uz-Cyrl": uzCyrl };

const DYNAMIC_COPY: Record<string, Partial<Record<SiteLocale, string>>> = {
  "{0} звёзд": { tr: "{0} yıldız", id: "{0} bintang", ms: "{0} bintang" },
  "{0} рейтинг": { tr: "{0} puan", id: "peringkat {0}", ms: "penilaian {0}" },
  "Изменить отель · {0}": { tr: "Oteli değiştir · {0}", id: "Ganti hotel · {0}", ms: "Tukar hotel · {0}" },
  "Выбор · {0}": { tr: "Seçim · {0}", id: "Pilihan · {0}", ms: "Pilihan · {0}" },
  "Если ехать вдвоём, цена на человека сейчас ниже примерно на {0}%. Вместе двое экономят {1} по сравнению с двумя отдельными такими поездками.": {
    tr: "İki kişi birlikte seyahat ederse kişi başı fiyat yaklaşık %{0} daha düşüktür. Ayrı seyahatlere kıyasla toplam tasarruf: {1}.",
    id: "Jika bepergian berdua, harga per orang sekitar {0}% lebih rendah. Total penghematan dibanding dua perjalanan terpisah: {1}.",
    ms: "Jika dua orang melancong bersama, harga setiap orang lebih rendah sekitar {0}%. Jumlah penjimatan berbanding dua perjalanan berasingan: {1}."
  },
  "{0} / человек": { tr: "{0} / kişi", id: "{0} / orang", ms: "{0} / orang" },
  "Мекка · {0}×/день · Медина · {1}×/день": { tr: "Mekke · günde {0} öğün · Medine · günde {1} öğün", id: "Makkah · {0} kali/hari · Madinah · {1} kali/hari", ms: "Makkah · {0} kali/hari · Madinah · {1} kali/hari" },
  "Мекка · {0}×/день": { tr: "Mekke · günde {0} öğün", id: "Makkah · {0} kali/hari", ms: "Makkah · {0} kali/hari" },
  "+{0} к Вашему пакету": { tr: "Paketinize +{0}", id: "+{0} dari paket Anda", ms: "+{0} berbanding pakej anda" },
  "Экономия {0}": { tr: "Tasarruf {0}", id: "Hemat {0}", ms: "Jimat {0}" },
  "Мекка ↔ Медина · {0} · {1} бил.": { tr: "Mekke ↔ Medine · {0} · {1} bilet", id: "Makkah ↔ Madinah · {0} · {1} tiket", ms: "Makkah ↔ Madinah · {0} · {1} tiket" },
  "{0}м": { tr: "{0} dk.", id: "{0} mnt", ms: "{0} min" },
  "{0} перес.": { tr: "{0} aktarma", id: "{0} transit", ms: "{0} transit" },
};

/** Returns the same value if it is not copy (e.g. JSX, numbers or API objects). */
export function localizeGeneratorText<T>(value: T, locale: SiteLocale): T {
  if (typeof value !== "string") return value;
  const source = value as string;
  const text = source.trim();
  const translated = COPY[locale]?.[text];
  if (!translated) return value;
  // Keep whitespace belonging to interpolated JSX text next to adjacent nodes.
  return (source.slice(0, source.indexOf(text)) + translated + source.slice(source.indexOf(text) + text.length)) as T;
}

/** Translate a full interpolated phrase, preserving all runtime placeholders. */
export function localizeGeneratorTemplate(locale: SiteLocale, parts: TemplateStringsArray, ...values: unknown[]): string {
  const source = parts.reduce((acc, piece, index) => index === 0 ? piece : `${acc}{${index - 1}}${piece}`, "");
  const template = DYNAMIC_COPY[source]?.[locale] ?? COPY[locale]?.[source];
  if (template) return template.replace(/\{(\d+)\}/g, (_, number: string) => String(values[Number(number)] ?? ""));
  return parts.reduce((acc, piece, index) => index === 0 ? piece : `${acc}${String(values[index - 1] ?? "")}${piece}`, "");
}

/** Tagged template factory keeps interpolation values separate from the translation key. */
export function generatorTemplate(locale: SiteLocale) {
  return (parts: TemplateStringsArray, ...values: unknown[]) => localizeGeneratorTemplate(locale, parts, ...values);
}

const DATE_LOCALES: Record<SiteLocale, string> = {
  ru: "ru-RU", en: "en-US", uz: "uz-Latn-UZ", "uz-Cyrl": "uz-Cyrl-UZ", tr: "tr-TR", id: "id-ID", ms: "ms-MY",
};
export function generatorDateLocale(locale: SiteLocale) { return DATE_LOCALES[locale]; }
