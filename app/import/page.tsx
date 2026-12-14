"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Download, Loader2 } from "lucide-react";
import { MAX_FILE_BYTES, OPTIONAL_COLUMNS, REQUIRED_COLUMNS, SAMPLE_CSV, validateCsv, type CsvValidationResult } from "@/lib/csv";
import { downloadTextFile } from "@/lib/download";
import { useWorkspace } from "@/lib/workspace-context";
import { FileDropzone } from "@/components/import/FileDropzone";
import { ImportPreview } from "@/components/import/ImportPreview";
import { ValidationReport } from "@/components/import/ValidationReport";
import { DataSourceBadge } from "@/components/ui/DataSource";
import { Button, Card, CardHeader, LinkButton, PageHeader } from "@/components/ui/primitives";
import { PageGate } from "@/components/ui/States";

type Phase =
  | { name: "idle" }
  | { name: "parsing"; fileName: string }
  | { name: "checked"; fileName: string; result: CsvValidationResult }
  | { name: "saving"; fileName: string; result: CsvValidationResult }
  | { name: "done"; fileName: string; count: number }
  | { name: "failed"; fileName?: string; message: string };

const FIELD_HELP: Record<string, string> = {
  date: "YYYY-MM-DD, e.g. 2026-03-15",
  customer_id: "Your unique ID for the customer",
  customer_name: "Display name",
  ai_model: "Model name, e.g. gpt-4o",
  input_tokens: "Whole number",
  output_tokens: "Whole number",
  ai_cost: "Number, in your workspace currency",
  customer_revenue: "Number, use 0 if none",
  requests: "Whole number. Optional; defaults to 1 per row",
};

function ImportContent() {
  const { source, importRecords } = useWorkspace();
  const [phase, setPhase] = useState<Phase>({ name: "idle" });
  const [mode, setMode] = useState<"replace" | "append">("replace");
  const canAppend = source === "imported";

  const handleFile = async (file: File) => {
    setPhase({ name: "parsing", fileName: file.name });
    if (!/\.csv$/i.test(file.name) && file.type !== "text/csv") {
      setPhase({ name: "failed", fileName: file.name, message: `“${file.name}” is not a CSV file. Export your data as .csv and try again.` });
      return;
    }
    if (file.size === 0) {
      setPhase({ name: "failed", fileName: file.name, message: "The file is empty." });
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setPhase({
        name: "failed",
        fileName: file.name,
        message: `The file is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is ${MAX_FILE_BYTES / 1024 / 1024} MB.`,
      });
      return;
    }
    try {
      const text = await file.text();
      // Let the "parsing" state paint before a potentially heavy synchronous parse.
      await new Promise((r) => setTimeout(r, 30));
      setPhase({ name: "checked", fileName: file.name, result: validateCsv(text) });
    } catch {
      setPhase({ name: "failed", fileName: file.name, message: "The file could not be read. Try exporting it again." });
    }
  };

  const confirm = async () => {
    if (phase.name !== "checked" || !phase.result.ok) return;
    const { fileName, result } = phase;
    setPhase({ name: "saving", fileName, result });
    try {
      await importRecords(result.records, fileName, canAppend ? mode : "replace");
      setPhase({ name: "done", fileName, count: result.records.length });
    } catch (e) {
      setPhase({ name: "failed", fileName, message: e instanceof Error ? e.message : "Import failed." });
    }
  };

  const busy = phase.name === "parsing" || phase.name === "saving";

  return (
    <div className="space-y-6">
      {phase.name === "done" ? (
        <Card className="flex flex-col items-center py-10 text-center">
          <CheckCircle2 className="mb-3 h-10 w-10 text-emerald-600" aria-hidden />
          <h2 className="text-lg font-semibold">Imported {phase.count.toLocaleString()} records</h2>
          <p className="mt-1 text-sm text-stone-500">From {phase.fileName}. Your dashboard now uses this data.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <LinkButton href="/" variant="primary">View dashboard</LinkButton>
            <Button onClick={() => setPhase({ name: "idle" })}>Import another file</Button>
          </div>
        </Card>
      ) : (
        <>
          <FileDropzone onFile={handleFile} disabled={busy} />

          {phase.name === "parsing" && (
            <div role="status" className="flex items-center gap-2 text-sm text-stone-600">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Validating {phase.fileName}…
            </div>
          )}

          {phase.name === "failed" && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-900">
              <h3 className="font-semibold">Import failed</h3>
              <p className="mt-1 break-words">{phase.message}</p>
            </div>
          )}

          {(phase.name === "checked" || phase.name === "saving") && (
            <>
              <p className="text-sm text-stone-600">
                Checked <strong className="text-stone-900">{phase.fileName}</strong>
              </p>
              <ValidationReport result={phase.result} />
              {phase.result.ok && (
                <>
                  <ImportPreview records={phase.result.records} />
                  <Card>
                    {canAppend ? (
                      <fieldset className="mb-4 space-y-2">
                        <legend className="mb-2 text-sm font-medium text-stone-900">How should this data be added?</legend>
                        {(["replace", "append"] as const).map((m) => (
                          <label key={m} className="flex items-start gap-2 text-sm text-stone-700">
                            <input type="radio" name="mode" className="mt-1 accent-emerald-600" checked={mode === m} onChange={() => setMode(m)} />
                            <span>
                              {m === "replace" ? "Replace my current imported data" : "Add to my current imported data"}
                            </span>
                          </label>
                        ))}
                      </fieldset>
                    ) : (
                      <p className="mb-4 text-sm text-stone-600">
                        {source === "demo"
                          ? "This will replace the demo data with your file."
                          : "This will become your workspace data."}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <Button variant="primary" onClick={() => void confirm()} disabled={busy}>
                        {phase.name === "saving" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                        Import {phase.result.records.length.toLocaleString()} records
                      </Button>
                      <Button onClick={() => setPhase({ name: "idle" })} disabled={busy}>Cancel</Button>
                    </div>
                  </Card>
                </>
              )}
            </>
          )}
        </>
      )}

      <Card>
        <CardHeader
          title="CSV format"
          description="The first row must be a header. Column order doesn’t matter."
          action={
            <Button onClick={() => downloadTextFile("ai-profitability-sample.csv", SAMPLE_CSV)}>
              <Download className="h-4 w-4" aria-hidden /> Sample CSV
            </Button>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-left text-xs uppercase tracking-wide text-stone-500">
                <th className="py-2 pr-4 font-medium">Column</th>
                <th className="py-2 pr-4 font-medium">Required</th>
                <th className="py-2 font-medium">Format</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {[...REQUIRED_COLUMNS, ...OPTIONAL_COLUMNS].map((c) => (
                <tr key={c}>
                  <td className="py-2 pr-4 font-mono text-xs">{c}</td>
                  <td className="py-2 pr-4">{(REQUIRED_COLUMNS as readonly string[]).includes(c) ? "Yes" : "No"}</td>
                  <td className="py-2 text-stone-600">{FIELD_HELP[c]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-stone-500">
          <code>ai_cost</code> is used exactly as supplied - the app does not calculate cost from provider
          pricing. The sample file contains illustrative values only. See also{" "}
          <Link href="/settings" className="underline">Settings → Data management</Link>.
        </p>
      </Card>
    </div>
  );
}

export default function ImportPage() {
  return (
    <>
      <PageHeader
        title="Data import"
        description="Upload customer usage records as CSV. Files are validated before anything is saved."
        actions={<DataSourceBadge hideDemo />}
      />
      <PageGate requireRecords={false}>
        <ImportContent />
      </PageGate>
    </>
  );
}
