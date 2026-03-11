import type { ProjectInputs, CapExInputs } from "./types";
import { MONTHS_PER_YEAR } from "./constants";

/**
 * Generate monthly draw fractions for each month of the construction period.
 * Each fraction represents the portion of total costs drawn in that month.
 * All fractions sum to 1.0.
 */
function getDrawFractions(
  months: number,
  curve: CapExInputs["constructionLoanDrawCurve"]
): number[] {
  if (months <= 0) return [];

  switch (curve) {
    case "linear": {
      const fraction = 1 / months;
      return Array.from({ length: months }, () => fraction);
    }

    case "s-curve": {
      // Sigmoid / logistic S-curve concentrated in the middle months
      const raw: number[] = [];
      for (let i = 0; i < months; i++) {
        // Map month index to [-6, 6] range for sigmoid
        const t = ((i + 0.5) / months) * 12 - 6;
        raw.push(1 / (1 + Math.exp(-t)));
      }
      // Convert cumulative-looking sigmoid values to incremental draws
      // by differencing the CDF
      const incremental: number[] = [];
      for (let i = 0; i < months; i++) {
        const prev = i === 0 ? 0 : raw[i - 1];
        incremental.push(raw[i] - prev);
      }
      const sum = incremental.reduce((a, b) => a + b, 0);
      return incremental.map((v) => v / sum);
    }

    case "front-loaded": {
      // 60% in first half, 40% in second half, each half distributed evenly
      const firstHalfMonths = Math.ceil(months / 2);
      const secondHalfMonths = months - firstHalfMonths;
      const fractions: number[] = [];
      for (let i = 0; i < firstHalfMonths; i++) {
        fractions.push(0.6 / firstHalfMonths);
      }
      for (let i = 0; i < secondHalfMonths; i++) {
        fractions.push(0.4 / secondHalfMonths);
      }
      return fractions;
    }

    default:
      return Array.from({ length: months }, () => 1 / months);
  }
}

export interface ConstructionLoanResult {
  /** Total capitalized interest (interest during construction / IDC) */
  capitalizedInterest: number;
  /** Total commitment fees on undrawn amounts */
  commitmentFees: number;
  /** Sum of capitalized interest + commitment fees */
  totalFinancingCost: number;
  /** Monthly draw schedule (cumulative outstanding balance at end of each month) */
  monthlyOutstandingBalance: number[];
  /** Monthly interest accrued */
  monthlyInterest: number[];
  /** Monthly commitment fees */
  monthlyCommitmentFees: number[];
}

/**
 * Calculate construction loan costs using detailed monthly draw modeling.
 *
 * When constructionLoanEnabled is false, falls back to the simplified calculation:
 *   rate * months / 12 * 0.5 * totalCosts
 *
 * When enabled, models monthly draws according to the selected curve and computes:
 *   - Interest on outstanding balance each month
 *   - Commitment fees on undrawn amounts each month
 *   - Total capitalized interest (IDC) + commitment fees
 */
export function calculateConstructionLoan(
  capex: CapExInputs,
  project: ProjectInputs,
  totalHardAndSoftCosts: number
): ConstructionLoanResult {
  const months = project.constructionMonths;

  if (!capex.constructionLoanEnabled) {
    // Simplified legacy calculation
    const simplified =
      totalHardAndSoftCosts *
      (capex.constructionFinancingRate / 100) *
      (months / MONTHS_PER_YEAR) *
      0.5;

    return {
      capitalizedInterest: simplified,
      commitmentFees: 0,
      totalFinancingCost: simplified,
      monthlyOutstandingBalance: [],
      monthlyInterest: [],
      monthlyCommitmentFees: [],
    };
  }

  // Detailed construction loan model
  const annualRate =
    capex.constructionLoanBaseRatePercent / 100 +
    capex.constructionLoanSpreadBps / 10000;
  const monthlyRate = annualRate / MONTHS_PER_YEAR;
  const commitmentFeeMonthly =
    capex.constructionLoanCommitmentFeePercent / 100 / MONTHS_PER_YEAR;

  const drawFractions = getDrawFractions(months, capex.constructionLoanDrawCurve);
  const totalCommitment = totalHardAndSoftCosts;

  let cumulativeDrawn = 0;
  let totalInterest = 0;
  let totalCommitmentFees = 0;

  const monthlyOutstandingBalance: number[] = [];
  const monthlyInterest: number[] = [];
  const monthlyCommitmentFees: number[] = [];

  for (let m = 0; m < months; m++) {
    const draw = drawFractions[m] * totalCommitment;
    cumulativeDrawn += draw;

    // Interest on outstanding balance (including this month's draw)
    const interest = cumulativeDrawn * monthlyRate;
    totalInterest += interest;

    // Commitment fee on undrawn portion
    const undrawn = Math.max(0, totalCommitment - cumulativeDrawn);
    const commitFee = undrawn * commitmentFeeMonthly;
    totalCommitmentFees += commitFee;

    monthlyOutstandingBalance.push(cumulativeDrawn);
    monthlyInterest.push(interest);
    monthlyCommitmentFees.push(commitFee);
  }

  return {
    capitalizedInterest: totalInterest,
    commitmentFees: totalCommitmentFees,
    totalFinancingCost: totalInterest + totalCommitmentFees,
    monthlyOutstandingBalance,
    monthlyInterest,
    monthlyCommitmentFees,
  };
}
