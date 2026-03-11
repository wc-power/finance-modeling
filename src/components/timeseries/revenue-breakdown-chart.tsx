"use client";

import { useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useModelStore } from "@/lib/store/model-store";
import { CHART_HELP } from "@/lib/finance/help-texts";

const SERIES = [
  { key: "ppa", label: "PPA", color: "#00ff88" },
  { key: "merchant", label: "Merchant", color: "#00d4ff" },
  { key: "rec", label: "REC", color: "#a855f7" },
  { key: "capacity", label: "Capacity", color: "#ffaa00" },
  { key: "bessArbitrage", label: "BESS Arbitrage", color: "#ff4757" },
  { key: "bessAncillary", label: "BESS Ancillary", color: "#ff6b9d" },
  { key: "bessTolling", label: "BESS Tolling", color: "#f59e0b" },
] as const;

type SeriesKey = (typeof SERIES)[number]["key"];

type RevenueDatum = { year: number } & Partial<Record<SeriesKey, number>>;

export function RevenueBreakdownChart() {
  const annualRevenue = useModelStore((s) => s.results?.annualRevenue);

  const activeSeries = useMemo(() => {
    if (!annualRevenue) return [];
    return SERIES.filter((s) => {
      const arr = annualRevenue[s.key];
      return arr.some((v) => v !== 0);
    });
  }, [annualRevenue]);

  const chartConfig = useMemo<ChartConfig>(() => {
    const config: ChartConfig = {};
    for (const s of activeSeries) {
      config[s.key] = { label: s.label, color: s.color };
    }
    return config;
  }, [activeSeries]);

  const data = useMemo<RevenueDatum[]>(() => {
    if (!annualRevenue || activeSeries.length === 0) return [];
    const len = annualRevenue.total.length;
    const result: RevenueDatum[] = [];
    for (let i = 0; i < len; i++) {
      const datum: RevenueDatum = { year: i + 1 };
      for (const s of activeSeries) {
        datum[s.key] = annualRevenue[s.key][i] / 1e6;
      }
      result.push(datum);
    }
    return result;
  }, [annualRevenue, activeSeries]);

  if (data.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue Breakdown</CardTitle>
        <CardDescription>{CHART_HELP.revenueBreakdown.tooltip}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="year"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(v: number) => `$${v.toFixed(1)}M`}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  labelFormatter={(label) => `Year ${label}`}
                  formatter={(value) => {
                    const num = Number(value);
                    return `$${num.toFixed(2)}M`;
                  }}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} />
            <defs>
              {activeSeries.map((s) => (
                <linearGradient
                  key={s.key}
                  id={`rev-${s.key}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor={`var(--color-${s.key})`}
                    stopOpacity={0.4}
                  />
                  <stop
                    offset="95%"
                    stopColor={`var(--color-${s.key})`}
                    stopOpacity={0.05}
                  />
                </linearGradient>
              ))}
            </defs>
            {activeSeries.map((s) => (
              <Area
                key={s.key}
                dataKey={s.key}
                type="monotone"
                stackId="revenue"
                stroke={`var(--color-${s.key})`}
                strokeWidth={2}
                fill={`url(#rev-${s.key})`}
              />
            ))}
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
