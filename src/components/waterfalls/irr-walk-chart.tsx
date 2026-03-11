"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import type { IrrWalkItem } from "@/lib/finance/irr-walk";

const Plot = dynamic(() => import("react-plotly.js"), { ssr: false });

interface IrrWalkChartProps {
  data: IrrWalkItem[];
  height?: number;
}

const COLORS = {
  positive: "#00ff88",
  negative: "#ff4757",
  base: "#00d4ff",
  total: "#00d4ff",
};

function formatPct(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

export function IrrWalkChart({ data, height = 420 }: IrrWalkChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const fontColor = "#e2e8f0";
  const gridColor = "rgba(0,255,136,0.1)";
  const fontFamily = "'JetBrains Mono', monospace";

  // Build Plotly waterfall data:
  // - "base" and "total" items use measure = "absolute"
  // - incremental items use measure = "relative"
  const labels = data.map((item) => item.label);
  const values = data.map((item) => {
    if (item.type === "base" || item.type === "total") {
      return item.value;
    }
    return item.value; // relative delta
  });
  const measures = data.map((item) => {
    if (item.type === "base") return "absolute";
    if (item.type === "total") return "total";
    return "relative";
  });

  const barColors = data.map((item) => {
    if (item.type === "base" || item.type === "total") return COLORS.base;
    return item.value >= 0 ? COLORS.positive : COLORS.negative;
  });

  const textLabels = data.map((item) => {
    if (item.type === "base" || item.type === "total") {
      return formatPct(item.value);
    }
    const sign = item.value >= 0 ? "+" : "";
    return `${sign}${formatPct(item.value)}`;
  });

  return (
    <div ref={containerRef} className="w-full">
      <Plot
        data={[
          {
            type: "waterfall",
            orientation: "h",
            y: labels,
            x: values.map((v) => v * 100), // convert to percentage scale
            measure: measures,
            connector: {
              line: { color: gridColor, width: 1 },
            },
            increasing: { marker: { color: COLORS.positive } },
            decreasing: { marker: { color: COLORS.negative } },
            totals: { marker: { color: COLORS.total } },
            textposition: "outside",
            text: textLabels,
            textfont: { color: fontColor, size: 12, family: fontFamily },
            hovertemplate:
              "%{y}<br>%{text}<extra></extra>",
          } as Plotly.Data,
        ]}
        layout={{
          title: {
            text: "IRR Bridge Analysis",
            font: { color: fontColor, size: 16, family: fontFamily },
          },
          xaxis: {
            title: {
              text: "IRR (%)",
              font: { color: fontColor, size: 12, family: fontFamily },
            },
            tickfont: { color: fontColor, size: 11, family: fontFamily },
            gridcolor: gridColor,
            ticksuffix: "%",
            zerolinecolor: gridColor,
          },
          yaxis: {
            tickfont: { color: fontColor, size: 11, family: fontFamily },
            autorange: "reversed",
          },
          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",
          margin: { l: 140, r: 80, t: 50, b: 60 },
          height,
          font: { color: fontColor, family: fontFamily },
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
