import { irr, npv } from "financial";
import type { AnnualCashFlow, ReturnMetrics } from "./types";
import { sum } from "./utils";

export function calculateReturns(
  totalCapex: number,
  totalEquity: number,
  sponsorEquity: number,
  annualCashFlows: AnnualCashFlow[],
  annualProduction: number[],
  annualOpex: number[],
  discountRatePercent: number,
  debtAmount: number,
  taxEquityContribution: number
): ReturnMetrics {
  const discountRate = discountRatePercent / 100;

  const ebitdaSeries = annualCashFlows.map((cf) => cf.ebitda);
  const sponsorCashSeries = annualCashFlows.map((cf) => cf.sponsorCash);
  const revenueSeries = annualCashFlows.map((cf) => cf.revenue);

  // Unlevered IRR: project-level cash flows
  const unleveredFlows = [-totalCapex, ...ebitdaSeries];
  let unleveredIrr = irr(unleveredFlows);
  if (isNaN(unleveredIrr) || !isFinite(unleveredIrr)) {
    unleveredIrr = 0;
  }

  // Levered IRR: sponsor equity cash flows
  const leveredFlows = [-sponsorEquity, ...sponsorCashSeries];
  let leveredIrr = irr(leveredFlows);
  if (isNaN(leveredIrr) || !isFinite(leveredIrr)) {
    leveredIrr = 0;
  }

  // NPV of project cash flows
  const npvFlows = [-totalCapex, ...ebitdaSeries];
  const projectNpv = npv(discountRate, npvFlows);

  // LCOE: sum(discounted costs) / sum(discounted energy)
  const costs = [totalCapex, ...annualOpex];
  const energy = [0, ...annualProduction];

  let discountedCostSum = 0;
  let discountedEnergySum = 0;
  for (let i = 0; i < costs.length; i++) {
    const factor = Math.pow(1 + discountRate, i);
    discountedCostSum += costs[i] / factor;
    discountedEnergySum += energy[i] / factor;
  }
  const lcoe = discountedEnergySum > 0 ? discountedCostSum / discountedEnergySum : 0;

  // DSCR min and average
  const dscrValues = annualCashFlows
    .filter((cf) => cf.debtService > 0)
    .map((cf) => cf.ebitda / cf.debtService);

  const dscrMin = dscrValues.length > 0 ? Math.min(...dscrValues) : Infinity;
  const dscrAvg =
    dscrValues.length > 0 ? sum(dscrValues) / dscrValues.length : Infinity;

  // Simple payback: first year where cumulative sponsor cash >= sponsorEquity
  let cumulativeSponsorCash = 0;
  let paybackYears = annualCashFlows.length;
  for (let i = 0; i < annualCashFlows.length; i++) {
    cumulativeSponsorCash += sponsorCashSeries[i];
    if (cumulativeSponsorCash >= sponsorEquity) {
      paybackYears = i + 1;
      break;
    }
  }

  // Discounted payback
  let cumulativeDiscounted = 0;
  let discountedPaybackYears = annualCashFlows.length;
  for (let i = 0; i < annualCashFlows.length; i++) {
    const discounted = sponsorCashSeries[i] / Math.pow(1 + discountRate, i + 1);
    cumulativeDiscounted += discounted;
    if (cumulativeDiscounted >= sponsorEquity) {
      discountedPaybackYears = i + 1;
      break;
    }
  }

  // Cash-on-cash return per year
  const cashOnCashReturn = sponsorCashSeries.map((cash) =>
    sponsorEquity > 0 ? (cash / sponsorEquity) * 100 : 0
  );

  const totalLifetimeRevenue = sum(revenueSeries);

  return {
    leveredIrr,
    unleveredIrr,
    npv: projectNpv,
    lcoe,
    dscrMin,
    dscrAvg,
    paybackYears,
    discountedPaybackYears,
    cashOnCashReturn,
    totalCapex,
    totalLifetimeRevenue,
    totalEquityRequired: sponsorEquity,
  };
}
