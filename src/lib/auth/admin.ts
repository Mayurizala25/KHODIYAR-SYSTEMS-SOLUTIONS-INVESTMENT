import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAllowedAdminEmail } from "@/lib/auth/admin-email";

export interface AuthenticatedAdmin {
  userId: string;
  email: string | null;
  fullName: string | null;
}

export async function requireAdminApi(): Promise<
  { admin: AuthenticatedAdmin; errorResponse: null } | { admin: null; errorResponse: NextResponse }
> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { error: "Administrator authentication required." },
        { status: 401 }
      ),
    };
  }
  return { admin, errorResponse: null };
}

export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user || !isAllowedAdminEmail(user.email)) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role, full_name, email")
      .eq("id", user.id)
      .maybeSingle();

    if (
      profileError ||
      profile?.role !== "admin" ||
      !isAllowedAdminEmail(profile?.email)
    ) {
      return null;
    }

    return {
      userId: user.id,
      email: profile.email ?? user.email ?? null,
      fullName: profile.full_name ?? null,
    };
  } catch {
    return null;
  }
}
