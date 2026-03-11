"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import type { WaterfallItem } from "@/lib/finance/types";

const Plot = dynamic(() => import("react-plotly.js"), { ssr: false });

interface WaterfallChartProps {
  data: WaterfallItem[];
  title: string;
  yAxisLabel?: string;
  height?: number;
}

const COLORS = {
  positive: "#00ff88",
  negative: "#ff4757",
  total: "#00d4ff",
};

function mapMeasure(type: WaterfallItem["type"]): string {
  return type;
}

export function WaterfallChart({
  data,
  title,
  yAxisLabel = "$ Millions",
  height = 400,
}: WaterfallChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const fontColor = "#94a3b8";
  const gridColor = "rgba(255, 255, 255, 0.06)";
  const fontFamily = "'JetBrains Mono', monospace";

  const labels = data.map((item) => item.label);
  const values = data.map((item) => item.value);
  const measures = data.map((item) => mapMeasure(item.type));

  const itemColors = data.map((item) => {
    if (item.type === "total") return COLORS.total;
    return item.value >= 0 ? COLORS.positive : COLORS.negative;
  });

  return (
    <div ref={containerRef} className="w-full">
      <Plot
        data={[
          {
            type: "waterfall",
            x: labels,
            y: values,
            measure: measures,
            connector: {
              line: { color: gridColor, width: 1 },
            },
            increasing: { marker: { color: COLORS.positive } },
            decreasing: { marker: { color: COLORS.negative } },
            totals: { marker: { color: COLORS.total } },
            textposition: "outside",
            text: values.map((v) => {
              const inMillions = v / 1e6;
              const sign = v >= 0 ? "" : "-";
              return `${sign}$${Math.abs(inMillions).toFixed(1)}M`;
            }),
            textfont: { color: fontColor, size: 11, family: fontFamily },
            hovertemplate:
              "%{x}<br>%{text}<extra></extra>",
          } as Plotly.Data,
        ]}
        layout={{
          title: {
            text: title,
            font: { color: fontColor, size: 16, family: fontFamily },
          },
          yaxis: {
            title: { text: yAxisLabel, font: { color: fontColor, size: 12, family: fontFamily } },
            tickfont: { color: fontColor, size: 11, family: fontFamily },
            gridcolor: gridColor,
            tickformat: "$,.0f",
            tickprefix: "",
            ticksuffix: "",
            zerolinecolor: gridColor,
          },
          xaxis: {
            tickfont: { color: fontColor, size: 11, family: fontFamily },
            tickangle: data.length > 6 ? -30 : 0,
          },
          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",
          margin: { l: 70, r: 30, t: 50, b: 80 },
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
