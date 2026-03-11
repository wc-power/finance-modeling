import type { ModelInputs } from "./types";
import { runModel } from "./engine";

export interface IrrWalkItem {
  label: string;
  value: number; // IRR contribution (absolute value in decimal, e.g., 0.02 = 2%)
  cumulative: number; // running cumulative IRR
  type: "base" | "positive" | "negative" | "total";
}

/**
 * Deep-clone ModelInputs using JSON round-trip.
 * Avoids structuredClone for broader compatibility.
 */
function cloneInputs(inputs: ModelInputs): ModelInputs {
  return JSON.parse(JSON.stringify(inputs));
}

/**
 * Compute an IRR bridge (walk) that decomposes the levered IRR into
 * component contributions: unlevered base, leverage, tax credits,
 * depreciation shield, and tax equity effect.
 *
 * Methodology: run the model under progressively stripped-down scenarios
 * and measure the marginal IRR impact of each factor.
 */
export function computeIrrWalk(inputs: ModelInputs): IrrWalkItem[] {
  // ---- Base model run ----
  const baseResults = runModel(inputs);
  const leveredIrr = baseResults.returns.leveredIrr;
  const unleveredIrr = baseResults.returns.unleveredIrr;

  // ---- Leverage effect ----
  // The boost from using debt financing (levered vs unlevered)
  const leverageEffect = leveredIrr - unleveredIrr;

  // ---- Tax credit contribution ----
  // Run model with tax credits zeroed out
  const noTcInputs = cloneInputs(inputs);
  noTcInputs.tax.itcRatePercent = 0;
  noTcInputs.tax.itcDomesticContentAdder = 0;
  noTcInputs.tax.itcEnergyCommunityAdder = 0;
  noTcInputs.tax.itcLowIncomeAdder = 0;
  noTcInputs.tax.ptcRatePerMWh = 0;
  const noTcResults = runModel(noTcInputs);
  const taxCreditContribution = leveredIrr - noTcResults.returns.leveredIrr;

  // ---- Depreciation shield contribution ----
  // Run model with bonus depreciation at 0% (standard straight-line effect removed)
  const noDepInputs = cloneInputs(inputs);
  noDepInputs.tax.bonusDepreciationPercent = 0;
  noDepInputs.tax.macrsScheduleYears = 7; // longer schedule = less accelerated
  noDepInputs.tax.costSegregationEnabled = false;
  const noDepResults = runModel(noDepInputs);
  const depreciationContribution = leveredIrr - noDepResults.returns.leveredIrr;

  // ---- Tax equity effect ----
  // Run model with tax equity disabled
  let taxEquityEffect = 0;
  if (inputs.taxEquity.enabled) {
    const noTeInputs = cloneInputs(inputs);
    noTeInputs.taxEquity.enabled = false;
    const noTeResults = runModel(noTeInputs);
    taxEquityEffect = leveredIrr - noTeResults.returns.leveredIrr;
  }

  // ---- Build the walk items ----
  // The decomposition is additive but because interactions exist,
  // we compute a residual to ensure the walk sums to the total levered IRR.
  const explainedDelta =
    leverageEffect + taxCreditContribution + depreciationContribution + taxEquityEffect;
  const residual = leveredIrr - unleveredIrr - explainedDelta;

  const items: IrrWalkItem[] = [];
  let cumulative = 0;

  // 1. Base (Unlevered IRR)
  cumulative = unleveredIrr;
  items.push({
    label: "Unlevered IRR",
    value: unleveredIrr,
    cumulative,
    type: "base",
  });

  // 2. + Leverage
  cumulative += leverageEffect;
  items.push({
    label: "+ Leverage",
    value: leverageEffect,
    cumulative,
    type: leverageEffect >= 0 ? "positive" : "negative",
  });

  // 3. + Tax Credits
  cumulative += taxCreditContribution;
  items.push({
    label: "+ Tax Credits",
    value: taxCreditContribution,
    cumulative,
    type: taxCreditContribution >= 0 ? "positive" : "negative",
  });

  // 4. + Depreciation Shield
  cumulative += depreciationContribution;
  items.push({
    label: "+ Depreciation",
    value: depreciationContribution,
    cumulative,
    type: depreciationContribution >= 0 ? "positive" : "negative",
  });

  // 5. + Tax Equity (only if enabled)
  if (inputs.taxEquity.enabled) {
    cumulative += taxEquityEffect;
    items.push({
      label: "+ Tax Equity",
      value: taxEquityEffect,
      cumulative,
      type: taxEquityEffect >= 0 ? "positive" : "negative",
    });
  }

  // 6. Residual / Interaction (if material)
  if (Math.abs(residual) > 0.0001) {
    cumulative += residual;
    items.push({
      label: "+ Interactions",
      value: residual,
      cumulative,
      type: residual >= 0 ? "positive" : "negative",
    });
  }

  // 7. = Levered IRR (total)
  items.push({
    label: "= Levered IRR",
    value: leveredIrr,
    cumulative: leveredIrr,
    type: "total",
  });

  return items;
}
