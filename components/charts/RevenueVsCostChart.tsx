"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonthRow } from "@/lib/calc";
import { useWorkspace } from "@/lib/workspace-context";
import { CHART_COLORS, ChartFrame, ChartTooltip } from "./ChartTheme";

export function RevenueVsCostChart({ data }: { data: MonthRow[] }) {
  const { money, moneyCompact } = useWorkspace();
  return (
    <ChartFrame label="Grouped bar chart comparing monthly customer revenue with AI cost">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={4}>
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
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
          <Bar dataKey="revenue" name="Revenue" fill={CHART_COLORS.revenue} radius={[4, 4, 0, 0]} maxBarSize={28} />
          <Bar dataKey="cost" name="AI cost" fill={CHART_COLORS.cost} radius={[4, 4, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
