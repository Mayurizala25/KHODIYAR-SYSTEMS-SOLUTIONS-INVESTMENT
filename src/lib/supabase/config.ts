export function getSupabaseUrl(): string | undefined {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  return url || undefined;
}

export function getSupabasePublishableKey(): string | undefined {
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  return key || undefined;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabasePublishableKey());
}

export function getSupabaseServerUrl(): string | undefined {
  if (typeof window !== "undefined") {
    throw new Error("SUPABASE_URL must only be accessed on the server.");
  }
  const url =
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  return url || undefined;
}

export function getSupabaseSecretKey(): string | undefined {
  if (typeof window !== "undefined") {
    throw new Error(
      "SUPABASE_SECRET_KEY must never be accessed in browser code."
    );
  }
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  return key || undefined;
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(getSupabaseServerUrl() && getSupabaseSecretKey());
}
