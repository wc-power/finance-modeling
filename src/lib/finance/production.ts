import type { ProjectInputs, EnergyInputs, ProductionConfidenceLevel } from "./types";
import { HOURS_PER_YEAR, KW_PER_MW } from "./constants";
import { degrade } from "./utils";

const DAYS_PER_YEAR = 365;

/** Standard-normal z-scores for one-sided exceedance probabilities */
export const Z_SCORES: Record<ProductionConfidenceLevel, number> = {
  P50: 0,
  P75: 0.674,
  P90: 1.282,
  P95: 1.645,
  P99: 2.326,
};

const P_LEVELS: ProductionConfidenceLevel[] = ["P50", "P75", "P90", "P95", "P99"];

/**
 * Apply a P-level adjustment to a P50 capacity factor.
 * Effective CF = P50_CF * (1 - z * variability / 100)
 */
function applyPLevelAdjustment(
  p50CapacityFactor: number,
  pLevel: ProductionConfidenceLevel,
  variabilityPercent: number
): number {
  const z = Z_SCORES[pLevel];
  return p50CapacityFactor * (1 - z * variabilityPercent / 100);
}

/**
 * Compute year-1 production (MWh) at each P-level for reference.
 */
export function computeProductionByPLevel(
  project: ProjectInputs,
  energy: EnergyInputs
): Record<string, number> {
  const { technology, nameplateMW } = project;
  const capacityKW = nameplateMW * KW_PER_MW;
  const variability = energy.interannualVariabilityPercent;

  const result: Record<string, number> = {};

  for (const pLevel of P_LEVELS) {
    if (technology === "bess") {
      const baseYear1 =
        capacityKW *
        energy.bessDurationHours *
        energy.bessCyclesPerDay *
        DAYS_PER_YEAR *
        energy.bessRoundTripEfficiency;
      // For BESS, apply variability to the throughput estimate
      const z = Z_SCORES[pLevel];
      result[pLevel] = baseYear1 * (1 - z * variability / 100);
    } else {
      const p50CF = energy.capacityFactorPercent / 100;
      const effectiveCF = applyPLevelAdjustment(p50CF, pLevel, variability);
      result[pLevel] = capacityKW * effectiveCF * HOURS_PER_YEAR;
    }
  }

  return result;
}

export function calculateProduction(
  project: ProjectInputs,
  energy: EnergyInputs
): number[] {
  const { technology, nameplateMW, projectLifeYears } = project;
  const capacityKW = nameplateMW * KW_PER_MW;
  const pLevel = energy.productionConfidenceLevel;
  const variability = energy.interannualVariabilityPercent;

  let year1MWh: number;

  if (technology === "bess") {
    const baseYear1 =
      capacityKW *
      energy.bessDurationHours *
      energy.bessCyclesPerDay *
      DAYS_PER_YEAR *
      energy.bessRoundTripEfficiency;
    // Apply P-level adjustment to BESS throughput
    const z = Z_SCORES[pLevel];
    year1MWh = baseYear1 * (1 - z * variability / 100);
  } else {
    const p50CF = energy.capacityFactorPercent / 100;
    const effectiveCF = applyPLevelAdjustment(p50CF, pLevel, variability);
    year1MWh = capacityKW * effectiveCF * HOURS_PER_YEAR;
  }

  return degrade(year1MWh, energy.annualDegradationPercent, projectLifeYears);
}
