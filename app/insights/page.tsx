"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import { useMemo } from "react";
import { buildProfitabilityInsights, type InsightSeverity } from "@/lib/insights";
import { useWorkspace } from "@/lib/workspace-context";
import { DemoBanner, DataSourceBadge } from "@/components/ui/DataSource";
import { Card, PageHeader } from "@/components/ui/primitives";
import { PageGate } from "@/components/ui/States";

const severityStyles: Record<InsightSeverity, { label: string; className: string }> = {
  high: { label: "Needs attention", className: "border-red-200 bg-red-50 text-red-800" },
  medium: { label: "Review", className: "border-amber-200 bg-amber-50 text-amber-800" },
  info: { label: "Observation", className: "border-sky-200 bg-sky-50 text-sky-800" },
};

function InsightsContent() {
  const { records } = useWorkspace();
  const insights = useMemo(() => buildProfitabilityInsights(records), [records]);
  const highCount = insights.filter((item) => item.severity === "high").length;
  const mediumCount = insights.filter((item) => item.severity === "medium").length;

  return (
    <>
      <DemoBanner />
      <div className="mb-5 grid grid-cols-1 gap-3 min-[420px]:grid-cols-3">
        <Card className="flex items-center gap-3" padded>
          <span className="rounded-lg bg-red-50 p-2 text-red-700"><ShieldAlert className="h-5 w-5" aria-hidden /></span>
          <div><p className="text-2xl font-semibold tabular-nums text-stone-900">{highCount}</p><p className="text-xs text-stone-500">High priority</p></div>
        </Card>
        <Card className="flex items-center gap-3" padded>
          <span className="rounded-lg bg-amber-50 p-2 text-amber-700"><AlertTriangle className="h-5 w-5" aria-hidden /></span>
          <div><p className="text-2xl font-semibold tabular-nums text-stone-900">{mediumCount}</p><p className="text-xs text-stone-500">Needs review</p></div>
        </Card>
        <Card className="flex items-center gap-3" padded>
          <span className="rounded-lg bg-emerald-50 p-2 text-emerald-700"><CheckCircle2 className="h-5 w-5" aria-hidden /></span>
          <div><p className="text-2xl font-semibold tabular-nums text-stone-900">{insights.length}</p><p className="text-xs text-stone-500">Total insights</p></div>
        </Card>
      </div>

      {insights.length === 0 ? (
        <Card className="py-12 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" aria-hidden />
          <h2 className="mt-3 text-base font-semibold text-stone-900">No issues detected in this dataset</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-stone-500">
            Import usage records with customer revenue and AI costs to generate profitability observations.
          </p>
          <Link href="/import" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800">
            Import data <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {insights.map((insight) => {
            const style = severityStyles[insight.severity];
            return (
              <Card key={insight.id} className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${style.className}`}>{style.label}</span>
                    <span className="text-xs capitalize text-stone-400">{insight.category}</span>
                  </div>
                  <h2 className="font-semibold text-stone-900">{insight.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-stone-600">{insight.description}</p>
                  <p className="mt-2 text-xs text-stone-500">Evidence: {insight.evidence} <span className="text-stone-400">(amounts use your workspace currency)</span></p>
                </div>
                <Link href={insight.href} className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-emerald-700 hover:text-emerald-800">
                  Review data <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </Card>
            );
          })}
        </div>
      )}
      <div className="mt-5 flex items-start gap-2 rounded-lg border border-stone-200 bg-stone-50 p-3 text-xs leading-5 text-stone-500">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        These are rule-based observations calculated from your imported records, not AI-generated advice or forecasts. Cost and revenue values are taken directly from your CSV; no provider pricing is fetched.
      </div>
    </>
  );
}

export default function InsightsPage() {
  return (
    <>
      <PageHeader
        title="Profitability insights"
        description="Understand which customers and models need attention, using evidence from your workspace data."
        actions={<DataSourceBadge hideDemo />}
      />
      <PageGate><InsightsContent /></PageGate>
    </>
  );
}
