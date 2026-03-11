import type { ModelInputs } from "./types";
import { runModel } from "./engine";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface MonteCarloParameter {
  path: string; // nested key path like "energy.capacityFactorPercent"
  label: string;
  distribution: "normal" | "triangular" | "uniform";
  low: number; // for uniform/triangular: minimum; for normal: mean - 2*std
  high: number; // for uniform/triangular: maximum; for normal: mean + 2*std
}

export interface PercentileStats {
  p5: number;
  p25: number;
  p50: number;
  p75: number;
  p95: number;
  mean: number;
  std: number;
}

export interface MonteCarloResult {
  iterations: number;
  irrDistribution: number[];
  npvDistribution: number[];
  lcoeDistribution: number[];
  dscrMinDistribution: number[];
  percentiles: {
    irr: PercentileStats;
    npv: PercentileStats;
    lcoe: PercentileStats;
    dscrMin: PercentileStats;
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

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

function getNestedValue(obj: Record<string, unknown>, path: string): number {
  const keys = path.split(".");
  let current: unknown = obj;
  for (const key of keys) {
    if (current == null || typeof current !== "object") return 0;
    current = (current as Record<string, unknown>)[key];
  }
  return typeof current === "number" ? current : 0;
}

/**
 * Box-Muller transform: returns a standard normal random variate.
 */
function boxMullerRandom(): number {
  let u1 = 0;
  let u2 = 0;
  // Avoid log(0)
  while (u1 === 0) u1 = Math.random();
  while (u2 === 0) u2 = Math.random();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

function sampleNormal(low: number, high: number): number {
  const mean = (low + high) / 2;
  const std = (high - low) / 4;
  const z = boxMullerRandom();
  return mean + z * std;
}

function sampleTriangular(low: number, high: number): number {
  const mode = (low + high) / 2;
  const u = Math.random();
  const fc = (mode - low) / (high - low);
  if (u < fc) {
    return low + Math.sqrt(u * (high - low) * (mode - low));
  }
  return high - Math.sqrt((1 - u) * (high - low) * (high - mode));
}

function sampleUniform(low: number, high: number): number {
  return low + Math.random() * (high - low);
}

function sampleValue(param: MonteCarloParameter): number {
  switch (param.distribution) {
    case "normal":
      return sampleNormal(param.low, param.high);
    case "triangular":
      return sampleTriangular(param.low, param.high);
    case "uniform":
      return sampleUniform(param.low, param.high);
  }
}

function percentile(sorted: number[], p: number): number {
  const idx = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(idx);
  const frac = idx - lower;
  if (lower + 1 < sorted.length) {
    return sorted[lower] + frac * (sorted[lower + 1] - sorted[lower]);
  }
  return sorted[lower];
}

function calcMean(arr: number[]): number {
  if (arr.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < arr.length; i++) sum += arr[i];
  return sum / arr.length;
}

function calcStd(arr: number[], mean: number): number {
  if (arr.length < 2) return 0;
  let sumSq = 0;
  for (let i = 0; i < arr.length; i++) {
    const d = arr[i] - mean;
    sumSq += d * d;
  }
  return Math.sqrt(sumSq / (arr.length - 1));
}

function computePercentileStats(values: number[]): PercentileStats {
  const sorted = [...values].sort((a, b) => a - b);
  const mean = calcMean(sorted);
  return {
    p5: percentile(sorted, 5),
    p25: percentile(sorted, 25),
    p50: percentile(sorted, 50),
    p75: percentile(sorted, 75),
    p95: percentile(sorted, 95),
    mean,
    std: calcStd(sorted, mean),
  };
}

// ---------------------------------------------------------------------------
// Default parameters by technology
// ---------------------------------------------------------------------------

const PARAMETER_LABELS: Record<string, string> = {
  "energy.capacityFactorPercent": "Capacity Factor",
  "revenue.ppaPricePerMWh": "PPA Price",
  "capex.modules": "Module Cost",
  "capex.turbines": "Turbine Cost",
  "capex.batteryModules": "Battery Cost",
  "opex.omPerKWYear": "O&M Cost",
  "financing.interestRatePercent": "Interest Rate",
  "energy.annualDegradationPercent": "Degradation Rate",
  "revenue.bessArbitrageRevenuePerKWYear": "Arbitrage Revenue",
  "revenue.capacityPricePerKWMonth": "Capacity Price",
};

const DEFAULT_PATHS: Record<string, string[]> = {
  solar: [
    "energy.capacityFactorPercent",
    "revenue.ppaPricePerMWh",
    "capex.modules",
    "opex.omPerKWYear",
    "financing.interestRatePercent",
    "energy.annualDegradationPercent",
  ],
  wind: [
    "energy.capacityFactorPercent",
    "revenue.ppaPricePerMWh",
    "capex.turbines",
    "opex.omPerKWYear",
    "financing.interestRatePercent",
    "energy.annualDegradationPercent",
  ],
  bess: [
    "revenue.bessArbitrageRevenuePerKWYear",
    "revenue.capacityPricePerKWMonth",
    "capex.batteryModules",
    "opex.omPerKWYear",
    "financing.interestRatePercent",
    "energy.annualDegradationPercent",
  ],
};

/**
 * Return technology-appropriate Monte Carlo parameters with +/-15-20% ranges
 * based on current input values.
 */
export function getDefaultMonteCarloParameters(
  inputs: ModelInputs,
): MonteCarloParameter[] {
  const technology = inputs.project.technology;
  const paths = DEFAULT_PATHS[technology] ?? DEFAULT_PATHS.solar;

  const result: MonteCarloParameter[] = [];
  for (const path of paths) {
    const baseValue = getNestedValue(
      inputs as unknown as Record<string, unknown>,
      path,
    );
    if (baseValue === 0) continue;

    // Use +-20% for cost parameters, +-15% for others
    const isCost =
      path.startsWith("capex.") || path.startsWith("opex.");
    const pct = isCost ? 0.2 : 0.15;

    result.push({
      path,
      label: PARAMETER_LABELS[path] ?? path.split(".").pop() ?? path,
      distribution: "normal" as const,
      low: baseValue * (1 - pct),
      high: baseValue * (1 + pct),
    });
  }
  return result;
}

// ---------------------------------------------------------------------------
// Simulation
// ---------------------------------------------------------------------------

/**
 * Run N iterations of the model with randomized inputs.
 * Default: 500 iterations.
 */
export function runMonteCarloSimulation(
  inputs: ModelInputs,
  parameters: MonteCarloParameter[],
  iterations: number = 500,
): MonteCarloResult {
  const irrDistribution: number[] = [];
  const npvDistribution: number[] = [];
  const lcoeDistribution: number[] = [];
  const dscrMinDistribution: number[] = [];

  for (let i = 0; i < iterations; i++) {
    // Apply all parameter samples to a clone
    let modified = inputs;
    for (const param of parameters) {
      const value = sampleValue(param);
      modified = setNestedValue(modified, param.path, value);
    }

    const results = runModel(modified);
    const r = results.returns;

    irrDistribution.push(r.leveredIrr);
    npvDistribution.push(r.npv);
    lcoeDistribution.push(r.lcoe);
    dscrMinDistribution.push(r.dscrMin);
  }

  return {
    iterations,
    irrDistribution,
    npvDistribution,
    lcoeDistribution,
    dscrMinDistribution,
    percentiles: {
      irr: computePercentileStats(irrDistribution),
      npv: computePercentileStats(npvDistribution),
      lcoe: computePercentileStats(lcoeDistribution),
      dscrMin: computePercentileStats(dscrMinDistribution),
    },
  };
}
