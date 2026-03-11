"use client";

import { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts";
import type { MonteCarloResult, PercentileStats } from "@/lib/finance/monte-carlo";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type MetricKey = "irr" | "npv" | "lcoe" | "dscrMin";

interface HistogramBin {
  binLabel: string;
  binMin: number;
  binMax: number;
  count: number;
  midpoint: number;
}

const METRIC_OPTIONS: { value: MetricKey; label: string }[] = [
  { value: "irr", label: "Levered IRR" },
  { value: "npv", label: "NPV" },
  { value: "lcoe", label: "LCOE" },
  { value: "dscrMin", label: "Min DSCR" },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function buildHistogram(values: number[], numBins: number): HistogramBin[] {
  if (values.length === 0) return [];

  const sorted = [...values].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];

  // Guard against all-same values
  const range = max - min || 1;
  const binWidth = range / numBins;

  const bins: HistogramBin[] = [];
  for (let i = 0; i < numBins; i++) {
    const binMin = min + i * binWidth;
    const binMax = min + (i + 1) * binWidth;
    bins.push({
      binLabel: "",
      binMin,
      binMax,
      count: 0,
      midpoint: (binMin + binMax) / 2,
    });
  }

  for (const v of values) {
    let idx = Math.floor((v - min) / binWidth);
    if (idx >= numBins) idx = numBins - 1;
    if (idx < 0) idx = 0;
    bins[idx].count++;
  }

  return bins;
}

function formatMetricValue(value: number, metric: MetricKey): string {
  switch (metric) {
    case "irr":
      return `${(value * 100).toFixed(2)}%`;
    case "npv":
      return `$${(value / 1e6).toFixed(1)}M`;
    case "lcoe":
      return `$${value.toFixed(2)}/MWh`;
    case "dscrMin":
      return `${value.toFixed(2)}x`;
  }
}

function formatAxisTick(value: number, metric: MetricKey): string {
  switch (metric) {
    case "irr":
      return `${(value * 100).toFixed(1)}%`;
    case "npv":
      return `$${(value / 1e6).toFixed(0)}M`;
    case "lcoe":
      return `$${value.toFixed(0)}`;
    case "dscrMin":
      return `${value.toFixed(2)}x`;
  }
}

function getDistribution(result: MonteCarloResult, metric: MetricKey): number[] {
  switch (metric) {
    case "irr":
      return result.irrDistribution;
    case "npv":
      return result.npvDistribution;
    case "lcoe":
      return result.lcoeDistribution;
    case "dscrMin":
      return result.dscrMinDistribution;
  }
}

function getPercentiles(result: MonteCarloResult, metric: MetricKey): PercentileStats {
  return result.percentiles[metric];
}

/**
 * Interpolate between three colors based on a 0-1 ratio:
 *   0.0 = red (#ff4757), 0.5 = amber (#ffaa00), 1.0 = green (#00ff88)
 */
function interpolateColor(ratio: number): string {
  const r0 = 0xff, g0 = 0x47, b0 = 0x57; // red
  const r1 = 0xff, g1 = 0xaa, b1 = 0x00; // amber
  const r2 = 0x00, g2 = 0xff, b2 = 0x88; // green

  let r: number, g: number, b: number;
  if (ratio <= 0.5) {
    const t = ratio / 0.5;
    r = Math.round(r0 + (r1 - r0) * t);
    g = Math.round(g0 + (g1 - g0) * t);
    b = Math.round(b0 + (b1 - b0) * t);
  } else {
    const t = (ratio - 0.5) / 0.5;
    r = Math.round(r1 + (r2 - r1) * t);
    g = Math.round(g1 + (g2 - g1) * t);
    b = Math.round(b1 + (b2 - b1) * t);
  }
  return `rgb(${r},${g},${b})`;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface MonteCarloChartProps {
  result: MonteCarloResult;
}

export function MonteCarloChart({ result }: MonteCarloChartProps) {
  const [metric, setMetric] = useState<MetricKey>("irr");

  const distribution = useMemo(
    () => getDistribution(result, metric),
    [result, metric],
  );

  const stats = useMemo(
    () => getPercentiles(result, metric),
    [result, metric],
  );

  const bins = useMemo(
    () => buildHistogram(distribution, 30),
    [distribution],
  );

  // For LCOE, lower is better, so invert the color gradient
  const invertGradient = metric === "lcoe";

  return (
    <div className="space-y-4">
      {/* Metric selector */}
      <div className="flex items-center gap-3">
        <span className="font-mono text-xs text-muted-foreground">Metric:</span>
        <div className="flex gap-1">
          {METRIC_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setMetric(opt.value)}
              className={`rounded px-2.5 py-1 font-mono text-xs transition-colors ${
                metric === opt.value
                  ? "bg-[#00ff88]/20 text-[#00ff88] ring-1 ring-[#00ff88]/40"
                  : "bg-white/5 text-muted-foreground hover:bg-white/10"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Histogram */}
      <ResponsiveContainer width="100%" height={340}>
        <BarChart
          data={bins}
          margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(0,255,136,0.1)"
            vertical={false}
          />
          <XAxis
            dataKey="midpoint"
            tickFormatter={(v: number) => formatAxisTick(v, metric)}
            tick={{ fill: "#94a3b8", fontSize: 10, fontFamily: "'JetBrains Mono', monospace" }}
            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
            tickLine={{ stroke: "rgba(255,255,255,0.1)" }}
            interval="preserveStartEnd"
            tickCount={8}
          />
          <YAxis
            tick={{ fill: "#94a3b8", fontSize: 10, fontFamily: "'JetBrains Mono', monospace" }}
            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
            tickLine={{ stroke: "rgba(255,255,255,0.1)" }}
            label={{
              value: "Frequency",
              angle: -90,
              position: "insideLeft",
              style: { fill: "#94a3b8", fontSize: 10, fontFamily: "'JetBrains Mono', monospace" },
            }}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload || payload.length === 0) return null;
              const data = payload[0].payload as HistogramBin;
              return (
                <div className="rounded border border-[#00ff88]/30 bg-[#0a0f0a]/95 px-3 py-2 font-mono text-xs shadow-lg backdrop-blur">
                  <p className="text-[#00d4ff]">
                    {formatMetricValue(data.binMin, metric)} &ndash; {formatMetricValue(data.binMax, metric)}
                  </p>
                  <p className="text-[#00ff88]">
                    Count: {data.count} ({((data.count / result.iterations) * 100).toFixed(1)}%)
                  </p>
                </div>
              );
            }}
          />

          {/* Percentile reference lines */}
          <ReferenceLine
            x={stats.p5}
            stroke="#ffaa00"
            strokeDasharray="4 4"
            strokeWidth={1.5}
            label={{
              value: "P5",
              position: "top",
              fill: "#ffaa00",
              fontSize: 10,
              fontFamily: "'JetBrains Mono', monospace",
            }}
          />
          <ReferenceLine
            x={stats.p50}
            stroke="#00d4ff"
            strokeDasharray="4 4"
            strokeWidth={2}
            label={{
              value: "P50",
              position: "top",
              fill: "#00d4ff",
              fontSize: 10,
              fontFamily: "'JetBrains Mono', monospace",
            }}
          />
          <ReferenceLine
            x={stats.p95}
            stroke="#ffaa00"
            strokeDasharray="4 4"
            strokeWidth={1.5}
            label={{
              value: "P95",
              position: "top",
              fill: "#ffaa00",
              fontSize: 10,
              fontFamily: "'JetBrains Mono', monospace",
            }}
          />

          <Bar dataKey="count" radius={[2, 2, 0, 0]}>
            {bins.map((bin, index) => {
              const ratio = bins.length > 1 ? index / (bins.length - 1) : 0.5;
              const color = interpolateColor(invertGradient ? 1 - ratio : ratio);
              return <Cell key={index} fill={color} fillOpacity={0.75} />;
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Statistics table */}
      <div className="rounded-lg border border-[#00ff88]/20 bg-[#00ff88]/[0.02] p-4">
        <h4 className="mb-3 font-mono text-xs font-semibold uppercase tracking-widest text-[#00d4ff]">
          Distribution Statistics ({result.iterations} iterations)
        </h4>
        <div className="grid grid-cols-7 gap-1 text-center">
          {/* Header */}
          {["Mean", "Std Dev", "P5", "P25", "P50", "P75", "P95"].map(
            (label) => (
              <div
                key={label}
                className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
              >
                {label}
              </div>
            ),
          )}
          {/* Values */}
          <div className="font-mono text-xs tabular-nums text-[#00ff88]">
            {formatMetricValue(stats.mean, metric)}
          </div>
          <div className="font-mono text-xs tabular-nums text-muted-foreground">
            {formatMetricValue(stats.std, metric)}
          </div>
          <div className="font-mono text-xs tabular-nums text-[#ffaa00]">
            {formatMetricValue(stats.p5, metric)}
          </div>
          <div className="font-mono text-xs tabular-nums text-foreground">
            {formatMetricValue(stats.p25, metric)}
          </div>
          <div className="font-mono text-xs tabular-nums text-[#00d4ff]">
            {formatMetricValue(stats.p50, metric)}
          </div>
          <div className="font-mono text-xs tabular-nums text-foreground">
            {formatMetricValue(stats.p75, metric)}
          </div>
          <div className="font-mono text-xs tabular-nums text-[#ffaa00]">
            {formatMetricValue(stats.p95, metric)}
          </div>
        </div>
      </div>
    </div>
  );
}
