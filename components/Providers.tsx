"use client";

import type { ReactNode } from "react";
import { AppShell } from "./AppShell";
import { WorkspaceProvider } from "@/lib/workspace-context";
import { supabaseRepository } from "@/lib/supabase-repository";
import { localRepository } from "@/lib/repository";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

export function Providers({ children }: { children: ReactNode }) {
  const repository = getSupabasePublicEnv() ? supabaseRepository : localRepository;
  return (
    <WorkspaceProvider repository={repository}>
      <AppShell>{children}</AppShell>
    </WorkspaceProvider>
  );
}
