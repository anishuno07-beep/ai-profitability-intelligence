import type { ProfitStatus } from "@/lib/types";
import { cx } from "./primitives";

const CONFIG: Record<ProfitStatus, { label: string; classes: string; dot: string }> = {
  profitable: {
    label: "Profitable",
    classes: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  "low-margin": {
    label: "Low margin",
    classes: "bg-amber-50 text-amber-800 ring-amber-200",
    dot: "bg-amber-500",
  },
  loss: {
    label: "Loss-making",
    classes: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-red-500",
  },
  "no-revenue": {
    label: "No revenue",
    classes: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-red-500",
  },
};

export const STATUS_LABELS: Record<ProfitStatus, string> = {
  profitable: CONFIG.profitable.label,
  "low-margin": CONFIG["low-margin"].label,
  loss: CONFIG.loss.label,
  "no-revenue": CONFIG["no-revenue"].label,
};

export function StatusBadge({ status }: { status: ProfitStatus }) {
  const c = CONFIG[status];
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        c.classes,
      )}
    >
      <span className={cx("h-1.5 w-1.5 rounded-full", c.dot)} aria-hidden />
      {c.label}
    </span>
  );
}

/** Coloured amount: emerald for profit, red for loss. */
export function ProfitText({ value, formatted }: { value: number; formatted: string }) {
  return (
    <span
      className={cx(
        "tabular font-medium",
        value > 0 && "text-emerald-700",
        value < 0 && "text-red-600",
        value === 0 && "text-stone-700",
      )}
    >
      {value > 0 ? "+" : ""}
      {formatted}
    </span>
  );
}
