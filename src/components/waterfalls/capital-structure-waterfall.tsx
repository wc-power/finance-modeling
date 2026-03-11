"use client";

import { useModelStore } from "@/lib/store/model-store";
import { WaterfallChart } from "@/components/waterfalls/waterfall-chart";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CHART_HELP } from "@/lib/finance/help-texts";

export function CapitalStructureWaterfall() {
  const waterfall = useModelStore((s) => s.results?.waterfall);

  if (!waterfall) {
    return null;
  }

  const { sources, uses } = waterfall.capitalStructureWaterfall;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Capital Structure - Sources & Uses</CardTitle>
        <CardDescription>{CHART_HELP.capitalStructureWaterfall.tooltip}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <WaterfallChart
            data={sources}
            title="Sources"
            yAxisLabel="$ Millions"
            height={360}
          />
          <WaterfallChart
            data={uses}
            title="Uses"
            yAxisLabel="$ Millions"
            height={360}
          />
        </div>
      </CardContent>
    </Card>
  );
}
