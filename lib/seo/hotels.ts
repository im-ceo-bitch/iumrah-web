import { backendFetch } from "@/lib/backend-server";
import trWeb from "@/data/web-tr-overrides.json";
import idWeb from "@/data/web-id-overrides.json";
import msWeb from "@/data/web-ms-overrides.json";
import { cache } from "react";
import { getStorefrontDb } from "@/lib/storefront-cache";
import type { HotelSummary } from "@/lib/web-package";
import { type SeoLocale } from "./catalog";

type Db = NonNullable<ReturnType<typeof getStorefrontDb>>;

export type SeoHotel = {
  id: string;
  name: string;
  city: "Makkah" | "Madinah";
  stars: number | null;
  rating: number | null;
  reviewCount?: number | null;
  status?: string;
  coverImageURL?: string | null;
};
// Supplier city labels may vary. The route city is the authoritative normalized value.
export type SeoHotelInput = Omit<SeoHotel, "city"> & { city?: string | null };
export type SeoHotelRecord = { hotel: SeoHotel; updatedAt: string };
let schemaPromise: Promise<void> | null = null;

async function ensureSchema(db: Db) {
  if (!schemaPromise) schemaPromise = db.prepare(`CREATE TABLE IF NOT EXISTS seo_hotel_registry (
    hotel_id TEXT PRIMARY KEY,
    city TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL,
    last_seen TEXT NOT NULL
  )`).run().then(() => undefined).catch((error) => { schemaPromise = null; throw error; });
  await schemaPromise;
}

function isActive(status?: string) {
  return !status || !/^(inactive|deleted|archived|hidden|disabled|draft|unpublished|removed)$/i.test(status.trim());
}

/** Persist one authoritative city snapshot. Partial upstream responses never delete existing URLs. */
export async function syncSeoHotels(city: SeoHotel["city"], hotels: SeoHotelInput[], complete: boolean) {
  const db = getStorefrontDb();
  if (!db) return;
  await ensureSchema(db);
  const time = new Date().toISOString();
  const snapshot = new Map<string, SeoHotel>();
  for (const hotel of hotels) {
    if (!hotel?.id || hotel.id.length > 180 || !hotel.name?.trim()) continue;
    snapshot.set(hotel.id, { ...hotel, city });
  }
  const updates = [...snapshot.values()].map((hotel) => db.prepare(`INSERT INTO seo_hotel_registry
    (hotel_id, city, payload_json, active, updated_at, last_seen) VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(hotel_id) DO UPDATE SET
      city = excluded.city,
      payload_json = excluded.payload_json,
      active = excluded.active,
      updated_at = CASE WHEN seo_hotel_registry.payload_json <> excluded.payload_json
        OR seo_hotel_registry.active <> excluded.active
        OR seo_hotel_registry.city <> excluded.city
        THEN excluded.updated_at ELSE seo_hotel_registry.updated_at END,
      last_seen = excluded.last_seen`).bind(hotel.id, city, JSON.stringify(hotel), isActive(hotel.status) ? 1 : 0, time, time));
  for (let index = 0; index < updates.length; index += 80) await db.batch(updates.slice(index, index + 80));
  // Never treat a supplier failure or an empty response as confirmation that all hotels vanished.
  if (complete && snapshot.size > 0) await db.prepare(`UPDATE seo_hotel_registry SET active = 0, updated_at = ?
    WHERE city = ? AND last_seen <> ? AND active = 1`).bind(time, city, time).run();
}

export const loadSeoHotels = cache(async (): Promise<Map<string, SeoHotelRecord>> => {
  const db = getStorefrontDb();
  if (!db) throw new Error("SEO_DATABASE_UNAVAILABLE");
  await ensureSchema(db);
  const result = await db.prepare(`SELECT hotel_id, payload_json, updated_at FROM seo_hotel_registry WHERE active = 1 ORDER BY hotel_id`).all<{
    hotel_id: string; payload_json: string; updated_at: string;
  }>();
  const hotels = new Map<string, SeoHotelRecord>();
  for (const row of result.results) {
    const hotel = JSON.parse(row.payload_json) as SeoHotel;
    if (hotel?.id === row.hotel_id && hotel.name && isActive(hotel.status)) hotels.set(row.hotel_id, { hotel, updatedAt: row.updated_at });
  }
  return hotels;
});

