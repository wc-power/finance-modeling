"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { useModelStore } from "@/lib/store/model-store";
import { DataTable } from "@/components/tables/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnnualCashFlow } from "@/lib/finance/types";

const fmt = (value: number) => (value / 1e6).toFixed(2);

const columns: ColumnDef<AnnualCashFlow>[] = [
  { accessorKey: "year", header: "Year" },
  {
    accessorKey: "revenue",
    header: "Revenue ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
  {
    accessorKey: "opex",
    header: "OpEx ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
  {
    accessorKey: "ebitda",
    header: "EBITDA ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
  {
    accessorKey: "debtInterest",
    header: "Debt Interest ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
  {
    accessorKey: "debtPrincipal",
    header: "Debt Principal ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
  {
    accessorKey: "debtService",
    header: "Total Debt Service ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
  {
    accessorKey: "reserveFunding",
    header: "Reserves ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
  {
    accessorKey: "cashSweep",
    header: "Cash Sweep ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
  {
    accessorKey: "distributableCash",
    header: "Distributable Cash ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
  {
    accessorKey: "taxEquityCash",
    header: "TE Cash ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
  {
    accessorKey: "sponsorCash",
    header: "Sponsor Cash ($M)",
    cell: ({ getValue }) => fmt(getValue<number>()),
  },
];

export function ProformaTable() {
  const annualCashFlows = useModelStore((s) => s.results?.annualCashFlows);

  if (!annualCashFlows) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Annual Pro-Forma</CardTitle>
      </CardHeader>
      <CardContent>
        <DataTable columns={columns} data={annualCashFlows} />
      </CardContent>
    </Card>
  );
}
