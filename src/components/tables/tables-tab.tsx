"use client";

import { ProformaTable } from "@/components/tables/proforma-table";
import { DebtScheduleTable } from "@/components/tables/debt-schedule-table";
import { DepreciationTable } from "@/components/tables/depreciation-table";

export function TablesTab() {
  return (
    <div className="space-y-6 p-6">
      <ProformaTable />
      <DebtScheduleTable />
      <DepreciationTable />
    </div>
  );
}
