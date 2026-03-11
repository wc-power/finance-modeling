"use client";

import { useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import type { TornadoResult } from "@/lib/finance/sensitivity";

const Plot = dynamic(() => import("react-plotly.js"), { ssr: false });

interface TornadoChartProps {
  data: TornadoResult[];
  height?: number;
}

const COLORS = {
  downside: "#ff4757",
  upside: "#00ff88",
  baseline: "#00d4ff",
};

export function TornadoChart({ data, height = 450 }: TornadoChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const fontColor = "#94a3b8";
  const gridColor = "rgba(255, 255, 255, 0.06)";
  const fontFamily = "'JetBrains Mono', monospace";

  const { downsideTrace, upsideTrace, baseIrr, labels } = useMemo(() => {
    if (data.length === 0) {
      return { downsideTrace: null, upsideTrace: null, baseIrr: 0, labels: [] };
    }

    const midpoints = data.map((d) => (d.lowIrr + d.highIrr) / 2);
    const baseIrrCalc = midpoints.reduce((a, b) => a + b, 0) / midpoints.length;

    const sorted = [...data].reverse();
    const paramLabels = sorted.map((d) => d.label);

    const downsideValues = sorted.map((d) => {
      const low = Math.min(d.lowIrr, d.highIrr);
      return (low - baseIrrCalc) * 100;
    });

    const upsideValues = sorted.map((d) => {
      const high = Math.max(d.lowIrr, d.highIrr);
      return (high - baseIrrCalc) * 100;
    });

    const downsideHoverText = sorted.map((d) => {
      const low = Math.min(d.lowIrr, d.highIrr);
      return `${d.label}<br>IRR: ${(low * 100).toFixed(2)}%`;
    });

    const upsideHoverText = sorted.map((d) => {
      const high = Math.max(d.lowIrr, d.highIrr);
      return `${d.label}<br>IRR: ${(high * 100).toFixed(2)}%`;
    });

    return {
      downsideTrace: {
        type: "bar" as const,
        orientation: "h" as const,
        y: paramLabels,
        x: downsideValues,
        name: "Downside",
        marker: { color: COLORS.downside },
        hovertext: downsideHoverText,
        hoverinfo: "text" as const,
      },
      upsideTrace: {
        type: "bar" as const,
        orientation: "h" as const,
        y: paramLabels,
        x: upsideValues,
        name: "Upside",
        marker: { color: COLORS.upside },
        hovertext: upsideHoverText,
        hoverinfo: "text" as const,
      },
      baseIrr: baseIrrCalc,
      labels: paramLabels,
    };
  }, [data]);

  if (!downsideTrace || !upsideTrace || data.length === 0) {
    return null;
  }

  return (
    <div ref={containerRef} className="w-full">
      <Plot
        data={[downsideTrace, upsideTrace] as Plotly.Data[]}
        layout={{
          title: {
            text: "Tornado Analysis — Levered IRR Sensitivity",
            font: { color: fontColor, size: 16, family: fontFamily },
          },
          barmode: "relative",
          xaxis: {
            title: {
              text: "Change in IRR (pp)",
              font: { color: fontColor, size: 12, family: fontFamily },
            },
            tickfont: { color: fontColor, size: 11, family: fontFamily },
            gridcolor: gridColor,
            zerolinecolor: COLORS.baseline,
            zerolinewidth: 2,
            ticksuffix: "pp",
          },
          yaxis: {
            tickfont: { color: fontColor, size: 11, family: fontFamily },
            automargin: true,
          },
          shapes: [
            {
              type: "line",
              x0: 0,
              x1: 0,
              y0: 0,
              y1: 1,
              yref: "paper",
              line: { color: COLORS.baseline, width: 2, dash: "dash" },
            },
          ],
          annotations: [
            {
              x: 0,
              y: 1.06,
              xref: "x",
              yref: "paper",
              text: `Base IRR: ${(baseIrr * 100).toFixed(2)}%`,
              showarrow: false,
              font: { color: fontColor, size: 11, family: fontFamily },
            },
          ],
          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",
          margin: { l: 140, r: 40, t: 60, b: 60 },
          height,
          font: { color: fontColor, family: fontFamily },
          showlegend: true,
          legend: {
            orientation: "h",
            x: 0.5,
            xanchor: "center",
            y: -0.15,
            font: { color: fontColor, size: 11, family: fontFamily },
          },
        }}
        config={{
          responsive: true,
          displayModeBar: false,
        }}
        useResizeHandler
        className="w-full"
        style={{ width: "100%", height }}
      />
    </div>
  );
}
