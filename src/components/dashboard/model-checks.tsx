"use client";

import { useState } from "react";
import { useModelStore } from "@/lib/store/model-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ValidationCheck } from "@/lib/finance/types";

function StatusDot({ status }: { status: ValidationCheck["status"] }) {
  const colorClass =
    status === "pass"
      ? "bg-emerald-500"
      : status === "warning"
        ? "bg-amber-500"
        : "bg-red-500";
  return (
    <span
      className={`inline-block size-2 shrink-0 rounded-full ${colorClass}`}
    />
  );
}

export function ModelChecks() {
  const results = useModelStore((s) => s.results);
  const [showPasses, setShowPasses] = useState(false);

  if (!results) return null;

  const checks = results.validation;
  const failures = checks.filter((c) => c.status === "fail");
  const warnings = checks.filter((c) => c.status === "warning");
  const passes = checks.filter((c) => c.status === "pass");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-mono text-xs uppercase tracking-wider">
          Model Checks
          <span className="ml-2 font-normal normal-case tracking-normal text-muted-foreground">
            {failures.length > 0
              ? `${failures.length} failed`
              : warnings.length > 0
                ? `${warnings.length} warning(s)`
                : "All passed"}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          {/* Show failures first, then warnings */}
          {failures.map((check) => (
            <CheckRow key={check.id} check={check} />
          ))}
          {warnings.map((check) => (
            <CheckRow key={check.id} check={check} />
          ))}

          {/* Passes: collapsed by default */}
          {passes.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => setShowPasses((v) => !v)}
                className="mt-2 font-mono text-xs text-muted-foreground hover:text-foreground"
              >
                {showPasses ? "Hide" : "Show"} {passes.length} passing
                check(s)
              </button>
              {showPasses &&
                passes.map((check) => (
                  <CheckRow key={check.id} check={check} dimmed />
                ))}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function CheckRow({
  check,
  dimmed = false,
}: {
  check: ValidationCheck;
  dimmed?: boolean;
}) {
  return (
    <div
      className={`flex items-start gap-2 py-1 ${dimmed ? "opacity-50" : ""}`}
    >
      <StatusDot status={check.status} />
      <div className="min-w-0">
        <span className="font-mono text-xs font-medium">{check.label}</span>
        <p className="font-mono text-xs text-muted-foreground">
          {check.detail}
        </p>
      </div>
    </div>
  );
}
