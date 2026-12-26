import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublishableKey, getSupabaseUrl } from "./config";
import type { Database } from "./database.types";
import { isAllowedAdminEmail } from "@/lib/auth/admin-email";

export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminPath = pathname.startsWith("/admin");
  const isAdminLoginPath = pathname === "/admin/login";

  const url = getSupabaseUrl();
  const key = getSupabasePublishableKey();

  if (!url || !key) {
    if (isAdminPath && !isAdminLoginPath) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("reason", "config");
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });
  const rememberMe = request.cookies.get("khodiyar_admin_remember")?.value === "true";
  const cookieMaxAge = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 12;

  const supabase = createServerClient<Database>(url, key, {
    cookieOptions: { maxAge: cookieMaxAge },
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isAdminPath && !isAdminLoginPath) {
    if (!user) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, email")
      .eq("id", user.id)
      .maybeSingle();

    if (
      profile?.role !== "admin" ||
      !isAllowedAdminEmail(user.email) ||
      !isAllowedAdminEmail(profile.email)
    ) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("reason", "unauthorized");
      return NextResponse.redirect(loginUrl);
    }
  }

  if (isAdminLoginPath && user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, email")
      .eq("id", user.id)
      .maybeSingle();

    if (
      profile?.role === "admin" &&
      isAllowedAdminEmail(user.email) &&
      isAllowedAdminEmail(profile.email)
    ) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  return response;
}
