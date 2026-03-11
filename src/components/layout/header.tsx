"use client";

import { Sun, Wind, Battery, Zap } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useModelStore } from "@/lib/store/model-store";
import { ExportButton } from "@/components/shared/export-button";
import { ScenarioManager } from "@/components/shared/scenario-manager";
import type { Technology } from "@/lib/finance/types";

const TECHNOLOGY_OPTIONS: { value: Technology; label: string; icon: React.ReactNode }[] = [
  { value: "solar", label: "Solar", icon: <Sun className="mr-1 size-4" /> },
  { value: "wind", label: "Wind", icon: <Wind className="mr-1 size-4" /> },
  { value: "bess", label: "BESS", icon: <Battery className="mr-1 size-4" /> },
];

function ValidationStatusDot() {
  const validation = useModelStore((s) => s.results?.validation);
  if (!validation) return null;

  const hasFail = validation.some((c) => c.status === "fail");
  const hasWarning = validation.some((c) => c.status === "warning");

  const colorClass = hasFail
    ? "bg-red-500"
    : hasWarning
      ? "bg-amber-500"
      : "bg-emerald-500";

  const title = hasFail
    ? "Model has failing checks"
    : hasWarning
      ? "Model has warnings"
      : "All model checks pass";

  return <span className={`inline-block size-2 rounded-full ${colorClass}`} title={title} />;
}

export function Header() {
  const technology = useModelStore((s) => s.inputs.project.technology);
  const setTechnology = useModelStore((s) => s.setTechnology);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border/50 bg-background/80 px-5 backdrop-blur-sm">
      <div className="flex items-center gap-2.5">
        <Zap className="size-5 text-neon-green" />
        <h1 className="font-mono text-sm font-bold uppercase tracking-[0.15em] text-neon-green">
          RE Finance Model
        </h1>
        <ValidationStatusDot />
      </div>

      <ToggleGroup
        value={[technology]}
        onValueChange={(values: string[]) => {
          if (values.length > 0) {
            setTechnology(values[0] as Technology);
          }
        }}
        variant="outline"
        size="sm"
      >
        {TECHNOLOGY_OPTIONS.map((opt) => (
          <ToggleGroupItem key={opt.value} value={opt.value} className="font-mono text-xs uppercase tracking-wider">
            {opt.icon}
            {opt.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <div className="flex items-center gap-2">
        <ScenarioManager />
        <ExportButton />
      </div>
    </header>
  );
}
