"use client";

import { useMemo } from "react";
import { byModel, totalsOf, type ModelRow } from "@/lib/calc";
import { formatCompactNumber, formatInt, formatPercent } from "@/lib/format";
import { useWorkspace } from "@/lib/workspace-context";
import { ModelCostChart } from "@/components/charts/ModelCostChart";
import { DataSourceBadge, DemoBanner } from "@/components/ui/DataSource";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Card, CardHeader, PageHeader } from "@/components/ui/primitives";
import { PageGate } from "@/components/ui/States";

function Tokens({ value }: { value: number }) {
  return <span title={formatInt(value)}>{formatCompactNumber(value)}</span>;
}

function ModelsContent() {
  const { records, money } = useWorkspace();
  const models = useMemo(() => byModel(records), [records]);
  const totals = useMemo(() => totalsOf(records), [records]);
  const sums = useMemo(
    () => ({
      requests: models.reduce((s, m) => s + m.requests, 0),
      input: models.reduce((s, m) => s + m.inputTokens, 0),
      output: models.reduce((s, m) => s + m.outputTokens, 0),
    }),
    [models],
  );

  const columns: Column<ModelRow>[] = [
    {
      key: "model",
      header: "Model",
      sortValue: (m) => m.model.toLowerCase(),
      render: (m) => <span className="font-medium text-stone-900">{m.model}</span>,
    },
    { key: "requests", header: "Requests", align: "right", sortValue: (m) => m.requests, render: (m) => formatInt(m.requests) },
    { key: "input", header: "Input tokens", align: "right", sortValue: (m) => m.inputTokens, render: (m) => <Tokens value={m.inputTokens} /> },
    { key: "output", header: "Output tokens", align: "right", sortValue: (m) => m.outputTokens, render: (m) => <Tokens value={m.outputTokens} /> },
    { key: "cost", header: "Estimated cost", align: "right", sortValue: (m) => m.cost, render: (m) => <span className="font-medium">{money(m.cost)}</span> },
    { key: "share", header: "Share of cost", align: "right", sortValue: (m) => m.share, render: (m) => formatPercent(m.share) },
    {
      key: "per-m",
      header: "Cost / 1M tokens",
      align: "right",
      sortValue: (m) => m.costPerMillionTokens ?? -1,
      render: (m) => (m.costPerMillionTokens === null ? "—" : money(m.costPerMillionTokens)),
    },
  ];

  return (
    <>
      <DemoBanner />
      <div className="grid gap-4">
        <Card>
          <CardHeader title="Cost by model" description="Total AI cost attributed to each model" />
          <ModelCostChart data={models} />
        </Card>

        <Card padded={false}>
          <DataTable
            columns={columns}
            rows={models}
            rowKey={(m) => m.model}
            defaultSort={{ key: "cost", dir: "desc" }}
            footer={
              <tr className="text-sm font-semibold">
                <td className="px-4 py-3 pl-5">Total</td>
                <td className="tabular px-4 py-3 text-right">{formatInt(sums.requests)}</td>
                <td className="tabular px-4 py-3 text-right">{formatCompactNumber(sums.input)}</td>
                <td className="tabular px-4 py-3 text-right">{formatCompactNumber(sums.output)}</td>
                <td className="tabular px-4 py-3 text-right">{money(totals.cost)}</td>
                <td className="tabular px-4 py-3 text-right">100.0%</td>
                <td className="px-4 py-3 pr-5" />
              </tr>
            }
          />
        </Card>
      </div>
      <p className="mt-4 text-xs text-stone-500">
        “Estimated cost” is the AI cost value supplied in your data - the MVP does not look up live
        provider pricing. “Requests” uses the optional <code>requests</code> CSV column; when it is
        absent, each usage record counts as one request.
      </p>
    </>
  );
}

export default function ModelsPage() {
  return (
    <>
      <PageHeader
        title="Model analytics"
        description="Usage and cost for each AI model across all customers."
        actions={<DataSourceBadge hideDemo />}
      />
      <PageGate>
        <ModelsContent />
      </PageGate>
    </>
  );
}
