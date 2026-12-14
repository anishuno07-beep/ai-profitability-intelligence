"use client";

import type { ReactNode } from "react";
import { AlertTriangle, Inbox } from "lucide-react";
import { useWorkspace } from "@/lib/workspace-context";
import { Button, Card, LinkButton } from "./primitives";

export function EmptyState({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-4 rounded-full bg-stone-100 p-3 text-stone-500">
        <Inbox className="h-6 w-6" aria-hidden />
      </div>
      <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-stone-500">{description}</p>
      {actions && <div className="mt-5 flex flex-wrap justify-center gap-2">{actions}</div>}
    </Card>
  );
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5">
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden />
        <div className="min-w-0">
          <h2 className="font-semibold text-red-900">{title}</h2>
          <p className="mt-1 break-words text-sm text-red-800">{message}</p>
          {onRetry && (
            <Button variant="danger" className="mt-3" onClick={onRetry}>
              Try again
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Bar({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-md bg-stone-200/70 ${className}`} />;
}

export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <Bar className="mb-2 h-8 w-56" />
      <Bar className="mb-8 h-4 w-80 max-w-full" />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Bar key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Bar className="h-72 rounded-xl" />
        <Bar className="h-72 rounded-xl" />
      </div>
    </div>
  );
}

/** Wrap each data page: handles loading and load-error; renders an empty state if no records. */
export function PageGate({
  children,
  requireRecords = true,
}: {
  children: ReactNode;
  requireRecords?: boolean;
}) {
  const { status, loadError, reload, records, loadDemo, resetEverything, storageError } =
    useWorkspace();

  if (status === "loading") return <PageSkeleton />;
  if (status === "error") {
    return (
      <div className="space-y-3">
        <ErrorState
          title="Could not load your workspace"
          message={loadError ?? "Unknown error."}
          onRetry={reload}
        />
        <Button variant="secondary" onClick={() => void resetEverything()}>
          Reset saved data and start with demo
        </Button>
      </div>
    );
  }
  return (
    <>
      {storageError && (
        <div className="mb-6">
          <ErrorState title="Changes are not being saved" message={storageError} />
        </div>
      )}
      {requireRecords && records.length === 0 ? (
        <EmptyState
          title="No usage data yet"
          description="Import a CSV of customer usage records to see spending, revenue and profitability - or explore the labelled demo workspace first."
          actions={
            <>
              <LinkButton href="/import" variant="primary">
                Import CSV
              </LinkButton>
              <Button onClick={() => void loadDemo()}>Load demo data</Button>
            </>
          }
        />
      ) : (
        children
      )}
    </>
  );
}
