export interface SupabasePublicEnv {
  url: string;
  key: string;
}

export function getSupabasePublicEnv(): SupabasePublicEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !key) return null;

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.hostname !== "localhost") return null;
    if (!parsed.hostname) return null;
  } catch {
    return null;
  }

  return { url, key };
}

export function getSupabaseSetupStatus() {
  const env = getSupabasePublicEnv();
  return {
    configured: Boolean(env),
    missing: [
      ...(!process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ? ["NEXT_PUBLIC_SUPABASE_URL"] : []),
      ...(!(
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
      )
        ? ["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]
        : []),
    ],
  };
}
