"use client";

import { useModelStore } from "@/lib/store/model-store";
import { FieldGroup } from "@/components/shared/field-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export function OpExSection() {
  const opex = useModelStore((s) => s.inputs.opex);
  const technology = useModelStore((s) => s.inputs.project.technology);
  const updateInputs = useModelStore((s) => s.updateInputs);

  return (
    <div className="space-y-0.5">
      <FieldGroup
        label="O&M"
        value={opex.omPerKWYear}
        onChange={(v) => updateInputs((d) => { d.opex.omPerKWYear = v; })}
        unit="$/kW-yr"
        min={0}
        step={0.5}
        tooltip="Operations & maintenance. Source: NREL ATB 2024. Solar: $14-24/kW-yr, Wind: $27-42/kW-yr, BESS: ~2.5% of CapEx/yr."
      />
      <FieldGroup
        label="Insurance"
        value={opex.insurancePerKWYear}
        onChange={(v) => updateInputs((d) => { d.opex.insurancePerKWYear = v; })}
        unit="$/kW-yr"
        min={0}
        step={0.5}
        tooltip="Property and liability insurance. Source: Industry estimates. Typical: $4-10/kW-yr."
      />
      <FieldGroup
        label="Land Lease"
        value={opex.landLeasePerKWYear}
        onChange={(v) => updateInputs((d) => { d.opex.landLeasePerKWYear = v; })}
        unit="$/kW-yr"
        min={0}
        step={0.5}
        tooltip="Annual land lease payments. Source: Industry data. Solar: $5-15/kW-yr, Wind: $3-10/kW-yr."
      />
      <FieldGroup
        label="Asset Management"
        value={opex.assetManagementPerKWYear}
        onChange={(v) => updateInputs((d) => { d.opex.assetManagementPerKWYear = v; })}
        unit="$/kW-yr"
        min={0}
        step={0.5}
        tooltip="Third-party asset management fee. Source: Industry standard. Typical: $2-6/kW-yr."
      />
      {/* Property Tax sub-section */}
      <div className="pt-3 pb-1">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
          Property Tax
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 py-1">
        <Label className="font-mono text-[11px] font-normal text-muted-foreground whitespace-nowrap">
          Method
        </Label>
        <ToggleGroup
          value={[opex.propertyTaxMethod]}
          onValueChange={(values) => {
            const next = values[values.length - 1] as "flat" | "assessed-value" | undefined;
            if (next) {
              updateInputs((d) => { d.opex.propertyTaxMethod = next; });
            }
          }}
          className="h-7"
        >
          <ToggleGroupItem value="flat" variant="outline" size="sm">
            Flat
          </ToggleGroupItem>
          <ToggleGroupItem value="assessed-value" variant="outline" size="sm">
            Assessed Value
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {opex.propertyTaxMethod === "flat" ? (
        <FieldGroup
          label="Property Tax"
          value={opex.propertyTaxPerKWYear}
          onChange={(v) => updateInputs((d) => { d.opex.propertyTaxPerKWYear = v; })}
          unit="$/kW-yr"
          min={0}
          step={0.5}
          tooltip="Annual property tax. Source: Varies by jurisdiction. Typical: $3-8/kW-yr. Some states offer renewables abatements."
        />
      ) : (
        <>
          <FieldGroup
            label="Assessment Rate"
            value={opex.assessmentRatePercent}
            onChange={(v) => updateInputs((d) => { d.opex.assessmentRatePercent = v; })}
            unit="%"
            min={0}
            max={100}
            step={1}
            tooltip="Percentage of total CapEx used as initial assessed value. Typical: 70-100%."
          />
          <FieldGroup
            label="Annual Decline"
            value={opex.assessmentDeclinePercent}
            onChange={(v) => updateInputs((d) => { d.opex.assessmentDeclinePercent = v; })}
            unit="%"
            min={0}
            max={20}
            step={0.5}
            tooltip="Annual decline in assessed value reflecting depreciation. Typical: 2-5%/yr."
          />
          <FieldGroup
            label="Mill Rate"
            value={opex.millRate}
            onChange={(v) => updateInputs((d) => { d.opex.millRate = v; })}
            unit="mills"
            min={0}
            max={100}
            step={1}
            tooltip="Property tax rate in mills (per $1,000 of assessed value). 20 mills = 2.0% effective rate. Typical: 10-40."
          />

          {/* PILOT */}
          <div className="flex items-center justify-between gap-2 py-1">
            <Label className="font-mono text-[11px] font-normal text-muted-foreground whitespace-nowrap">
              PILOT Enabled
            </Label>
            <Switch
              checked={opex.pilotEnabled}
              onCheckedChange={(checked) =>
                updateInputs((d) => { d.opex.pilotEnabled = checked; })
              }
            />
          </div>
          {opex.pilotEnabled && (
            <>
              <FieldGroup
                label="PILOT Payment"
                value={opex.pilotAnnualPayment}
                onChange={(v) => updateInputs((d) => { d.opex.pilotAnnualPayment = v; })}
                unit="$/yr"
                min={0}
                step={10000}
                tooltip="Fixed annual Payment in Lieu of Taxes. Typical: $200K-$1M/yr depending on project size."
              />
              <FieldGroup
                label="PILOT Duration"
                value={opex.pilotDurationYears}
                onChange={(v) => updateInputs((d) => { d.opex.pilotDurationYears = v; })}
                unit="years"
                min={0}
                max={40}
                step={1}
                tooltip="Duration of PILOT agreement. After expiry, reverts to assessed-value tax. Typical: 10-20 years."
              />
            </>
          )}

          {/* Abatement */}
          <FieldGroup
            label="Abatement"
            value={opex.abatementPercent}
            onChange={(v) => updateInputs((d) => { d.opex.abatementPercent = v; })}
            unit="%"
            min={0}
            max={100}
            step={5}
            tooltip="Percentage reduction in property tax during abatement period. Typical: 25-100%."
          />
          <FieldGroup
            label="Abatement Duration"
            value={opex.abatementDurationYears}
            onChange={(v) => updateInputs((d) => { d.opex.abatementDurationYears = v; })}
            unit="years"
            min={0}
            max={40}
            step={1}
            tooltip="Duration of property tax abatement from COD. Typical: 5-15 years."
          />
        </>
      )}
      <FieldGroup
        label="Annual Escalator"
        value={opex.escalatorPercent}
        onChange={(v) => updateInputs((d) => { d.opex.escalatorPercent = v; })}
        unit="%"
        min={0}
        max={10}
        step={0.1}
        tooltip="Default annual OpEx escalation applied to all categories unless overridden below. Source: BLS CPI data. Typical: 2-3%/yr."
      />
      <FieldGroup
        label="O&M Escalator"
        value={opex.omEscalatorPercent ?? opex.escalatorPercent}
        onChange={(v) => updateInputs((d) => { d.opex.omEscalatorPercent = v; })}
        unit="%"
        min={0}
        max={10}
        step={0.1}
        tooltip="Per-category escalation for O&M costs. Overrides the global escalator. Typical: 2-3%/yr."
      />
      <FieldGroup
        label="Insurance Escalator"
        value={opex.insuranceEscalatorPercent ?? opex.escalatorPercent}
        onChange={(v) => updateInputs((d) => { d.opex.insuranceEscalatorPercent = v; })}
        unit="%"
        min={0}
        max={10}
        step={0.1}
        tooltip="Per-category escalation for insurance premiums. Overrides the global escalator. Typical: 2.5-4%/yr."
      />
      <FieldGroup
        label="Land Lease Escalator"
        value={opex.landLeaseEscalatorPercent ?? opex.escalatorPercent}
        onChange={(v) => updateInputs((d) => { d.opex.landLeaseEscalatorPercent = v; })}
        unit="%"
        min={0}
        max={10}
        step={0.1}
        tooltip="Per-category escalation for land lease payments. Overrides the global escalator. Typical: 1.5-3%/yr."
      />
      <FieldGroup
        label="Asset Mgmt Escalator"
        value={opex.assetManagementEscalatorPercent ?? opex.escalatorPercent}
        onChange={(v) => updateInputs((d) => { d.opex.assetManagementEscalatorPercent = v; })}
        unit="%"
        min={0}
        max={10}
        step={0.1}
        tooltip="Per-category escalation for asset management fees. Overrides the global escalator. Typical: 1.5-3%/yr."
      />
      {opex.propertyTaxMethod === "flat" && (
        <FieldGroup
          label="Property Tax Escalator"
          value={opex.propertyTaxEscalatorPercent ?? opex.escalatorPercent}
          onChange={(v) => updateInputs((d) => { d.opex.propertyTaxEscalatorPercent = v; })}
          unit="%"
          min={0}
          max={10}
          step={0.1}
          tooltip="Per-category escalation for property taxes. Overrides the global escalator. Typical: 1-2.5%/yr."
        />
      )}

      {/* Battery Augmentation sub-section (BESS only) */}
      {technology === "bess" && (
        <>
          <div className="pt-3 pb-1">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Battery Augmentation
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 py-1">
            <Label className="text-xs font-normal text-muted-foreground whitespace-nowrap">
              Augmentation Enabled
            </Label>
            <Switch
              checked={opex.bessAugmentationEnabled}
              onCheckedChange={(checked) =>
                updateInputs((d) => { d.opex.bessAugmentationEnabled = checked; })
              }
            />
          </div>
          {opex.bessAugmentationEnabled && (
            <>
              <FieldGroup
                label="Interval"
                value={opex.bessAugmentationIntervalYears}
                onChange={(v) => updateInputs((d) => { d.opex.bessAugmentationIntervalYears = v; })}
                unit="years"
                min={1}
                max={20}
                step={1}
                tooltip="Interval between augmentation events. Typical: 4-6 years."
              />
              <FieldGroup
                label="Cost"
                value={opex.bessAugmentationCostPerKWh}
                onChange={(v) => updateInputs((d) => { d.opex.bessAugmentationCostPerKWh = v; })}
                unit="$/kWh"
                min={0}
                step={1}
                tooltip="Cost per kWh of energy capacity for each augmentation. Typical: $20-50/kWh."
              />
              <FieldGroup
                label="Escalation"
                value={opex.bessAugmentationEscalatorPercent}
                onChange={(v) => updateInputs((d) => { d.opex.bessAugmentationEscalatorPercent = v; })}
                unit="%"
                min={-10}
                max={10}
                step={0.5}
                tooltip="Annual escalation for augmentation costs. May be negative if battery costs decline. Typical: 0-3%/yr."
              />
              <FieldGroup
                label="Refurb Year"
                value={opex.bessMajorRefurbishmentYear}
                onChange={(v) => updateInputs((d) => { d.opex.bessMajorRefurbishmentYear = v; })}
                unit="year"
                min={0}
                max={40}
                step={1}
                tooltip="Year of major mid-life refurbishment. Set to 0 to disable. Typical: year 15-20."
              />
              <FieldGroup
                label="Refurb Cost"
                value={opex.bessMajorRefurbishmentCostPerKW}
                onChange={(v) => updateInputs((d) => { d.opex.bessMajorRefurbishmentCostPerKW = v; })}
                unit="$/kW"
                min={0}
                step={5}
                tooltip="Major refurbishment cost per kW of nameplate power capacity. Typical: $100-200/kW."
              />
            </>
          )}
        </>
      )}

      {/* Inverter Replacement sub-section (Solar only) */}
      {technology === "solar" && (
        <>
          <div className="pt-3 pb-1">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Inverter Replacement
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 py-1">
            <Label className="text-xs font-normal text-muted-foreground whitespace-nowrap">
              Replacement Enabled
            </Label>
            <Switch
              checked={opex.inverterReplacementEnabled}
              onCheckedChange={(checked) =>
                updateInputs((d) => { d.opex.inverterReplacementEnabled = checked; })
              }
            />
          </div>
          {opex.inverterReplacementEnabled && (
            <>
              <FieldGroup
                label="Replacement Year"
                value={opex.inverterReplacementYear}
                onChange={(v) => updateInputs((d) => { d.opex.inverterReplacementYear = v; })}
                unit="year"
                min={1}
                max={40}
                step={1}
                tooltip="Year of inverter replacement. Should align with inverter end-of-life. Typical: year 10-15."
              />
              <FieldGroup
                label="Replacement Cost"
                value={opex.inverterReplacementCostPerKW}
                onChange={(v) => updateInputs((d) => { d.opex.inverterReplacementCostPerKW = v; })}
                unit="$/kW"
                min={0}
                step={5}
                tooltip="Inverter replacement cost per kW of nameplate capacity. Typical: $40-80/kW."
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
