"use client";

import { useState } from "react";
import { useScenariosStore } from "@/lib/store/scenarios-store";
import { useModelStore } from "@/lib/store/model-store";
import { getDefaultInputs } from "@/lib/finance/defaults";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  FolderOpen,
  Play,
  Trash2,
  Download,
  Sun,
  Wind,
  Battery,
  Sparkles,
} from "lucide-react";
import type { ModelInputs } from "@/lib/finance/types";

interface PresetDefinition {
  name: string;
  description: string;
  getInputs: () => ModelInputs;
}

const PRESETS: PresetDefinition[] = [
  {
    name: "Conservative Solar 100MW",
    description: "Low-risk solar assumptions: lower PPA, higher CapEx, lower CF",
    getInputs: () => {
      const inputs = getDefaultInputs("solar");
      inputs.revenue.ppaPricePerMWh = 30;
      inputs.energy.capacityFactorPercent = 24;
      inputs.capex.modules = 0.35;
      inputs.financing.targetDSCR = 1.4;
      return inputs;
    },
  },
  {
    name: "Aggressive Wind 200MW",
    description: "High-return wind assumptions: higher CF, lower costs, PTC credit",
    getInputs: () => {
      const inputs = getDefaultInputs("wind");
      inputs.project.nameplateMW = 200;
      inputs.energy.capacityFactorPercent = 40;
      inputs.revenue.ppaPricePerMWh = 38;
      inputs.capex.turbines = 0.7;
      return inputs;
    },
  },
  {
    name: "Utility BESS 4-hr 100MW",
    description: "Standard utility-scale battery storage project",
    getInputs: () => getDefaultInputs("bess"),
  },
];

