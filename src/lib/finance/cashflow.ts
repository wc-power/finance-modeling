import type { AnnualCashFlow } from "./types";

export function assembleCashFlows(
  annualRevenue: number[],
  annualOpex: number[],
  debtInterest: number[],
  debtPrincipal: number[],
  reserveMonths: number,
  flipYear: number,
  preFlipCashPct: number,
  postFlipCashPct: number,
  cashSweepPct: number,
  taxEquityEnabled: boolean
): AnnualCashFlow[] {
  const years = annualRevenue.length;
  const cashFlows: AnnualCashFlow[] = [];

  for (let i = 0; i < years; i++) {
    const year = i + 1;
    const revenue = annualRevenue[i];
    const opex = annualOpex[i];
    const ebitda = revenue - opex;

    const interest = i < debtInterest.length ? debtInterest[i] : 0;
    const principal = i < debtPrincipal.length ? debtPrincipal[i] : 0;
    const debtService = interest + principal;

    const reserveFunding = i === 0 ? debtService * reserveMonths / 12 : 0;

    const cashAfterDebt = ebitda - debtService - reserveFunding;

    const cashSweep =
      cashAfterDebt > 0 && principal > 0
        ? cashAfterDebt * cashSweepPct / 100
        : 0;

    const distributableCash = cashAfterDebt - cashSweep;

    let taxEquityCash = 0;
    if (taxEquityEnabled) {
      const allocPct = year <= flipYear ? preFlipCashPct : postFlipCashPct;
      taxEquityCash = distributableCash * allocPct / 100;
    }

    const sponsorCash = distributableCash - taxEquityCash;

    cashFlows.push({
      year,
      revenue,
      opex,
      ebitda,
      debtInterest: interest,
      debtPrincipal: principal,
      debtService,
      reserveFunding,
      cashSweep,
      distributableCash,
      taxEquityCash,
      sponsorCash,
    });
  }

  return cashFlows;
}
