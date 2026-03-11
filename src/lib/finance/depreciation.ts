import type { DepreciationRow, TaxInputs } from "./types";
import { MACRS_5_YEAR, MACRS_7_YEAR, MACRS_15_YEAR, MACRS_20_YEAR } from "./constants";

function getMacrsSchedule(years: 5 | 7 | 15 | 20): number[] {
  switch (years) {
    case 5: return MACRS_5_YEAR;
    case 7: return MACRS_7_YEAR;
    case 15: return MACRS_15_YEAR;
    case 20: return MACRS_20_YEAR;
  }
}

/**
 * Calculate depreciation for a single tranche (basis + schedule + bonus).
 */
function computeTranche(
  basis: number,
  schedule: number[],
  bonusDepreciationPercent: number
): number[] {
  const bonusAmount = basis * bonusDepreciationPercent / 100;
  const remainingBasis = basis - bonusAmount;
  const result: number[] = [];

  for (let i = 0; i < schedule.length; i++) {
    const macrsDepreciation = remainingBasis * schedule[i];
    const bonus = i === 0 ? bonusAmount : 0;
    result.push(macrsDepreciation + bonus);
  }

  return result;
}

/**
 * Backward-compatible overload: single-schedule depreciation.
 */
export function calculateDepreciation(
  depreciableBasis: number,
  macrsYears: 5 | 7,
  bonusDepreciationPercent: number
): DepreciationRow[];

/**
 * Cost segregation overload: multi-tranche depreciation.
 */
export function calculateDepreciation(
  depreciableBasis: number,
  macrsYears: 5 | 7,
  bonusDepreciationPercent: number,
  taxInputs: TaxInputs
): DepreciationRow[];

export function calculateDepreciation(
  depreciableBasis: number,
  macrsYears: 5 | 7,
  bonusDepreciationPercent: number,
  taxInputs?: TaxInputs
): DepreciationRow[] {
  // Determine whether cost segregation is enabled
  const costSegEnabled = taxInputs?.costSegregationEnabled ?? false;

  if (!costSegEnabled) {
    // Original single-schedule logic (backward compatible)
    const schedule = getMacrsSchedule(macrsYears);
    const bonusAmount = depreciableBasis * bonusDepreciationPercent / 100;
    const remainingBasis = depreciableBasis - bonusAmount;

    const rows: DepreciationRow[] = [];
    let cumulativeDepreciation = 0;

    for (let i = 0; i < schedule.length; i++) {
      const macrsRate = schedule[i];
      const macrsDepreciation = remainingBasis * macrsRate;
      const bonus = i === 0 ? bonusAmount : 0;
      const annualDepreciation = macrsDepreciation + bonus;

      cumulativeDepreciation += annualDepreciation;
      const bookValue = depreciableBasis - cumulativeDepreciation;

      rows.push({
        year: i + 1,
        macrsRate,
        annualDepreciation,
        cumulativeDepreciation,
        bookValue: Math.max(0, bookValue),
      });
    }

    return rows;
  }

  // --- Cost Segregation: multi-tranche depreciation ---
  const personalPct = (taxInputs!.personalPropertyPercent ?? 0) / 100;
  const landPct = (taxInputs!.landImprovementsPercent ?? 0) / 100;
  const structPct = (taxInputs!.structuresPercent ?? 0) / 100;
  const remainderPct = Math.max(0, 1 - personalPct - landPct - structPct);

  // Tranche bases
  const personalBasis = depreciableBasis * personalPct;
  const landBasis = depreciableBasis * landPct;
  const structBasis = depreciableBasis * structPct;
  const remainderBasis = depreciableBasis * remainderPct;

  // Compute each tranche's annual depreciation array
  const personalDepr = computeTranche(personalBasis, getMacrsSchedule(5), bonusDepreciationPercent);
  const landDepr = computeTranche(landBasis, getMacrsSchedule(15), bonusDepreciationPercent);
  const structDepr = computeTranche(structBasis, getMacrsSchedule(20), bonusDepreciationPercent);
  const remainderDepr = computeTranche(remainderBasis, getMacrsSchedule(macrsYears), bonusDepreciationPercent);

  // Determine the maximum number of years across all schedules
  const maxYears = Math.max(
    personalDepr.length,
    landDepr.length,
    structDepr.length,
    remainderDepr.length
  );

  const rows: DepreciationRow[] = [];
  let cumulativeDepreciation = 0;

  for (let i = 0; i < maxYears; i++) {
    const personal = i < personalDepr.length ? personalDepr[i] : 0;
    const land = i < landDepr.length ? landDepr[i] : 0;
    const struct = i < structDepr.length ? structDepr[i] : 0;
    const remainder = i < remainderDepr.length ? remainderDepr[i] : 0;

    const annualDepreciation = personal + land + struct + remainder;
    cumulativeDepreciation += annualDepreciation;
    const bookValue = depreciableBasis - cumulativeDepreciation;

    // Weighted-average MACRS rate for reporting (excludes bonus)
    const totalBasisExBonus = depreciableBasis * (1 - bonusDepreciationPercent / 100);
    const macrsRate = totalBasisExBonus > 0
      ? (annualDepreciation - (i === 0 ? depreciableBasis * bonusDepreciationPercent / 100 : 0)) / totalBasisExBonus
      : 0;

    rows.push({
      year: i + 1,
      macrsRate,
      annualDepreciation,
      cumulativeDepreciation,
      bookValue: Math.max(0, bookValue),
      byTranche: {
        "Personal Property (5yr)": personal,
        "Land Improvements (15yr)": land,
        "Structures (20yr)": struct,
        [`Remainder (${macrsYears}yr)`]: remainder,
      },
    });
  }

  return rows;
}
