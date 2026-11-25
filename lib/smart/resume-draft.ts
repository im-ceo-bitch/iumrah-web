/**
 * Persist only user-entered Smart preferences. Mirrors the non-priced HomeSmartDraft
 * in iOS HomePersonalizationStore. Never persist a PackageEngine quote, supplier
 * offer, booking owner credential or a supposedly completed assembly here.
 */
export const SMART_DRAFT_KEY = "iumrah.smart.preferences.v2";
const MAX_AGE_MS = 30 * 86400000;
const DURATIONS = [3, 7, 10, 14, 20, 25];
const TIERS = ["economy", "standard", "comfort", "luxury"];
const STEPS = ["welcome", "origin", "month", "duration", "route", "firstCity", "party", "category"];
export type SavedSmartDraft = {
  step: string;
  origin: string;
  month: string;
  duration: number;
  scope: "makkah" | "both";
  firstCity: "JED" | "MED";
  tier: "economy" | "standard" | "comfort" | "luxury";
  party: { adults: number; childAges: number[] };
};
type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;
function valid(d: SavedSmartDraft, today: string): boolean {
  if (!STEPS.includes(d.step) || !/^[A-Z]{3}$/.test(d.origin) || ["JED", "MED"].includes(d.origin) ||
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(d.month) || d.month < today.slice(0, 7) ||
      !DURATIONS.includes(d.duration) || (d.scope !== "makkah" && d.scope !== "both") ||
      (d.firstCity !== "JED" && d.firstCity !== "MED") || !TIERS.includes(d.tier) ||
      !d.party || !Number.isInteger(d.party.adults) || d.party.adults < 1 ||
      !Array.isArray(d.party.childAges) || d.party.adults + d.party.childAges.length > 6 ||
      !d.party.childAges.every(age => Number.isInteger(age) && age >= 0 && age < 12) ||
      d.party.childAges.filter(age => age < 2).length > d.party.adults) return false;
  const year = Number(d.month.slice(0, 4)), month = Number(d.month.slice(5));
  const nowYear = Number(today.slice(0, 4)), nowMonth = Number(today.slice(5, 7));
  return (year - nowYear) * 12 + (month - nowMonth) <= 12;
}
export function readSmartDraft(storage: StorageLike, today: string, nowMs = Date.now()): SavedSmartDraft | null {
  try {
    const raw = storage.getItem(SMART_DRAFT_KEY);
    if (!raw || raw.length > 4096) return null;
    const saved = JSON.parse(raw) as { version?: number; updatedAt?: number; draft?: SavedSmartDraft };
    if (saved.version !== 2 || !saved.draft || !Number.isFinite(saved.updatedAt) ||
        !saved.updatedAt || saved.updatedAt > nowMs || nowMs - saved.updatedAt > MAX_AGE_MS ||
        !valid(saved.draft, today)) return null;
    return saved.draft;
  } catch { return null; }
}
export function writeSmartDraft(storage: StorageLike, draft: SavedSmartDraft, today: string, nowMs = Date.now()): boolean {
  if (!valid(draft, today)) return false;
  try {
    // Whitelist keys to avoid ever serializing arbitrary untrusted extra fields.
    const clean: SavedSmartDraft = {
      step: draft.step, origin: draft.origin, month: draft.month, duration: draft.duration,
      scope: draft.scope, firstCity: draft.firstCity, tier: draft.tier,
      party: { adults: draft.party.adults, childAges: [...draft.party.childAges] },
    };
    storage.setItem(SMART_DRAFT_KEY, JSON.stringify({ version: 2, updatedAt: nowMs, draft: clean }));
    return true;
  } catch { return false; }
}
export function clearSmartDraft(storage: StorageLike): void {
  try { storage.removeItem(SMART_DRAFT_KEY); } catch { /* private browsing */ }
}
