"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MonthRow } from "@/lib/calc";
import { useWorkspace } from "@/lib/workspace-context";
import { CHART_COLORS, ChartFrame, ChartTooltip } from "./ChartTheme";

export function MonthlySpendChart({ data }: { data: MonthRow[] }) {
  const { money, moneyCompact } = useWorkspace();
  return (
    <ChartFrame label="Bar chart of monthly AI spending">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: CHART_COLORS.axis, fontSize: 12 }} />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={56}
            tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
            tickFormatter={(v: number) => moneyCompact(v)}
          />
          <Tooltip cursor={{ fill: "#f5f5f4" }} content={<ChartTooltip money={money} />} />
          <Bar dataKey="cost" name="AI spending" fill={CHART_COLORS.spend} radius={[4, 4, 0, 0]} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
