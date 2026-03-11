import type { ModelInputs, ModelResults, WaterfallData, WaterfallItem } from "./types";
import { calculateProduction, computeProductionByPLevel } from "./production";
import { calculateRevenue } from "./revenue";
import { calculateCapEx } from "./capex";
import { calculateOpEx } from "./opex";
import { calculateDepreciation } from "./depreciation";
import { calculateTaxBenefits } from "./tax";
import { calculateDebt } from "./debt";
import { calculateTaxEquity } from "./tax-equity";
import { assembleCashFlows } from "./cashflow";
import { calculateReturns } from "./returns";
import { sum } from "./utils";
import { validateModel } from "./validation";

export function runModel(inputs: ModelInputs): ModelResults {
  const { project, energy, revenue, capex, opex, tax, financing, taxEquity, general } = inputs;

  // Step 1: Independent calculations
  const annualProduction = calculateProduction(project, energy);
  const productionByPLevel = computeProductionByPLevel(project, energy);
  const capexResult = calculateCapEx(project, capex);
  const opexResult = calculateOpEx(project, opex, energy, capexResult.totalCapex);

  // Step 2: Revenue (needs production)
  const revenueResult = calculateRevenue(project, revenue, annualProduction);

  // Step 3: Preliminary EBITDA for debt sizing
  const annualEBITDA = revenueResult.total.map((rev, i) => rev - opexResult.total[i]);

  // Step 4: Debt (needs CapEx + EBITDA)
  const debtResult = calculateDebt(financing, capexResult.totalCapex, annualEBITDA);

  // Step 5: Tax (needs CapEx, depreciation basis, production, revenue, opex, interest)
  const depreciableBasis = tax.creditType === "itc"
    ? capexResult.totalCapex - (capexResult.totalCapex * (tax.itcRatePercent + tax.itcDomesticContentAdder + tax.itcEnergyCommunityAdder + tax.itcLowIncomeAdder) / 100 * 0.5)
    : capexResult.totalCapex;

  const depreciationSchedule = calculateDepreciation(
    depreciableBasis, tax.macrsScheduleYears, tax.bonusDepreciationPercent, tax
  );

  const taxBenefits = calculateTaxBenefits(
    tax, capexResult.totalCapex, annualProduction,
    revenueResult.total, opexResult.total, debtResult.annualInterest,
    depreciationSchedule
  );

  // Step 6: Cash flow waterfall
  const cashFlows = assembleCashFlows(
    revenueResult.total, opexResult.total,
    debtResult.annualInterest, debtResult.annualPrincipal,
    financing.reserveMonths, taxEquity.flipYear,
    taxEquity.preFlipCashAllocPercent, taxEquity.postFlipCashAllocPercent,
    financing.cashSweepPercent, taxEquity.enabled
  );

  // Step 7: Tax equity allocation
  const distributableCash = cashFlows.map(cf => cf.distributableCash);
  const depreciationAmounts = depreciationSchedule.map(d => d.annualDepreciation);
  const taxEquityResult = calculateTaxEquity(
    taxEquity, capexResult.totalCapex, distributableCash,
    taxBenefits.itcAmount, depreciationAmounts
  );

  // Determine equity amounts
  const sponsorEquity = taxEquityResult
    ? capexResult.totalCapex - debtResult.debtAmount - taxEquityResult.taxEquityContribution
    : debtResult.equityAmount;

  const totalEquity = debtResult.equityAmount;

  // Step 8: Returns
  const returns = calculateReturns(
    capexResult.totalCapex, totalEquity, sponsorEquity,
    cashFlows, annualProduction, opexResult.total,
    general.discountRatePercent, debtResult.debtAmount,
    taxEquityResult?.taxEquityContribution ?? 0
  );

  // Step 9: Build waterfall visualization data
  const waterfall = buildWaterfallData(
    cashFlows, capexResult, debtResult, taxEquityResult, taxBenefits
  );

  // Step 10: Validation
  const partialResults: ModelResults = {
    annualProduction,
    productionByPLevel,
    annualRevenue: revenueResult,
    capex: capexResult,
    annualOpex: opexResult,
    annualCashFlows: cashFlows,
    debtSchedule: debtResult.schedule,
    depreciationSchedule,
    taxBenefits,
    returns,
    waterfall,
    validation: [],
  };

  const validation = validateModel(inputs, partialResults);

  return {
    ...partialResults,
    validation,
  };
}

