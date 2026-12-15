"use client";

import { getSupabaseSetupStatus } from "@/lib/supabase/env";

export function SupabaseSetupNotice() {
  const status = getSupabaseSetupStatus();

  if (status.configured) {
    return (
      <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
        Supabase connected. Your workspace data is stored in your signed-in cloud account.
      </div>
    );
  }

  return (
    <div className="mb-5 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
      <strong className="font-semibold">Demo mode:</strong> Supabase is not configured. Your current
      workspace continues to use this browser only. Add the public Supabase URL and publishable key
      when you are ready to configure the backend. Never add a service-role key to browser
      environment variables.
    </div>
  );
}
