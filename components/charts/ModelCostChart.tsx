"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ModelRow } from "@/lib/calc";
import { useWorkspace } from "@/lib/workspace-context";
import { CHART_COLORS, ChartFrame, ChartTooltip } from "./ChartTheme";

export function ModelCostChart({ data }: { data: ModelRow[] }) {
  const { money, moneyCompact } = useWorkspace();
  const sorted = [...data].sort((a, b) => b.cost - a.cost);
  return (
    <ChartFrame label="Horizontal bar chart of cost by AI model" height={Math.max(160, sorted.length * 44 + 32)}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={sorted} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} horizontal={false} />
          <XAxis
            type="number"
            tickLine={false}
            axisLine={false}
            tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
            tickFormatter={(v: number) => moneyCompact(v)}
          />
          <YAxis
            type="category"
            dataKey="model"
            tickLine={false}
            axisLine={false}
            width={110}
            tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
          />
          <Tooltip cursor={{ fill: "#f5f5f4" }} content={<ChartTooltip money={money} />} />
          <Bar dataKey="cost" name="Estimated cost" fill={CHART_COLORS.spend} radius={[0, 4, 4, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
