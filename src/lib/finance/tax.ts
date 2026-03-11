import type { TaxInputs, DepreciationRow } from "./types";

export function calculateTaxBenefits(
  taxInputs: TaxInputs,
  totalCapex: number,
  annualProduction: number[],
  annualRevenue: number[],
  annualOpex: number[],
  annualInterest: number[],
  depreciationSchedule: DepreciationRow[]
): {
  itcAmount: number;
  effectiveItcRate: number;
  ptcAnnual: number[];
  depreciableBasis: number;
  totalTaxShield: number[];
} {
  const years = annualRevenue.length;
  const isItc = taxInputs.creditType === "itc";

  const effectiveItcRate = isItc
    ? taxInputs.itcRatePercent +
      taxInputs.itcDomesticContentAdder +
      taxInputs.itcEnergyCommunityAdder +
      taxInputs.itcLowIncomeAdder
    : 0;

  const itcAmount = isItc ? totalCapex * effectiveItcRate / 100 : 0;
  const depreciableBasis = totalCapex - itcAmount * 0.5;

  const ptcAnnual: number[] = [];
  for (let i = 0; i < years; i++) {
    if (!isItc && i < taxInputs.ptcDurationYears) {
      ptcAnnual.push(
        annualProduction[i] *
          taxInputs.ptcRatePerMWh *
          Math.pow(1 + taxInputs.ptcEscalatorPercent / 100, i)
      );
    } else {
      ptcAnnual.push(0);
    }
  }

  const combinedTaxRate =
    taxInputs.federalTaxRatePercent / 100 +
    (taxInputs.stateTaxRatePercent / 100) *
      (1 - taxInputs.federalTaxRatePercent / 100);

  const totalTaxShield: number[] = [];
  for (let i = 0; i < years; i++) {
    const depreciation =
      i < depreciationSchedule.length
        ? depreciationSchedule[i].annualDepreciation
        : 0;

    const interest = i < annualInterest.length ? annualInterest[i] : 0;
    const taxableIncome =
      annualRevenue[i] - annualOpex[i] - depreciation - interest;

    const taxLossBenefit = Math.max(0, -taxableIncome * combinedTaxRate);
    const itcBenefit = isItc && i === 0 ? itcAmount : 0;

    totalTaxShield.push(itcBenefit + ptcAnnual[i] + taxLossBenefit);
  }

  return {
    itcAmount,
    effectiveItcRate,
    ptcAnnual,
    depreciableBasis,
    totalTaxShield,
  };
}
