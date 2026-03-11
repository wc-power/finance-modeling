"use client";

import { useModelStore } from "@/lib/store/model-store";
import { KpiCard } from "./kpi-card";

function formatPct(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

function formatMillions(value: number): string {
  return `$${(value / 1e6).toFixed(1)}M`;
}

function formatDscr(value: number): string {
  return `${value.toFixed(2)}x`;
}

export function KpiGrid() {
  const results = useModelStore((s) => s.results);
  const r = results?.returns;

  const cards = [
    {
      title: "Levered IRR",
      value: r ? formatPct(r.leveredIrr) : "--",
      subtitle: "Target: 8-15%",
      tooltip:
        "Return on sponsor equity after debt service and tax equity distributions. Formula: IRR of [-Sponsor Equity, Sponsor Cash\u2081, Cash\u2082, ... Cash\u2099]. This is the primary metric for equity investment decisions.",
    },
    {
      title: "Unlevered IRR",
      value: r ? formatPct(r.unleveredIrr) : "--",
      subtitle: "Target: 6-10%",
      tooltip:
        "Return on total project cost before financing (Project IRR). Formula: IRR of [-Total CapEx, EBITDA\u2081, EBITDA\u2082, ... EBITDA\u2099]. Measures inherent project quality independent of capital structure.",
    },
    {
      title: "NPV",
      value: r ? formatMillions(r.npv) : "--",
      subtitle: "At discount rate",
      tooltip:
        "Net present value of project cash flows discounted at the specified rate. NPV > 0 means the project exceeds the required return hurdle. Formula: \u03A3(CF\u209C / (1+r)\u1D57) - Investment.",
    },
    {
      title: "LCOE",
      value: r ? `$${r.lcoe.toFixed(2)}/MWh` : "--",
      subtitle: "$/MWh",
      tooltip:
        "Levelized Cost of Energy \u2014 average lifetime cost per MWh produced. Formula: \u03A3(Discounted Costs) / \u03A3(Discounted Energy). Source: NREL ATB 2024 methodology. Unsubsidized solar: $24-96/MWh, wind: $24-75/MWh.",
    },
    {
      title: "Min DSCR",
      value: r ? formatDscr(r.dscrMin) : "--",
      subtitle: "Req: >1.2x",
      tooltip:
        "Minimum Debt Service Coverage Ratio across all periods. DSCR = EBITDA / Debt Service. Lenders require minimum 1.20-1.50x depending on technology and merchant exposure.",
    },
    {
      title: "Avg DSCR",
      value: r ? formatDscr(r.dscrAvg) : "--",
      subtitle: "Over debt life",
      tooltip:
        "Average DSCR over the full debt tenor. Typically 1.30-1.50x. Used alongside minimum DSCR for credit analysis.",
    },
    {
      title: "Payback Period",
      value: r ? `${r.paybackYears.toFixed(1)} years` : "--",
      subtitle: "Simple payback",
      tooltip:
        "Years until cumulative sponsor cash distributions equal initial equity investment. Solar: 6-10 yrs, Wind: 7-12 yrs, BESS: 5-8 yrs.",
    },
    {
      title: "Total CapEx",
      value: r ? formatMillions(r.totalCapex) : "--",
      subtitle: "All-in cost",
      tooltip:
        "Total project cost including equipment, BOS, interconnection, development, contingency, and construction financing. Source: Component costs from NREL ATB 2024 and EIA Generator Cost Data 2023.",
    },
    {
      title: "Total Equity Required",
      value: r ? formatMillions(r.totalEquityRequired) : "--",
      subtitle: "Sponsor cash",
      tooltip:
        "Sponsor's cash equity after debt and tax equity financing. Formula: Total CapEx - Senior Debt - Tax Equity Contribution.",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {cards.map((card) => (
        <KpiCard
          key={card.title}
          title={card.title}
          value={card.value}
          subtitle={card.subtitle}
          tooltip={card.tooltip}
        />
      ))}
    </div>
  );
}
