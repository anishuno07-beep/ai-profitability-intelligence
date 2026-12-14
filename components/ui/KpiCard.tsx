import type { ReactNode } from "react";
import { Card, cx } from "./primitives";

export type Tone = "neutral" | "positive" | "negative";

export function KpiCard({
  label,
  value,
  hint,
  tone = "neutral",
  icon,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: Tone;
  icon?: ReactNode;
}) {
  return (
    <Card className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-sm text-stone-500">
        <span>{label}</span>
        {icon && <span className="text-stone-400">{icon}</span>}
      </div>
      <div
        className={cx(
          "tabular text-2xl font-semibold tracking-tight sm:text-[1.75rem]",
          tone === "positive" && "text-emerald-700",
          tone === "negative" && "text-red-600",
          tone === "neutral" && "text-stone-900",
        )}
      >
        {value}
      </div>
      {hint && <div className="text-xs text-stone-500">{hint}</div>}
    </Card>
  );
}
