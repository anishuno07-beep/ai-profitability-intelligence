"use client";

import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { byCustomer, totalsOf, type CustomerRow } from "@/lib/calc";
import { formatPercent } from "@/lib/format";
import type { ProfitStatus } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace-context";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { DataSourceBadge, DemoBanner } from "@/components/ui/DataSource";
import { Card, PageHeader, cx } from "@/components/ui/primitives";
import { PageGate } from "@/components/ui/States";
import { ProfitText, STATUS_LABELS, StatusBadge } from "@/components/ui/StatusBadge";

type Filter = "all" | ProfitStatus;
const FILTERS: Filter[] = ["all", "profitable", "low-margin", "loss", "no-revenue"];

/** Quote CSV cells and neutralize spreadsheet formulas in untrusted text fields. */
function csvText(value: string): string {
  const safe = /^[\\s]*[=+@-]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

function csvNumber(value: number | null): string {
  return value === null ? "" : String(value);
}

function downloadCustomerReport(customers: CustomerRow[]) {
  const header = ["customer_id", "customer_name", "revenue", "ai_cost", "gross_profit", "profit_margin_percent", "status"];
  const rows = customers.map((customer) => [
    csvText(customer.customerId),
    csvText(customer.customerName),
    csvNumber(customer.revenue),
    csvNumber(customer.cost),
    csvNumber(customer.profit),
    csvNumber(customer.margin === null ? null : Number(customer.margin.toFixed(2))),
    csvText(STATUS_LABELS[customer.status]),
  ].join(","));
  const csv = [header.join(","), ...rows].join("\\r\\n");
  const blob = new Blob(["\\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `customer-profitability-report-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function CustomersContent() {
  const { records, money } = useWorkspace();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const customers = useMemo(() => byCustomer(records), [records]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: customers.length, profitable: 0, "low-margin": 0, loss: 0, "no-revenue": 0 };
    customers.forEach((x) => (c[x.status] += 1));
    return c;
  }, [customers]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter(
      (c) =>
        (filter === "all" || c.status === filter) &&
        (q === "" || c.customerName.toLowerCase().includes(q) || c.customerId.toLowerCase().includes(q)),
    );
  }, [customers, query, filter]);

  const totals = useMemo(
    () =>
      totalsOf(
        records.filter((r) => visible.some((c) => c.customerId === r.customerId)),
      ),
    [records, visible],
  );

  const columns: Column<CustomerRow>[] = [
    {
      key: "name",
      header: "Customer",
      sortValue: (c) => c.customerName.toLowerCase(),
      render: (c) => (
        <div>
          <div className="font-medium text-stone-900">{c.customerName}</div>
          <div className="text-xs font-normal text-stone-500">{c.customerId}</div>
        </div>
      ),
    },
    { key: "revenue", header: "Revenue", align: "right", sortValue: (c) => c.revenue, render: (c) => money(c.revenue) },
    { key: "cost", header: "AI cost", align: "right", sortValue: (c) => c.cost, render: (c) => money(c.cost) },
    {
      key: "profit",
      header: "Profit / loss",
      align: "right",
      sortValue: (c) => c.profit,
      render: (c) => <ProfitText value={c.profit} formatted={money(c.profit)} />,
    },
    {
      key: "margin",
      header: "Margin",
      align: "right",
      // customers with no margin (zero revenue) sort lowest
      sortValue: (c) => c.margin ?? -Infinity,
      render: (c) => (
        <span className={cx(c.margin !== null && c.margin < 0 && "text-red-600")}>{formatPercent(c.margin)}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortValue: (c) => c.status,
      render: (c) => <StatusBadge status={c.status} />,
    },
  ];

  return (
    <>
      <DemoBanner />
      <Card padded={false}>
        <div className="flex flex-col gap-3 border-b border-stone-200 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search customers by name or ID"
                aria-label="Search customers"
                className="w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-stone-400"
              />
            </div>
            <button
              type="button"
              onClick={() => downloadCustomerReport(visible)}
              disabled={visible.length === 0}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden />
              Export filtered CSV
            </button>
          </div>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter by status">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={cx(
                  "whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  filter === f
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50",
                )}
              >
                {f === "all" ? "All" : STATUS_LABELS[f]} · {counts[f]}
              </button>
            ))}
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={visible}
          rowKey={(c) => c.customerId}
          defaultSort={{ key: "profit", dir: "asc" }}
          emptyMessage="No customers match your search or filter."
          footer={
            <tr className="text-sm font-semibold">
              <td className="px-4 py-3 pl-5">
                {visible.length} customer{visible.length === 1 ? "" : "s"}
              </td>
              <td className="tabular px-4 py-3 text-right">{money(totals.revenue)}</td>
              <td className="tabular px-4 py-3 text-right">{money(totals.cost)}</td>
              <td className="px-4 py-3 text-right">
                <ProfitText value={totals.profit} formatted={money(totals.profit)} />
              </td>
              <td className="tabular px-4 py-3 text-right">{formatPercent(totals.margin)}</td>
              <td className="px-4 py-3 pr-5" />
            </tr>
          }
        />
      </Card>

      <p className="mt-4 text-xs text-stone-500">
        Profit = revenue − AI cost. Margin = profit ÷ revenue × 100 (shown as “—” when revenue is
        zero). Status: <em>Profitable</em> ≥ 20% margin, <em>Low margin</em> 0–20%,{" "}
        <em>Loss-making</em> below 0%, <em>No revenue</em> when revenue is zero.
      </p>
    </>
  );
}

export default function CustomersPage() {
  return (
    <>
      <PageHeader
        title="Customer analytics"
        description="Which customers make you money and which cost you money. Worst performers first."
        actions={<DataSourceBadge hideDemo />}
      />
      <PageGate>
        <CustomersContent />
      </PageGate>
    </>
  );
}
