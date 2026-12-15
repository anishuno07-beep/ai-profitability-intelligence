"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getDemoRecords } from "./demo-data";
import { formatMoney, formatMoneyCompact } from "./format";
import { localRepository, type DataRepository } from "./repository";
import type { Settings, StoredWorkspace, UsageRecord } from "./types";
import { createClient } from "./supabase/client";

export const DEFAULT_SETTINGS: Settings = {
  profileName: "",
  profileEmail: "",
  workspaceName: "Demo Workspace",
  currency: "USD",
};

type Status = "loading" | "ready" | "error";

interface WorkspaceContextValue {
  status: Status;
  loadError: string | null;
  storageError: string | null;
  source: StoredWorkspace["source"];
  records: UsageRecord[];
  fileName?: string;
  importedAt?: string;
  settings: Settings;
  money: (n: number) => string;
  moneyCompact: (n: number) => string;
  importRecords: (records: UsageRecord[], fileName: string, mode: "replace" | "append") => Promise<void>;
  loadDemo: () => Promise<void>;
  clearData: () => Promise<void>;
  updateSettings: (s: Settings) => Promise<void>;
  resetEverything: () => Promise<void>;
  reload: () => void;
}

const Ctx = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({
  children,
  repository = localRepository,
}: {
  children: ReactNode;
  repository?: DataRepository;
}) {
  const [status, setStatus] = useState<Status>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [workspace, setWorkspace] = useState<StoredWorkspace>({ source: "empty", records: [] });
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    // Clear the previous account's view immediately while a new session loads.
    setWorkspace({ source: "empty", records: [] });
    setSettings(DEFAULT_SETTINGS);
    setLoadError(null);
    setStorageError(null);

    (async () => {
      try {
        const ws = await repository.loadWorkspace();
        const st = await repository.loadSettings();
        if (cancelled) return;
        setWorkspace(ws ?? { source: "empty", records: [] });
        setSettings({ ...DEFAULT_SETTINGS, ...(st ?? {}) });
        setStatus("ready");
      } catch (e) {
        if (cancelled) return;
        setWorkspace({ source: "empty", records: [] });
        setSettings(DEFAULT_SETTINGS);
        setLoadError(e instanceof Error ? e.message : "Could not load your workspace.");
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [repository, nonce]);

  useEffect(() => {
    const client = createClient();
    if (!client) return;
    const { data } = client.auth.onAuthStateChange(() => {
      setNonce((n) => n + 1);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const persistWorkspace = useCallback(
    async (next: StoredWorkspace) => {
      try {
        await repository.saveWorkspace(next);
        setWorkspace(next);
        setStorageError(null);
      } catch (e) {
        const message = e instanceof Error ? e.message : "Could not save data.";
        setStorageError(message);
        throw e;
      }
    },
    [repository],
  );

  const records = useMemo(
    () => (workspace.source === "demo" ? getDemoRecords() : workspace.records),
    [workspace],
  );

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      status,
      loadError,
      storageError,
      source: workspace.source,
      records,
      fileName: workspace.fileName,
      importedAt: workspace.importedAt,
      settings,
      money: (n) => formatMoney(n, settings.currency),
      moneyCompact: (n) => formatMoneyCompact(n, settings.currency),
      importRecords: async (incoming, fileName, mode) => {
        const base = mode === "append" && workspace.source === "imported" ? workspace.records : [];
        const merged = [...base, ...incoming].map((r, i) => ({ ...r, id: String(i + 1) }));
        const nextWorkspace: StoredWorkspace = {
          source: "imported",
          records: merged,
          fileName: mode === "append" && workspace.fileName ? `${workspace.fileName} + ${fileName}` : fileName,
          importedAt: new Date().toISOString(),
        };
        await persistWorkspace(nextWorkspace);

        if (workspace.source === "demo" && settings.workspaceName === DEFAULT_SETTINGS.workspaceName) {
          const nextSettings = { ...settings, workspaceName: "My Workspace" };
          try {
            await repository.saveSettings(nextSettings);
            setSettings(nextSettings);
          } catch (e) {
            const message = e instanceof Error ? e.message : "Could not save workspace settings.";
            setStorageError(message);
            // The imported records are already safely stored; surface the settings issue.
          }
        }
      },
      // Demo data is deliberately ephemeral and cannot overwrite cloud records.
      loadDemo: async () => {
        setWorkspace({ source: "demo", records: [] });
        setStorageError(null);
      },
      clearData: async () => {
        await persistWorkspace({ source: "empty", records: [] });
      },
      updateSettings: async (s) => {
        try {
          await repository.saveSettings(s);
          setSettings(s);
          setStorageError(null);
        } catch (e) {
          const message = e instanceof Error ? e.message : "Could not save settings.";
          setStorageError(message);
          throw e;
        }
      },
      resetEverything: async () => {
        const emptyWorkspace: StoredWorkspace = { source: "empty", records: [] };
        const emptySettings = { ...DEFAULT_SETTINGS, workspaceName: "My Workspace" };
        await repository.saveWorkspace(emptyWorkspace);
        await repository.saveSettings(emptySettings);
        setWorkspace(emptyWorkspace);
        setSettings(emptySettings);
        setStorageError(null);
      },
      reload: () => setNonce((n) => n + 1),
    }),
    [status, loadError, storageError, workspace, records, settings, persistWorkspace, repository],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useWorkspace must be used inside <WorkspaceProvider>");
  return v;
}
