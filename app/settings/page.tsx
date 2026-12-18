"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Download, FlaskConical, Trash2, RotateCcw } from "lucide-react";
import { recordsToCsv } from "@/lib/csv";
import { downloadTextFile } from "@/lib/download";
import { CURRENCIES, formatDateTime, formatInt } from "@/lib/format";
import type { CurrencyCode, Settings } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace-context";
import { DataSourceBadge } from "@/components/ui/DataSource";
import { Button, Card, CardHeader, PageHeader } from "@/components/ui/primitives";
import { PageGate } from "@/components/ui/States";

const inputClass =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm placeholder:text-stone-400";

function Field({ label, htmlFor, hint, children }: { label: string; htmlFor: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-stone-800">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-stone-500">{hint}</p>}
    </div>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function SettingsContent() {
  const { settings, updateSettings, source, records, fileName, importedAt, loadDemo, clearData, resetEverything } = useWorkspace();
  const [form, setForm] = useState<Settings>(settings);
  const [saved, setSaved] = useState(false);
  const [confirming, setConfirming] = useState<null | "clear" | "reset">(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => setForm(settings), [settings]);

  const emailError = form.profileEmail.trim() !== "" && !EMAIL_RE.test(form.profileEmail.trim()) ? "Enter a valid email address." : null;
  const workspaceError = form.workspaceName.trim() === "" ? "Workspace name is required." : null;
  const dirty = JSON.stringify(form) !== JSON.stringify(settings);
  const invalid = Boolean(emailError || workspaceError);

  const save = async () => {
    if (invalid) return;
    setActionError(null);
    try {
      await updateSettings({
        ...form,
        profileName: form.profileName.trim(),
        profileEmail: form.profileEmail.trim(),
        workspaceName: form.workspaceName.trim(),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not save settings.");
    }
  };

  const sourceLabel = source === "demo" ? "Demo data (generated sample)" : source === "imported" ? `Imported from ${fileName}` : "No data";

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Profile" description="Your profile details are saved to your cloud account." />
        {actionError && <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{actionError}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="name">
            <input id="name" className={inputClass} value={form.profileName} onChange={(e) => setForm({ ...form, profileName: e.target.value })} autoComplete="name" />
          </Field>
          <Field label="Email" htmlFor="email" hint="This is your signed-in account email. Change it through account authentication settings.">
            <input id="email" type="email" className={inputClass} value={form.profileEmail} readOnly autoComplete="email" />
          </Field>
        </div>
        {emailError && <p role="alert" className="mt-1 text-xs text-red-600">{emailError}</p>}
      </Card>

      <Card>
        <CardHeader title="Workspace" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Workspace name" htmlFor="workspace">
            <input id="workspace" className={inputClass} value={form.workspaceName} onChange={(e) => setForm({ ...form, workspaceName: e.target.value })} aria-invalid={Boolean(workspaceError)} />
            {workspaceError && <p role="alert" className="mt-1 text-xs text-red-600">{workspaceError}</p>}
          </Field>
          <Field label="Currency" htmlFor="currency" hint="Changes how amounts are displayed. Values are not converted - your CSV amounts should already be in this currency.">
            <select id="currency" className={inputClass} value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value as CurrencyCode })}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="mt-5 flex items-center gap-3">
          <Button variant="primary" onClick={() => void save()} disabled={!dirty || invalid}>Save changes</Button>
          {dirty && <Button variant="ghost" onClick={() => setForm(settings)}>Discard</Button>}
          {saved && <span role="status" className="text-sm font-medium text-emerald-700">Saved</span>}
        </div>
      </Card>

      <Card>
        <CardHeader title="Data management" description="Your imported records and settings are saved to your cloud workspace." />
        <dl className="mb-5 grid gap-3 text-sm sm:grid-cols-3">
          <div><dt className="text-xs text-stone-500">Current data</dt><dd className="mt-0.5 flex flex-wrap items-center gap-2 font-medium">{sourceLabel}{source === "demo" && <DataSourceBadge />}</dd></div>
          <div><dt className="text-xs text-stone-500">Records</dt><dd className="mt-0.5 font-medium tabular">{formatInt(records.length)}</dd></div>
          <div><dt className="text-xs text-stone-500">Last import</dt><dd className="mt-0.5 font-medium">{importedAt ? formatDateTime(importedAt) : "—"}</dd></div>
        </dl>

        <div className="flex flex-wrap gap-2">
          <Button
            disabled={records.length === 0}
            onClick={() => downloadTextFile(source === "demo" ? "demo-data.csv" : "ai-profitability-export.csv", recordsToCsv(records))}
          >
            <Download className="h-4 w-4" aria-hidden /> Export current data (CSV)
          </Button>
          <Button disabled={source === "demo"} onClick={() => void loadDemo()}>
            <FlaskConical className="h-4 w-4" aria-hidden /> Load demo data
          </Button>
          <Button variant="danger" disabled={source === "empty"} onClick={() => setConfirming("clear")}>
            <Trash2 className="h-4 w-4" aria-hidden /> Clear all data
          </Button>
          <Button variant="danger" onClick={() => setConfirming("reset")}>
            <RotateCcw className="h-4 w-4" aria-hidden /> Reset workspace
          </Button>
        </div>

        {confirming && (
          <div role="alertdialog" aria-label="Confirm" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            <p className="font-medium">
              {confirming === "clear"
                ? `Delete all ${formatInt(records.length)} saved records from this workspace?`
                : "Delete saved data and reset settings to a new empty workspace?"}
            </p>
            <p className="mt-1 text-red-800">This can’t be undone. Export first if you want a copy.</p>
            <div className="mt-3 flex gap-2">
              <Button
                variant="danger"
                onClick={async () => {
                  setActionError(null);
                  try {
                    if (confirming === "clear") await clearData();
                    else await resetEverything();
                    setConfirming(null);
                  } catch (error) {
                    setActionError(error instanceof Error ? error.message : "The operation could not be completed.");
                  }
                }}
              >
                {confirming === "clear" ? "Yes, delete data" : "Yes, reset"}
              </Button>
              <Button onClick={() => setConfirming(null)}>Cancel</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Profile, workspace, currency and data management." />
      <PageGate requireRecords={false}>
        <SettingsContent />
      </PageGate>
    </>
  );
}
