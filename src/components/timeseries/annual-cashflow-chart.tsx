"use client";

import { useMemo } from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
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

const chartConfig = {
  revenue: { label: "Revenue", color: "#00ff88" },
  opex: { label: "OpEx", color: "#ff4757" },
  debtService: { label: "Debt Service", color: "#ffaa00" },
  sponsorCash: { label: "Sponsor Cash", color: "#00d4ff" },
} satisfies ChartConfig;

interface CashFlowDatum {
  year: number;
  revenue: number;
  opex: number;
  debtService: number;
  sponsorCash: number;
}

export function AnnualCashflowChart() {
  const annualCashFlows = useModelStore((s) => s.results?.annualCashFlows);

  const data = useMemo<CashFlowDatum[]>(() => {
    if (!annualCashFlows) return [];
    return annualCashFlows.map((row) => ({
      year: row.year,
      revenue: row.revenue / 1e6,
      opex: -row.opex / 1e6,
      debtService: -row.debtService / 1e6,
      sponsorCash: row.sponsorCash / 1e6,
    }));
  }, [annualCashFlows]);

  if (data.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Annual Cash Flows</CardTitle>
        <CardDescription>{CHART_HELP.annualCashflow.tooltip}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <ComposedChart data={data} stackOffset="sign">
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
            <Bar
              dataKey="revenue"
              stackId="stack"
              fill="var(--color-revenue)"
              radius={[2, 2, 0, 0]}
            />
            <Bar
              dataKey="opex"
              stackId="stack"
              fill="var(--color-opex)"
              radius={[0, 0, 2, 2]}
            />
            <Bar
              dataKey="debtService"
              stackId="stack"
              fill="var(--color-debtService)"
              radius={[0, 0, 2, 2]}
            />
            <Line
              dataKey="sponsorCash"
              type="monotone"
              stroke="var(--color-sponsorCash)"
              strokeWidth={2}
              dot={false}
            />
          </ComposedChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
