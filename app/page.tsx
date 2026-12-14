"use client";

import { useMemo } from "react";
import Link from "next/link";
import { AlertTriangle, DollarSign, Percent, TrendingUp, Wallet } from "lucide-react";
import { byCustomer, byMonth, dateRange, totalsOf } from "@/lib/calc";
import { formatDate, formatPercent } from "@/lib/format";
import { useWorkspace } from "@/lib/workspace-context";
import { MonthlySpendChart } from "@/components/charts/MonthlySpendChart";
import { RevenueVsCostChart } from "@/components/charts/RevenueVsCostChart";
import { DataSourceBadge, DemoBanner } from "@/components/ui/DataSource";
import { KpiCard } from "@/components/ui/KpiCard";
import { Card, CardHeader, PageHeader } from "@/components/ui/primitives";
import { PageGate } from "@/components/ui/States";

function DashboardContent() {
  const { records, money } = useWorkspace();

  const totals = useMemo(() => totalsOf(records), [records]);
  const months = useMemo(() => byMonth(records), [records]);
  const range = useMemo(() => dateRange(records), [records]);
  const atRisk = useMemo(
    () => byCustomer(records).filter((c) => c.status === "loss" || c.status === "no-revenue"),
    [records],
  );

  const profitTone = totals.profit > 0 ? "positive" : totals.profit < 0 ? "negative" : "neutral";

  return (
    <>
      <DemoBanner />

      <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total AI spending"
          value={money(totals.cost)}
          hint={`${records.length.toLocaleString()} usage records`}
          icon={<Wallet className="h-4 w-4" aria-hidden />}
        />
        <KpiCard
          label="Total customer revenue"
          value={money(totals.revenue)}
          hint={range ? `${formatDate(range.from)} – ${formatDate(range.to)}` : undefined}
          icon={<DollarSign className="h-4 w-4" aria-hidden />}
        />
        <KpiCard
          label="Gross profit"
          value={`${totals.profit > 0 ? "+" : ""}${money(totals.profit)}`}
          hint="Revenue − AI cost"
          tone={profitTone}
          icon={<TrendingUp className="h-4 w-4" aria-hidden />}
        />
        <KpiCard
          label="Profit margin"
          value={formatPercent(totals.margin)}
          hint={totals.margin === null ? "Not defined: revenue is zero" : "Profit ÷ revenue × 100"}
          tone={totals.margin === null ? "neutral" : totals.margin >= 0 ? (totals.margin === 0 ? "neutral" : "positive") : "negative"}
          icon={<Percent className="h-4 w-4" aria-hidden />}
        />
      </div>

      {atRisk.length > 0 && (
        <Link
          href="/customers"
          className="mt-4 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 hover:bg-red-100/60"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" aria-hidden />
          <span>
            <strong>
              {atRisk.length} customer{atRisk.length === 1 ? " is" : "s are"} costing more than{" "}
              {atRisk.length === 1 ? "it brings" : "they bring"} in.
            </strong>{" "}
            Review in Customer Analytics →
          </span>
        </Link>
      )}

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Monthly AI spending" description="Total AI cost per month" />
          <MonthlySpendChart data={months} />
        </Card>
        <Card>
          <CardHeader title="Revenue vs cost" description="Customer revenue compared with AI cost" />
          <RevenueVsCostChart data={months} />
        </Card>
      </div>
    </>
  );
}

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="AI spending, customer revenue and profitability at a glance."
        actions={<DataSourceBadge hideDemo />}
      />
      <PageGate>
        <DashboardContent />
      </PageGate>
    </>
  );
}
