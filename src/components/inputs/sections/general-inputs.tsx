"use client";

import { useModelStore } from "@/lib/store/model-store";
import { FieldGroup } from "@/components/shared/field-group";

export function GeneralSection() {
  const general = useModelStore((s) => s.inputs.general);
  const updateInputs = useModelStore((s) => s.updateInputs);

  return (
    <div className="space-y-0.5">
      <FieldGroup
        label="Discount Rate"
        value={general.discountRatePercent}
        onChange={(v) => updateInputs((d) => { d.general.discountRatePercent = v; })}
        unit="%"
        min={0}
        max={30}
        step={0.5}
        tooltip="Rate for NPV and LCOE calculations. Source: NREL ATB 2024 WACC. Typical: 7-10% nominal."
      />
      <FieldGroup
        label="Inflation Rate"
        value={general.inflationRatePercent}
        onChange={(v) => updateInputs((d) => { d.general.inflationRatePercent = v; })}
        unit="%"
        min={0}
        max={15}
        step={0.1}
        tooltip="Long-term inflation assumption. Source: Federal Reserve target, BLS CPI. NREL ATB uses 2.5%."
      />
    </div>
  );
}
