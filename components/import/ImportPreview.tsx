"use client";

import { useMemo } from "react";
import { byCustomer, byModel, dateRange, totalsOf } from "@/lib/calc";
import { formatDate, formatInt } from "@/lib/format";
import type { UsageRecord } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace-context";
import { Card, CardHeader } from "@/components/ui/primitives";

const PREVIEW_ROWS = 10;

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-stone-50 px-3 py-2.5">
      <dt className="text-xs text-stone-500">{label}</dt>
      <dd className="tabular mt-0.5 text-sm font-semibold text-stone-900">{value}</dd>
    </div>
  );
}

export function ImportPreview({ records }: { records: UsageRecord[] }) {
  const { money } = useWorkspace();
  const summary = useMemo(() => {
    const totals = totalsOf(records);
    return {
      totals,
      customers: byCustomer(records).length,
      models: byModel(records).length,
      range: dateRange(records),
    };
  }, [records]);
  const rows = records.slice(0, PREVIEW_ROWS);

  return (
    <Card padded={false}>
      <div className="p-5 pb-4">
        <CardHeader
          title="Import preview"
          description={`Showing ${rows.length} of ${records.length.toLocaleString()} rows. Nothing is saved until you confirm.`}
        />
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <Stat label="Rows" value={formatInt(records.length)} />
          <Stat label="Customers" value={formatInt(summary.customers)} />
          <Stat label="Models" value={formatInt(summary.models)} />
          <Stat label="AI cost" value={money(summary.totals.cost)} />
          <Stat label="Revenue" value={money(summary.totals.revenue)} />
          <Stat
            label="Date range"
            value={summary.range ? `${formatDate(summary.range.from)} – ${formatDate(summary.range.to)}` : "—"}
          />
        </dl>
      </div>

      <div className="overflow-x-auto border-t border-stone-200">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-left text-xs uppercase tracking-wide text-stone-500">
              {["Date", "Customer ID", "Customer", "AI model", "Input tokens", "Output tokens", "AI cost", "Revenue"].map(
                (h, i) => (
                  <th key={h} className={`whitespace-nowrap px-4 py-2.5 font-medium first:pl-5 last:pr-5 ${i >= 4 ? "text-right" : ""}`}>
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap px-4 py-2.5 pl-5">{r.date}</td>
                <td className="px-4 py-2.5 text-stone-600">{r.customerId}</td>
                <td className="px-4 py-2.5">{r.customerName}</td>
                <td className="px-4 py-2.5">{r.model}</td>
                <td className="tabular px-4 py-2.5 text-right">{formatInt(r.inputTokens)}</td>
                <td className="tabular px-4 py-2.5 text-right">{formatInt(r.outputTokens)}</td>
                <td className="tabular px-4 py-2.5 text-right">{money(r.aiCost)}</td>
                <td className="tabular px-4 py-2.5 pr-5 text-right">{money(r.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
