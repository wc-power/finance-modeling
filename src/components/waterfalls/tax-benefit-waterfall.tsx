"use client";

import { useModelStore } from "@/lib/store/model-store";
import { WaterfallChart } from "@/components/waterfalls/waterfall-chart";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CHART_HELP } from "@/lib/finance/help-texts";

export function TaxBenefitWaterfall() {
  const waterfall = useModelStore((s) => s.results?.waterfall);

  if (!waterfall) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tax Benefits</CardTitle>
        <CardDescription>{CHART_HELP.taxBenefitWaterfall.tooltip}</CardDescription>
      </CardHeader>
      <CardContent>
        <WaterfallChart
          data={waterfall.taxBenefitWaterfall}
          title="Tax Benefits"
          yAxisLabel="$ Millions"
        />
      </CardContent>
    </Card>
  );
}
