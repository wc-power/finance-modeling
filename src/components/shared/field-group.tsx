"use client";

import { useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { InfoIcon } from "lucide-react";

interface FieldGroupProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  tooltip?: string;
}

export function FieldGroup({
  label,
  value,
  onChange,
  unit,
  min,
  max,
  step,
  tooltip,
}: FieldGroupProps) {
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      if (raw === "" || raw === "-") return;
      const parsed = parseFloat(raw);
      if (!Number.isNaN(parsed)) {
        onChange(parsed);
      }
    },
    [onChange]
  );

  return (
    <div className="flex items-center justify-between gap-2 py-1 rounded px-1 hover:bg-[rgba(0,255,136,0.03)] transition-colors">
      <div className="flex items-center gap-1.5 min-w-0">
        <Label className="font-mono text-[11px] font-normal text-muted-foreground whitespace-nowrap truncate">
          {label}
        </Label>
        {tooltip && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger
                render={<InfoIcon className="h-3 w-3 shrink-0 text-muted-foreground/60 cursor-help" />}
              />
              <TooltipContent side="right">
                <p>{tooltip}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <Input
          type="number"
          value={value}
          onChange={handleChange}
          min={min}
          max={max}
          step={step}
          className="h-7 w-24 bg-[#0a0e17] border-border font-mono text-right text-xs tabular-nums px-2 focus:border-[#00ff88] focus:ring-1 focus:ring-[#00ff88]/30"
        />
        {unit && (
          <span className="font-mono text-[10px] text-muted-foreground w-12 text-left truncate">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}
