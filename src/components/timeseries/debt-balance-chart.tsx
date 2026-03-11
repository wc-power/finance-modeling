"use client";

import { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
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
  balance: { label: "Outstanding Balance", color: "#a855f7" },
} satisfies ChartConfig;

interface DebtDatum {
  year: number;
  balance: number;
}

export function DebtBalanceChart() {
  const debtSchedule = useModelStore((s) => s.results?.debtSchedule);

  const data = useMemo<DebtDatum[]>(() => {
    if (!debtSchedule) return [];
    return debtSchedule.map((row) => ({
      year: row.year,
      balance: row.endingBalance / 1e6,
    }));
  }, [debtSchedule]);

  if (data.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Debt Balance</CardTitle>
        <CardDescription>{CHART_HELP.debtBalance.tooltip}</CardDescription>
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
            <ReferenceLine y={0} stroke="hsl(var(--border))" strokeWidth={1} />
            <defs>
              <linearGradient id="debtGradient" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-balance)"
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-balance)"
                  stopOpacity={0.05}
                />
              </linearGradient>
            </defs>
            <Area
              dataKey="balance"
              type="monotone"
              stroke="var(--color-balance)"
              strokeWidth={2}
              fill="url(#debtGradient)"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
