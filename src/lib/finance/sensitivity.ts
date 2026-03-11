import type { ModelInputs, ReturnMetrics } from "./types";
import { runModel } from "./engine";

export interface TornadoResult {
  parameter: string;
  label: string;
  baseValue: number;
  lowValue: number;
  highValue: number;
  lowIrr: number;
  highIrr: number;
  lowNpv: number;
  highNpv: number;
  irrSwing: number;
}

export interface ScenarioResult {
  name: string;
  returns: ReturnMetrics;
}

type NestedKeyOf<T> = T extends object
  ? { [K in keyof T]: K extends string
      ? T[K] extends object
        ? `${K}.${NestedKeyOf<T[K]>}`
        : `${K}`
      : never
    }[keyof T]
  : never;

function getNestedValue(obj: Record<string, unknown>, path: string): number {
  const keys = path.split(".");
  let current: unknown = obj;
  for (const key of keys) {
    if (current == null || typeof current !== "object") return 0;
    current = (current as Record<string, unknown>)[key];
  }
  return typeof current === "number" ? current : 0;
}

function setNestedValue<T>(obj: T, path: string, value: number): T {
  const clone = JSON.parse(JSON.stringify(obj)) as T;
  const keys = path.split(".");
  let current: Record<string, unknown> = clone as Record<string, unknown>;
  for (let i = 0; i < keys.length - 1; i++) {
    current = current[keys[i]] as Record<string, unknown>;
  }
  current[keys[keys.length - 1]] = value;
  return clone;
}

const PARAMETER_LABELS: Record<string, string> = {
  "energy.capacityFactorPercent": "Capacity Factor",
  "revenue.ppaPricePerMWh": "PPA Price",
  "capex.modules": "Module Cost",
  "capex.turbines": "Turbine Cost",
  "capex.batteryModules": "Battery Cost",
  "opex.omPerKWYear": "O&M Cost",
  "financing.interestRatePercent": "Interest Rate",
  "financing.maxLeveragePercent": "Leverage",
  "tax.itcRatePercent": "ITC Rate",
  "tax.ptcRatePerMWh": "PTC Rate",
  "general.discountRatePercent": "Discount Rate",
  "energy.annualDegradationPercent": "Degradation Rate",
  "revenue.merchantPricePerMWh": "Merchant Price",
  "revenue.capacityPricePerKWMonth": "Capacity Price",
};

export const DEFAULT_TORNADO_PARAMETERS: Record<string, string[]> = {
  solar: [
    "energy.capacityFactorPercent",
    "revenue.ppaPricePerMWh",
    "capex.modules",
    "opex.omPerKWYear",
    "financing.interestRatePercent",
    "tax.itcRatePercent",
    "general.discountRatePercent",
    "energy.annualDegradationPercent",
  ],
  wind: [
    "energy.capacityFactorPercent",
    "revenue.ppaPricePerMWh",
    "capex.turbines",
    "opex.omPerKWYear",
    "financing.interestRatePercent",
    "tax.ptcRatePerMWh",
    "general.discountRatePercent",
    "energy.annualDegradationPercent",
  ],
  bess: [
    "revenue.bessArbitrageRevenuePerKWYear",
    "revenue.capacityPricePerKWMonth",
    "capex.batteryModules",
    "opex.omPerKWYear",
    "financing.interestRatePercent",
    "tax.itcRatePercent",
    "general.discountRatePercent",
    "energy.annualDegradationPercent",
  ],
};

export function runTornadoAnalysis(
  baseInputs: ModelInputs,
  parameters: string[],
  variationPercent: number = 15
): TornadoResult[] {
  const baseResults = runModel(baseInputs);
  const results: TornadoResult[] = [];

  for (const param of parameters) {
    const baseValue = getNestedValue(baseInputs as unknown as Record<string, unknown>, param);
    if (baseValue === 0) continue;

    const variation = baseValue * variationPercent / 100;
    const lowValue = baseValue - variation;
    const highValue = baseValue + variation;

    const lowInputs = setNestedValue(baseInputs, param, lowValue);
    const highInputs = setNestedValue(baseInputs, param, highValue);

    const lowResults = runModel(lowInputs);
    const highResults = runModel(highInputs);

    results.push({
      parameter: param,
      label: PARAMETER_LABELS[param] ?? param.split(".").pop() ?? param,
      baseValue,
      lowValue,
      highValue,
      lowIrr: lowResults.returns.leveredIrr,
      highIrr: highResults.returns.leveredIrr,
      lowNpv: lowResults.returns.npv,
      highNpv: highResults.returns.npv,
      irrSwing: Math.abs(highResults.returns.leveredIrr - lowResults.returns.leveredIrr),
    });
  }

  return results.sort((a, b) => b.irrSwing - a.irrSwing);
}

export function runScenarioAnalysis(
  baseInputs: ModelInputs,
  scenarios: { name: string; overrides: Partial<ModelInputs> }[]
): ScenarioResult[] {
  return scenarios.map(scenario => {
    const merged = deepMerge(baseInputs, scenario.overrides);
    const results = runModel(merged);
    return { name: scenario.name, returns: results.returns };
  });
}

function deepMerge<T>(base: T, overrides: Partial<T>): T {
  const result = JSON.parse(JSON.stringify(base)) as T;
  for (const key of Object.keys(overrides as object)) {
    const val = (overrides as Record<string, unknown>)[key];
    if (val && typeof val === "object" && !Array.isArray(val)) {
      (result as Record<string, unknown>)[key] = deepMerge(
        (result as Record<string, unknown>)[key] as Record<string, unknown>,
        val as Record<string, unknown>
      );
    } else if (val !== undefined) {
      (result as Record<string, unknown>)[key] = val;
    }
  }
  return result;
}
