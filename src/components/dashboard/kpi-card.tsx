"use client";

import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Info } from "lucide-react";

interface KpiCardProps {
  title: string;
  value: string;
  subtitle?: string;
  tooltip?: string;
  className?: string;
}

export function KpiCard({ title, value, subtitle, tooltip, className }: KpiCardProps) {
  return (
    <Card size="sm" className={cn("min-w-0 glow-green", className)}>
      <CardContent className="space-y-1">
        <div className="flex items-center gap-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground truncate">
            {title}
          </p>
          {tooltip && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger
                  render={<Info className="h-3 w-3 shrink-0 text-muted-foreground/60 cursor-help" />}
                />
                <TooltipContent side="top">
                  <p className="max-w-xs">{tooltip}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
        <p className="font-mono text-3xl font-bold tracking-tight tabular-nums text-neon-green truncate">
          {value}
        </p>
        {subtitle && (
          <p className="font-mono text-[10px] text-muted-foreground/80 truncate">{subtitle}</p>
        )}
      </CardContent>
    </Card>
  );
}
