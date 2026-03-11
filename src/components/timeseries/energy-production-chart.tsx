"use client";

import { useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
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

interface ProductionDatum {
  year: number;
  production: number;
}

export function EnergyProductionChart() {
  const annualProduction = useModelStore((s) => s.results?.annualProduction);

  const useGWh = useMemo(() => {
    if (!annualProduction || annualProduction.length === 0) return false;
    return annualProduction[0] > 1_000_000;
  }, [annualProduction]);

  const chartConfig = useMemo<ChartConfig>(
    () => ({
      production: {
        label: useGWh ? "Production (GWh)" : "Production (MWh)",
        color: "#00ff88",
      },
    }),
    [useGWh],
  );

  const data = useMemo<ProductionDatum[]>(() => {
    if (!annualProduction) return [];
    const divisor = useGWh ? 1_000 : 1;
    return annualProduction.map((mwh, i) => ({
      year: i + 1,
      production: mwh / divisor,
    }));
  }, [annualProduction, useGWh]);

  if (data.length === 0) return null;

  const unit = useGWh ? "GWh" : "MWh";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Energy Production</CardTitle>
        <CardDescription>
          {CHART_HELP.energyProduction.tooltip}
          {CHART_HELP.energyProduction.formula && (
            <span className="mt-1 block font-mono text-[10px]">
              {CHART_HELP.energyProduction.formula}
            </span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <LineChart data={data}>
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
              tickFormatter={(v: number) =>
                `${v.toLocaleString(undefined, { maximumFractionDigits: 0 })} ${unit}`
              }
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  labelFormatter={(label) => `Year ${label}`}
                  formatter={(value) => {
                    const num = Number(value);
                    return `${num.toLocaleString(undefined, { maximumFractionDigits: 1 })} ${unit}`;
                  }}
                />
              }
            />
            <Line
              dataKey="production"
              type="monotone"
              stroke="var(--color-production)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
