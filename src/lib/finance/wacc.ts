// ---------------------------------------------------------------------------
// WACC (Weighted Average Cost of Capital) Calculator
// Pure function — no side effects, no store dependencies.
// ---------------------------------------------------------------------------

import type { ModelInputs } from "./types";

export interface WaccComponent {
  label: string;
  weight: number; // 0-1 fraction
  cost: number; // 0-1 rate
  contribution: number; // weight * cost
  color: string; // for visualization
}

export interface WaccBreakdown {
  costOfDebt: number; // pre-tax interest rate
  afterTaxCostOfDebt: number; // costOfDebt * (1 - taxRate)
  costOfEquity: number; // discount rate / target equity return
  costOfTaxEquity: number; // tax equity target return (if enabled)
  debtWeight: number; // debt / totalCapex
  equityWeight: number; // sponsorEquity / totalCapex
  taxEquityWeight: number; // teContribution / totalCapex
  wacc: number; // weighted sum
  components: WaccComponent[];
}

const COLORS = {
  debt: "#00d4ff", // cyan
  taxEquity: "#ffaa00", // amber
  sponsorEquity: "#00ff88", // green
} as const;

export function calculateWacc(
  inputs: ModelInputs,
  totalCapex: number,
  debtAmount: number,
  taxEquityContribution: number,
): WaccBreakdown {
  // ---- Cost rates ----
  const costOfDebt = inputs.financing.interestRatePercent / 100;

  const federalRate = inputs.tax.federalTaxRatePercent / 100;
  const stateRate = inputs.tax.stateTaxRatePercent / 100;
  const combinedTaxRate = federalRate + stateRate * (1 - federalRate);

  const afterTaxCostOfDebt = costOfDebt * (1 - combinedTaxRate);

  const costOfEquity = inputs.general.discountRatePercent / 100;

  const costOfTaxEquity = inputs.taxEquity.enabled
    ? inputs.taxEquity.targetReturnPercent / 100
    : 0;

  // ---- Weights (guard against zero totalCapex) ----
  const safeTotalCapex = totalCapex > 0 ? totalCapex : 1;
  const sponsorEquity = totalCapex - debtAmount - taxEquityContribution;

  const debtWeight = debtAmount / safeTotalCapex;
  const taxEquityWeight = taxEquityContribution / safeTotalCapex;
  const equityWeight = Math.max(0, sponsorEquity / safeTotalCapex);

  // ---- Build components ----
  const components: WaccComponent[] = [];

  if (debtWeight > 0) {
    components.push({
      label: "Debt",
      weight: debtWeight,
      cost: afterTaxCostOfDebt,
      contribution: debtWeight * afterTaxCostOfDebt,
      color: COLORS.debt,
    });
  }

  if (taxEquityWeight > 0) {
    components.push({
      label: "Tax Equity",
      weight: taxEquityWeight,
      cost: costOfTaxEquity,
      contribution: taxEquityWeight * costOfTaxEquity,
      color: COLORS.taxEquity,
    });
  }

  if (equityWeight > 0) {
    components.push({
      label: "Sponsor Equity",
      weight: equityWeight,
      cost: costOfEquity,
      contribution: equityWeight * costOfEquity,
      color: COLORS.sponsorEquity,
    });
  }

  // ---- WACC ----
  const wacc = components.reduce((sum, c) => sum + c.contribution, 0);

  return {
    costOfDebt,
    afterTaxCostOfDebt,
    costOfEquity,
    costOfTaxEquity,
    debtWeight,
    equityWeight,
    taxEquityWeight,
    wacc,
    components,
  };
}