function buildWaterfallData(
  cashFlows: ModelResults["annualCashFlows"],
  capex: ModelResults["capex"],
  debt: { debtAmount: number; equityAmount: number },
  taxEquityResult: { taxEquityContribution: number } | null,
  taxBenefits: ModelResults["taxBenefits"]
): WaterfallData {
  // Year 1 cash flow waterfall (representative)
  const avgYears = Math.min(10, cashFlows.length);
  const avgRevenue = sum(cashFlows.slice(0, avgYears).map(cf => cf.revenue)) / avgYears;
  const avgOpex = sum(cashFlows.slice(0, avgYears).map(cf => cf.opex)) / avgYears;
  const avgDebtService = sum(cashFlows.slice(0, avgYears).map(cf => cf.debtService)) / avgYears;
  const avgReserve = sum(cashFlows.slice(0, avgYears).map(cf => cf.reserveFunding)) / avgYears;
  const avgSweep = sum(cashFlows.slice(0, avgYears).map(cf => cf.cashSweep)) / avgYears;
  const avgTECash = sum(cashFlows.slice(0, avgYears).map(cf => cf.taxEquityCash)) / avgYears;
  const avgSponsor = sum(cashFlows.slice(0, avgYears).map(cf => cf.sponsorCash)) / avgYears;

  const cashFlowWaterfall: WaterfallItem[] = [
    { label: "Revenue", value: avgRevenue, type: "absolute" },
    { label: "Operating Expenses", value: -avgOpex, type: "relative" },
    { label: "EBITDA", value: avgRevenue - avgOpex, type: "total" },
    { label: "Debt Service", value: -avgDebtService, type: "relative" },
    { label: "Reserves", value: -avgReserve, type: "relative" },
    { label: "Cash Sweep", value: -avgSweep, type: "relative" },
    { label: "Tax Equity", value: -avgTECash, type: "relative" },
    { label: "Sponsor Cash", value: avgSponsor, type: "total" },
  ];

  // Capital structure waterfall
  const teContribution = taxEquityResult?.taxEquityContribution ?? 0;
  const sponsorEquity = capex.totalCapex - debt.debtAmount - teContribution;

  const sources: WaterfallItem[] = [
    { label: "Tax Equity", value: teContribution, type: "absolute" },
    { label: "Senior Debt", value: debt.debtAmount, type: "relative" },
    { label: "Sponsor Equity", value: sponsorEquity, type: "relative" },
    { label: "Total Sources", value: capex.totalCapex, type: "total" },
  ];

  const uses: WaterfallItem[] = [
    { label: "Hard Costs", value: capex.hardCosts, type: "absolute" },
    { label: "Soft Costs", value: capex.softCosts, type: "relative" },
    { label: "Contingency", value: capex.contingency, type: "relative" },
    { label: "Construction Financing", value: capex.constructionFinancing, type: "relative" },
    { label: "Total Uses", value: capex.totalCapex, type: "total" },
  ];

  // Tax benefit waterfall
  const totalDepreciation = sum(taxBenefits.totalTaxShield);
  const taxBenefitWaterfall: WaterfallItem[] = [
    { label: taxBenefits.itcAmount > 0 ? "ITC" : "PTC (10yr)", value: taxBenefits.itcAmount > 0 ? taxBenefits.itcAmount : sum(taxBenefits.ptcAnnual), type: "absolute" },
    { label: "Depreciation Shield", value: totalDepreciation - taxBenefits.itcAmount - sum(taxBenefits.ptcAnnual), type: "relative" },
    { label: "Total Tax Benefits", value: totalDepreciation, type: "total" },
  ];

  return {
    cashFlowWaterfall,
    capitalStructureWaterfall: { sources, uses },
    taxBenefitWaterfall,
  };
}
