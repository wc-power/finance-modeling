export function sum(arr: number[]): number {
  return arr.reduce((acc, val) => acc + val, 0);
}

export function escalate(
  base: number,
  escalatorPct: number,
  years: number
): number[] {
  const rate = escalatorPct / 100;
  return Array.from({ length: years }, (_, i) => base * Math.pow(1 + rate, i));
}

export function degrade(
  base: number,
  degradationPct: number,
  years: number
): number[] {
  const rate = degradationPct / 100;
  return Array.from({ length: years }, (_, i) => base * Math.pow(1 - rate, i));
}

export function discountSeries(
  cashFlows: number[],
  ratePct: number
): number[] {
  const rate = ratePct / 100;
  return cashFlows.map((cf, i) => cf / Math.pow(1 + rate, i + 1));
}

export function addSeries(...arrays: number[][]): number[] {
  if (arrays.length === 0) return [];
  const maxLen = Math.max(...arrays.map((a) => a.length));
  return Array.from({ length: maxLen }, (_, i) =>
    arrays.reduce((acc, arr) => acc + (arr[i] ?? 0), 0)
  );
}

export function subtractSeries(a: number[], b: number[]): number[] {
  const maxLen = Math.max(a.length, b.length);
  return Array.from(
    { length: maxLen },
    (_, i) => (a[i] ?? 0) - (b[i] ?? 0)
  );
}

export function cumulativeSum(arr: number[]): number[] {
  let running = 0;
  return arr.map((val) => {
    running += val;
    return running;
  });
}

export function fillArray(value: number, length: number): number[] {
  return Array.from({ length }, () => value);
}
