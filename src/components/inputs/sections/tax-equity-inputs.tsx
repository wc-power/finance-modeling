"use client";

import { useModelStore } from "@/lib/store/model-store";
import { FieldGroup } from "@/components/shared/field-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export function TaxEquitySection() {
  const taxEquity = useModelStore((s) => s.inputs.taxEquity);
  const updateInputs = useModelStore((s) => s.updateInputs);

  const isDetailed = taxEquity.phases === "detailed";

  return (
    <div className="space-y-0.5">
      <div className="flex items-center justify-between gap-2 py-1">
        <Label className="text-xs font-normal text-muted-foreground whitespace-nowrap">
          Tax Equity Enabled
        </Label>
        <Switch
          checked={taxEquity.enabled}
          onCheckedChange={(checked) =>
            updateInputs((d) => { d.taxEquity.enabled = checked; })
          }
        />
      </div>

      {taxEquity.enabled && (
        <>
          <FieldGroup
            label="Contribution"
            value={taxEquity.contributionPercent}
            onChange={(v) => updateInputs((d) => { d.taxEquity.contributionPercent = v; })}
            unit="%"
            min={0}
            max={100}
            step={1}
            tooltip="Tax equity contribution as % of CapEx. Source: Market pricing. Typical: 35-50%."
          />
          <FieldGroup
            label="Target Return"
            value={taxEquity.targetReturnPercent}
            onChange={(v) => updateInputs((d) => { d.taxEquity.targetReturnPercent = v; })}
            unit="%"
            min={0}
            max={20}
            step={0.25}
            tooltip="Tax equity after-tax yield target. Source: Market data 2024. Typical: 6.0-8.5%."
          />
          <FieldGroup
            label="Flip Year"
            value={taxEquity.flipYear}
            onChange={(v) => updateInputs((d) => { d.taxEquity.flipYear = v; })}
            unit="year"
            min={1}
            max={20}
            step={1}
            tooltip="Year the partnership flips (TE achieves target return). Typical: Year 5-8 (ITC), Year 8-10 (PTC)."
          />

          {/* Phase Mode Toggle */}
          <div className="flex items-center justify-between gap-2 py-1">
            <Label className="text-xs font-normal text-muted-foreground whitespace-nowrap">
              Phase Structure
            </Label>
            <ToggleGroup
              value={[taxEquity.phases]}
              onValueChange={(values) => {
                const next = values[values.length - 1] as "simple" | "detailed" | undefined;
                if (next) {
                  updateInputs((d) => { d.taxEquity.phases = next; });
                }
              }}
              className="h-7"
            >
              <ToggleGroupItem value="simple" variant="outline" size="sm">
                Simple
              </ToggleGroupItem>
              <ToggleGroupItem value="detailed" variant="outline" size="sm">
                Detailed
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          {isDetailed ? (
            <>
              {/* 4-Phase Allocation Table */}
              <div className="mt-1 rounded border border-border/50 overflow-hidden">
                <table className="w-full text-[11px] font-mono">
                  <thead>
                    <tr className="border-b border-border/50 bg-muted/30">
                      <th className="text-left px-2 py-1 font-normal text-muted-foreground">Phase</th>
                      <th className="text-right px-2 py-1 font-normal text-muted-foreground">Tax %</th>
                      <th className="text-right px-2 py-1 font-normal text-muted-foreground">Cash %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Construction */}
                    <tr className="border-b border-border/30">
                      <td className="px-2 py-1 text-muted-foreground">Construction</td>
                      <td className="px-2 py-1 text-right">
                        <Input
                          type="number"
                          value={taxEquity.constructionTaxAllocPercent}
                          onChange={(e) => {
                            const v = parseFloat(e.target.value);
                            if (!Number.isNaN(v)) updateInputs((d) => { d.taxEquity.constructionTaxAllocPercent = v; });
                          }}
                          min={0}
                          max={100}
                          step={1}
                          className="h-6 w-16 bg-[#0a0e17] border-border font-mono text-right text-[11px] tabular-nums px-1.5 focus:border-[#00ff88] focus:ring-1 focus:ring-[#00ff88]/30 inline-block"
                        />
                      </td>
                      <td className="px-2 py-1 text-right">
                        <Input
                          type="number"
                          value={taxEquity.constructionCashAllocPercent}
                          onChange={(e) => {
                            const v = parseFloat(e.target.value);
                            if (!Number.isNaN(v)) updateInputs((d) => { d.taxEquity.constructionCashAllocPercent = v; });
                          }}
                          min={0}
                          max={100}
                          step={1}
                          className="h-6 w-16 bg-[#0a0e17] border-border font-mono text-right text-[11px] tabular-nums px-1.5 focus:border-[#00ff88] focus:ring-1 focus:ring-[#00ff88]/30 inline-block"
                        />
                      </td>
                    </tr>
                    {/* Pre-Flip */}
                    <tr className="border-b border-border/30">
                      <td className="px-2 py-1 text-muted-foreground">Pre-Flip</td>
                      <td className="px-2 py-1 text-right">
                        <Input
                          type="number"
                          value={taxEquity.preFlipTaxAllocPercent}
                          onChange={(e) => {
                            const v = parseFloat(e.target.value);
                            if (!Number.isNaN(v)) updateInputs((d) => { d.taxEquity.preFlipTaxAllocPercent = v; });
                          }}
                          min={0}
                          max={100}
                          step={1}
                          className="h-6 w-16 bg-[#0a0e17] border-border font-mono text-right text-[11px] tabular-nums px-1.5 focus:border-[#00ff88] focus:ring-1 focus:ring-[#00ff88]/30 inline-block"
                        />
                      </td>
                      <td className="px-2 py-1 text-right">
                        <Input
                          type="number"
                          value={taxEquity.preFlipCashAllocPercent}
                          onChange={(e) => {
                            const v = parseFloat(e.target.value);
                            if (!Number.isNaN(v)) updateInputs((d) => { d.taxEquity.preFlipCashAllocPercent = v; });
                          }}
                          min={0}
                          max={100}
                          step={1}
                          className="h-6 w-16 bg-[#0a0e17] border-border font-mono text-right text-[11px] tabular-nums px-1.5 focus:border-[#00ff88] focus:ring-1 focus:ring-[#00ff88]/30 inline-block"
                        />
                      </td>
                    </tr>
                    {/* Sweep */}
                    <tr className="border-b border-border/30">
                      <td className="px-2 py-1 text-muted-foreground">Sweep</td>
                      <td className="px-2 py-1 text-right">
                        <Input
                          type="number"
                          value={taxEquity.sweepTaxAllocPercent}
                          onChange={(e) => {
                            const v = parseFloat(e.target.value);
                            if (!Number.isNaN(v)) updateInputs((d) => { d.taxEquity.sweepTaxAllocPercent = v; });
                          }}
                          min={0}
                          max={100}
                          step={1}
                          className="h-6 w-16 bg-[#0a0e17] border-border font-mono text-right text-[11px] tabular-nums px-1.5 focus:border-[#00ff88] focus:ring-1 focus:ring-[#00ff88]/30 inline-block"
                        />
                      </td>
                      <td className="px-2 py-1 text-right">
                        <Input
                          type="number"
                          value={taxEquity.sweepCashAllocPercent}
                          onChange={(e) => {
                            const v = parseFloat(e.target.value);
                            if (!Number.isNaN(v)) updateInputs((d) => { d.taxEquity.sweepCashAllocPercent = v; });
                          }}
                          min={0}
                          max={100}
                          step={1}
                          className="h-6 w-16 bg-[#0a0e17] border-border font-mono text-right text-[11px] tabular-nums px-1.5 focus:border-[#00ff88] focus:ring-1 focus:ring-[#00ff88]/30 inline-block"
                        />
                      </td>
                    </tr>
                    {/* Post-Flip */}
                    <tr>
                      <td className="px-2 py-1 text-muted-foreground">Post-Flip</td>
                      <td className="px-2 py-1 text-right">
                        <Input
                          type="number"
                          value={taxEquity.postFlipTaxAllocPercent}
                          onChange={(e) => {
                            const v = parseFloat(e.target.value);
                            if (!Number.isNaN(v)) updateInputs((d) => { d.taxEquity.postFlipTaxAllocPercent = v; });
                          }}
                          min={0}
                          max={100}
                          step={1}
                          className="h-6 w-16 bg-[#0a0e17] border-border font-mono text-right text-[11px] tabular-nums px-1.5 focus:border-[#00ff88] focus:ring-1 focus:ring-[#00ff88]/30 inline-block"
                        />
                      </td>
                      <td className="px-2 py-1 text-right">
                        <Input
                          type="number"
                          value={taxEquity.postFlipCashAllocPercent}
                          onChange={(e) => {
                            const v = parseFloat(e.target.value);
                            if (!Number.isNaN(v)) updateInputs((d) => { d.taxEquity.postFlipCashAllocPercent = v; });
                          }}
                          min={0}
                          max={100}
                          step={1}
                          className="h-6 w-16 bg-[#0a0e17] border-border font-mono text-right text-[11px] tabular-nums px-1.5 focus:border-[#00ff88] focus:ring-1 focus:ring-[#00ff88]/30 inline-block"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <FieldGroup
                label="Sweep Duration"
                value={taxEquity.sweepDurationYears}
                onChange={(v) => updateInputs((d) => { d.taxEquity.sweepDurationYears = v; })}
                unit="years"
                min={0}
                max={10}
                step={1}
                tooltip="Number of years for the sweep phase between flip target and actual partnership flip. Typical: 1-3 years."
              />
            </>
          ) : (
            <>
              {/* Simple 2-phase inputs */}
              <FieldGroup
                label="Pre-Flip Tax Alloc"
                value={taxEquity.preFlipTaxAllocPercent}
                onChange={(v) => updateInputs((d) => { d.taxEquity.preFlipTaxAllocPercent = v; })}
                unit="%"
                min={0}
                max={100}
                step={1}
                tooltip="Pre-flip tax allocation to tax equity. Source: Standard partnership terms. Typical: 99%."
              />
              <FieldGroup
                label="Pre-Flip Cash Alloc"
                value={taxEquity.preFlipCashAllocPercent}
                onChange={(v) => updateInputs((d) => { d.taxEquity.preFlipCashAllocPercent = v; })}
                unit="%"
                min={0}
                max={100}
                step={1}
                tooltip="Pre-flip cash distribution to tax equity. Source: Partnership terms. Typical: 5-10%."
              />
              <FieldGroup
                label="Post-Flip Tax Alloc"
                value={taxEquity.postFlipTaxAllocPercent}
                onChange={(v) => updateInputs((d) => { d.taxEquity.postFlipTaxAllocPercent = v; })}
                unit="%"
                min={0}
                max={100}
                step={1}
                tooltip="Post-flip tax allocation to tax equity. Source: Partnership terms. Standard: 5%."
              />
              <FieldGroup
                label="Post-Flip Cash Alloc"
                value={taxEquity.postFlipCashAllocPercent}
                onChange={(v) => updateInputs((d) => { d.taxEquity.postFlipCashAllocPercent = v; })}
                unit="%"
                min={0}
                max={100}
                step={1}
                tooltip="Post-flip cash distribution to tax equity. Source: Partnership terms. Standard: 5%."
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
