"use client";

import { useMemo } from "react";
import { useModelStore } from "@/lib/store/model-store";
import { runModel } from "@/lib/finance/engine";
import type { ModelInputs } from "@/lib/finance/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CHART_HELP } from "@/lib/finance/help-texts";

interface ScenarioDefinition {
  name: string;
  apply: (inputs: ModelInputs) => ModelInputs;
}

const SCENARIOS: ScenarioDefinition[] = [
  {
    name: "Base",
    apply: (inputs) => JSON.parse(JSON.stringify(inputs)) as ModelInputs,
  },
  {
    name: "Upside",
    apply: (inputs) => {
      const clone = JSON.parse(JSON.stringify(inputs)) as ModelInputs;
      clone.energy.capacityFactorPercent *= 1.10;
      clone.revenue.ppaPricePerMWh *= 1.15;
      clone.capex.modules *= 0.90;
      clone.capex.turbines *= 0.90;
      clone.capex.batteryModules *= 0.90;
      return clone;
    },
  },
  {
    name: "Downside",
    apply: (inputs) => {
      const clone = JSON.parse(JSON.stringify(inputs)) as ModelInputs;
      clone.energy.capacityFactorPercent *= 0.90;
      clone.revenue.ppaPricePerMWh *= 0.90;
      clone.capex.modules *= 1.15;
      clone.capex.turbines *= 1.15;
      clone.capex.batteryModules *= 1.15;
      clone.financing.interestRatePercent += 1;
      return clone;
    },
  },
];

interface ScenarioRow {
  name: string;
  leveredIrr: number;
  npv: number;
  lcoe: number;
  dscrMin: number;
  paybackYears: number;
}

function formatPct(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}

function formatMillions(value: number): string {
  return `$${(value / 1e6).toFixed(1)}M`;
}

function formatDollars(value: number): string {
  return `$${value.toFixed(2)}/MWh`;
}

function formatDscr(value: number): string {
  return `${value.toFixed(2)}x`;
}

function formatYears(value: number): string {
  return `${value.toFixed(1)} yr`;
}

/** Returns a color class based on whether a metric is better or worse than base.
 *  For IRR, NPV, DSCR: higher is better. For LCOE, payback: lower is better. */
function scenarioColorClass(
  scenarioName: string,
  metric: "irr" | "npv" | "lcoe" | "dscr" | "payback",
  value: number,
  baseValue: number,
): string {
  if (scenarioName === "Base") return "";
  const higherIsBetter = metric === "irr" || metric === "npv" || metric === "dscr";
  if (higherIsBetter) {
    return value > baseValue ? "text-neon-green" : value < baseValue ? "text-neon-red" : "";
  }
  return value < baseValue ? "text-neon-green" : value > baseValue ? "text-neon-red" : "";
}

export function ScenarioComparison() {
  const inputs = useModelStore((s) => s.inputs);

  const rows = useMemo<ScenarioRow[]>(() => {
    return SCENARIOS.map((scenario) => {
      const modified = scenario.apply(inputs);
      const results = runModel(modified);
      const r = results.returns;
      return {
        name: scenario.name,
        leveredIrr: r.leveredIrr,
        npv: r.npv,
        lcoe: r.lcoe,
        dscrMin: r.dscrMin,
        paybackYears: r.paybackYears,
      };
    });
  }, [inputs]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Scenario Comparison</CardTitle>
        <CardDescription>{CHART_HELP.scenarios.tooltip}</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-b border-neon-green/20">
              <TableHead className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Scenario</TableHead>
              <TableHead className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground text-right">Levered IRR</TableHead>
              <TableHead className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground text-right">NPV</TableHead>
              <TableHead className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground text-right">LCOE</TableHead>
              <TableHead className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground text-right">Min DSCR</TableHead>
              <TableHead className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground text-right">Payback</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const base = rows.find((r) => r.name === "Base");
              return (
                <TableRow key={row.name} className="even:bg-[rgba(0,255,136,0.02)]">
                  <TableCell className="font-mono text-xs font-medium">{row.name}</TableCell>
                  <TableCell className={cn("font-mono text-xs text-right tabular-nums", base && scenarioColorClass(row.name, "irr", row.leveredIrr, base.leveredIrr))}>
                    {formatPct(row.leveredIrr)}
                  </TableCell>
                  <TableCell className={cn("font-mono text-xs text-right tabular-nums", base && scenarioColorClass(row.name, "npv", row.npv, base.npv))}>
                    {formatMillions(row.npv)}
                  </TableCell>
                  <TableCell className={cn("font-mono text-xs text-right tabular-nums", base && scenarioColorClass(row.name, "lcoe", row.lcoe, base.lcoe))}>
                    {formatDollars(row.lcoe)}
                  </TableCell>
                  <TableCell className={cn("font-mono text-xs text-right tabular-nums", base && scenarioColorClass(row.name, "dscr", row.dscrMin, base.dscrMin))}>
                    {formatDscr(row.dscrMin)}
                  </TableCell>
                  <TableCell className={cn("font-mono text-xs text-right tabular-nums", base && scenarioColorClass(row.name, "payback", row.paybackYears, base.paybackYears))}>
                    {formatYears(row.paybackYears)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
