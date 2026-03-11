import type { ModelInputs, ModelResults, ValidationCheck } from "./types";

export function validateModel(
  inputs: ModelInputs,
  results: ModelResults
): ValidationCheck[] {
  const checks: ValidationCheck[] = [];

  // 1. Sources == Uses balance check (within 1% tolerance)
  const totalCapex = results.capex.totalCapex;
  const debtAmount =
    results.debtSchedule.length > 0
      ? results.debtSchedule[0].beginningBalance
      : 0;
  const taxEquityContribution = inputs.taxEquity.enabled
    ? totalCapex * (inputs.taxEquity.contributionPercent / 100)
    : 0;
  const equityRequired = results.returns.totalEquityRequired;
  const totalSources = debtAmount + equityRequired + taxEquityContribution;
  const imbalance = Math.abs(totalSources - totalCapex);
  const imbalancePct = totalCapex > 0 ? (imbalance / totalCapex) * 100 : 0;

  checks.push({
    id: "sources-uses-balance",
    category: "balance",
    label: "Sources == Uses",
    status: imbalancePct <= 1 ? "pass" : "fail",
    detail:
      imbalancePct <= 1
        ? `Balanced within ${imbalancePct.toFixed(2)}%`
        : `Imbalance of ${imbalancePct.toFixed(2)}% ($${(imbalance / 1e6).toFixed(2)}M)`,
    value: imbalancePct,
    threshold: 1,
  });

  // 2. DSCR Minimum
  const dscrMin = results.returns.dscrMin;
  const targetDSCR = inputs.financing.targetDSCR;
  checks.push({
    id: "dscr-minimum",
    category: "constraint",
    label: "DSCR Minimum",
    status: dscrMin >= targetDSCR ? "pass" : "fail",
    detail:
      dscrMin >= targetDSCR
        ? `Min DSCR ${dscrMin.toFixed(2)}x >= target ${targetDSCR.toFixed(2)}x`
        : `Min DSCR ${dscrMin.toFixed(2)}x < target ${targetDSCR.toFixed(2)}x`,
    value: dscrMin,
    threshold: targetDSCR,
  });

  // 3. Leverage Constraint
  const actualLeverage =
    totalCapex > 0 ? (debtAmount / totalCapex) * 100 : 0;
  const maxLeverage = inputs.financing.maxLeveragePercent;
  checks.push({
    id: "leverage-constraint",
    category: "constraint",
    label: "Leverage Constraint",
    status: actualLeverage <= maxLeverage ? "pass" : "fail",
    detail:
      actualLeverage <= maxLeverage
        ? `Leverage ${actualLeverage.toFixed(1)}% <= limit ${maxLeverage.toFixed(1)}%`
        : `Leverage ${actualLeverage.toFixed(1)}% > limit ${maxLeverage.toFixed(1)}%`,
    value: actualLeverage,
    threshold: maxLeverage,
  });

  // 4. Positive Equity
  checks.push({
    id: "positive-equity",
    category: "constraint",
    label: "Positive Equity",
    status: equityRequired > 0 ? "pass" : "fail",
    detail:
      equityRequired > 0
        ? `Equity required: $${(equityRequired / 1e6).toFixed(1)}M`
        : `Negative equity ($${(equityRequired / 1e6).toFixed(1)}M) — over-leveraged`,
    value: equityRequired,
  });

  // 5. Debt Tenor
  const debtTenor = inputs.financing.debtTenorYears;
  const projectLife = inputs.project.projectLifeYears;
  checks.push({
    id: "debt-tenor",
    category: "constraint",
    label: "Debt Tenor <= Project Life",
    status: debtTenor <= projectLife ? "pass" : "fail",
    detail:
      debtTenor <= projectLife
        ? `Debt tenor ${debtTenor}yr <= project life ${projectLife}yr`
        : `Debt tenor ${debtTenor}yr > project life ${projectLife}yr`,
    value: debtTenor,
    threshold: projectLife,
  });

  // 6. PPA Tenor
  const ppaTenor = inputs.revenue.ppaTenorYears;
  checks.push({
    id: "ppa-tenor",
    category: "constraint",
    label: "PPA Tenor <= Project Life",
    status: ppaTenor <= projectLife ? "pass" : "fail",
    detail:
      ppaTenor <= projectLife
        ? `PPA tenor ${ppaTenor}yr <= project life ${projectLife}yr`
        : `PPA tenor ${ppaTenor}yr > project life ${projectLife}yr`,
    value: ppaTenor,
    threshold: projectLife,
  });

  // 7. IRR Convergence
  const leveredIrr = results.returns.leveredIrr;
  const irrValid = isFinite(leveredIrr) && !isNaN(leveredIrr);
  checks.push({
    id: "irr-convergence",
    category: "constraint",
    label: "IRR Convergence",
    status: irrValid ? "pass" : "fail",
    detail: irrValid
      ? `Levered IRR: ${(leveredIrr * 100).toFixed(2)}%`
      : "Levered IRR did not converge (NaN or Infinity)",
    value: leveredIrr,
  });

  // 8. LCOE Reasonableness
  const lcoe = results.returns.lcoe;
  checks.push({
    id: "lcoe-reasonableness",
    category: "warning",
    label: "LCOE Reasonableness",
    status: lcoe >= 10 && lcoe <= 200 ? "pass" : "warning",
    detail:
      lcoe >= 10 && lcoe <= 200
        ? `LCOE $${lcoe.toFixed(2)}/MWh within $10-$200 range`
        : `LCOE $${lcoe.toFixed(2)}/MWh outside typical $10-$200 range`,
    value: lcoe,
    threshold: 200,
  });

  // 9. CapEx Reasonableness
  const perKW = results.capex.perKW;
  checks.push({
    id: "capex-reasonableness",
    category: "warning",
    label: "CapEx Reasonableness",
    status: perKW >= 500 && perKW <= 5000 ? "pass" : "warning",
    detail:
      perKW >= 500 && perKW <= 5000
        ? `$${perKW.toFixed(0)}/kW within $500-$5,000 range`
        : `$${perKW.toFixed(0)}/kW outside typical $500-$5,000 range`,
    value: perKW,
    threshold: 5000,
  });

  // 10. OpEx Ratio (year-1 opex < 50% of year-1 revenue)
  const year1Opex =
    results.annualOpex.total.length > 0 ? results.annualOpex.total[0] : 0;
  const year1Revenue =
    results.annualRevenue.total.length > 0
      ? results.annualRevenue.total[0]
      : 0;
  const opexRatio = year1Revenue > 0 ? (year1Opex / year1Revenue) * 100 : 0;
  checks.push({
    id: "opex-ratio",
    category: "warning",
    label: "OpEx Ratio",
    status: opexRatio < 50 ? "pass" : "warning",
    detail:
      opexRatio < 50
        ? `Year-1 OpEx is ${opexRatio.toFixed(1)}% of revenue`
        : `Year-1 OpEx is ${opexRatio.toFixed(1)}% of revenue (>50% is unusual)`,
    value: opexRatio,
    threshold: 50,
  });

  // 11. Negative Cash Flow check
  const negativeCashYears = results.annualCashFlows
    .filter((cf) => cf.sponsorCash < 0)
    .map((cf) => cf.year);
  checks.push({
    id: "negative-cash-flow",
    category: "warning",
    label: "Negative Sponsor Cash",
    status: negativeCashYears.length === 0 ? "pass" : "warning",
    detail:
      negativeCashYears.length === 0
        ? "No years with negative sponsor cash flow"
        : `Negative sponsor cash in year(s): ${negativeCashYears.join(", ")}`,
    value: negativeCashYears.length,
  });

  return checks;
}
