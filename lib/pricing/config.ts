import type { PlanId } from "@/lib/domain";

export const PRICING_CONFIG = {
  baseCurrency: "USD" as const,
  packageMarkupRate: 0.50,
  paymentFeeRate: 0.02,
  publicRoundingStep: 5,

  visaPerTravellerUsd: 120,
  mealPerDayUsd: {
    economy: 15,
    standard: 15,
    comfort: 50,
    luxury: 200,
  } satisfies Record<PlanId, number>,

  makkahZiyaratPerGroupUsd: 100,
  madinahZiyaratPerGroupUsd: 100,
  accompanimentWithMadinahPerGroupUsd: 300,
  accompanimentMakkahOnlyPerGroupUsd: 100,

  transfer: {
    sedanCapacity: 3,
    withMadinahPerSedanUsd: 300,
    makkahOnlyPerSedanUsd: 200,
  },

  esimUnitCostUsd: 0,
  careVariableCostUsd: 0,
} as const;

export function roundPublicPrice(value: number) {
  const step = PRICING_CONFIG.publicRoundingStep;
  return Math.max(step, Math.round(value / step) * step);
}