export function seoImageUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch { return null; }
}
export function hotelToken(id: string): string { return Buffer.from(id, "utf8").toString("hex"); }
export function decodeHotelToken(token: string): string | null {
  if (!/^(?:[0-9a-fA-F]{2}){1,180}$/.test(token)) return null;
  const id = Buffer.from(token, "hex").toString("utf8");
  return hotelToken(id).toLowerCase() === token.toLowerCase() ? id : null;
}
export function hotelSeoPath(locale: SeoLocale, id?: string) {
  return `/${locale}/hotels${id ? `/${hotelToken(id)}` : ""}`;
}

export const HOTEL_COPY: Record<SeoLocale, {
  title: string; intro: string; makkah: string; madinah: string; hotelIn: string; back: string;
  compare: string; stars: string; rating: string; reviews: string; amenities: string; address: string;
  details: string; cta: string; note: string; language: string;
}> = {
  ru: { title: "Отели Мекки и Медины для умры", intro: "Изучите действующие отели Мекки и Медины в каталоге iumrah. Информация об объектах поступает из отельного каталога; доступность и стоимость проверяются при выборе поездки.", makkah: "Мекка", madinah: "Медина", hotelIn: "Отель в", back: "Все отели", compare: "Посмотреть готовые поездки", stars: "Категория", rating: "Оценка", reviews: "Отзывы", amenities: "Удобства", address: "Адрес", details: "Информация об отеле", cta: "Выбрать поездку", note: "Наличие номеров и окончательная стоимость подтверждаются при подборе и бронировании. Отель не считается забронированным после открытия страницы.", language: "Язык страницы" },
  en: { title: "Hotels in Makkah and Madinah for Umrah", intro: "Explore current Makkah and Madinah hotels in the iumrah catalog. Hotel information is sourced from the property catalog; availability and prices are checked when you plan your trip.", makkah: "Makkah", madinah: "Madinah", hotelIn: "Hotel in", back: "All hotels", compare: "Explore Umrah packages", stars: "Star category", rating: "Rating", reviews: "Reviews", amenities: "Amenities", address: "Address", details: "Hotel information", cta: "Plan your trip", note: "Room availability and final prices are confirmed when building and booking a trip. Visiting this page is not a reservation.", language: "Page language" },
  uz: { title: "Umra uchun Makka va Madina mehmonxonalari", intro: "iumrah katalogidagi Makka va Madinadagi mehmonxonalarni ko‘ring. Ma’lumotlar mehmonxonalar katalogidan olinadi; mavjudlik va narx safar tanlashda tekshiriladi.", makkah: "Makka", madinah: "Madina", hotelIn: "Mehmonxona —", back: "Barcha mehmonxonalar", compare: "Umra paketlarini ko‘rish", stars: "Yulduzli toifa", rating: "Baho", reviews: "Sharhlar", amenities: "Qulayliklar", address: "Manzil", details: "Mehmonxona haqida", cta: "Safarni tanlash", note: "Xonalar mavjudligi va yakuniy narx safarni tanlash va bron qilishda tasdiqlanadi. Sahifani ochish bron qilish hisoblanmaydi.", language: "Sahifa tili" },
  "uz-Cyrl": { title: "Умра учун Макка ва Мадина меҳмонхоналари", intro: "iumrah каталоги орқали Макка ва Мадина меҳмонхоналарини кўринг. Маълумотлар меҳмонхоналар каталогидан олинади; мавжудлик ва нарх сафар танлашда текширилади.", makkah: "Макка", madinah: "Мадина", hotelIn: "Меҳмонхона —", back: "Барча меҳмонхоналар", compare: "Умра пакетларини кўриш", stars: "Юлдузли тоифа", rating: "Баҳо", reviews: "Шарҳлар", amenities: "Қулайликлар", address: "Манзил", details: "Меҳмонхона ҳақида", cta: "Сафарни танлаш", note: "Хоналар мавжудлиги ва якуний нарх сафар танлаш ҳамда брон қилишда тасдиқланади. Саҳифани очиш брон қилиш ҳисобланмайди.", language: "Саҳифа тили" },
  tr: trWeb.seoHotels,
  id: idWeb.seoHotels,
  ms: msWeb.seoHotels,
};

export const fetchPublishedHotelDetail = cache(async (id: string): Promise<HotelSummary | null> => {
  const response = await backendFetch(`https://iumrah-backend.helloiumrah.workers.dev/api/catalog/hotels/${encodeURIComponent(id)}`, {
    cache: "no-store", signal: AbortSignal.timeout(10000),
  });
  if (response.status === 404 || response.status === 410) return null;
  if (!response.ok) throw new Error(`HOTEL_DETAILS_UPSTREAM_${response.status}`);
  const body = await response.json() as { hotel?: HotelSummary };
  if (!body.hotel || body.hotel.id !== id || !isActive(body.hotel.status)) return null;
  return body.hotel;
});
