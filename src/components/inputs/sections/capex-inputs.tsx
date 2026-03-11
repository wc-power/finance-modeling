"use client";

import { useModelStore } from "@/lib/store/model-store";
import { FieldGroup } from "@/components/shared/field-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ConstructionLoanDrawCurve } from "@/lib/finance/types";

export function CapExSection() {
  const technology = useModelStore((s) => s.inputs.project.technology);
  const capex = useModelStore((s) => s.inputs.capex);
  const updateInputs = useModelStore((s) => s.updateInputs);

  return (
    <div className="space-y-0.5">
      {technology === "solar" && (
        <>
          <FieldGroup
            label="Modules"
            value={capex.modules}
            onChange={(v) => updateInputs((d) => { d.capex.modules = v; })}
            unit="$/W"
            min={0}
            step={0.01}
            tooltip="PV module cost (mono-PERC/TOPCon). Source: NREL ATB 2024, Wood Mackenzie. Range: $0.20-0.35/W."
          />
          <FieldGroup
            label="Inverters"
            value={capex.inverters}
            onChange={(v) => updateInputs((d) => { d.capex.inverters = v; })}
            unit="$/W"
            min={0}
            step={0.01}
            tooltip="String or central inverter. Source: NREL ATB 2024. Range: $0.04-0.08/W."
          />
          <FieldGroup
            label="Racking"
            value={capex.racking}
            onChange={(v) => updateInputs((d) => { d.capex.racking = v; })}
            unit="$/W"
            min={0}
            step={0.01}
            tooltip="Single-axis tracker system. Source: NREL ATB 2024. Range: $0.10-0.18/W. Increases yield 15-25% vs fixed-tilt."
          />
        </>
      )}

      {technology === "wind" && (
        <>
          <FieldGroup
            label="Turbines"
            value={capex.turbines}
            onChange={(v) => updateInputs((d) => { d.capex.turbines = v; })}
            unit="$/W"
            min={0}
            step={0.01}
            tooltip="Wind turbine (nacelle + blades + tower). Source: NREL ATB 2024. Range: $700-1,000/kW (55-65% of total CapEx)."
          />
          <FieldGroup
            label="Towers"
            value={capex.towers}
            onChange={(v) => updateInputs((d) => { d.capex.towers = v; })}
            unit="$/W"
            min={0}
            step={0.01}
            tooltip="Tower and foundation. Source: NREL ATB 2024. Range: $0.10-0.20/W."
          />
        </>
      )}

      {technology === "bess" && (
        <>
          <FieldGroup
            label="Battery Modules"
            value={capex.batteryModules}
            onChange={(v) => updateInputs((d) => { d.capex.batteryModules = v; })}
            unit="$/W"
            min={0}
            step={0.01}
            tooltip="Li-ion battery cells and packs (LFP). Source: NREL ATB 2024, BNEF 2024. Range: $100-150/kWh pack level."
          />
          <FieldGroup
            label="PCS"
            value={capex.powerConversionSystem}
            onChange={(v) => updateInputs((d) => { d.capex.powerConversionSystem = v; })}
            unit="$/W"
            min={0}
            step={0.01}
            tooltip="Power conversion system. Source: NREL ATB 2024. Range: $0.08-0.15/W."
          />
        </>
      )}

      <FieldGroup
        label="Balance of System"
        value={capex.balanceOfSystem}
        onChange={(v) => updateInputs((d) => { d.capex.balanceOfSystem = v; })}
        unit="$/W"
        min={0}
        step={0.01}
        tooltip="Electrical infrastructure, wiring, transformers. Source: NREL ATB 2024. Range: $0.08-0.15/W."
      />
      <FieldGroup
        label="Interconnection"
        value={capex.interconnection}
        onChange={(v) => updateInputs((d) => { d.capex.interconnection = v; })}
        unit="$/W"
        min={0}
        step={0.01}
        tooltip="Grid interconnection (gen-tie, substation, network upgrades). Source: LBNL 2024. Range: $50-200+/kW. Highly variable."
      />
      <FieldGroup
        label="Development"
        value={capex.development}
        onChange={(v) => updateInputs((d) => { d.capex.development = v; })}
        unit="$/W"
        min={0}
        step={0.01}
        tooltip="Permitting, engineering, legal, environmental studies. Source: NREL ATB 2024. Range: $0.05-0.15/W."
      />
      <FieldGroup
        label="Contingency"
        value={capex.contingencyPercent}
        onChange={(v) => updateInputs((d) => { d.capex.contingencyPercent = v; })}
        unit="%"
        min={0}
        max={25}
        step={0.5}
        tooltip="Reserve for cost overruns. Source: Industry standard. Typical: 5-10%."
      />

      {/* Construction Loan sub-section */}
      <div className="pt-3 pb-1">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
          Construction Loan
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 py-1 rounded px-1 hover:bg-[rgba(0,255,136,0.03)] transition-colors">
        <Label className="font-mono text-[11px] font-normal text-muted-foreground whitespace-nowrap">
          Detailed Model
        </Label>
        <Switch
          checked={capex.constructionLoanEnabled}
          onCheckedChange={(checked) =>
            updateInputs((d) => { d.capex.constructionLoanEnabled = checked; })
          }
        />
      </div>

      {!capex.constructionLoanEnabled && (
        <FieldGroup
          label="Construction Financing Rate"
          value={capex.constructionFinancingRate}
          onChange={(v) => updateInputs((d) => { d.capex.constructionFinancingRate = v; })}
          unit="%"
          min={0}
          max={20}
          step={0.25}
          tooltip="Interest on construction loan (simplified average-balance method). Source: Market 2024. Typical: SOFR + 175-300 bps."
        />
      )}

      {capex.constructionLoanEnabled && (
        <>
          <FieldGroup
            label="Base Rate (SOFR)"
            value={capex.constructionLoanBaseRatePercent}
            onChange={(v) => updateInputs((d) => { d.capex.constructionLoanBaseRatePercent = v; })}
            unit="%"
            min={0}
            max={15}
            step={0.25}
            tooltip="SOFR base reference rate. Source: Federal Reserve. Typical: 4.0-5.5%."
          />
          <FieldGroup
            label="Spread"
            value={capex.constructionLoanSpreadBps}
            onChange={(v) => updateInputs((d) => { d.capex.constructionLoanSpreadBps = v; })}
            unit="bps"
            min={0}
            max={1000}
            step={25}
            tooltip="Credit spread over base rate in basis points. Typical: 150-300 bps."
          />
          <FieldGroup
            label="Commitment Fee"
            value={capex.constructionLoanCommitmentFeePercent}
            onChange={(v) => updateInputs((d) => { d.capex.constructionLoanCommitmentFeePercent = v; })}
            unit="%"
            min={0}
            max={3}
            step={0.05}
            tooltip="Annual fee on undrawn loan commitment. Typical: 0.25-0.75%."
          />
          <div className="flex items-center justify-between gap-2 py-1 rounded px-1 hover:bg-[rgba(0,255,136,0.03)] transition-colors">
            <Label className="font-mono text-[11px] font-normal text-muted-foreground whitespace-nowrap">
              Draw Curve
            </Label>
            <Select
              value={capex.constructionLoanDrawCurve}
              onValueChange={(v) =>
                updateInputs((d) => { d.capex.constructionLoanDrawCurve = v as ConstructionLoanDrawCurve; })
              }
            >
              <SelectTrigger size="sm" className="h-7 w-28 bg-[#0a0e17] border-border font-mono text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="linear">Linear</SelectItem>
                <SelectItem value="s-curve">S-Curve</SelectItem>
                <SelectItem value="front-loaded">Front-Loaded</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </>
      )}
    </div>
  );
}
