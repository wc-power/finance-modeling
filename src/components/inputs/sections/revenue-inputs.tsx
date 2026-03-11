"use client";

import { useCallback } from "react";
import { useModelStore } from "@/lib/store/model-store";
import { FieldGroup } from "@/components/shared/field-group";

export function RevenueSection() {
  const technology = useModelStore((s) => s.inputs.project.technology);
  const projectLifeYears = useModelStore((s) => s.inputs.project.projectLifeYears);
  const revenue = useModelStore((s) => s.inputs.revenue);
  const updateInputs = useModelStore((s) => s.updateInputs);

  const usePriceCurves = revenue.usePriceCurves;

  const togglePriceCurves = useCallback(() => {
    updateInputs((d) => {
      d.revenue.usePriceCurves = !d.revenue.usePriceCurves;
    });
  }, [updateInputs]);

  const fillFromEscalation = useCallback(() => {
    updateInputs((d) => {
      const years = d.project.projectLifeYears;
      const mEsc = d.revenue.merchantEscalatorPercent / 100;
      const rEsc = d.revenue.recEscalatorPercent / 100;
      const cEsc = d.revenue.capacityEscalatorPercent / 100;

      const mCurve: number[] = [];
      const rCurve: number[] = [];
      const cCurve: number[] = [];

      for (let i = 0; i < years; i++) {
        mCurve.push(
          Math.round(d.revenue.merchantPricePerMWh * Math.pow(1 + mEsc, i) * 100) / 100
        );
        rCurve.push(
          Math.round(d.revenue.recPricePerMWh * Math.pow(1 + rEsc, i) * 100) / 100
        );
        cCurve.push(
          Math.round(d.revenue.capacityPricePerKWMonth * Math.pow(1 + cEsc, i) * 100) / 100
        );
      }

      d.revenue.merchantPriceCurve = mCurve;
      d.revenue.recPriceCurve = rCurve;
      d.revenue.capacityPriceCurve = cCurve;
      d.revenue.usePriceCurves = true;
    });
  }, [updateInputs]);

  const clearCurves = useCallback(() => {
    updateInputs((d) => {
      d.revenue.usePriceCurves = false;
      d.revenue.merchantPriceCurve = [];
      d.revenue.recPriceCurve = [];
      d.revenue.capacityPriceCurve = [];
    });
  }, [updateInputs]);

  const updateCurveValue = useCallback(
    (curve: "merchantPriceCurve" | "recPriceCurve" | "capacityPriceCurve", index: number, value: number) => {
      updateInputs((d) => {
        // Ensure the curve is long enough
        const years = d.project.projectLifeYears;
        while (d.revenue[curve].length < years) {
          d.revenue[curve].push(0);
        }
        d.revenue[curve][index] = value;
      });
    },
    [updateInputs]
  );

  return (
    <div className="space-y-0.5">
      <FieldGroup
        label="PPA Price"
        value={revenue.ppaPricePerMWh}
        onChange={(v) => updateInputs((d) => { d.revenue.ppaPricePerMWh = v; })}
        unit="$/MWh"
        min={0}
        step={0.5}
        tooltip="Power Purchase Agreement contract price. Source: LBNL Utility-Scale Solar/Wind Data Update 2024. Solar: $25-55/MWh, Wind: $25-50/MWh."
      />
      <FieldGroup
        label="PPA Escalator"
        value={revenue.ppaEscalatorPercent}
        onChange={(v) => updateInputs((d) => { d.revenue.ppaEscalatorPercent = v; })}
        unit="%"
        min={0}
        max={10}
        step={0.1}
        tooltip="Annual PPA price escalation. Source: Industry standard. Typical: 0-2.5%/yr."
      />
      <FieldGroup
        label="PPA Tenor"
        value={revenue.ppaTenorYears}
        onChange={(v) => updateInputs((d) => { d.revenue.ppaTenorYears = v; })}
        unit="years"
        min={0}
        max={30}
        step={1}
        tooltip="PPA contract duration. Source: LBNL 2024. Typical: 10-25 years. 15-20 years most common for investment-grade offtakers."
      />
      <FieldGroup
        label="Merchant Price"
        value={revenue.merchantPricePerMWh}
        onChange={(v) => updateInputs((d) => { d.revenue.merchantPricePerMWh = v; })}
        unit="$/MWh"
        min={0}
        step={0.5}
        tooltip="Wholesale market price for uncontracted energy. Source: EIA Wholesale Market data 2024. Varies by ISO: $20-60/MWh."
      />
      <FieldGroup
        label="Merchant Fraction"
        value={revenue.merchantFractionPercent}
        onChange={(v) => updateInputs((d) => { d.revenue.merchantFractionPercent = v; })}
        unit="%"
        min={0}
        max={100}
        step={1}
        tooltip="% of energy sold at market prices vs. PPA. 0% = fully contracted, reducing risk."
      />
      <FieldGroup
        label="Merchant Escalator"
        value={revenue.merchantEscalatorPercent}
        onChange={(v) => updateInputs((d) => { d.revenue.merchantEscalatorPercent = v; })}
        unit="%"
        min={0}
        max={10}
        step={0.1}
        tooltip="Annual escalation applied to merchant energy price. Reflects expected wholesale price growth. Typical: 0-3%/yr."
      />
      <FieldGroup
        label="Merchant Haircut"
        value={revenue.merchantHaircutPercent}
        onChange={(v) => updateInputs((d) => { d.revenue.merchantHaircutPercent = v; })}
        unit="%"
        min={0}
        max={50}
        step={1}
        tooltip="Risk discount on merchant revenue. Lenders apply 10-30% haircuts to uncontracted revenue for price uncertainty and basis risk."
      />
      <FieldGroup
        label="REC Price"
        value={revenue.recPricePerMWh}
        onChange={(v) => updateInputs((d) => { d.revenue.recPricePerMWh = v; })}
        unit="$/MWh"
        min={0}
        step={0.5}
        tooltip="Renewable Energy Certificate price. Source: S&P Global Platts 2024. Voluntary: $1-5/MWh, Compliance: $5-50/MWh."
      />
      <FieldGroup
        label="REC Escalator"
        value={revenue.recEscalatorPercent}
        onChange={(v) => updateInputs((d) => { d.revenue.recEscalatorPercent = v; })}
        unit="%"
        min={0}
        max={10}
        step={0.1}
        tooltip="Annual REC price escalation rate."
      />
      <FieldGroup
        label="Capacity Price"
        value={revenue.capacityPricePerKWMonth}
        onChange={(v) => updateInputs((d) => { d.revenue.capacityPricePerKWMonth = v; })}
        unit="$/kW-mo"
        min={0}
        step={0.5}
        tooltip="Capacity market or resource adequacy payment. Source: PJM/CAISO market data 2024. PJM: ~$2-4/kW-mo, CAISO RA: $4-12/kW-mo."
      />
      <FieldGroup
        label="Capacity Escalator"
        value={revenue.capacityEscalatorPercent}
        onChange={(v) => updateInputs((d) => { d.revenue.capacityEscalatorPercent = v; })}
        unit="%"
        min={0}
        max={10}
        step={0.1}
        tooltip="Annual escalation applied to capacity payments. Reflects expected growth in capacity clearing prices. Typical: 0-3%/yr."
      />
      <FieldGroup
        label="Effective Capacity"
        value={revenue.effectiveCapacityPercent}
        onChange={(v) => updateInputs((d) => { d.revenue.effectiveCapacityPercent = v; })}
        unit="%"
        min={0}
        max={100}
        step={1}
        tooltip="Effective Load Carrying Capability (ELCC). Source: Regional ISO studies 2024. Solar: 40-70%, Wind: 10-30%, BESS 4-hr: 85-95%."
      />

      {technology === "bess" && (
        <>
          <FieldGroup
            label="Arbitrage Revenue"
            value={revenue.bessArbitrageRevenuePerKWYear}
            onChange={(v) => updateInputs((d) => { d.revenue.bessArbitrageRevenuePerKWYear = v; })}
            unit="$/kW-yr"
            min={0}
            step={1}
            tooltip="Revenue from energy price arbitrage. Source: Industry estimates based on LMP spreads. Typical: $30-80/kW-yr."
          />
          <FieldGroup
            label="Ancillary Revenue"
            value={revenue.bessAncillaryRevenuePerKWYear}
            onChange={(v) => updateInputs((d) => { d.revenue.bessAncillaryRevenuePerKWYear = v; })}
            unit="$/kW-yr"
            min={0}
            step={1}
            tooltip="Revenue from frequency regulation and reserves. Source: ISO ancillary service data 2024. Typical: $10-30/kW-yr."
          />
        </>
      )}

      {/* ---- BESS Tolling Agreement Section ---- */}
      {technology === "bess" && (
        <div className="pt-2 border-t border-border/50">
          <div className="flex items-center justify-between py-1 px-1">
            <label className="font-mono text-[11px] font-normal text-muted-foreground">
              Tolling Agreement
            </label>
            <button
              type="button"
              onClick={() => updateInputs((d) => { d.revenue.bessTollingEnabled = !d.revenue.bessTollingEnabled; })}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                revenue.bessTollingEnabled ? "bg-[#00ff88]" : "bg-muted"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-background shadow-lg ring-0 transition-transform ${
                  revenue.bessTollingEnabled ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {revenue.bessTollingEnabled && (
            <div className="mt-1 space-y-0.5">
              <p className="font-mono text-[10px] text-[#ffaa00] px-1 py-0.5">
                Arbitrage &amp; ancillary revenue will be replaced during tolling period.
              </p>
              <FieldGroup
                label="Tolling Fee"
                value={revenue.bessTollingFeePerKWMonth}
                onChange={(v) => updateInputs((d) => { d.revenue.bessTollingFeePerKWMonth = v; })}
                unit="$/kW-mo"
                min={0}
                step={0.5}
                tooltip="Fixed monthly capacity payment under tolling agreement. Typical: $4-10/kW-mo for 4-hr BESS."
              />
              <FieldGroup
                label="Tolling Escalator"
                value={revenue.bessTollingEscalatorPercent}
                onChange={(v) => updateInputs((d) => { d.revenue.bessTollingEscalatorPercent = v; })}
                unit="%"
                min={0}
                max={10}
                step={0.1}
                tooltip="Annual escalation of tolling fee. Typical: 1-3%/yr."
              />
              <FieldGroup
                label="Tolling Tenor"
                value={revenue.bessTollingTenorYears}
                onChange={(v) => updateInputs((d) => { d.revenue.bessTollingTenorYears = v; })}
                unit="years"
                min={0}
                max={30}
                step={1}
                tooltip="Duration of the tolling contract. Typical: 10-15 years."
              />
              <FieldGroup
                label="Variable O&M"
                value={revenue.bessTollingVariableOMPerMWh}
                onChange={(v) => updateInputs((d) => { d.revenue.bessTollingVariableOMPerMWh = v; })}
                unit="$/MWh"
                min={0}
                step={0.5}
                tooltip="Per-MWh charge for actual dispatch, covering cell degradation. Typical: $2-5/MWh."
              />
              <FieldGroup
                label="Availability Guarantee"
                value={revenue.bessTollingAvailabilityPercent}
                onChange={(v) => updateInputs((d) => { d.revenue.bessTollingAvailabilityPercent = v; })}
                unit="%"
                min={0}
                max={100}
                step={0.5}
                tooltip="Minimum guaranteed battery availability. Typical: 93-97%."
              />
              <FieldGroup
                label="Penalty Rate"
                value={revenue.bessTollingPenaltyPerKWMonth}
                onChange={(v) => updateInputs((d) => { d.revenue.bessTollingPenaltyPerKWMonth = v; })}
                unit="$/kW-mo"
                min={0}
                step={0.1}
                tooltip="Penalty for availability shortfall below guarantee. Typical: $0.50-2.00/kW-mo per percentage point."
              />
            </div>
          )}
        </div>
      )}

      {/* ---- Price Curves Section ---- */}
      <div className="pt-2 border-t border-border/50">
        <div className="flex items-center justify-between py-1 px-1">
          <label className="font-mono text-[11px] font-normal text-muted-foreground">
            Price Curves
          </label>
          <button
            type="button"
            onClick={togglePriceCurves}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              usePriceCurves ? "bg-[#00ff88]" : "bg-muted"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-background shadow-lg ring-0 transition-transform ${
                usePriceCurves ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {usePriceCurves && (
          <div className="mt-1 space-y-1 px-1">
            <div className="flex gap-1">
              <button
                type="button"
                onClick={fillFromEscalation}
                className="font-mono text-[10px] px-2 py-0.5 rounded border border-border bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                Fill from Escalation
              </button>
              <button
                type="button"
                onClick={clearCurves}
                className="font-mono text-[10px] px-2 py-0.5 rounded border border-border bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                Clear Curves
              </button>
            </div>

            <div className="overflow-auto max-h-[320px] border border-border rounded">
              <table className="w-full border-collapse">
                <thead className="sticky top-0 bg-background z-10">
                  <tr className="font-mono text-[10px] text-muted-foreground">
                    <th className="text-left px-1.5 py-1 border-b border-border w-10">Yr</th>
                    <th className="text-right px-1.5 py-1 border-b border-border">Merchant $/MWh</th>
                    <th className="text-right px-1.5 py-1 border-b border-border">REC $/MWh</th>
                    <th className="text-right px-1.5 py-1 border-b border-border">Capacity $/kW-mo</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: projectLifeYears }, (_, i) => {
                    const mVal =
                      i < revenue.merchantPriceCurve.length
                        ? revenue.merchantPriceCurve[i]
                        : 0;
                    const rVal =
                      i < revenue.recPriceCurve.length
                        ? revenue.recPriceCurve[i]
                        : 0;
                    const cVal =
                      i < revenue.capacityPriceCurve.length
                        ? revenue.capacityPriceCurve[i]
                        : 0;

                    return (
                      <tr key={i} className="hover:bg-[rgba(0,255,136,0.03)]">
                        <td className="font-mono text-[10px] text-muted-foreground px-1.5 py-0.5 border-b border-border/30">
                          {i + 1}
                        </td>
                        <td className="px-0.5 py-0.5 border-b border-border/30">
                          <input
                            type="number"
                            value={mVal}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              if (!Number.isNaN(v)) updateCurveValue("merchantPriceCurve", i, v);
                            }}
                            step={0.5}
                            min={0}
                            className="w-full h-5 bg-[#0a0e17] border border-border rounded font-mono text-[10px] text-right tabular-nums px-1 focus:border-[#00ff88] focus:ring-1 focus:ring-[#00ff88]/30 focus:outline-none"
                          />
                        </td>
                        <td className="px-0.5 py-0.5 border-b border-border/30">
                          <input
                            type="number"
                            value={rVal}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              if (!Number.isNaN(v)) updateCurveValue("recPriceCurve", i, v);
                            }}
                            step={0.5}
                            min={0}
                            className="w-full h-5 bg-[#0a0e17] border border-border rounded font-mono text-[10px] text-right tabular-nums px-1 focus:border-[#00ff88] focus:ring-1 focus:ring-[#00ff88]/30 focus:outline-none"
                          />
                        </td>
                        <td className="px-0.5 py-0.5 border-b border-border/30">
                          <input
                            type="number"
                            value={cVal}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              if (!Number.isNaN(v)) updateCurveValue("capacityPriceCurve", i, v);
                            }}
                            step={0.5}
                            min={0}
                            className="w-full h-5 bg-[#0a0e17] border border-border rounded font-mono text-[10px] text-right tabular-nums px-1 focus:border-[#00ff88] focus:ring-1 focus:ring-[#00ff88]/30 focus:outline-none"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
