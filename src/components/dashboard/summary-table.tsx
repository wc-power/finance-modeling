"use client";

import { useMemo } from "react";
import { useModelStore } from "@/lib/store/model-store";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { AnnualCashFlow } from "@/lib/finance/types";

const DISPLAY_YEARS = [1, 2, 3, 4, 5, 10, 15, 20, 25, 30] as const;

function dscrColorClass(value: number): string {
  if (value >= 1.3) return "text-neon-green";
  if (value >= 1.0) return "text-neon-amber";
  return "text-neon-red";
}

function fmtM(value: number): string {
  return `$${(value / 1e6).toFixed(2)}M`;
}

function fmtDscr(value: number): string {
  return value.toFixed(2);
}

export function SummaryTable() {
  const cashFlows = useModelStore((s) => s.results?.annualCashFlows);
  const debtSchedule = useModelStore((s) => s.results?.debtSchedule);

  const rows = useMemo(() => {
    if (!cashFlows || cashFlows.length === 0) return [];

    const maxYear = cashFlows[cashFlows.length - 1].year;
    const yearsToShow = DISPLAY_YEARS.filter((y) => y <= maxYear);

    const debtByYear = new Map(debtSchedule?.map((d) => [d.year, d]) ?? []);

    return yearsToShow.map((year) => {
      const cf = cashFlows.find((f) => f.year === year) as AnnualCashFlow;
      const debt = debtByYear.get(year);
      return {
        year,
        revenue: cf.revenue,
        opex: cf.opex,
        ebitda: cf.ebitda,
        debtService: cf.debtService,
        sponsorCash: cf.sponsorCash,
        dscr: debt?.dscr ?? 0,
      };
    });
  }, [cashFlows, debtSchedule]);

  if (rows.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Annual Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            No results available.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Annual Summary</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-b border-neon-green/20">
              <TableHead className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground text-right">Year</TableHead>
              <TableHead className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground text-right">Revenue</TableHead>
              <TableHead className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground text-right">OpEx</TableHead>
              <TableHead className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground text-right">EBITDA</TableHead>
              <TableHead className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground text-right">Debt Service</TableHead>
              <TableHead className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground text-right">Sponsor Cash</TableHead>
              <TableHead className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground text-right">DSCR</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.year} className="even:bg-[rgba(0,255,136,0.02)]">
                <TableCell className="font-mono text-xs text-right tabular-nums font-medium">
                  {row.year}
                </TableCell>
                <TableCell className="font-mono text-xs text-right tabular-nums">
                  {fmtM(row.revenue)}
                </TableCell>
                <TableCell className="font-mono text-xs text-right tabular-nums">
                  {fmtM(row.opex)}
                </TableCell>
                <TableCell className="font-mono text-xs text-right tabular-nums">
                  {fmtM(row.ebitda)}
                </TableCell>
                <TableCell className="font-mono text-xs text-right tabular-nums">
                  {fmtM(row.debtService)}
                </TableCell>
                <TableCell className="font-mono text-xs text-right tabular-nums">
                  {fmtM(row.sponsorCash)}
                </TableCell>
                <TableCell className={cn("font-mono text-xs text-right tabular-nums", dscrColorClass(row.dscr))}>
                  {fmtDscr(row.dscr)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
