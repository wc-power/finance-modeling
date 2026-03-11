"use client";

import { useState, useCallback } from "react";
import { useModelStore } from "@/lib/store/model-store";
import {
  runTornadoAnalysis,
  DEFAULT_TORNADO_PARAMETERS,
} from "@/lib/finance/sensitivity";
import type { TornadoResult } from "@/lib/finance/sensitivity";
import {
  getDefaultMonteCarloParameters,
  runMonteCarloSimulation,
} from "@/lib/finance/monte-carlo";
import type { MonteCarloResult } from "@/lib/finance/monte-carlo";
import { TornadoChart } from "@/components/sensitivity/tornado-chart";
import { MonteCarloChart } from "@/components/sensitivity/monte-carlo-chart";
import { ScenarioComparison } from "@/components/sensitivity/scenario-comparison";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CHART_HELP } from "@/lib/finance/help-texts";

export function SensitivityTab() {
  const inputs = useModelStore((s) => s.inputs);
  const [tornadoData, setTornadoData] = useState<TornadoResult[] | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  // Monte Carlo state
  const [mcResult, setMcResult] = useState<MonteCarloResult | null>(null);
  const [mcIterations, setMcIterations] = useState(500);
  const [mcRunning, setMcRunning] = useState(false);

  const handleRunAnalysis = useCallback(() => {
    setIsRunning(true);
    const technology = inputs.project.technology;
    const parameters = DEFAULT_TORNADO_PARAMETERS[technology] ?? [];
    const results = runTornadoAnalysis(inputs, parameters);
    setTornadoData(results);
    setIsRunning(false);
  }, [inputs]);

  const handleRunMonteCarlo = useCallback(() => {
    setMcRunning(true);
    // Use requestAnimationFrame so the "Running..." state renders before
    // the synchronous simulation blocks the main thread.
    requestAnimationFrame(() => {
      setTimeout(() => {
        const parameters = getDefaultMonteCarloParameters(inputs);
        const result = runMonteCarloSimulation(inputs, parameters, mcIterations);
        setMcResult(result);
        setMcRunning(false);
      }, 0);
    });
  }, [inputs, mcIterations]);

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Sensitivity Analysis</h2>
        <Button onClick={handleRunAnalysis} disabled={isRunning}>
          {isRunning ? "Running..." : "Run Analysis"}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tornado Chart</CardTitle>
          <CardDescription>{CHART_HELP.tornado.tooltip}</CardDescription>
        </CardHeader>
        <CardContent>
          {tornadoData ? (
            <TornadoChart data={tornadoData} />
          ) : (
            <p className="text-sm text-muted-foreground">
              Click &quot;Run Analysis&quot; to generate the tornado chart.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Monte Carlo Simulation */}
      <Card>
        <CardHeader>
          <CardTitle>Monte Carlo Simulation</CardTitle>
          <CardDescription>{CHART_HELP.monteCarlo.tooltip}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label
                htmlFor="mc-iterations"
                className="font-mono text-xs text-muted-foreground whitespace-nowrap"
              >
                Iterations:
              </label>
              <Input
                id="mc-iterations"
                type="number"
                min={100}
                max={2000}
                step={100}
                value={mcIterations}
                onChange={(e) => {
                  const v = Math.max(100, Math.min(2000, Number(e.target.value) || 500));
                  setMcIterations(v);
                }}
                className="w-24 font-mono text-xs"
              />
            </div>
            <Button onClick={handleRunMonteCarlo} disabled={mcRunning}>
              {mcRunning ? "Running..." : "Run Monte Carlo"}
            </Button>
            {mcRunning && (
              <span className="font-mono text-xs text-[#ffaa00] animate-pulse">
                Simulating {mcIterations} scenarios...
              </span>
            )}
          </div>

          {mcResult ? (
            <MonteCarloChart result={mcResult} />
          ) : (
            <p className="text-sm text-muted-foreground">
              Click &quot;Run Monte Carlo&quot; to generate probability distributions.
            </p>
          )}
        </CardContent>
      </Card>

      <ScenarioComparison />
    </div>
  );
}
