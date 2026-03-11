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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { TaxCreditType } from "@/lib/finance/types";

export function TaxSection() {
  const tax = useModelStore((s) => s.inputs.tax);
  const updateInputs = useModelStore((s) => s.updateInputs);

  return (
    <div className="space-y-0.5">
      {/* Credit Type Toggle */}
      <div className="flex items-center justify-between gap-2 py-1">
        <Label className="text-xs font-normal text-muted-foreground whitespace-nowrap">
          Credit Type
        </Label>
        <ToggleGroup
          value={[tax.creditType]}
          onValueChange={(values) => {
            const next = values[values.length - 1] as TaxCreditType | undefined;
            if (next) {
              updateInputs((d) => { d.tax.creditType = next; });
            }
          }}
          className="h-7"
        >
          <ToggleGroupItem value="itc" variant="outline" size="sm">
            ITC
          </ToggleGroupItem>
          <ToggleGroupItem value="ptc" variant="outline" size="sm">
            PTC
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {/* ITC Fields */}
      {tax.creditType === "itc" && (
        <>
          <FieldGroup
            label="ITC Rate"
            value={tax.itcRatePercent}
            onChange={(v) => updateInputs((d) => { d.tax.itcRatePercent = v; })}
            unit="%"
            min={0}
            max={100}
            step={1}
            tooltip="Investment Tax Credit. Source: IRA Section 48/48E. Base: 6%, Full: 30% (with prevailing wage + apprenticeship)."
          />

          <div className="flex items-center justify-between gap-2 py-1">
            <Label className="text-xs font-normal text-muted-foreground whitespace-nowrap">
              Domestic Content (+10%)
            </Label>
            <Switch
              checked={tax.itcDomesticContentAdder === 10}
              onCheckedChange={(checked) =>
                updateInputs((d) => { d.tax.itcDomesticContentAdder = checked ? 10 : 0; })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-2 py-1">
            <Label className="text-xs font-normal text-muted-foreground whitespace-nowrap">
              Energy Community (+10%)
            </Label>
            <Switch
              checked={tax.itcEnergyCommunityAdder === 10}
              onCheckedChange={(checked) =>
                updateInputs((d) => { d.tax.itcEnergyCommunityAdder = checked ? 10 : 0; })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-2 py-1">
            <Label className="text-xs font-normal text-muted-foreground whitespace-nowrap">
              Low-Income Adder
            </Label>
            <Select
              value={String(tax.itcLowIncomeAdder)}
              onValueChange={(value) =>
                updateInputs((d) => { d.tax.itcLowIncomeAdder = Number(value); })
              }
            >
              <SelectTrigger size="sm" className="w-24 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">0%</SelectItem>
                <SelectItem value="10">10%</SelectItem>
                <SelectItem value="20">20%</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </>
      )}

      {/* PTC Fields */}
      {tax.creditType === "ptc" && (
        <>
          <FieldGroup
            label="PTC Rate"
            value={tax.ptcRatePerMWh}
            onChange={(v) => updateInputs((d) => { d.tax.ptcRatePerMWh = v; })}
            unit="$/MWh"
            min={0}
            step={0.5}
            tooltip="Production Tax Credit. Source: IRS Notice 2024 (inflation-adjusted). Full rate: ~$27.50/MWh for 10 years."
          />
          <FieldGroup
            label="PTC Duration"
            value={tax.ptcDurationYears}
            onChange={(v) => updateInputs((d) => { d.tax.ptcDurationYears = v; })}
            unit="years"
            min={1}
            max={20}
            step={1}
            tooltip="Years the PTC is available"
          />
          <FieldGroup
            label="PTC Escalator"
            value={tax.ptcEscalatorPercent}
            onChange={(v) => updateInputs((d) => { d.tax.ptcEscalatorPercent = v; })}
            unit="%"
            min={0}
            max={10}
            step={0.1}
            tooltip="Annual PTC rate escalation"
          />
        </>
      )}

      {/* Common Tax Fields */}
      <div className="flex items-center justify-between gap-2 py-1">
        <Label className="text-xs font-normal text-muted-foreground whitespace-nowrap">
          MACRS Schedule
        </Label>
        <Select
          value={String(tax.macrsScheduleYears)}
          onValueChange={(value) =>
            updateInputs((d) => { d.tax.macrsScheduleYears = Number(value) as 5 | 7; })
          }
        >
          <SelectTrigger size="sm" className="w-24 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="5">5 years</SelectItem>
            <SelectItem value="7">7 years</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <FieldGroup
        label="Bonus Depreciation"
        value={tax.bonusDepreciationPercent}
        onChange={(v) => updateInputs((d) => { d.tax.bonusDepreciationPercent = v; })}
        unit="%"
        min={0}
        max={100}
        step={5}
        tooltip="First-year bonus. Source: TCJA 2017. Phase-down: 2024: 60%, 2025: 40%, 2026: 20%, 2027+: 0%."
      />

      {/* Cost Segregation */}
      <div className="flex items-center justify-between gap-2 py-1">
        <Label className="text-xs font-normal text-muted-foreground whitespace-nowrap">
          Cost Segregation
        </Label>
        <Switch
          checked={tax.costSegregationEnabled}
          onCheckedChange={(checked) =>
            updateInputs((d) => { d.tax.costSegregationEnabled = checked; })
          }
        />
      </div>

      {tax.costSegregationEnabled && (
        <>
          <FieldGroup
            label="Personal Property (5yr)"
            value={tax.personalPropertyPercent}
            onChange={(v) => updateInputs((d) => { d.tax.personalPropertyPercent = v; })}
            unit="%"
            min={0}
            max={100}
            step={1}
            tooltip="5-year MACRS tranche: modules, inverters, racking, turbines, battery modules, and other equipment."
          />
          <FieldGroup
            label="Land Improvements (15yr)"
            value={tax.landImprovementsPercent}
            onChange={(v) => updateInputs((d) => { d.tax.landImprovementsPercent = v; })}
            unit="%"
            min={0}
            max={100}
            step={1}
            tooltip="15-year MACRS tranche: roads, fencing, grading, drainage, and landscaping."
          />
          <FieldGroup
            label="Structures (20yr)"
            value={tax.structuresPercent}
            onChange={(v) => updateInputs((d) => { d.tax.structuresPercent = v; })}
            unit="%"
            min={0}
            max={100}
            step={1}
            tooltip="20-year MACRS tranche: buildings, substations, control rooms, and permanent structures."
          />
          <div className="flex items-center justify-between gap-2 py-1 rounded px-1">
            <Label className="font-mono text-[11px] font-normal text-muted-foreground whitespace-nowrap">
              Remainder ({tax.macrsScheduleYears}yr)
            </Label>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="h-7 w-24 bg-[#0a0e17] border border-border rounded font-mono text-right text-xs tabular-nums px-2 flex items-center justify-end text-muted-foreground">
                {Math.max(0, 100 - tax.personalPropertyPercent - tax.landImprovementsPercent - tax.structuresPercent)}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground w-12 text-left truncate">
                %
              </span>
            </div>
          </div>
        </>
      )}

      <FieldGroup
        label="Federal Tax Rate"
        value={tax.federalTaxRatePercent}
        onChange={(v) => updateInputs((d) => { d.tax.federalTaxRatePercent = v; })}
        unit="%"
        min={0}
        max={50}
        step={0.5}
        tooltip="Source: IRC Section 11. 21% since TCJA 2017."
      />
      <FieldGroup
        label="State Tax Rate"
        value={tax.stateTaxRatePercent}
        onChange={(v) => updateInputs((d) => { d.tax.stateTaxRatePercent = v; })}
        unit="%"
        min={0}
        max={20}
        step={0.5}
        tooltip="Source: Tax Foundation 2024. Range: 0% (TX, WY) to 11.5% (NJ). Avg ~6%."
      />
    </div>
  );
}
