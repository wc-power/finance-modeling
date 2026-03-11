"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download, Upload, Save, FileJson, ChevronDown } from "lucide-react";
import { useModelStore } from "@/lib/store/model-store";
import { useScenariosStore } from "@/lib/store/scenarios-store";

export function ExportButton() {
  const results = useModelStore((s) => s.results);
  const inputs = useModelStore((s) => s.inputs);
  const loadInputs = useModelStore((s) => s.loadInputs);
  const saveScenario = useScenariosStore((s) => s.saveScenario);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [scenarioName, setScenarioName] = useState("");
  const [scenarioDescription, setScenarioDescription] = useState("");

  function exportCSV() {
    if (!results) return;

    const rows: string[][] = [];
    rows.push([
      "Year",
      "Production (MWh)",
      "Revenue ($)",
      "OpEx ($)",
      "EBITDA ($)",
      "Debt Service ($)",
      "Distributable Cash ($)",
      "TE Cash ($)",
      "Sponsor Cash ($)",
      "DSCR",
    ]);

    for (const cf of results.annualCashFlows) {
      const dscr =
        cf.debtService > 0 ? (cf.ebitda / cf.debtService).toFixed(2) : "N/A";
      rows.push([
        cf.year.toString(),
        results.annualProduction[cf.year - 1]?.toFixed(0) ?? "0",
        cf.revenue.toFixed(0),
        cf.opex.toFixed(0),
        cf.ebitda.toFixed(0),
        cf.debtService.toFixed(0),
        cf.distributableCash.toFixed(0),
        cf.taxEquityCash.toFixed(0),
        cf.sponsorCash.toFixed(0),
        dscr,
      ]);
    }

    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "proforma-export.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportJSON() {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      technology: inputs.project.technology,
      name: `${inputs.project.technology.toUpperCase()} ${inputs.project.nameplateMW}MW Project`,
      inputs,
    };
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${inputs.project.technology}-model-inputs.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const data = JSON.parse(text);

        if (!data.inputs?.project?.technology) {
          alert("Invalid file: missing required model inputs structure.");
          return;
        }

        loadInputs(data.inputs);
      } catch {
        alert("Failed to parse JSON file. Please check the file format.");
      }
    };
    reader.readAsText(file);

    // Reset so the same file can be re-imported
    e.target.value = "";
  }

  function handleSaveScenario() {
    if (!scenarioName.trim()) return;
    saveScenario(scenarioName.trim(), scenarioDescription.trim(), inputs);
    setSaveDialogOpen(false);
    setScenarioName("");
    setScenarioDescription("");
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline" size="sm" disabled={!results} />
          }
        >
          <Download className="mr-1.5 h-4 w-4" />
          <span className="font-mono text-xs">Export</span>
          <ChevronDown className="ml-1 h-3 w-3 opacity-50" />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="bg-[#111827] border-border/50 min-w-[180px]"
        >
          <DropdownMenuItem
            className="font-mono text-xs cursor-pointer"
            onClick={exportCSV}
          >
            <Download className="mr-2 h-3.5 w-3.5 text-[#00ff88]" />
            Export CSV
          </DropdownMenuItem>
          <DropdownMenuItem
            className="font-mono text-xs cursor-pointer"
            onClick={exportJSON}
          >
            <FileJson className="mr-2 h-3.5 w-3.5 text-[#00d4ff]" />
            Export JSON
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="font-mono text-xs cursor-pointer"
            onClick={handleImportClick}
          >
            <Upload className="mr-2 h-3.5 w-3.5 text-[#ffaa00]" />
            Import JSON
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="font-mono text-xs cursor-pointer"
            onClick={() => setSaveDialogOpen(true)}
          >
            <Save className="mr-2 h-3.5 w-3.5 text-[#00ff88]" />
            Save Scenario
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleFileChange}
      />

      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogContent className="bg-[#111827] border-border/50 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-mono text-sm text-[#00ff88]">
              Save Scenario
            </DialogTitle>
            <DialogDescription className="font-mono text-xs">
              Save the current model inputs as a reusable scenario.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-2">
              <Label className="font-mono text-xs text-muted-foreground">
                Name
              </Label>
              <Input
                className="font-mono text-xs bg-background/50"
                placeholder="e.g., Solar 100MW Base Case"
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveScenario();
                }}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="font-mono text-xs text-muted-foreground">
                Description
              </Label>
              <Input
                className="font-mono text-xs bg-background/50"
                placeholder="e.g., Conservative assumptions for investor review"
                value={scenarioDescription}
                onChange={(e) => setScenarioDescription(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveScenario();
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              className="font-mono text-xs"
              onClick={() => setSaveDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              className="font-mono text-xs bg-[#00ff88] text-black hover:bg-[#00ff88]/80"
              onClick={handleSaveScenario}
              disabled={!scenarioName.trim()}
            >
              <Save className="mr-1.5 h-3.5 w-3.5" />
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
