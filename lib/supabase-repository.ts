"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "./supabase/client";
import type { DataRepository } from "./repository";
import type { Settings, StoredWorkspace, UsageRecord } from "./types";

type WorkspaceRow = { id: string; name: string; currency: Settings["currency"] };
type UsageRow = {
  id: number;
  usage_date: string;
  customer_id: string;
  customer_name: string;
  ai_model: string;
  input_tokens: number;
  output_tokens: number;
  ai_cost: number | string;
  revenue: number | string;
  requests: number;
};

const EMPTY_MARKER = "__empty_workspace__";
const BATCH_SIZE = 500;

function requireClient(): SupabaseClient {
  const client = createClient();
  if (!client) throw new Error("Supabase is not configured. Check the public project URL and publishable key.");
  return client;
}

async function findWorkspace(client: SupabaseClient, userId: string) {
  return client
    .from("workspaces")
    .select("id,name,currency")
    .eq("owner_id", userId)
    .limit(1)
    .maybeSingle();
}

async function getWorkspace(client: SupabaseClient): Promise<{ userId: string; workspace: WorkspaceRow; email: string }> {
  const { data: auth, error: authError } = await client.auth.getUser();
  if (authError || !auth.user) throw new Error("Your session has expired. Please sign in again.");

  const userId = auth.user.id;
  const { data: existing, error: lookupError } = await findWorkspace(client, userId);
  if (lookupError) throw new Error("Could not load your workspace: " + lookupError.message);

  let workspace = existing as WorkspaceRow | null;
  if (!workspace) {
    const { data: created, error: createError } = await client
      .from("workspaces")
      .insert({ owner_id: userId, name: "My Workspace", currency: "USD" })
      .select("id,name,currency")
      .single();

    if (createError?.code === "23505") {
      // Another tab may have created the user's workspace at the same time.
      const { data: raced, error: retryError } = await findWorkspace(client, userId);
      if (retryError || !raced) {
        throw new Error("Your workspace was created in another session but could not be loaded. Please refresh.");
      }
      workspace = raced as WorkspaceRow;
    } else if (createError || !created) {
      throw new Error("Could not create your cloud workspace: " + (createError?.message ?? "Unknown error"));
    } else {
      workspace = created as WorkspaceRow;
    }
  }

  return { userId, workspace, email: auth.user.email ?? "" };
}

function fromRow(row: UsageRow): UsageRecord {
  return {
    id: String(row.id),
    date: row.usage_date,
    customerId: row.customer_id,
    customerName: row.customer_name,
    model: row.ai_model,
    inputTokens: Number(row.input_tokens),
    outputTokens: Number(row.output_tokens),
    aiCost: Number(row.ai_cost),
    revenue: Number(row.revenue),
    requests: Number(row.requests),
  };
}

function toRow(record: UsageRecord, workspaceId: string, importId: string) {
  return {
    workspace_id: workspaceId,
    import_id: importId,
    usage_date: record.date,
    customer_id: record.customerId,
    customer_name: record.customerName,
    ai_model: record.model,
    input_tokens: record.inputTokens,
    output_tokens: record.outputTokens,
    ai_cost: record.aiCost,
    revenue: record.revenue,
    requests: record.requests,
  };
}

/**
 * Cloud-backed repository. All reads and writes use the authenticated user's
 * Supabase session. RLS and the unique owner index enforce tenant boundaries.
 */
export const supabaseRepository: DataRepository = {
  async loadWorkspace() {
    const client = requireClient();
    const { workspace } = await getWorkspace(client);
    const { data: imports, error: importError } = await client
      .from("imports")
      .select("id,file_name,row_count,created_at")
      .eq("workspace_id", workspace.id)
      .order("created_at", { ascending: false })
      .limit(1);
    if (importError) throw new Error("Could not load import history: " + importError.message);

    const latest = imports?.[0];
    if (!latest || latest.file_name === EMPTY_MARKER) return { source: "empty", records: [] };

    const records: UsageRecord[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await client
        .from("usage_records")
        .select("id,usage_date,customer_id,customer_name,ai_model,input_tokens,output_tokens,ai_cost,revenue,requests")
        .eq("workspace_id", workspace.id)
        .eq("import_id", latest.id)
        .order("usage_date", { ascending: true })
        .order("id", { ascending: true })
        .range(from, from + 999);
      if (error) throw new Error("Could not load usage records: " + error.message);
      records.push(...((data ?? []) as UsageRow[]).map(fromRow));
      if (!data || data.length < 1000) break;
    }

    return {
      source: "imported",
      records,
      fileName: latest.file_name,
      importedAt: latest.created_at,
    };
  },

  async saveWorkspace(next: StoredWorkspace) {
    const client = requireClient();
    const { workspace } = await getWorkspace(client);

    // Demo data is an in-memory preview, never a command to delete cloud data.
    // Users must use the explicit Clear all data action to remove saved records.
    if (next.source === "demo") return;

    const fileName = next.source === "empty" ? EMPTY_MARKER : (next.fileName || "import.csv");
    const { data: newImport, error: importError } = await client
      .from("imports")
      .insert({ workspace_id: workspace.id, file_name: fileName, row_count: next.records.length })
      .select("id")
      .single();
    if (importError || !newImport) {
      throw new Error("Could not save import details: " + (importError?.message ?? "Unknown error"));
    }

    try {
      for (let start = 0; start < next.records.length; start += BATCH_SIZE) {
        const batch = next.records.slice(start, start + BATCH_SIZE).map((record) =>
          toRow(record, workspace.id, newImport.id),
        );
        const { error } = await client.from("usage_records").insert(batch);
        if (error) throw new Error("Could not save usage records: " + error.message);
      }

      // The prior import remains available until the replacement is fully written.
      const { error: cleanupError } = await client
        .from("imports")
        .delete()
        .eq("workspace_id", workspace.id)
        .neq("id", newImport.id);
      if (cleanupError) {
        throw new Error("New data was saved, but previous import cleanup failed: " + cleanupError.message);
      }
    } catch (error) {
      // Deleting the import cascades to any rows from a partially completed write.
      const { error: rollbackError } = await client.from("imports").delete().eq("id", newImport.id);
      if (rollbackError) {
        throw new Error(
          (error instanceof Error ? error.message : "Import failed.") +
          " Cleanup also failed; check the import history before retrying: " + rollbackError.message,
        );
      }
      throw error;
    }
  },

  async loadSettings() {
    const client = requireClient();
    const { userId, workspace, email } = await getWorkspace(client);
    const { data: profile, error } = await client
      .from("profiles")
      .select("full_name")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw new Error("Could not load profile settings: " + error.message);
    return {
      profileName: profile?.full_name ?? "",
      profileEmail: email,
      workspaceName: workspace.name,
      currency: workspace.currency,
    };
  },

  async resetWorkspace(_settings: Settings) {
    const client = requireClient();
    const { error } = await client.rpc("reset_my_workspace");
    if (error) throw new Error("Could not reset workspace: " + error.message);
  },

  async saveSettings(settings: Settings) {
    const client = requireClient();
    const { userId, workspace, email } = await getWorkspace(client);
    const { error: workspaceError } = await client
      .from("workspaces")
      .update({ name: settings.workspaceName, currency: settings.currency })
      .eq("id", workspace.id);
    if (workspaceError) throw new Error("Could not save workspace settings: " + workspaceError.message);

    const { error: profileError } = await client
      .from("profiles")
      .upsert(
        { user_id: userId, full_name: settings.profileName, email },
        { onConflict: "user_id" },
      );
    if (profileError) throw new Error("Could not save profile settings: " + profileError.message);
  },
};
