import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublishableKey, getSupabaseUrl } from "./config";
import type { Database } from "./database.types";

export async function createSupabaseServerClient(cookieMaxAge?: number) {
  const url = getSupabaseUrl();
  const key = getSupabasePublishableKey();

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY."
    );
  }

  const cookieStore = await cookies();
  const rememberMe = cookieStore.get("khodiyar_admin_remember")?.value === "true";
  const sessionMaxAge = cookieMaxAge ?? (rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 12);

  return createServerClient<Database>(url, key, {
    cookieOptions: { maxAge: sessionMaxAge },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component where mutating cookies is a no-op;
          // session refresh is handled by src/proxy.ts.
        }
      },
    },
  });
}
