import { notFound } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";
import { PackageBuilder, type PackageBuilderInitial } from "@/components/PackageBuilder";
import { getAirportByIata } from "@/lib/airports/search";
import { isLanguage, type Language } from "@/lib/domain";
import { copy } from "@/lib/i18n";

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
function integer(value: string | undefined, fallback: number, min: number, max: number) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= min && parsed <= max ? parsed : fallback;
}
function iso(value: string | undefined) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}

export default async function BuildPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ lang }, query] = await Promise.all([params, searchParams]);
  if (!isLanguage(lang)) notFound();
  const current = lang as Language;

  const originCode = one(query.origin)?.trim().toUpperCase();
  const initialAirport = originCode ? getAirportByIata(originCode) : null;
  const flex = integer(one(query.flex), 0, 0, 2) as 0 | 1 | 2;
  const initial: PackageBuilderInitial = {
    origin: initialAirport ?? undefined,
    startDate: iso(one(query.start)),
    endDate: iso(one(query.end)),
    flexibleDays: flex,
    travelers: {
      adults: integer(one(query.adults), 2, 1, 10),
      children: integer(one(query.children), 0, 0, 8),
      infants: integer(one(query.infants), 0, 0, 4),
      rooms: integer(one(query.rooms), 1, 1, 6),
    },
  };

  return <><PackageBuilder lang={current} text={copy[current]} initial={initial} /><BottomNav lang={current} /></>;
}
