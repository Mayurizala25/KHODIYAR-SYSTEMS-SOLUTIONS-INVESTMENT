import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_EMAIL, isAllowedAdminEmail } from "@/lib/auth/admin-email";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const SESSION_COOKIE = "khodiyar_admin_remember";
const SESSION_SECONDS = 60 * 60 * 12;
const REMEMBER_SECONDS = 60 * 60 * 24 * 30;

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase authentication is not configured." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  let email = "";
  let password = "";
  let rememberMe = false;
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      rememberMe?: boolean;
    };
    email = (body.email ?? "").trim().toLowerCase();
    password = body.password ?? "";
    rememberMe = body.rememberMe === true;
  } catch {
    return NextResponse.json({ error: "Invalid sign-in request." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  if (!isAllowedAdminEmail(email)) {
    return NextResponse.json(
      { error: `Only ${ADMIN_EMAIL} can access the admin dashboard.` },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }
  if (!password) {
    return NextResponse.json({ error: "Enter your password to continue." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const maxAge = rememberMe ? REMEMBER_SECONDS : SESSION_SECONDS;
    const supabase = await createSupabaseServerClient(maxAge);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error || !data.user || !isAllowedAdminEmail(data.user.email)) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: "Email or password is incorrect." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role, email")
      .eq("id", data.user.id)
      .maybeSingle();

    if (
      profileError ||
      profile?.role !== "admin" ||
      !isAllowedAdminEmail(profile?.email)
    ) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: "This account is not authorized for administrator access." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, String(rememberMe), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge,
    });

    return NextResponse.json(
      { signedIn: true },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
