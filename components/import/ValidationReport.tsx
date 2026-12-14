import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import type { CsvValidationResult, RowIssue } from "@/lib/csv";

const SHOWN = 50;

function IssueList({ issues, tone }: { issues: RowIssue[]; tone: "error" | "warning" }) {
  const shown = issues.slice(0, SHOWN);
  const color = tone === "error" ? "text-red-900" : "text-amber-900";
  return (
    <>
      <ul className={`mt-3 max-h-72 space-y-1.5 overflow-y-auto pr-1 text-sm ${color}`}>
        {shown.map((e, i) => (
          <li key={i} className="flex gap-2">
            <span className="shrink-0 font-mono text-xs font-semibold leading-5">Row {e.row}</span>
            <span className="min-w-0 break-words">{e.message}</span>
          </li>
        ))}
      </ul>
      {issues.length > SHOWN && (
        <p className={`mt-2 text-xs ${color}`}>
          …and {(issues.length - SHOWN).toLocaleString()} more. Fix the issues above and re-upload to see
          the rest.
        </p>
      )}
    </>
  );
}

export function ValidationReport({ result }: { result: CsvValidationResult }) {
  if (result.fatalError) {
    return (
      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5">
        <div className="flex gap-3">
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden />
          <div>
            <h3 className="font-semibold text-red-900">This file can’t be imported</h3>
            <p className="mt-1 break-words text-sm text-red-800">{result.fatalError}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {result.errors.length > 0 ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5">
          <div className="flex gap-3">
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden />
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-red-900">
                {result.errors.length.toLocaleString()} error{result.errors.length === 1 ? "" : "s"} in{" "}
                {result.errorRowCount.toLocaleString()} of {result.totalRows.toLocaleString()} rows
              </h3>
              <p className="mt-1 text-sm text-red-800">
                Nothing was imported. Fix these and upload the file again - rows are never partially
                imported, so your totals stay accurate.
              </p>
              <IssueList issues={result.errors} tone="error" />
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden />
            <p className="text-sm font-medium text-emerald-900">
              All {result.totalRows.toLocaleString()} rows passed validation.
            </p>
          </div>
        </div>
      )}

      {result.warnings.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden />
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-amber-900">
                {result.warnings.length.toLocaleString()} warning{result.warnings.length === 1 ? "" : "s"}
              </h3>
              <p className="mt-1 text-sm text-amber-900">These won’t block the import, but check them.</p>
              <IssueList issues={result.warnings} tone="warning" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
