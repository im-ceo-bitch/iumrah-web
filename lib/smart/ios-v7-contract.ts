/** iOS V7 SmartConfiguratorPreferences + Business PackageEngine policy. */
/** Backend's date guard uses the Uzbekistan day, not UTC midnight. */
export function smartTodayKey(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tashkent',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  const get = (part: string) => parts.find(x=>x.type===part)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}
export const IOS_SMART_DURATIONS = [3, 7, 10, 14, 20, 25] as const;
export const IOS_SMART_MAX_TRAVELERS = 6;
export const IOS_SMART_CHILD_AGES = Array.from({ length: 12 }, (_, age) => age);

export type SmartParty = { adults: number; childAges: number[] };
export type SmartPreferences = {
  origin: string;
  month: string;
  durationDays: number;
  scope: "makkah" | "both";
  firstCity: "JED" | "MED";
  party: SmartParty;
};
export type SmartPublishedPair = {
  completeID?: string | null;
  outboundID?: string | null;
  returnID?: string | null;
  departureDay: string;
  returnDay: string;
  durationDays?: number;
  deviation?: number;
};
export type SmartPlanResponse = {
  ok: boolean;
  published?: SmartPublishedPair[];
  dataPairs?: Array<{ departureDay: string; returnDay: string; outbound: unknown; inbound: unknown }>;
  error?: string;
};
export function validSmartParty(value: SmartParty): boolean {
  return Number.isInteger(value.adults) && value.adults >= 1 &&
    value.adults + value.childAges.length <= IOS_SMART_MAX_TRAVELERS &&
    value.childAges.every(age => Number.isInteger(age) && age >= 0 && age < 12) &&
    value.childAges.filter(age => age < 2).length <= value.adults;
}
export function smartPartyCounts(value: SmartParty) {
  return { adults: value.adults, children: value.childAges.filter(age => age >= 2).length,
    infants: value.childAges.filter(age => age < 2).length,
    rooms: Math.max(1, Math.ceil(value.adults / 5)) };
}
export function validSmartPreferences(p: SmartPreferences, today: string): boolean {
  const latest = new Date(`${today}T00:00:00Z`);
  latest.setUTCDate(latest.getUTCDate() + 365);
  return /^[A-Z]{3}$/.test(p.origin) && !["MED", "JED"].includes(p.origin) &&
    /^\d{4}-(0[1-9]|1[0-2])$/.test(p.month) &&
    p.month >= today.slice(0, 7) && p.month <= latest.toISOString().slice(0, 7) &&
    (IOS_SMART_DURATIONS as readonly number[]).includes(p.durationDays) &&
    ["makkah", "both"].includes(p.scope) && ["MED", "JED"].includes(p.firstCity) &&
    validSmartParty(p.party);
}
export function validPublishedSmartPair(pair: SmartPublishedPair, p: SmartPreferences, today: string): boolean {
  const out = pair.departureDay, back = pair.returnDay;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(out) || !/^\d{4}-\d{2}-\d{2}$/.test(back) ||
      out < today || !out.startsWith(p.month) || back <= out) return false;
  const durationDays = Math.round((Date.parse(`${back}T00:00:00Z`) - Date.parse(`${out}T00:00:00Z`)) / 86400000) + 1;
  const isComplete = !!pair.completeID && !pair.outboundID && !pair.returnID;
  const isSeparate = !pair.completeID && !!pair.outboundID && !!pair.returnID;
  return (isComplete || isSeparate) && Number.isFinite(durationDays) &&
    Math.abs(durationDays - p.durationDays) <= 4;
}
export async function fetchSmartPlan(p: SmartPreferences, source: "published" | "data", signal?: AbortSignal): Promise<SmartPlanResponse> {
  if (!validSmartPreferences(p, smartTodayKey())) throw new Error("INVALID_SMART_REQUEST");
  const response = await fetch("/api/package/smart/plan", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ origin: p.origin, month: p.month, durationDays: p.durationDays,
      both: p.scope === "both", firstCity: p.firstCity, source }),
    signal, cache: "no-store",
  });
  const data = await response.json().catch(() => null) as SmartPlanResponse | null;
  if (!response.ok || data?.ok !== true) throw new Error(data?.error || "SMART_PLAN_UNAVAILABLE");
  return data;
}
