"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { useModelStore } from "@/lib/store/model-store";
import { DataTable } from "@/components/tables/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DepreciationRow } from "@/lib/finance/types";

const fmt = (value: number) => (value / 1e6).toFixed(2);

const columns: ColumnDef<DepreciationRow>[] = [
  { accessorKey: "year", header: "Year" },
  {
    accessorKey: "macrsRate",
    header: "MACRS Rate (%)",
    cell: ({ getValue }) => `${(getValue<number>() * 100).toFixed(2)}%`,
  },
  {
    accessorKey: "annualDepreciation",
    header: "Annual Depreciation ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
  {
    accessorKey: "cumulativeDepreciation",
    header: "Cumulative ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
  {
    accessorKey: "bookValue",
    header: "Book Value ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
];

export function DepreciationTable() {
  const depreciationSchedule = useModelStore(
    (s) => s.results?.depreciationSchedule,
  );

  if (!depreciationSchedule) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>MACRS Depreciation Schedule</CardTitle>
      </CardHeader>
      <CardContent>
        <DataTable columns={columns} data={depreciationSchedule} />
      </CardContent>
    </Card>
  );
}
