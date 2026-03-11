"use client";

import { KpiGrid } from "./kpi-grid";
import { SummaryTable } from "./summary-table";
import { ModelChecks } from "./model-checks";
import { WaccCard } from "./wacc-card";

export function DashboardTab() {
  return (
    <div className="space-y-6 p-6">
      <KpiGrid />
      <WaccCard />
      <ModelChecks />
      <SummaryTable />
    </div>
  );
}
