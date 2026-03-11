"use client";

import { useMemo } from "react";
import { useModelStore } from "@/lib/store/model-store";
import { calculateWacc } from "@/lib/finance/wacc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";

function fmtPct(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}

function fmtBps(value: number): string {
  return `${(value * 10000).toFixed(0)} bps`;
}

export function WaccCard() {
  const inputs = useModelStore((s) => s.inputs);
  const results = useModelStore((s) => s.results);

  const breakdown = useMemo(() => {
    if (!results) return null;

    const totalCapex = results.capex.totalCapex;
    const debtAmount = results.debtSchedule[0]?.beginningBalance ?? 0;
    const taxEquityContribution = inputs.taxEquity.enabled
      ? results.capex.totalCapex * inputs.taxEquity.contributionPercent / 100
      : 0;

    return calculateWacc(inputs, totalCapex, debtAmount, taxEquityContribution);
  }, [inputs, results]);

  if (!breakdown) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-mono text-xs uppercase tracking-wider">
            WACC
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            No results available.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-mono text-xs uppercase tracking-wider flex items-center gap-1.5">
          Weighted Average Cost of Capital
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Info className="h-3 w-3 shrink-0 text-muted-foreground/60 cursor-help" />
                }
              />
              <TooltipContent side="top">
                <p className="max-w-xs">
                  The blended cost of all capital sources weighted by their
                  proportion in the capital stack.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Headline WACC value */}
        <p className="text-3xl font-bold text-neon-green font-mono tabular-nums">
          {fmtPct(breakdown.wacc)}
        </p>

        {/* Weight allocation bar */}
        <div className="flex h-2 w-full overflow-hidden rounded-full">
          {breakdown.components.map((c) => (
            <div
              key={c.label}
              className="h-full transition-all"
              style={{
                width: `${(c.weight * 100).toFixed(1)}%`,
                backgroundColor: c.color,
              }}
            />
          ))}
        </div>

        {/* Component breakdown rows */}
        <div className="space-y-2">
          {breakdown.components.map((c) => (
            <div key={c.label} className="flex items-center gap-2">
              {/* Color indicator */}
              <span
                className="inline-block size-2 shrink-0 rounded-full"
                style={{ backgroundColor: c.color }}
              />
              {/* Label */}
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground min-w-[100px]">
                {c.label}
              </span>
              {/* Weight x Cost = Contribution */}
              <span className="font-mono text-xs tabular-nums text-foreground ml-auto">
                {fmtPct(c.weight)}
                <span className="text-muted-foreground mx-1">&times;</span>
                {fmtPct(c.cost)}
                <span className="text-muted-foreground mx-1">=</span>
                <span className="text-neon-green">{fmtBps(c.contribution)}</span>
              </span>
            </div>
          ))}
        </div>

        {/* Separator and cost details */}
        <div className="border-t border-foreground/10 pt-3 space-y-1">
          <DetailRow
            label="Pre-tax Cost of Debt"
            value={fmtPct(breakdown.costOfDebt)}
          />
          <DetailRow
            label="After-tax Cost of Debt"
            value={fmtPct(breakdown.afterTaxCostOfDebt)}
          />
          <DetailRow
            label="Cost of Equity"
            value={fmtPct(breakdown.costOfEquity)}
          />
          {breakdown.costOfTaxEquity > 0 && (
            <DetailRow
              label="Tax Equity Return"
              value={fmtPct(breakdown.costOfTaxEquity)}
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
        {label}
      </span>
      <span className="font-mono text-xs tabular-nums text-foreground">
        {value}
      </span>
    </div>
  );
}
