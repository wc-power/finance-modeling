import type { TaxEquityInputs } from "./types";

export function calculateTaxEquity(
  taxEquity: TaxEquityInputs,
  totalCapex: number,
  distributableCash: number[],
  itcAmount: number,
  depreciationAmounts: number[]
): {
  taxEquityContribution: number;
  sponsorEquity: number;
  flipYear: number;
  cashToTE: number[];
  cashToSponsor: number[];
} | null {
  if (!taxEquity.enabled) {
    return null;
  }

  const taxEquityContribution = totalCapex * taxEquity.contributionPercent / 100;
  const sponsorEquity = totalCapex - taxEquityContribution;
  const flipYear = taxEquity.flipYear;

  const cashToTE: number[] = [];
  const cashToSponsor: number[] = [];

  if (taxEquity.phases === "detailed") {
    // 4-phase partnership structure:
    // Phase 1 (Construction): Year 0 (index 0) -- ITC allocated here
    // Phase 2 (Pre-flip):     Years 1 to flipYear
    // Phase 3 (Sweep):        flipYear+1 to flipYear+sweepDurationYears
    // Phase 4 (Post-flip):    Remaining years
    const sweepEnd = flipYear + taxEquity.sweepDurationYears;

    for (let i = 0; i < distributableCash.length; i++) {
      const year = i + 1; // 1-indexed year
      const cash = distributableCash[i];
      let cashAllocPercent: number;

      if (year === 1) {
        // Phase 1: Construction (Year 0 maps to first year / index 0)
        cashAllocPercent = taxEquity.constructionCashAllocPercent;
      } else if (year <= flipYear) {
        // Phase 2: Pre-flip
        cashAllocPercent = taxEquity.preFlipCashAllocPercent;
      } else if (year <= sweepEnd) {
        // Phase 3: Sweep
        cashAllocPercent = taxEquity.sweepCashAllocPercent;
      } else {
        // Phase 4: Post-flip
        cashAllocPercent = taxEquity.postFlipCashAllocPercent;
      }

      const teCash = cash * cashAllocPercent / 100;
      cashToTE.push(teCash);
      cashToSponsor.push(cash - teCash);
    }
  } else {
    // Simple 2-phase logic (backward compatible)
    for (let i = 0; i < distributableCash.length; i++) {
      const year = i + 1;
      const cash = distributableCash[i];

      if (year <= flipYear) {
        const teCash = cash * taxEquity.preFlipCashAllocPercent / 100;
        cashToTE.push(teCash);
        cashToSponsor.push(cash - teCash);
      } else {
        const teCash = cash * taxEquity.postFlipCashAllocPercent / 100;
        cashToTE.push(teCash);
        cashToSponsor.push(cash - teCash);
      }
    }
  }

  return {
    taxEquityContribution,
    sponsorEquity,
    flipYear,
    cashToTE,
    cashToSponsor,
  };
}
