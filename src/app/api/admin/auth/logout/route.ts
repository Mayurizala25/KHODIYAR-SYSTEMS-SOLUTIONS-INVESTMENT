import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  let signOutFailed = false;
  try {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.signOut();
      signOutFailed = Boolean(error);
    }
  } catch {
    signOutFailed = true;
  }

  try {
    const cookieStore = await cookies();
    cookieStore.set("khodiyar_admin_remember", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    if (!signOutFailed) {
      return NextResponse.json({ signedOut: true }, { headers: { "Cache-Control": "no-store" } });
    }
  } catch {
    signOutFailed = true;
  }

  if (signOutFailed) {
    return NextResponse.json(
      { error: "Unable to sign out. Please try again." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json({ signedOut: true }, { headers: { "Cache-Control": "no-store" } });
}
