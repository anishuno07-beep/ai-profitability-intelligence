"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;

export function createClient(): SupabaseClient | null {
  if (browserClient) return browserClient;

  // Read NEXT_PUBLIC variables directly in this client module. Next.js replaces
  // direct process.env references with their build-time public values.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  const normalizedUrl = url.trim();
  const normalizedKey = key.trim();
  if (!normalizedUrl || !normalizedKey) return null;

  try {
    const parsed = new URL(normalizedUrl);
    if (parsed.protocol !== "https:" && parsed.hostname !== "localhost") {
      return null;
    }
  } catch {
    return null;
  }

  browserClient = createBrowserClient(normalizedUrl, normalizedKey);
  return browserClient;
}
