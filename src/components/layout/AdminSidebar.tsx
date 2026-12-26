"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Boxes,
  ExternalLink,
  FolderKanban,
  Headphones,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  Upload,
  X,
  type LucideIcon,
} from "lucide-react";
import { ADMIN_NAV_ITEMS } from "@/config/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, LucideIcon> = {
  LayoutDashboard,
  Package,
  FolderKanban,
  ShoppingBag,
  Boxes,
  Settings,
  Upload,
};

interface AdminSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function AdminSidebar({
  mobileOpen = false,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/admin/auth/logout", { method: "POST" });
      if (response.ok) {
        onCloseMobile?.();
        router.push("/admin/login");
        router.refresh();
      }
    } catch {
      // Handled via topbar sign out button
    }
  };

  const navContent = (
    <>
      <div className="flex h-18 items-center justify-between border-b border-white/10 px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandLogo
            href="/admin"
            variant="dark"
            size="sm"
            tagline="Admin Panel"
            showTagline
          />
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close admin menu"
            className="rounded-md p-1.5 text-white/70 hover:bg-admin-navy-light hover:text-white lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav aria-label="Admin Navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = (item.icon && ICON_MAP[item.icon]) || LayoutDashboard;
          const tab = new URL(item.href, "http://localhost").searchParams.get("tab");
          const currentTab = searchParams.get("tab");
          const isActive =
            pathname === "/admin" && (tab ? currentTab === tab : !currentTab);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition-all duration-150",
                isActive
                  ? "bg-gradient-to-r from-admin-gold to-[#B68A39] text-admin-navy shadow-md"
                  : "text-white/75 hover:bg-admin-navy-light hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive ? "text-admin-navy" : "text-white/55 group-hover:text-admin-gold"
                )}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

        <div className="my-3 border-t border-white/10 pt-3 space-y-1">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={onCloseMobile}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium text-white/75 transition-colors hover:bg-admin-navy-light hover:text-admin-gold"
          >
            <ExternalLink className="h-4 w-4 shrink-0 text-white/55" />
            <span>View Store</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[13px] font-medium text-white/75 transition-colors hover:bg-admin-navy-light hover:text-white cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0 text-white/55" />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      <div className="p-3.5">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-admin-gold/20 text-admin-gold">
            <Headphones className="h-4 w-4" />
          </div>
          <p className="mt-1.5 text-[11px] font-bold text-white">Need Help?</p>
          <p className="text-[10px] text-white/60">Contact Support</p>
          <a
            href="tel:+918866645313"
            className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-admin-gold/90 px-2.5 py-1.5 text-[11px] font-bold text-admin-navy transition-colors hover:bg-admin-gold"
          >
            88666 45313
          </a>
        </div>
      </div>
    </>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-admin-navy text-white lg:sticky lg:top-0 lg:flex lg:h-screen print:hidden">
        {navContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden print:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin Navigation Drawer"
        >
          <div
            className="fixed inset-0 bg-admin-navy/65 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-white/10 bg-admin-navy text-white shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