function getTechnologyIcon(tech: string) {
  switch (tech) {
    case "solar":
      return <Sun className="h-3.5 w-3.5 text-[#ffaa00]" />;
    case "wind":
      return <Wind className="h-3.5 w-3.5 text-[#00d4ff]" />;
    case "bess":
      return <Battery className="h-3.5 w-3.5 text-[#00ff88]" />;
    default:
      return null;
  }
}

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ScenarioManager() {
  const scenarios = useScenariosStore((s) => s.scenarios);
  const deleteScenario = useScenariosStore((s) => s.deleteScenario);
  const exportScenario = useScenariosStore((s) => s.exportScenario);
  const loadScenarioFromStore = useScenariosStore((s) => s.loadScenario);
  const loadInputs = useModelStore((s) => s.loadInputs);

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  function handleLoadScenario(id: string) {
    const inputs = loadScenarioFromStore(id);
    if (inputs) {
      loadInputs(inputs);
      setSheetOpen(false);
    }
  }

  function handleLoadPreset(preset: PresetDefinition) {
    const inputs = preset.getInputs();
    loadInputs(inputs);
    setSheetOpen(false);
  }

  function handleExportScenario(id: string) {
    const json = exportScenario(id);
    if (!json) return;
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const scenario = scenarios.find((s) => s.id === id);
    const filename = scenario
      ? `${scenario.name.toLowerCase().replace(/\s+/g, "-")}.json`
      : "scenario.json";
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleDeleteConfirm() {
    if (deleteConfirmId) {
      deleteScenario(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  }

  return (
    <>
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetTrigger
          render={
            <Button variant="outline" size="sm" />
          }
        >
          <FolderOpen className="mr-1.5 h-4 w-4" />
          <span className="font-mono text-xs">Scenarios</span>
        </SheetTrigger>
        <SheetContent
          side="right"
          className="bg-[#0a0f1a] border-border/50 w-full sm:max-w-md overflow-y-auto"
        >
          <SheetHeader>
            <SheetTitle className="font-mono text-sm text-[#00ff88] uppercase tracking-wider">
              Scenario Manager
            </SheetTitle>
            <SheetDescription className="font-mono text-xs">
              Load preset scenarios or manage your saved configurations.
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-col gap-6 px-4 pb-4">
            {/* Presets Section */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-[#ffaa00]" />
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#ffaa00]">
                  Presets
                </h3>
              </div>
              <div className="flex flex-col gap-2">
                {PRESETS.map((preset) => {
                  const inputs = preset.getInputs();
                  return (
                    <div
                      key={preset.name}
                      className="group flex items-start justify-between gap-3 rounded-lg border border-border/30 bg-[#111827]/80 p-3 transition-colors hover:border-[#ffaa00]/30 hover:bg-[#111827]"
                    >
                      <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          {getTechnologyIcon(inputs.project.technology)}
                          <span className="font-mono text-xs font-medium text-foreground truncate">
                            {preset.name}
                          </span>
                          <Badge
                            variant="outline"
                            className="font-mono text-[10px] text-[#ffaa00] border-[#ffaa00]/30 shrink-0"
                          >
                            PRESET
                          </Badge>
                        </div>
                        <p className="font-mono text-[10px] text-muted-foreground leading-relaxed">
                          {preset.description}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="shrink-0 font-mono text-xs text-[#00ff88] hover:text-[#00ff88] hover:bg-[#00ff88]/10"
                        onClick={() => handleLoadPreset(preset)}
                      >
                        <Play className="mr-1 h-3 w-3" />
                        Load
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Saved Scenarios Section */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <FolderOpen className="h-3.5 w-3.5 text-[#00d4ff]" />
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#00d4ff]">
                  Saved Scenarios
                </h3>
                <span className="font-mono text-[10px] text-muted-foreground">
                  ({scenarios.length})
                </span>
              </div>

              {scenarios.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border/30 bg-[#111827]/40 p-6 text-center">
                  <p className="font-mono text-xs text-muted-foreground">
                    No saved scenarios yet.
                  </p>
                  <p className="font-mono text-[10px] text-muted-foreground/60 mt-1">
                    Use Export &gt; Save Scenario to save your current model inputs.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {[...scenarios]
                    .sort((a, b) => b.savedAt - a.savedAt)
                    .map((scenario) => (
                      <div
                        key={scenario.id}
                        className="group flex items-start justify-between gap-3 rounded-lg border border-border/30 bg-[#111827]/80 p-3 transition-colors hover:border-[#00d4ff]/30 hover:bg-[#111827]"
                      >
                        <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            {getTechnologyIcon(
                              scenario.inputs.project.technology
                            )}
                            <span className="font-mono text-xs font-medium text-foreground truncate">
                              {scenario.name}
                            </span>
                          </div>
                          {scenario.description && (
                            <p className="font-mono text-[10px] text-muted-foreground leading-relaxed">
                              {scenario.description}
                            </p>
                          )}
                          <p className="font-mono text-[10px] text-muted-foreground/50">
                            {formatDate(scenario.savedAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="font-mono text-xs text-[#00ff88] hover:text-[#00ff88] hover:bg-[#00ff88]/10"
                            onClick={() => handleLoadScenario(scenario.id)}
                          >
                            <Play className="mr-1 h-3 w-3" />
                            Load
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground hover:text-[#00d4ff] hover:bg-[#00d4ff]/10"
                            onClick={() =>
                              handleExportScenario(scenario.id)
                            }
                          >
                            <Download className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground hover:text-[#ff4757] hover:bg-[#ff4757]/10"
                            onClick={() =>
                              setDeleteConfirmId(scenario.id)
                            }
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteConfirmId(null);
        }}
      >
        <DialogContent className="bg-[#111827] border-border/50 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-mono text-sm text-[#ff4757]">
              Delete Scenario
            </DialogTitle>
            <DialogDescription className="font-mono text-xs">
              Are you sure you want to delete this scenario? This action cannot
              be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              className="font-mono text-xs"
              onClick={() => setDeleteConfirmId(null)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              variant="destructive"
              className="font-mono text-xs"
              onClick={handleDeleteConfirm}
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
