import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";
import { SiteHeader } from "@/components/SiteHeader";
import { PackageBuilder } from "@/components/PackageBuilder";
import { isLanguage, type HotelPreference, type Language, type TripInput } from "@/lib/domain";
import { copy } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type SearchParams = Record<string, string | string[] | undefined>;
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) return {};
  return pageMetadata(lang, "build");
}


function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function intParam(value: string | undefined, fallback: number, min: number, max: number) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= min && parsed <= max ? parsed : fallback;
}

function hotelParam(value: string | undefined): HotelPreference | undefined {
  return value === "1" || value === "2" || value === "3" || value === "4" || value === "5" ? value : undefined;
}

function initialInputFromSearch(search: SearchParams): Partial<TripInput> {
  const start = one(search.start);
  const end = one(search.end);
  const hasDates = Boolean(start && end && /^\d{4}-\d{2}-\d{2}$/.test(start) && /^\d{4}-\d{2}-\d{2}$/.test(end) && end! > start!);
  const originCode = one(search.origin)?.trim().toUpperCase();
  const from = one(search.from)?.trim();

  return {
    ...(from ? { from: from.slice(0, 80) } : {}),
    ...(originCode && /^[A-Z]{3}$/.test(originCode) ? { originCode } : {}),
    ...(hasDates ? { startDate: start!, endDate: end! } : {}),
    flexibleDays: intParam(one(search.flex), 0, 0, 2) as 0 | 1 | 2,
    ...(hotelParam(one(search.hotel)) ? { hotelPreference: hotelParam(one(search.hotel)) } : {}),
    includeMadinah: one(search.madinah) !== "0",
    travelers: {
      adults: intParam(one(search.adults), 2, 1, 10),
      children: intParam(one(search.children), 0, 0, 8),
      infants: intParam(one(search.infants), 0, 0, 4),
      rooms: intParam(one(search.rooms), 1, 1, 6),
    },
  };
}

export default async function BuildPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const [{ lang }, search] = await Promise.all([params, searchParams]);
  if (!isLanguage(lang)) notFound();
  const current = lang as Language;
  const initialInput = initialInputFromSearch(search);
  return <><SiteHeader lang={current} text={copy[current]} /><PackageBuilder lang={current} text={copy[current]} initialInput={initialInput} /><BottomNav lang={current} /></>;
}
