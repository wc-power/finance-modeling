"use client";

import { useMemo } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { useModelStore } from "@/lib/store/model-store";
import { DataTable } from "@/components/tables/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DebtScheduleRow } from "@/lib/finance/types";

const fmt = (value: number) => (value / 1e6).toFixed(2);

const columns: ColumnDef<DebtScheduleRow>[] = [
  { accessorKey: "year", header: "Year" },
  {
    accessorKey: "beginningBalance",
    header: "Beginning Balance ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
  {
    accessorKey: "interest",
    header: "Interest ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
  {
    accessorKey: "principal",
    header: "Principal ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
  {
    accessorKey: "endingBalance",
    header: "Ending Balance ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
  {
    accessorKey: "dscr",
    header: "DSCR",
    cell: ({ getValue }) => `${getValue<number>().toFixed(2)}x`,
  },
];

export function DebtScheduleTable() {
  const debtSchedule = useModelStore((s) => s.results?.debtSchedule);

  const filteredData = useMemo(() => {
    if (!debtSchedule) return [];
    const lastActiveIndex = debtSchedule.findLastIndex(
      (row) => row.beginningBalance > 0 || row.endingBalance > 0,
    );
    return lastActiveIndex >= 0
      ? debtSchedule.slice(0, lastActiveIndex + 1)
      : [];
  }, [debtSchedule]);

  if (!debtSchedule) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Debt Amortization Schedule</CardTitle>
      </CardHeader>
      <CardContent>
        <DataTable columns={columns} data={filteredData} />
      </CardContent>
    </Card>
  );
}
