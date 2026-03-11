"use client";

import { AnnualCashflowChart } from "./annual-cashflow-chart";
import { DebtBalanceChart } from "./debt-balance-chart";
import { EnergyProductionChart } from "./energy-production-chart";
import { RevenueBreakdownChart } from "./revenue-breakdown-chart";

export function TimeseriesTab() {
  return (
    <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-2">
      <AnnualCashflowChart />
      <DebtBalanceChart />
      <EnergyProductionChart />
      <RevenueBreakdownChart />
    </div>
  );
}
