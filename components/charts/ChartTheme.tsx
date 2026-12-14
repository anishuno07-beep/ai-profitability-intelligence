"use client";

import type { ReactNode } from "react";

export const CHART_COLORS = {
  revenue: "#059669", // emerald-600
  cost: "#64748b", // slate-500 (neutral: red is reserved for losses)
  spend: "#475569", // slate-600
  grid: "#e7e5e4", // stone-200
  axis: "#78716c", // stone-500
};

interface TooltipEntry {
  name?: string | number;
  value?: number | string;
  color?: string;
}

/** Shared tooltip so every chart formats money the same way. */
export function ChartTooltip({
  active,
  payload,
  label,
  money,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  money: (n: number) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs shadow-card">
      <p className="mb-1 font-medium text-stone-900">{label}</p>
      {payload.map((p) => (
        <p key={String(p.name)} className="flex items-center gap-2 text-stone-600">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} aria-hidden />
          {p.name}: <span className="tabular font-medium text-stone-900">{money(Number(p.value))}</span>
        </p>
      ))}
    </div>
  );
}

/** Fixed-height wrapper; Recharts' ResponsiveContainer needs a sized parent. */
export function ChartFrame({
  children,
  height = 288,
  label,
}: {
  children: ReactNode;
  height?: number;
  label: string;
}) {
  return (
    <div style={{ height }} role="img" aria-label={label} className="w-full">
      {children}
    </div>
  );
}
