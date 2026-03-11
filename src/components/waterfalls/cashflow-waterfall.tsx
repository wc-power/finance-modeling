"use client";

import { useModelStore } from "@/lib/store/model-store";
import { WaterfallChart } from "@/components/waterfalls/waterfall-chart";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CHART_HELP } from "@/lib/finance/help-texts";

export function CashflowWaterfall() {
  const waterfall = useModelStore((s) => s.results?.waterfall);

  if (!waterfall) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cash Flow Waterfall</CardTitle>
        <CardDescription>{CHART_HELP.cashFlowWaterfall.tooltip}</CardDescription>
      </CardHeader>
      <CardContent>
        <WaterfallChart
          data={waterfall.cashFlowWaterfall}
          title="Cash Flow Waterfall (Avg First 10 Years)"
          yAxisLabel="$ Millions"
        />
      </CardContent>
    </Card>
  );
}
