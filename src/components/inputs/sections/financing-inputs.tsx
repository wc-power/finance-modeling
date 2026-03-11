"use client";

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

export function FinancingSection() {
  const financing = useModelStore((s) => s.inputs.financing);
  const updateInputs = useModelStore((s) => s.updateInputs);

  return (
    <div className="space-y-0.5">
      <FieldGroup
        label="Max Leverage"
        value={financing.maxLeveragePercent}
        onChange={(v) => updateInputs((d) => { d.financing.maxLeveragePercent = v; })}
        unit="%"
        min={0}
        max={100}
        step={1}
        tooltip="Maximum debt-to-CapEx ratio. Source: Lender standards. Typical: 50-70% for contracted projects, 40-55% for merchant."
      />
      <FieldGroup
        label="Target DSCR"
        value={financing.targetDSCR}
        onChange={(v) => updateInputs((d) => { d.financing.targetDSCR = v; })}
        unit="x"
        min={1.0}
        step={0.05}
        tooltip="Minimum DSCR for debt sizing. DSCR = EBITDA / Debt Service. Source: Lender term sheets. Solar: 1.30-1.40x, Wind: 1.35-1.45x, BESS: 1.40-1.50x."
      />
      <FieldGroup
        label="Interest Rate"
        value={financing.interestRatePercent}
        onChange={(v) => updateInputs((d) => { d.financing.interestRatePercent = v; })}
        unit="%"
        min={0}
        step={0.25}
        tooltip="All-in senior debt cost. Source: Market data 2024. Typical: SOFR + 150-275 bps (5.5-8.0% all-in)."
      />
      <FieldGroup
        label="Debt Tenor"
        value={financing.debtTenorYears}
        onChange={(v) => updateInputs((d) => { d.financing.debtTenorYears = v; })}
        unit="years"
        min={1}
        max={30}
        step={1}
        tooltip="Loan maturity. Source: Lender standards. Mini-perm: 5-7 yr, Fully amortizing: 15-20 yr."
      />
      <FieldGroup
        label="Cash Sweep"
        value={financing.cashSweepPercent}
        onChange={(v) => updateInputs((d) => { d.financing.cashSweepPercent = v; })}
        unit="%"
        min={0}
        max={100}
        step={5}
        tooltip="% of excess cash applied to debt prepayment. Source: Credit agreements. Typical: 50-75%."
      />
      <FieldGroup
        label="Reserve"
        value={financing.reserveMonths}
        onChange={(v) => updateInputs((d) => { d.financing.reserveMonths = v; })}
        unit="months"
        min={0}
        max={24}
        step={1}
        tooltip="Debt service reserve (DSRA). Source: Standard terms. Typical: 6 months of debt service, funded at close."
      />

      <div className="flex items-center justify-between gap-2 py-1">
        <Label className="text-xs font-normal text-muted-foreground whitespace-nowrap">
          Amortization
        </Label>
        <Select
          value={financing.amortizationType}
          onValueChange={(value) =>
            updateInputs((d) => {
              d.financing.amortizationType = value as "mortgage" | "sculpted";
            })
          }
        >
          <SelectTrigger size="sm" className="w-24 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="mortgage">Mortgage</SelectItem>
            <SelectItem value="sculpted">Sculpted</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
