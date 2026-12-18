"use client";

import { useMemo } from "react";
import { Download, FileText, Printer } from "lucide-react";
import { byCustomer, byMonth, dateRange, totalsOf } from "@/lib/calc";
import { downloadTextFile } from "@/lib/download";
import { formatDate, formatMoney, formatPercent } from "@/lib/format";
import { useWorkspace } from "@/lib/workspace-context";
import { Card, PageHeader } from "@/components/ui/primitives";
import { PageGate } from "@/components/ui/States";
import { DemoBanner } from "@/components/ui/DataSource";

function csvCell(value: string | number): string {
  const text = String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function ReportsContent() {
  const { records, settings, money, source } = useWorkspace();
  const totals = useMemo(() => totalsOf(records), [records]);
  const months = useMemo(() => byMonth(records), [records]);
  const customers = useMemo(() => byCustomer(records).sort((a, b) => b.profit - a.profit), [records]);
  const range = useMemo(() => dateRange(records), [records]);
  const generatedAt = new Date().toLocaleString();

  const exportCsv = () => {
    const rows = [
      ["Section", "Period or customer", "Revenue", "AI cost", "Gross profit", "Profit margin"],
      ...months.map((m) => ["Monthly", m.month, m.revenue, m.cost, m.profit, m.revenue > 0 ? ((m.profit / m.revenue) * 100).toFixed(2) : ""]),
      ...customers.map((c) => ["Customer", `${c.customerName} (${c.customerId})`, c.revenue, c.cost, c.profit, c.margin === null ? "" : c.margin.toFixed(2)]),
      ["Overall", "All records", totals.revenue, totals.cost, totals.profit, totals.margin === null ? "" : totals.margin.toFixed(2)],
    ];
    const csv = rows.map((row) => row.map((cell) => csvCell(cell)).join(",")).join("\r\n");
    downloadTextFile(`profitability-report-${new Date().toISOString().slice(0, 10)}.csv`, "\uFEFF" + csv);
  };

  return (
    <>
      <DemoBanner />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <p className="text-sm text-stone-500">A report based on the records currently saved in this workspace.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportCsv} className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50">
            <Download className="h-4 w-4" aria-hidden /> Export CSV
          </button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800">
            <Printer className="h-4 w-4" aria-hidden /> Print / Save PDF
          </button>
        </div>
      </div>

      <div id="financial-report" className="space-y-5">
        <Card>
          <div className="flex items-start gap-3">
            <span className="rounded-lg bg-emerald-50 p-2 text-emerald-700 print:hidden"><FileText className="h-5 w-5" aria-hidden /></span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Financial performance report</p>
              <h2 className="mt-1 text-xl font-semibold text-stone-900">{settings.workspaceName || "My Workspace"}</h2>
              <p className="mt-1 text-sm text-stone-500">Reporting period: {range ? `${formatDate(range.from)} – ${formatDate(range.to)}` : "No records"} · Generated {generatedAt}</p>
              <p className="mt-1 text-xs text-stone-400">Data source: {source === "imported" ? "Imported workspace records" : source === "demo" ? "Generated demo data" : "Empty workspace"}</p>
            </div>
          </div>
        </Card>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Customer revenue", value: money(totals.revenue) },
            { label: "AI spending", value: money(totals.cost) },
            { label: "Gross profit / loss", value: money(totals.profit) },
            { label: "Profit margin", value: formatPercent(totals.margin) },
          ].map((item) => (
            <Card key={item.label}>
              <p className="text-xs font-medium text-stone-500">{item.label}</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-stone-900">{item.value}</p>
            </Card>
          ))}
        </div>

        <Card padded={false}>
          <div className="border-b border-stone-200 px-5 py-4">
            <h3 className="font-semibold text-stone-900">Monthly performance</h3>
            <p className="mt-1 text-xs text-stone-500">Revenue, AI cost and gross profit grouped by calendar month.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-left text-xs text-stone-500"><tr><th className="px-5 py-3">Month</th><th className="px-5 py-3 text-right">Revenue</th><th className="px-5 py-3 text-right">AI cost</th><th className="px-5 py-3 text-right">Gross profit</th></tr></thead>
              <tbody className="divide-y divide-stone-100">
                {months.map((m) => <tr key={m.month}><td className="px-5 py-3 font-medium">{m.label}</td><td className="px-5 py-3 text-right tabular-nums">{money(m.revenue)}</td><td className="px-5 py-3 text-right tabular-nums">{money(m.cost)}</td><td className={`px-5 py-3 text-right tabular-nums font-medium ${m.profit < 0 ? "text-red-700" : "text-emerald-700"}`}>{money(m.profit)}</td></tr>)}
                {months.length === 0 && <tr><td colSpan={4} className="px-5 py-8 text-center text-stone-500">No monthly records available.</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>

        <Card padded={false}>
          <div className="border-b border-stone-200 px-5 py-4">
            <h3 className="font-semibold text-stone-900">Customer profitability</h3>
            <p className="mt-1 text-xs text-stone-500">All customers, sorted by gross profit from highest to lowest.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-left text-xs text-stone-500"><tr><th className="px-5 py-3">Customer</th><th className="px-5 py-3 text-right">Revenue</th><th className="px-5 py-3 text-right">AI cost</th><th className="px-5 py-3 text-right">Profit / loss</th><th className="px-5 py-3 text-right">Margin</th></tr></thead>
              <tbody className="divide-y divide-stone-100">
                {customers.map((c) => <tr key={c.customerId}><td className="px-5 py-3"><span className="font-medium text-stone-900">{c.customerName}</span><span className="block text-xs text-stone-400">{c.customerId}</span></td><td className="px-5 py-3 text-right tabular-nums">{money(c.revenue)}</td><td className="px-5 py-3 text-right tabular-nums">{money(c.cost)}</td><td className={`px-5 py-3 text-right tabular-nums font-medium ${c.profit < 0 ? "text-red-700" : "text-emerald-700"}`}>{money(c.profit)}</td><td className="px-5 py-3 text-right tabular-nums">{formatPercent(c.margin)}</td></tr>)}
                {customers.length === 0 && <tr><td colSpan={5} className="px-5 py-8 text-center text-stone-500">No customer records available.</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>

        <p className="text-xs leading-5 text-stone-500">Methodology: Gross profit = customer revenue − AI cost. Profit margin = gross profit ÷ customer revenue × 100; it is shown as unavailable when revenue is zero. Amounts use the workspace currency setting. This report uses values supplied in imported records and does not fetch provider invoices, live model prices, taxes, or other operating expenses.</p>
      </div>
    </>
  );
}

export default function ReportsPage() {
  return (
    <>
      <PageHeader title="Financial reports" description="Review and export workspace profitability performance." />
      <PageGate requireRecords={false}><ReportsContent /></PageGate>
    </>
  );
}
