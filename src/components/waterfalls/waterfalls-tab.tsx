"use client";

import { useMemo } from "react";
import { CashflowWaterfall } from "@/components/waterfalls/cashflow-waterfall";
import { CapitalStructureWaterfall } from "@/components/waterfalls/capital-structure-waterfall";
import { TaxBenefitWaterfall } from "@/components/waterfalls/tax-benefit-waterfall";
import { IrrWalkChart } from "@/components/waterfalls/irr-walk-chart";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CHART_HELP } from "@/lib/finance/help-texts";
import { useModelStore } from "@/lib/store/model-store";
import { computeIrrWalk } from "@/lib/finance/irr-walk";

export function WaterfallsTab() {
  const inputs = useModelStore((s) => s.inputs);
  const results = useModelStore((s) => s.results);

  const irrWalkData = useMemo(() => {
    if (!results) return null;
    return computeIrrWalk(inputs);
  }, [inputs, results]);

  return (
    <div className="space-y-6 p-6">
      <CashflowWaterfall />
      <CapitalStructureWaterfall />
      <TaxBenefitWaterfall />
      {irrWalkData && (
        <Card>
          <CardHeader>
            <CardTitle>IRR Bridge Analysis</CardTitle>
            <CardDescription>{CHART_HELP.irrWalk.tooltip}</CardDescription>
          </CardHeader>
          <CardContent>
            <IrrWalkChart data={irrWalkData} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
