"use client";

import Link from "next/link";
import { FlaskConical } from "lucide-react";
import { useWorkspace } from "@/lib/workspace-context";
import { formatDateTime } from "@/lib/format";
import { cx } from "./primitives";

/** Small pill describing where the numbers come from. */
export function DataSourceBadge({ className, hideDemo = false }: { className?: string; hideDemo?: boolean }) {
  const { source, fileName, importedAt } = useWorkspace();
  if (source === "demo") {
    if (hideDemo) return null;
    return (
      <span
        className={cx(
          "inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-amber-900 ring-1 ring-inset ring-amber-300",
          className,
        )}
      >
        <FlaskConical className="h-3.5 w-3.5" aria-hidden />
        Demo data
      </span>
    );
  }
  if (source === "imported") {
    return (
      <span
        className={cx(
          "inline-flex max-w-full items-center gap-1.5 truncate rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700 ring-1 ring-inset ring-stone-200",
          className,
        )}
        title={importedAt ? `Imported ${formatDateTime(importedAt)}` : undefined}
      >
        Imported: {fileName}
      </span>
    );
  }
  return null;
}

/** Full-width notice shown on every data page while the demo workspace is active. */
export function DemoBanner() {
  const { source } = useWorkspace();
  if (source !== "demo") return null;
  return (
    <div
      role="note"
      className="mb-6 flex flex-col gap-1 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between"
    >
      <p>
        <strong className="font-bold uppercase tracking-wide">Demo data.</strong> These figures
        are generated sample data, not real usage or revenue.
      </p>
      <Link href="/import" className="font-medium underline underline-offset-2 hover:text-amber-800">
        Import your own CSV →
      </Link>
    </div>
  );
}
