"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, LogOut, Menu } from "lucide-react";

interface AdminTopbarProps {
  adminEmail?: string | null;
  onOpenMobileNav?: () => void;
}

export function AdminTopbar({ adminEmail, onOpenMobileNav }: AdminTopbarProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    setSignOutError("");
    try {
      const response = await fetch("/api/admin/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Sign out failed.");
      router.push("/admin/login");
      router.refresh();
    } catch {
      setSignOutError("Could not sign out. Check your connection and retry.");
    } finally {
      setSigningOut(false);
    }
  };

  const initial = adminEmail?.trim().charAt(0).toUpperCase() || "A";

  return (
    <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-2 border-b border-[#E8E2D8] bg-white/95 px-3.5 py-2.5 backdrop-blur sm:h-16 sm:flex-nowrap sm:px-6 sm:py-0 print:hidden">
      <div className="flex min-w-0 items-center gap-2.5">
        {onOpenMobileNav && (
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open admin navigation"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E8E2D8] bg-white text-admin-navy transition-colors hover:border-admin-gold hover:bg-admin-cream lg:hidden cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-sm font-bold text-admin-navy">
            KHODIYAR Admin Panel
          </h1>
          <p className="hidden truncate text-[11px] text-admin-navy/55 sm:block">
            Changes update your live website immediately after saving.
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        {signOutError && (
          <span role="alert" className="w-full text-xs text-brand-red sm:w-auto">
            {signOutError}
          </span>
        )}
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E8E2D8] bg-admin-cream px-3 text-xs font-semibold text-admin-navy transition-colors hover:border-admin-gold"
        >
          <ExternalLink className="h-3.5 w-3.5 text-admin-gold-dark" />
          <span>View Store</span>
        </Link>
        {adminEmail && (
          <div
            title={`Signed in as ${adminEmail}`}
            className="inline-flex max-w-52 items-center gap-2 rounded-full border border-[#E8E2D8] bg-white py-1 pl-1 pr-2.5 sm:pr-3"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-admin-navy text-xs font-bold text-admin-gold">
              {initial}
            </span>
            <span className="hidden truncate text-xs font-semibold text-admin-navy sm:inline">
              {adminEmail.split("@")[0]}
            </span>
          </div>
        )}
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E8E2D8] bg-white px-2.5 text-xs font-semibold text-admin-navy transition-colors hover:border-brand-red hover:text-brand-red disabled:opacity-60 sm:px-3 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{signingOut ? "Signing out..." : "Sign Out"}</span>
        </button>
      </div>
    </header>
  );
}
