"use client";

import { useMemo } from "react";
import { useModelStore } from "@/lib/store/model-store";
import { FieldGroup } from "@/components/shared/field-group";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ProductionConfidenceLevel } from "@/lib/finance/types";
import { Z_SCORES } from "@/lib/finance/production";

const P_LEVELS: ProductionConfidenceLevel[] = ["P50", "P75", "P90", "P95", "P99"];

export function ProductionSection() {
  const technology = useModelStore((s) => s.inputs.project.technology);
  const energy = useModelStore((s) => s.inputs.energy);
  const updateInputs = useModelStore((s) => s.updateInputs);

  const isSolarOrWind = technology === "solar" || technology === "wind";

  // Compute implied capacity factors at each P-level for the summary table
  const pLevelSummary = useMemo(() => {
    const p50CF = energy.capacityFactorPercent;
    const variability = energy.interannualVariabilityPercent;
    return P_LEVELS.map((level) => {
      const z = Z_SCORES[level];
      const impliedCF = p50CF * (1 - z * variability / 100);
      return { level, impliedCF: Math.max(0, impliedCF) };
    });
  }, [energy.capacityFactorPercent, energy.interannualVariabilityPercent]);

  return (
    <div className="space-y-0.5">
      {isSolarOrWind && (
        <FieldGroup
          label="Capacity Factor"
          value={energy.capacityFactorPercent}
          onChange={(v) => updateInputs((d) => { d.energy.capacityFactorPercent = v; })}
          unit="%"
          min={0}
          max={100}
          step={0.5}
          tooltip="P50 net capacity factor — median expected annual energy output as % of theoretical maximum. Source: NREL ATB 2024. Solar: 21-34% (varies by resource class), Wind: 25-48%."
        />
      )}

      <FieldGroup
        label="Annual Degradation"
        value={energy.annualDegradationPercent}
        onChange={(v) => updateInputs((d) => { d.energy.annualDegradationPercent = v; })}
        unit="%"
        min={0}
        max={10}
        step={0.1}
        tooltip="Annual output decline rate. Source: NREL ATB 2024. Solar: 0.5%/yr (moderate), 0.7%/yr (conservative). Wind: 0.5-1.0%/yr. BESS: 2-3%/yr capacity fade."
      />

      {technology === "bess" && (
        <>
          <FieldGroup
            label="Duration"
            value={energy.bessDurationHours}
            onChange={(v) => updateInputs((d) => { d.energy.bessDurationHours = v; })}
            unit="hours"
            min={0}
            max={12}
            step={0.5}
            tooltip="Discharge duration at rated power. 4-hour is the dominant utility-scale configuration. Source: NREL ATB 2024."
          />
          <FieldGroup
            label="Cycles per Day"
            value={energy.bessCyclesPerDay}
            onChange={(v) => updateInputs((d) => { d.energy.bessCyclesPerDay = v; })}
            min={0}
            max={3}
            step={0.25}
            tooltip="Average daily full discharge cycles. Typical: 1 cycle/day for 4-hr systems. Higher cycling accelerates degradation but increases revenue."
          />
          <FieldGroup
            label="Round-Trip Efficiency"
            value={energy.bessRoundTripEfficiency}
            onChange={(v) => updateInputs((d) => { d.energy.bessRoundTripEfficiency = v; })}
            min={0}
            max={1}
            step={0.01}
            tooltip="Round-trip efficiency — ratio of energy out to energy in. Source: NREL ATB 2024. LFP: 85%, NMC: 87-92%."
          />
        </>
      )}

      {/* Production Confidence Level */}
      <div className="flex items-center justify-between gap-2 py-1">
        <Label className="text-xs font-normal text-muted-foreground whitespace-nowrap">
          Confidence Level
        </Label>
        <Select
          value={energy.productionConfidenceLevel}
          onValueChange={(value) =>
            updateInputs((d) => {
              d.energy.productionConfidenceLevel = value as ProductionConfidenceLevel;
            })
          }
        >
          <SelectTrigger size="sm" className="w-20 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {P_LEVELS.map((level) => (
              <SelectItem key={level} value={level}>
                {level}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <FieldGroup
        label="Interannual Variability"
        value={energy.interannualVariabilityPercent}
        onChange={(v) => updateInputs((d) => { d.energy.interannualVariabilityPercent = v; })}
        unit="%"
        min={0}
        max={30}
        step={0.5}
        tooltip="Standard deviation of annual production variability (%). Solar: 4-7%, Wind: 6-12%, BESS: 2-5%. Used with the confidence level z-score to compute production adjustment from P50."
      />

      {/* P-level summary table */}
      {isSolarOrWind && energy.capacityFactorPercent > 0 && (
        <div className="rounded-md border border-border/50 bg-muted/30 px-2.5 py-1.5 mt-1">
          <p className="text-[10px] font-medium text-muted-foreground mb-1">
            Implied Capacity Factors
          </p>
          <div className="grid grid-cols-5 gap-1 text-[10px]">
            {pLevelSummary.map(({ level, impliedCF }) => (
              <div key={level} className="text-center">
                <div className={`font-medium ${level === energy.productionConfidenceLevel ? "text-primary" : "text-muted-foreground"}`}>
                  {level}
                </div>
                <div className={`tabular-nums ${level === energy.productionConfidenceLevel ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                  {impliedCF.toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
