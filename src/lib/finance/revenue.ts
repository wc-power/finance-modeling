import type { ProjectInputs, RevenueInputs } from "./types";
import { KW_PER_MW, MONTHS_PER_YEAR } from "./constants";
import { addSeries } from "./utils";

export function calculateRevenue(
  project: ProjectInputs,
  revenue: RevenueInputs,
  annualProduction: number[]
): {
  ppa: number[];
  merchant: number[];
  rec: number[];
  capacity: number[];
  bessArbitrage: number[];
  bessAncillary: number[];
  bessTolling: number[];
  total: number[];
} {
  const years = project.projectLifeYears;
  const capacityKW = project.nameplateMW * KW_PER_MW;

  const ppaEscalator = revenue.ppaEscalatorPercent / 100;
  const merchantFraction = revenue.merchantFractionPercent / 100;
  const merchantEscalator = revenue.merchantEscalatorPercent / 100;
  const merchantHaircut = revenue.merchantHaircutPercent / 100;
  const recEscalator = revenue.recEscalatorPercent / 100;
  const capacityEscalator = revenue.capacityEscalatorPercent / 100;
  const effectiveCapacity = revenue.effectiveCapacityPercent / 100;

  // Price curve helpers: determine if curves are active and
  // safely access curve values (repeat last value if curve is shorter than project life)
  const useMerchantCurve =
    revenue.usePriceCurves && revenue.merchantPriceCurve.length > 0;
  const useRecCurve =
    revenue.usePriceCurves && revenue.recPriceCurve.length > 0;
  const useCapacityCurve =
    revenue.usePriceCurves && revenue.capacityPriceCurve.length > 0;

  function curveValue(curve: number[], index: number): number {
    if (index < curve.length) return curve[index];
    return curve[curve.length - 1]; // repeat last value
  }

  // BESS Tolling parameters
  const tollingEnabled =
    project.technology === "bess" && revenue.bessTollingEnabled;
  const tollingEscalator = revenue.bessTollingEscalatorPercent / 100;

  const ppa: number[] = [];
  const merchant: number[] = [];
  const rec: number[] = [];
  const capacity: number[] = [];
  const bessArbitrage: number[] = [];
  const bessAncillary: number[] = [];
  const bessTolling: number[] = [];

  for (let i = 0; i < years; i++) {
    const year = i + 1;
    const production = annualProduction[i];
    const withinPpaTenor = year <= revenue.ppaTenorYears;
    const withinTollingTenor = tollingEnabled && year <= revenue.bessTollingTenorYears;

    // Merchant price: use curve or escalate from base, then apply haircut
    const baseMerchantPrice = useMerchantCurve
      ? curveValue(revenue.merchantPriceCurve, i)
      : revenue.merchantPricePerMWh * Math.pow(1 + merchantEscalator, i);
    const effectiveMerchantPrice = baseMerchantPrice * (1 - merchantHaircut);

    if (withinPpaTenor) {
      const escalatedPpaPrice =
        revenue.ppaPricePerMWh * Math.pow(1 + ppaEscalator, i);
      ppa.push(production * (1 - merchantFraction) * escalatedPpaPrice);
      merchant.push(
        production * merchantFraction * effectiveMerchantPrice
      );
    } else {
      ppa.push(0);
      merchant.push(production * effectiveMerchantPrice);
    }

    // REC price: use curve or escalate from base
    const recPrice = useRecCurve
      ? curveValue(revenue.recPriceCurve, i)
      : revenue.recPricePerMWh * Math.pow(1 + recEscalator, i);
    rec.push(production * recPrice);

    // Capacity price: use curve or escalate from base
    const capacityPrice = useCapacityCurve
      ? curveValue(revenue.capacityPriceCurve, i)
      : revenue.capacityPricePerKWMonth * Math.pow(1 + capacityEscalator, i);
    capacity.push(
      capacityKW *
        effectiveCapacity *
        capacityPrice *
        MONTHS_PER_YEAR
    );

    if (project.technology === "bess") {
      if (withinTollingTenor) {
        // During tolling period: tolling replaces arbitrage + ancillary
        bessArbitrage.push(0);
        bessAncillary.push(0);

        // Fixed tolling fee: capacityKW * $/kW-mo * 12 * escalation^i
        const fixedFee =
          capacityKW *
          revenue.bessTollingFeePerKWMonth *
          MONTHS_PER_YEAR *
          Math.pow(1 + tollingEscalator, i);

        // Variable O&M pass-through: dispatch MWh * $/MWh
        const variableOM = production * revenue.bessTollingVariableOMPerMWh;

        bessTolling.push(fixedFee + variableOM);
      } else {
        // After tolling expires (or tolling not enabled): merchant arbitrage + ancillary
        const degradationFactor =
          annualProduction[0] > 0 ? annualProduction[i] / annualProduction[0] : 1;
        bessArbitrage.push(
          capacityKW * revenue.bessArbitrageRevenuePerKWYear * degradationFactor
        );
        bessAncillary.push(capacityKW * revenue.bessAncillaryRevenuePerKWYear);
        bessTolling.push(0);
      }
    } else {
      bessArbitrage.push(0);
      bessAncillary.push(0);
      bessTolling.push(0);
    }
  }

  const total = addSeries(ppa, merchant, rec, capacity, bessArbitrage, bessAncillary, bessTolling);

  return { ppa, merchant, rec, capacity, bessArbitrage, bessAncillary, bessTolling, total };
}
