import type { ProjectInputs, EnergyInputs, OpExInputs } from "./types";
import { KW_PER_MW } from "./constants";
import { escalate, addSeries, fillArray } from "./utils";

export function calculateOpEx(
  project: ProjectInputs,
  opex: OpExInputs,
  energy?: EnergyInputs,
  totalCapex?: number
): {
  om: number[];
  insurance: number[];
  landLease: number[];
  assetManagement: number[];
  propertyTax: number[];
  augmentation: number[];
  total: number[];
} {
  const capacityKW = project.nameplateMW * KW_PER_MW;
  const years = project.projectLifeYears;
  const esc = opex.escalatorPercent;

  const om = escalate(opex.omPerKWYear * capacityKW, opex.omEscalatorPercent ?? esc, years);
  const insurance = escalate(opex.insurancePerKWYear * capacityKW, opex.insuranceEscalatorPercent ?? esc, years);
  const landLease = escalate(opex.landLeasePerKWYear * capacityKW, opex.landLeaseEscalatorPercent ?? esc, years);
  const assetManagement = escalate(
    opex.assetManagementPerKWYear * capacityKW,
    opex.assetManagementEscalatorPercent ?? esc,
    years
  );
  // Property tax: flat $/kW-yr or assessed-value methodology
  let propertyTax: number[];
  if (opex.propertyTaxMethod === "assessed-value" && totalCapex != null && totalCapex > 0) {
    propertyTax = calculateAssessedValuePropertyTax(opex, years, totalCapex);
  } else {
    // Flat $/kW-yr (backward compatible default)
    propertyTax = escalate(
      opex.propertyTaxPerKWYear * capacityKW,
      opex.propertyTaxEscalatorPercent ?? esc,
      years
    );
  }

  // Augmentation / major maintenance reserve costs
  const augmentation = fillArray(0, years);

  // BESS augmentation: periodic capacity augmentation to offset degradation
  if (project.technology === "bess" && opex.bessAugmentationEnabled) {
    const interval = opex.bessAugmentationIntervalYears;
    const durationHours = energy?.bessDurationHours ?? 4;
    const augEscRate = opex.bessAugmentationEscalatorPercent / 100;

    if (interval > 0) {
      for (let yr = interval; yr <= years; yr += interval) {
        // yr is 1-indexed operational year; array index is yr-1
        const idx = yr - 1;
        // cost = nameplateMW * 1000 (kW) * duration (h) * $/kWh * (1+esc)^year
        const cost =
          project.nameplateMW * KW_PER_MW * durationHours *
          opex.bessAugmentationCostPerKWh *
          Math.pow(1 + augEscRate, yr);
        augmentation[idx] += cost;
      }
    }

    // Major refurbishment: single spike at the specified year
    if (opex.bessMajorRefurbishmentYear > 0 && opex.bessMajorRefurbishmentYear <= years) {
      const refurbIdx = opex.bessMajorRefurbishmentYear - 1;
      const refurbCost = project.nameplateMW * KW_PER_MW * opex.bessMajorRefurbishmentCostPerKW;
      augmentation[refurbIdx] += refurbCost;
    }
  }

  // Solar inverter replacement: single spike at the specified year
  if (project.technology === "solar" && opex.inverterReplacementEnabled) {
    if (opex.inverterReplacementYear > 0 && opex.inverterReplacementYear <= years) {
      const invIdx = opex.inverterReplacementYear - 1;
      const invCost = project.nameplateMW * KW_PER_MW * opex.inverterReplacementCostPerKW;
      augmentation[invIdx] += invCost;
    }
  }

  const total = addSeries(om, insurance, landLease, assetManagement, propertyTax, augmentation);

  return { om, insurance, landLease, assetManagement, propertyTax, augmentation, total };
}

/**
 * Assessed-value property tax methodology.
 *
 * Year 1 assessed value = totalCapex * (assessmentRatePercent / 100)
 * Each subsequent year: assessedValue *= (1 - assessmentDeclinePercent / 100)
 * Annual property tax = assessedValue * (millRate / 1000)
 *
 * PILOT: if enabled, use fixed pilotAnnualPayment for pilotDurationYears,
 *        then switch to assessed-value calculation for remaining years.
 * Abatement: reduce computed tax by abatementPercent for abatementDurationYears.
 */
function calculateAssessedValuePropertyTax(
  opex: OpExInputs,
  years: number,
  totalCapex: number
): number[] {
  const result = fillArray(0, years);
  const declineRate = opex.assessmentDeclinePercent / 100;
  const millRateFraction = opex.millRate / 1000;

  // Build the assessed-value-based tax for every year
  let assessedValue = totalCapex * (opex.assessmentRatePercent / 100);
  const assessedTax = fillArray(0, years);
  for (let i = 0; i < years; i++) {
    assessedTax[i] = assessedValue * millRateFraction;
    assessedValue *= (1 - declineRate);
  }

  // Determine base tax per year (PILOT overrides early years)
  if (opex.pilotEnabled && opex.pilotDurationYears > 0) {
    const pilotYears = Math.min(opex.pilotDurationYears, years);
    for (let i = 0; i < pilotYears; i++) {
      result[i] = opex.pilotAnnualPayment;
    }
    for (let i = pilotYears; i < years; i++) {
      result[i] = assessedTax[i];
    }
  } else {
    for (let i = 0; i < years; i++) {
      result[i] = assessedTax[i];
    }
  }

  // Apply abatement reduction
  if (opex.abatementPercent > 0 && opex.abatementDurationYears > 0) {
    const abateFraction = opex.abatementPercent / 100;
    const abateYears = Math.min(opex.abatementDurationYears, years);
    for (let i = 0; i < abateYears; i++) {
      result[i] *= (1 - abateFraction);
    }
  }

  return result;
}
